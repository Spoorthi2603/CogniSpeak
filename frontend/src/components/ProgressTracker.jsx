import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { TrendingUp } from "lucide-react"

export default function ProgressTracker({ progress = [] }) {
  if (progress.length < 2) return (
    <div className="glass-card p-8 text-center text-gray-500 text-sm">
      <TrendingUp size={32} className="mx-auto mb-2 opacity-20" />
      Complete at least 2 sessions to see your progress trend.
    </div>
  )
  const chartData = progress.map((p, i) => ({
    session: `S${i + 1}`,
    score: Math.round(p.overall_score || 0),
    date: p.date ? new Date(p.date).toLocaleDateString() : "",
  }))
  return (
    <div className="glass-card p-6">
      <h2 className="text-white font-semibold mb-1 flex items-center gap-2">
        <TrendingUp size={18} className="text-electric-400" /> Progress Over Time
      </h2>
      <p className="text-gray-500 text-xs mb-4">Overall score per session</p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="session" tick={{ fill: "#9ca3af", fontSize: 11 }} />
          <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} domain={[0, 100]} />
          <Tooltip contentStyle={{ background: "#1E2761", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} labelStyle={{ color: "#fff" }} />
          <Legend wrapperStyle={{ color: "#9ca3af" }} />
          <Line type="monotone" dataKey="score" name="Score" stroke="#4A90D9" strokeWidth={2.5} dot={{ fill: "#4A90D9", r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
