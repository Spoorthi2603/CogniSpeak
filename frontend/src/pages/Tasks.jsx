import { useState, useEffect, useCallback } from "react"
import { ListChecks, Trophy, Gamepad2, Sparkles, TrendingUp } from "lucide-react"
import DailyTasks from "../components/DailyTasks"
import Assessments from "../components/Assessments"
import SpeechGames from "../components/SpeechGames"

const API_BASE = `http://${window.location.hostname}:8000/api/tasks`

const TABS = [
  { id: "daily", label: "Daily Tasks", icon: ListChecks, emoji: "📋" },
  { id: "assessments", label: "Assessments", icon: Trophy, emoji: "🎯" },
  { id: "games", label: "Speech Games", icon: Gamepad2, emoji: "🎮" },
]

function LevelBar({ totalXP, level, xpToNext }) {
  const xpInLevel = 1000 - xpToNext
  const pct = (xpInLevel / 1000) * 100
  const levelTitles = ["Speech Scout 🎖️", "Word Wizard 🧙", "Confidence Knight 🛡️", "Sentence Superhero 🦸", "Oratory Overlord 👑", "Star Presenter 🌟", "Legendary Talker 🏆"]
  const title = levelTitles[Math.min(level, levelTitles.length - 1)]

  return (
    <div className="glass-card p-5 border border-electric-400/20 bg-gradient-to-r from-electric-500/5 via-transparent to-blue-500/5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-electric-500/30 to-blue-600/30 flex items-center justify-center border border-electric-400/30">
            <span className="text-xl font-extrabold text-electric-400">{level}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-lg">Level {level}</h3>
              <span className="px-2 py-0.5 rounded-full bg-electric-500/15 text-electric-300 text-xs font-semibold border border-electric-400/30">
                {title}
              </span>
            </div>
            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
              <Sparkles size={12} className="text-electric-400" />
              {totalXP.toLocaleString()} total XP
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-300 font-mono font-bold">{xpInLevel} / 1,000 XP</p>
          <p className="text-xs text-gray-500 font-medium">to level up!</p>
        </div>
      </div>
      <div className="h-3 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-electric-500 via-blue-400 to-electric-300 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(74,144,217,0.5)]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default function Tasks() {
  const [activeTab, setActiveTab] = useState("daily")
  const [levelData, setLevelData] = useState({ totalXP: 0, level: 0, xpToNext: 1000 })
  const USER_NAME = localStorage.getItem("cs_user") || "default_user"

  const fetchLevel = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/streak/${USER_NAME}`)
      if (res.ok) {
        const data = await res.json()
        setLevelData({
          totalXP: data.total_xp || 0,
          level: data.level || 0,
          xpToNext: data.xp_to_next || 1000,
        })
      }
    } catch {
      // Fallback: calculate from localStorage
      const saved = JSON.parse(localStorage.getItem("cogni_daily_completed") || "[]")
      const xp = saved.reduce((s, x) => s + (x.xp || 0), 0)
      setLevelData({ totalXP: xp, level: Math.floor(xp / 1000), xpToNext: 1000 - (xp % 1000) })
    }
  }, [USER_NAME])

  useEffect(() => {
    fetchLevel()
    // Refresh periodically (to catch XP gains from games/assessments)
    const interval = setInterval(fetchLevel, 10000)
    return () => clearInterval(interval)
  }, [fetchLevel])

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pt-24 space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-500/20 to-purple-500/20 flex items-center justify-center">
          <TrendingUp size={20} className="text-electric-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Speaking Quests & Games 🎮</h1>
          <p className="text-sm text-gray-400">Complete daily quests, mini-challenges, and games to earn XP and level up!</p>
        </div>
      </div>

      {/* Level Bar */}
      <LevelBar {...levelData} />

      {/* Tabs */}
      <div className="flex gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10">
        {TABS.map(({ id, label, icon: Icon, emoji }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
              ${activeTab === id
                ? "bg-electric-500/20 text-electric-300 border border-electric-400/30 shadow-lg shadow-electric-500/10"
                : "text-gray-400 hover:text-white hover:bg-white/5"}`}
          >
            <span className="hidden sm:inline text-base">{emoji}</span>
            <Icon size={16} />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in" key={activeTab}>
        {activeTab === "daily" && <DailyTasks onActivityComplete={fetchLevel} />}
        {activeTab === "assessments" && <Assessments onActivityComplete={fetchLevel} />}
        {activeTab === "games" && <SpeechGames onActivityComplete={fetchLevel} />}
      </div>
    </div>
  )
}
