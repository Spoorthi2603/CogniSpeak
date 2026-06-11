import { useNavigate } from "react-router-dom"
import { Mic, TrendingUp, Clock, Star } from "lucide-react"

export default function Dashboard({ sessions = [], userName = "" }) {
  const navigate = useNavigate()
  const completed = sessions.filter((s) => s.overall_score != null)
  const avgScore = completed.length > 0
    ? Math.round(completed.reduce((a, s) => a + s.overall_score, 0) / completed.length)
    : null
  const best = completed.length > 0 ? Math.round(Math.max(...completed.map((s) => s.overall_score))) : null
  const totalTime = Math.round(sessions.reduce((a, s) => a + (s.duration_seconds || 0), 0) / 60)

  const stats = [
    { label: "Sessions", value: sessions.length, icon: Mic, color: "text-electric-400" },
    { label: "Avg Score", value: avgScore ?? "--", icon: TrendingUp, color: "text-emerald-400" },
    { label: "Best Score", value: best ?? "--", icon: Star, color: "text-amber-400" },
    { label: "Total (min)", value: totalTime, icon: Clock, color: "text-purple-400" },
  ]

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-white font-bold text-lg">Welcome back, {userName}!</h2>
          <p className="text-gray-400 text-sm">Here is your speaking overview</p>
        </div>
        <button id="dashboard-new-session" onClick={() => navigate("/session")} className="btn-primary text-sm px-4 py-2 flex items-center gap-2">
          <Mic size={15} /> New Session
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card p-4 text-center">
            <Icon size={20} className={`${color} mx-auto mb-2`} />
            <div className="text-white font-bold text-2xl">{value}</div>
            <div className="text-gray-500 text-xs mt-1">{label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
