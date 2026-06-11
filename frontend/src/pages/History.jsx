import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Clock, Trash2, ChevronDown, ChevronUp, TrendingUp, FileText, AlertCircle } from "lucide-react"
import { getHistory, getProgress, deleteSession } from "../services/api"

function ScoreBadge({ score }) {
  if (score == null) return <span className="text-gray-500 text-sm">N/A</span>
  const color = score >= 70 ? "text-emerald-400" : score >= 40 ? "text-amber-400" : "text-red-400"
  return <span className={`font-bold text-lg ${color}`}>{Math.round(score)}</span>
}

export default function History() {
  const navigate = useNavigate()
  const [userName] = useState(() => localStorage.getItem("cs_user") || "")
  const [sessions, setSessions] = useState([])
  const [progress, setProgress] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedId, setExpandedId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    if (!userName) { setLoading(false); return }
    async function fetchAll() {
      try {
        const [hist, prog] = await Promise.all([getHistory(userName), getProgress(userName)])
        setSessions(hist || [])
        setProgress((prog?.progress || []).map((p, i) => ({
          session: `S${i + 1}`,
          score: Math.round(p.overall_score || 0),
          date: p.date ? new Date(p.date).toLocaleDateString() : "",
        })))
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [userName])

  const handleDelete = async (id) => {
    if (!confirm("Delete this session? This cannot be undone.")) return
    setDeletingId(id)
    try {
      await deleteSession(id)
      setSessions((prev) => prev.filter((s) => s.id !== id))
      setProgress((prev) => prev.filter((_, i) => sessions[i]?.id !== id))
    } catch (err) {
      alert("Failed to delete: " + err.message)
    } finally {
      setDeletingId(null)
    }
  }

  const formatDuration = (s) => {
    if (!s) return "N/A"
    const m = Math.floor(s / 60), sec = Math.round(s % 60)
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`
  }

  if (!userName) return (
    <div className="min-h-screen pt-24 flex items-center justify-center px-4">
      <div className="glass-card p-10 text-center max-w-md">
        <AlertCircle size={48} className="text-amber-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">No Profile Found</h2>
        <p className="text-gray-400 text-sm mb-6">Start a session first to build your history.</p>
        <button onClick={() => navigate("/session")} className="btn-primary">Start Session</button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen pt-20 px-4 pb-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Clock size={22} className="text-electric-400 animate-pulse" /> My Adventure Journeys ⏰
            </h1>
            <p className="text-gray-400 text-sm">{userName} — You have completed {sessions.length} quest{sessions.length !== 1 ? "s" : ""}!</p>
          </div>
          <button id="new-session-btn" onClick={() => navigate("/session")} className="btn-primary text-sm px-4 py-2">+ Start New Quest</button>
        </div>

        {/* Progress chart */}
        {progress.length > 1 && (
          <div className="glass-card p-6 mb-6 animate-slide-up">
            <h2 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
              <TrendingUp size={18} className="text-electric-400" /> My Talking Power Graph 📈
            </h2>
            <p className="text-gray-500 text-xs mb-4">Watch your speech score grow over time!</p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={progress}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="session" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: "#1E2761", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} labelStyle={{ color: "#fff" }} />
                <Line type="monotone" dataKey="score" stroke="#4A90D9" strokeWidth={2.5} dot={{ fill: "#4A90D9", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {loading && (
          <div className="text-center py-12">
            <div className="w-10 h-10 border-4 border-electric-500/30 border-t-electric-500 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Loading history...</p>
          </div>
        )}
        {error && <div className="glass-card border border-red-500/30 bg-red-500/10 p-4 text-red-300 rounded-xl mb-4">{error}</div>}

        {!loading && sessions.length === 0 && (
          <div className="glass-card p-12 text-center">
            <FileText size={48} className="text-gray-600 mx-auto mb-4" />
            <h3 className="text-white font-semibold text-lg mb-2">No Quests Finished Yet</h3>
            <p className="text-gray-400 text-sm mb-6">Start a speaking quest to begin your talking adventure!</p>
            <button onClick={() => navigate("/session")} className="btn-primary">Start Your First Quest!</button>
          </div>
        )}

        <div className="space-y-4">
          {sessions.map((s, i) => (
            <div key={s.id} className="glass-card-hover animate-slide-up overflow-hidden" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="p-5 flex items-center justify-between cursor-pointer" onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}>
                <div className="flex items-center gap-5">
                  <div className="text-center min-w-[48px]">
                    <ScoreBadge score={s.overall_score} />
                    <div className="text-gray-500 text-[10px] mt-0.5 uppercase font-bold tracking-wider">Power</div>
                  </div>
                  <div>
                    <div className="text-white font-medium text-sm">
                      {s.started_at ? new Date(s.started_at).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }) : "Unknown date"}
                    </div>
                    <div className="text-gray-500 text-xs flex items-center gap-3 mt-0.5">
                      <span className="flex items-center gap-1"><Clock size={11} />{formatDuration(s.duration_seconds)}</span>
                      <span>Quest #{s.id}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    id={`view-report-${s.id}`}
                    onClick={(e) => { e.stopPropagation(); navigate(`/report/${s.id}`) }}
                    className="text-electric-400 hover:text-electric-300 text-xs font-medium flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-electric-500/10 transition-colors"
                  >
                    <FileText size={13} /> Report
                  </button>
                  <button
                    id={`delete-session-${s.id}`}
                    onClick={(e) => { e.stopPropagation(); handleDelete(s.id) }}
                    disabled={deletingId === s.id}
                    className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                  >
                    {deletingId === s.id
                      ? <span className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin block" />
                      : <Trash2 size={15} />
                    }
                  </button>
                  {expandedId === s.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </div>
              </div>
              {expandedId === s.id && (
                <div className="px-5 pb-5 border-t border-white/5 pt-4 animate-fade-in">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div className="glass-card p-3 text-center">
                      <div className="text-electric-400 font-bold text-lg">{s.overall_score != null ? Math.round(s.overall_score) : "N/A"}</div>
                      <div className="text-gray-500 text-xs">Total Power ⚡</div>
                    </div>
                    <div className="glass-card p-3 text-center">
                      <div className="text-white font-bold text-lg">{formatDuration(s.duration_seconds)}</div>
                      <div className="text-gray-500 text-xs">Quest Time ⏱️</div>
                    </div>
                    <div className="glass-card p-3 text-center">
                      <div className="text-white font-bold text-lg">{s.id}</div>
                      <div className="text-gray-500 text-xs">Quest ID 🆔</div>
                    </div>
                    <div className="glass-card p-3 text-center">
                      <div className="text-white font-bold text-xs">{s.ended_at ? new Date(s.ended_at).toLocaleTimeString() : "In progress"}</div>
                      <div className="text-gray-500 text-xs">Completed At ⏰</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
