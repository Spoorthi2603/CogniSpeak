import { useState, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { Flame, Star, Award, TrendingUp, Clock, Mic, Play, CheckCircle2, ChevronRight, BarChart2 } from "lucide-react"
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts"

const API_BASE = `http://${window.location.hostname}:8000/api/tasks`

export default function Dashboard() {
  const navigate = useNavigate()
  const userName = localStorage.getItem("cs_user") || ""
  
  // Dashboard data states
  const [streak, setStreak] = useState(0)
  const [totalXP, setTotalXP] = useState(0)
  const [level, setLevel] = useState(1)
  const [xpToNext, setXpToNext] = useState(1000)
  const [completedToday, setCompletedToday] = useState([])
  const [completed28Days, setCompleted28Days] = useState([])
  const [historyLogs, setHistoryLogs] = useState([])
  const [dailyGoal, setDailyGoal] = useState(15)

  const [activeTab, setActiveTab] = useState("fluency") // "fluency" | "minutes"

  // Fetch streak, XP, and history logs
  const fetchDashboardData = useCallback(async () => {
    if (!userName) return
    try {
      const res = await fetch(`${API_BASE}/streak/${userName}`)
      if (res.ok) {
        const data = await res.json()
        setStreak(data.streak || 0)
        setTotalXP(data.total_xp || 0)
        setLevel(data.level || 0)
        setXpToNext(data.xp_to_next || 1000)
        setCompletedToday(data.completed_today || [])
        setCompleted28Days(data.completed_28_days || [])
      }
    } catch {
      // Fallback local storage calculations
      const completed = JSON.parse(localStorage.getItem("cogni_daily_completed") || "[]")
      const xp = completed.reduce((s, x) => s + (x.xp || 0), 0)
      setTotalXP(xp)
      setLevel(Math.floor(xp / 1000))
      setXpToNext(1000 - (xp % 1000))
      
      // Calculate mock streak
      setStreak(completed.length > 0 ? 1 : 0)
      setCompletedToday(completed.map((x) => x.id))
      setCompleted28Days(completed)
    }

    try {
      // Fetch actual completed speaking session records
      const progressRes = await fetch(`http://${window.location.hostname}:8000/api/history/progress/${userName}`)
      if (progressRes.ok) {
        const progData = await progressRes.json()
        setHistoryLogs(progData.progress || [])
      }

      // Load user goal preferences
      const prefs = JSON.parse(localStorage.getItem("cs_preferences"))
      if (prefs?.dailyGoalMins) {
        setDailyGoal(prefs.dailyGoalMins)
      }
    } catch (err) {
      console.warn("Could not retrieve progress history from API:", err)
    }
  }, [userName])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  // Generate dynamic charts based on speech session logs
  const activeSeverityScore = (() => {
    try {
      const sev = JSON.parse(localStorage.getItem("cs_severity_info"))
      return sev?.severityScore || 50
    } catch { return 50 }
  })()

  // 1. Fluency Trend (Overall Speaking Score)
  const fluencyChartData = historyLogs.length > 0
    ? [
        { day: "Baseline", score: Math.round(100 - activeSeverityScore) },
        ...historyLogs.map((p, idx) => ({
          day: `S${idx + 1}`,
          score: Math.round(p.overall_score || 0)
        }))
      ]
    : [
        { day: "Baseline", score: Math.round(100 - activeSeverityScore) },
        { day: "Get Started", score: Math.round(100 - activeSeverityScore) }
      ]

  // 2. Daily Minutes Practiced (last 7 days aggregate)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return d
  })

  const minutesChartData = last7Days.map(date => {
    const dayStr = date.toDateString()
    const dayLabel = date.toLocaleDateString(undefined, { weekday: 'short' })
    
    // Filter sessions on this day
    const daySessions = historyLogs.filter(s => {
      return s.date && new Date(s.date).toDateString() === dayStr
    })
    
    const speakSeconds = daySessions.reduce((sum, s) => sum + (s.duration_seconds || 0), 0)
    const speakMins = Math.round((speakSeconds / 60) * 10) / 10
    
    return { day: dayLabel, mins: speakMins }
  })

  // 3. Today's active practice time
  const todayStr = new Date().toDateString()
  const todaySessions = historyLogs.filter(s => s.date && new Date(s.date).toDateString() === todayStr)
  const todaySeconds = todaySessions.reduce((sum, s) => sum + (s.duration_seconds || 0), 0)
  const todayMins = Math.round((todaySeconds / 60) * 10) / 10


  // GitHub contribution calendar grid (last 28 days)
  const renderContributionGrid = () => {
    const cells = []
    const today = new Date()
    
    // Retrieve completed items from API-synced state
    const completedList = completed28Days || []

    for (let i = 27; i >= 0; i--) {
      const day = new Date()
      day.setDate(today.getDate() - i)
      const dayStr = day.toDateString()

      // Count completions for this date
      const completionsOnDay = completedList.filter(item => {
        if (!item.date) return false
        return new Date(item.date).toDateString() === dayStr
      }).length

      let cellColor = "bg-white/5 border border-white/5"
      if (completionsOnDay === 1) cellColor = "bg-emerald-500/30 border border-emerald-500/10 shadow-[0_0_4px_rgba(16,185,129,0.1)]"
      if (completionsOnDay >= 2) cellColor = "bg-emerald-500/80 border border-emerald-400/20 shadow-[0_0_8px_rgba(16,185,129,0.3)]"

      cells.push(
        <div
          key={i}
          className={`w-6 h-6 rounded-md ${cellColor} transition-all duration-200 hover:scale-110`}
          title={`${day.toLocaleDateString()}: ${completionsOnDay} quests completed`}
        />
      )
    }

    return (
      <div className="grid grid-cols-7 gap-2">
        {cells}
      </div>
    )
  }

  // Level Names mapping
  const levelTitles = ["Speech Scout 🎖️", "Word Wizard 🧙", "Confidence Knight 🛡️", "Sentence Superhero 🦸", "Oratory Overlord 👑", "Star Presenter 🌟", "Legendary Talker 🏆"]
  const levelTitle = levelTitles[Math.min(level, levelTitles.length - 1)]

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pt-24 space-y-8 animate-fade-in">
      
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white">Speaker Dashboard 🚀</h1>
          <p className="text-gray-400 text-sm mt-1">
            Welcome back, <span className="text-electric-400 font-bold">{userName}</span>! Level up your talking power and defeat the speaking monsters today.
          </p>
        </div>
        
        {/* Streak & XP Badges */}
        <div className="flex items-center gap-3">
          <div className="glass-card px-4 py-2 flex items-center gap-2 text-amber-400 border-amber-500/30 bg-amber-500/5 shadow-md shadow-amber-500/5">
            <Flame size={18} className="animate-pulse fill-amber-500" />
            <span className="font-mono text-base font-extrabold">{streak} Day Streak</span>
          </div>
          
          <div className="glass-card px-4 py-2 flex items-center gap-2 text-electric-400 border-electric-500/30 bg-electric-500/5 shadow-md shadow-electric-500/5">
            <Star size={18} className="fill-electric-500" />
            <span className="font-mono text-base font-extrabold">{totalXP.toLocaleString()} XP</span>
          </div>
        </div>
      </div>

      {/* Level Banner */}
      <div className="glass-card p-5 border border-electric-500/20 bg-gradient-to-r from-electric-500/10 via-transparent to-blue-500/5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-electric-500 to-blue-600 flex items-center justify-center border border-white/10 shadow-lg shadow-electric-500/20 shrink-0">
              <span className="text-2xl font-black text-white">{level}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-lg">Level {level}</h3>
                <span className="px-2 py-0.5 rounded-full bg-electric-500/15 text-electric-300 text-xs font-semibold border border-electric-400/30">
                  {levelTitle}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Practice daily speech quests to unlock legendary presenter badges!
              </p>
            </div>
          </div>
          
          <div className="w-full sm:w-64 text-right space-y-1.5">
            <div className="flex justify-between text-xs text-gray-300 font-semibold font-mono">
              <span>{1000 - xpToNext} / 1000 XP</span>
              <span>to Level {level + 1}</span>
            </div>
            <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-electric-500 via-blue-400 to-purple-500 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${((1000 - xpToNext) / 1000) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left column (plan & charts), Right column (calendar & status) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Daily program card */}
          <div className="glass-card p-6 border-white/5 space-y-4 shadow-xl">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <CheckCircle2 size={20} className="text-electric-400" />
              Today's Speech Plan
            </h2>
            
            <div className="space-y-3">
              {[
                { id: "daily_training", title: "Stamurai Daily Training 🏋️‍♂️", desc: "Guided costal breathing, light contacts, easy onset, and rhythmic pacing.", path: "/tasks" },
                { id: "record_speech", title: "Public Speaking Quest 🎤", desc: "Speak for 2 minutes to practice easy onset and capture live metrics.", path: "/session" },
                { id: "reduce_fillers", title: "Whack-A-Filler game challenge 🎮", desc: "Play Whack-A-Mole to defeat filler words like 'um' and 'like'!", path: "/tasks" }
              ].map((task) => {
                const isDone = completedToday.includes(task.id)
                return (
                  <div
                    key={task.id}
                    className={`glass-card p-4 border transition-all flex items-center justify-between gap-4 ${
                      isDone
                        ? "border-emerald-500/20 bg-emerald-500/5 shadow-inner"
                        : "border-white/5 bg-white/2 hover:bg-white/5"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white">{task.title}</h3>
                        {isDone && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-3xs font-extrabold uppercase border border-emerald-500/30">
                            Done
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{task.desc}</p>
                    </div>
                    {isDone ? (
                      <div className="p-2 text-emerald-400 shrink-0">
                        <CheckCircle2 size={18} />
                      </div>
                    ) : (
                      <button
                        onClick={() => navigate(task.path)}
                        className="p-2 bg-electric-500 hover:bg-electric-600 rounded-lg text-white transition-all active:scale-95 shrink-0"
                        title="Start Exercise"
                      >
                        <Play size={14} className="fill-white" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Charts section */}
          <div className="glass-card p-6 border-white/5 space-y-6 shadow-xl">
            <div className="flex justify-between items-center border-b border-white/5 pb-4 flex-wrap gap-2">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <BarChart2 size={20} className="text-purple-400" />
                  Speech Progress Logs
                </h2>
                <button
                  onClick={() => navigate("/history")}
                  className="text-xs font-bold text-electric-400 hover:text-electric-300 transition-colors uppercase tracking-wider"
                >
                  View History →
                </button>
              </div>
              {/* Tab triggers */}
              <div className="flex gap-1.5 p-1 bg-white/5 border border-white/10 rounded-lg">
                <button
                  onClick={() => setActiveTab("fluency")}
                  className={`px-3 py-1.5 rounded-md text-3xs font-bold transition-all uppercase tracking-wider ${
                    activeTab === "fluency" ? "bg-purple-500/20 text-purple-300" : "text-gray-400 hover:text-white"
                  }`}
                >
                  Fluency Trend
                </button>
                <button
                  onClick={() => setActiveTab("minutes")}
                  className={`px-3 py-1.5 rounded-md text-3xs font-bold transition-all uppercase tracking-wider ${
                    activeTab === "minutes" ? "bg-purple-500/20 text-purple-300" : "text-gray-400 hover:text-white"
                  }`}
                >
                  Daily Mins
                </button>
              </div>
            </div>

            {/* Recharts Container */}
            <div className="h-64 w-full">
              {activeTab === "fluency" ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={fluencyChartData}>
                    <XAxis dataKey="day" stroke="#4b5563" fontSize={11} tickLine={false} />
                    <YAxis stroke="#4b5563" fontSize={11} tickLine={false} domain={[50, 100]} />
                    <Tooltip contentStyle={{ background: "#131314", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 12, color: "#fff" }} />
                    <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4, fill: "#10B981" }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={minutesChartData}>
                    <XAxis dataKey="day" stroke="#4b5563" fontSize={11} tickLine={false} />
                    <YAxis stroke="#4b5563" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#131314", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 12, color: "#fff" }} />
                    <Bar dataKey="mins" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div className="space-y-6">
          
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card p-4 border-white/5 space-y-1 shadow-md bg-white/2">
              <span className="text-3xs font-semibold text-gray-500 uppercase tracking-wider">Mins Practiced</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-white font-mono">{todayMins}</span>
                <span className="text-xs text-gray-400">/ {dailyGoal}m goal</span>
              </div>
              <Clock size={16} className="text-electric-400 mt-2" />
            </div>

            <div className="glass-card p-4 border-white/5 space-y-1 shadow-md bg-white/2">
              <span className="text-3xs font-semibold text-gray-500 uppercase tracking-wider">Quests Completed</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-white font-mono">{completedToday.length}</span>
                <span className="text-xs text-gray-400">today</span>
              </div>
              <CheckCircle2 size={16} className="text-emerald-400 mt-2" />
            </div>
          </div>

          {/* GitHub Streak Heatmap */}
          <div className="glass-card p-6 border-white/5 space-y-4 shadow-xl">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Flame size={16} className="text-amber-500" />
                Practice Heatmap
              </h2>
              <p className="text-gray-500 text-3xs uppercase tracking-wider mt-0.5">Last 28 Days log</p>
            </div>
            
            <div className="flex justify-center p-2 bg-black/20 border border-white/5 rounded-2xl">
              {renderContributionGrid()}
            </div>

            <div className="flex justify-end items-center gap-1.5 text-3xs text-gray-500 font-semibold pr-1">
              <span>Less</span>
              <span className="w-2.5 h-2.5 rounded bg-white/5" />
              <span className="w-2.5 h-2.5 rounded bg-emerald-500/30" />
              <span className="w-2.5 h-2.5 rounded bg-emerald-500/80" />
              <span>More</span>
            </div>
          </div>

          {/* Action CTA Card */}
          <div className="glass-card p-6 border border-electric-500/20 bg-gradient-to-br from-electric-500/20 to-blue-500/5 shadow-xl text-center space-y-4">
            <Mic size={32} className="text-electric-400 mx-auto animate-pulse" />
            <div className="space-y-1">
              <h3 className="font-bold text-white text-base">Ready for Speech Quest?</h3>
              <p className="text-xs text-gray-400 leading-normal">
                Deliver a speech, record yourself, and claim your daily XP rewards!
              </p>
            </div>
            <button
              onClick={() => navigate("/session")}
              className="btn-primary w-full text-xs font-bold py-2.5 flex items-center justify-center gap-1.5 shadow-md shadow-electric-500/20"
            >
              Start Public Speaking Quest
              <ChevronRight size={14} />
            </button>
          </div>

        </div>

      </div>

    </div>
  )
}
