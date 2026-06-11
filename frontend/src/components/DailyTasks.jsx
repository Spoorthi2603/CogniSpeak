import { useState, useEffect, useCallback } from "react"
import { CheckCircle2, Circle, Flame, Target, ChevronDown, ChevronUp, Sparkles, Play } from "lucide-react"
import { useXP } from "./XPToast"
import DailyTraining from "./DailyTraining"

const API_BASE = `http://${window.location.hostname}:8000/api/tasks`

const FALLBACK_TASKS = [
  { id: "breathing", title: "Practice Deep Breathing", desc: "Do a 5-minute breathing exercise to reduce speaking anxiety.", howTo: "Inhale for 4 seconds, hold for 4, exhale for 6. Repeat for 5 minutes.", difficulty: "easy", xp: 50 },
  { id: "record_speech", title: "Record a 2-Minute Speech", desc: "Pick any topic and record yourself speaking for 2 minutes.", howTo: "Open a recorder app, pick a topic you care about, and just talk. Don't stop or restart!", difficulty: "medium", xp: 100 },
  { id: "review_session", title: "Review Last Session", desc: "Go to History and review your most recent session report.", howTo: "Navigate to History, click your latest session, and read through the feedback.", difficulty: "easy", xp: 30 },
  { id: "tongue_twister", title: "Tongue Twister Warmup", desc: "Practice 5 tongue twisters to warm up your articulation.", howTo: "Try: 'She sells seashells...', 'Peter Piper picked...', etc. Say each one 3 times fast.", difficulty: "easy", xp: 40 },
  { id: "eye_contact_drill", title: "Eye Contact Drill", desc: "Practice maintaining eye contact with yourself in a mirror for 3 minutes.", howTo: "Stand in front of a mirror, speak about your day while maintaining eye contact with your reflection.", difficulty: "medium", xp: 60 },
]

const difficultyColors = {
  easy: "bg-emerald-400/15 text-emerald-400 border-emerald-400/30",
  medium: "bg-amber-400/15 text-amber-400 border-amber-400/30",
  hard: "bg-red-400/15 text-red-400 border-red-400/30",
}

export default function DailyTasks({ onActivityComplete }) {
  const USER_NAME = localStorage.getItem("cs_user") || "default_user"
  const [tasks, setTasks] = useState(FALLBACK_TASKS)
  const [completedIds, setCompletedIds] = useState(new Set())
  const [streak, setStreak] = useState(0)
  const [totalXP, setTotalXP] = useState(0)
  const [expandedId, setExpandedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [trainingOpen, setTrainingOpen] = useState(false)
  const showXP = useXP()

  // Fetch from backend
  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/daily/${USER_NAME}`)
      if (!res.ok) {
        throw new Error(`Daily tasks API responded with status ${res.status}`)
      }
      const data = await res.json()
      if (data.tasks?.length) {
        // Map backend fields to frontend fields
        const mapped = data.tasks.map((t) => ({
          id: t.task_id || t.id,
          title: t.title,
          desc: t.description || t.desc || "",
          difficulty: t.difficulty || "easy",
          howTo: t.howTo || t.how_to || "",
          xp: t.xp,
          completed: t.completed || false,
        }))
        setTasks(mapped)
        // Mark completed ones
        const completedSet = new Set(mapped.filter((t) => t.completed).map((t) => t.id))
        const extraCompleted = data.completed_today || []
        extraCompleted.forEach((id) => completedSet.add(id))
        setCompletedIds(completedSet)
      }
      setStreak(data.streak || 0)
      setTotalXP(data.total_xp || 0)
    } catch {
      // Use fallback tasks, load from localStorage
      const saved = JSON.parse(localStorage.getItem("cogni_daily_completed") || "[]")
      const today = new Date().toDateString()
      const todayCompleted = saved.filter((s) => new Date(s.date).toDateString() === today).map((s) => s.id)
      setCompletedIds(new Set(todayCompleted))
      setTotalXP(saved.reduce((s, x) => s + (x.xp || 0), 0))
    } finally {
      setLoading(false)
    }
  }, [USER_NAME])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const completeTask = async (task) => {
    if (completedIds.has(task.id)) return
    const newCompleted = new Set([...completedIds, task.id])
    setCompletedIds(newCompleted)

    try {
      const res = await fetch(`${API_BASE}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_name: USER_NAME, task_id: task.id, xp_earned: task.xp }),
      })
      if (!res.ok) {
        throw new Error(`Complete task API responded with status ${res.status}`)
      }
      const data = await res.json()
      setTotalXP(data.total_xp || totalXP + task.xp)
      setStreak(data.streak || streak)
    } catch {
      // Fallback: save locally
      const saved = JSON.parse(localStorage.getItem("cogni_daily_completed") || "[]")
      saved.push({ id: task.id, xp: task.xp, date: new Date().toISOString() })
      localStorage.setItem("cogni_daily_completed", JSON.stringify(saved))
      setTotalXP((p) => p + task.xp)
    }

    showXP?.(task.xp, task.title)
    onActivityComplete?.()
  }

  const completeTrainingTask = async () => {
    setTrainingOpen(false)
    if (completedIds.has("daily_training")) return
    
    // Optimistic UI update
    const newCompleted = new Set([...completedIds, "daily_training"])
    setCompletedIds(newCompleted)

    try {
      const res = await fetch(`${API_BASE}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_name: USER_NAME, task_id: "daily_training", xp_earned: 150 }),
      })
      if (!res.ok) {
        throw new Error(`Complete task API responded with status ${res.status}`)
      }
      const data = await res.json()
      setTotalXP(data.total_xp || totalXP + 150)
      setStreak(data.streak || streak)
    } catch {
      // Fallback: save locally
      const saved = JSON.parse(localStorage.getItem("cogni_daily_completed") || "[]")
      saved.push({ id: "daily_training", xp: 150, date: new Date().toISOString() })
      localStorage.setItem("cogni_daily_completed", JSON.stringify(saved))
      setTotalXP((p) => p + 150)
    }

    showXP?.(150, "CogniSpeak Daily Training Session 🏆")
    onActivityComplete?.()
    fetchTasks()
  }

  const completedCount = completedIds.size
  const totalTasks = tasks.length
  const progressPct = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-electric-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card p-4 text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Flame size={18} className="text-orange-400" />
            <span className="text-xl font-extrabold text-white">{streak}</span>
          </div>
          <p className="text-xs text-gray-400">Day Streak</p>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Target size={18} className="text-emerald-400" />
            <span className="text-xl font-extrabold text-white">{completedCount}/{totalTasks}</span>
          </div>
          <p className="text-xs text-gray-400">Today's Tasks</p>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Sparkles size={18} className="text-electric-400" />
            <span className="text-xl font-extrabold text-white">{totalXP}</span>
          </div>
          <p className="text-xs text-gray-400">Total XP</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-300 font-medium">Daily Progress</span>
          <span className="text-sm text-electric-400 font-bold">{Math.round(progressPct)}%</span>
        </div>
        <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-electric-500 to-blue-400 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        {completedCount === totalTasks && totalTasks > 0 && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5 text-center animate-bounce-gentle mt-4">
            <p className="text-3xl mb-1">🎉 Woohoo! 🌟</p>
            <p className="text-sm text-emerald-300 font-extrabold uppercase tracking-wide">You completed all daily tasks!</p>
            <p className="text-xs text-gray-400 mt-1">You're a speaking superstar! 🚀</p>
          </div>
        )}
      </div>

      {/* CogniSpeak Guided Training Banner */}
      <div className="glass-card p-5 border border-purple-500/20 bg-gradient-to-br from-purple-500/15 via-transparent to-blue-500/5 shadow-xl relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/20 text-purple-300 text-3xs font-black uppercase">
              RECOMMENDED
            </span>
            <h3 className="font-extrabold text-white text-base">CogniSpeak Daily Training 🏋️‍♂️</h3>
          </div>
          <p className="text-xs text-gray-400 max-w-sm">
            Launch your interactive, step-by-step speech workout. Practices include Paced Breathing, Light Contacts, Easy Onsets, and Pacing.
          </p>
        </div>
        {completedIds.has("daily_training") ? (
          <div className="px-5 py-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-bold flex items-center gap-1">
            <CheckCircle2 size={14} /> Completed Today (+150 XP)
          </div>
        ) : (
          <button
            onClick={() => setTrainingOpen(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-electric-500 hover:from-purple-600 hover:to-electric-600 text-white rounded-xl text-xs font-bold transition-all active:scale-95 shadow-md shadow-purple-500/10 shrink-0"
          >
            Start Training Session
          </button>
        )}
      </div>

      {/* Task List */}
      <div className="space-y-2">
        {tasks.map((task) => {
          const done = completedIds.has(task.id)
          const expanded = expandedId === task.id
          return (
            <div
              key={task.id}
              className={`glass-card overflow-hidden transition-all duration-300
                ${done ? "border-emerald-400/20 opacity-75" : "border-white/10"}`}
            >
              <div className="flex items-center gap-3 p-4">
                <button
                  onClick={() => {
                    if (task.id === "daily_training") {
                      setTrainingOpen(true)
                    } else {
                      completeTask(task)
                    }
                  }}
                  disabled={done}
                  className="flex-shrink-0 transition-transform hover:scale-110"
                >
                  {done ? (
                    <CheckCircle2 size={22} className="text-emerald-400 fill-emerald-400/20" />
                  ) : task.id === "daily_training" ? (
                    <Play size={20} className="text-purple-400 fill-purple-400/20 hover:scale-110" />
                  ) : (
                    <Circle size={22} className="text-gray-500 hover:text-electric-400" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className={`font-semibold text-sm ${done ? "line-through text-gray-500" : "text-white"}`}>
                      {task.title}
                    </h4>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border
                      ${difficultyColors[task.difficulty] || difficultyColors.easy}`}>
                      {task.difficulty}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-1">{task.desc}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${done ? "text-gray-600" : "text-electric-400"}`}>
                    +{task.xp} XP
                  </span>
                  {task.howTo && (
                    <button
                      onClick={(e) => { e.stopPropagation(); setExpandedId(expanded ? null : task.id) }}
                      className="p-1 rounded hover:bg-white/10 transition-colors"
                    >
                      {expanded ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
                    </button>
                  )}
                </div>
              </div>
              {expanded && task.howTo && (
                <div className="px-4 pb-4 pt-0 border-t border-white/5 animate-fade-in">
                  <div className="bg-white/5 rounded-xl p-3 mt-2">
                    <p className="text-xs text-gray-400 font-medium mb-1">HOW TO</p>
                    <p className="text-sm text-gray-300">{task.howTo}</p>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {trainingOpen && (
        <DailyTraining
          onClose={() => setTrainingOpen(false)}
          onComplete={completeTrainingTask}
        />
      )}
    </div>
  )
}
