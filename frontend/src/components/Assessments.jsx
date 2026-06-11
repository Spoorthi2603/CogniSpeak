import { useState, useEffect, useCallback } from "react"
import { Star, Timer, ChevronRight, Trophy, Play, X, RotateCcw } from "lucide-react"
import { useXP } from "./XPToast"
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts"

const ASSESSMENTS = [
  {
    id: "elevator-pitch",
    name: "Elevator Pitch",
    emoji: "🛗",
    duration: 60,
    color: "from-electric-400/20 to-blue-500/20",
    border: "border-electric-400/30",
    instructions: "Deliver a 60-second pitch about yourself, a product, or an idea. Focus on clarity, enthusiasm, and a strong hook.",
    tips: ["Start with a hook", "State your value proposition", "End with a call to action"],
    xpBase: 80,
  },
  {
    id: "impromptu-speech",
    name: "Impromptu Speech",
    emoji: "🎲",
    duration: 120,
    color: "from-purple-400/20 to-pink-500/20",
    border: "border-purple-400/30",
    instructions: "Speak for 2 minutes on a random topic. Structure your thoughts quickly: intro, 2-3 points, conclusion.",
    tips: ["Take a breath before starting", "Use the PREP method", "Summarize at the end"],
    xpBase: 100,
    topics: ["Why curiosity matters", "The best advice I ever received", "How technology shapes relationships", "A skill everyone should learn"],
  },
  {
    id: "storytelling",
    name: "Storytelling",
    emoji: "📖",
    duration: 180,
    color: "from-amber-400/20 to-orange-500/20",
    border: "border-amber-400/30",
    instructions: "Tell a 3-minute personal story. Use vivid details, emotional arc, and a clear takeaway message.",
    tips: ["Set the scene vividly", "Build tension", "Deliver a meaningful punchline"],
    xpBase: 120,
  },
  {
    id: "debate-stance",
    name: "Debate Stance",
    emoji: "⚖️",
    duration: 90,
    color: "from-emerald-400/20 to-teal-500/20",
    border: "border-emerald-400/30",
    instructions: "Pick a side on a topic and argue it for 90 seconds. Be persuasive, use evidence, and address counterarguments.",
    tips: ["State your position clearly", "Provide 2-3 supporting points", "Anticipate objections"],
    xpBase: 90,
    topics: ["Remote work is better than office work", "Social media does more harm than good", "AI will create more jobs than it replaces"],
  },
  {
    id: "presentation-intro",
    name: "Presentation Opening",
    emoji: "🎯",
    duration: 45,
    color: "from-rose-400/20 to-red-500/20",
    border: "border-rose-400/30",
    instructions: "Deliver a 45-second opening for a presentation. Grab attention immediately and set up what's coming.",
    tips: ["Start with a question or statistic", "Establish credibility", "Preview your key points"],
    xpBase: 70,
  },
]

function AssessmentModal({ assessment, onClose, onComplete }) {
  const [phase, setPhase] = useState("prep") // prep | countdown | speaking | rating | done
  const [countdown, setCountdown] = useState(3)
  const [timeLeft, setTimeLeft] = useState(assessment.duration)
  const [rating, setRating] = useState(0)
  const [topic, setTopic] = useState("")
  const showXP = useXP()

  // Pick topic if available
  useEffect(() => {
    if (assessment.topics) {
      setTopic(assessment.topics[Math.floor(Math.random() * assessment.topics.length)])
    }
  }, [assessment])

  const startCountdown = () => {
    setPhase("countdown")
    setCountdown(3)
  }

  useEffect(() => {
    if (phase !== "countdown") return
    if (countdown <= 0) { setPhase("speaking"); setTimeLeft(assessment.duration); return }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, countdown, assessment.duration])

  useEffect(() => {
    if (phase !== "speaking") return
    if (timeLeft <= 0) { setPhase("rating"); return }
    const t = setInterval(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [phase, timeLeft])

  const submitRating = () => {
    if (rating === 0) return
    const xp = Math.round(assessment.xpBase * (rating / 5) * 1.2)
    // Save history
    try {
      const key = `cogni_assessment_${assessment.id}`
      const hist = JSON.parse(localStorage.getItem(key) || "[]")
      hist.push({ rating, xp, date: new Date().toISOString() })
      localStorage.setItem(key, JSON.stringify(hist.slice(-20)))
    } catch {}
    setPhase("done")
    showXP?.(xp, assessment.name)
    onComplete?.(xp)
  }

  const xp = Math.round(assessment.xpBase * (rating / 5) * 1.2)
  const progress = 1 - timeLeft / assessment.duration
  const circumference = 2 * Math.PI * 54

  return (
    <div className="fixed inset-0 z-[100] bg-navy-950/95 backdrop-blur-lg flex flex-col animate-fade-in">
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{assessment.emoji}</span>
          <h2 className="text-lg font-bold text-white">{assessment.name}</h2>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {phase === "prep" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in max-w-md text-center">
            <div className="text-5xl">{assessment.emoji}</div>
            <h3 className="text-xl font-bold text-white">{assessment.name}</h3>
            <div className="glass-card p-5 space-y-3">
              <p className="text-gray-300 text-sm">{assessment.instructions}</p>
              {topic && (
                <div className="mt-3 px-4 py-2 rounded-xl bg-electric-500/15 border border-electric-400/30">
                  <p className="text-xs text-gray-400 mb-1">YOUR TOPIC</p>
                  <p className="text-electric-300 font-semibold">{topic}</p>
                </div>
              )}
              <div className="space-y-1 mt-3">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Tips</p>
                {assessment.tips.map((tip, i) => (
                  <p key={i} className="text-xs text-gray-400">💡 {tip}</p>
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-400">⏱️ {assessment.duration} seconds</p>
            <button onClick={startCountdown} className="btn-primary text-lg px-10 flex items-center gap-2">
              <Play size={18} /> Start Assessment
            </button>
          </div>
        )}

        {phase === "countdown" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in">
            <div className="w-28 h-28 rounded-full border-4 border-electric-400/60 flex items-center justify-center">
              <span className="text-5xl font-extrabold text-electric-400 animate-pulse">{countdown}</span>
            </div>
            <p className="text-gray-400 text-sm">Get ready to speak!</p>
          </div>
        )}

        {phase === "speaking" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in">
            {/* Circular Timer */}
            <div className="relative w-40 h-40">
              <svg className="w-40 h-40 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                <circle
                  cx="60" cy="60" r="54" fill="none"
                  stroke={timeLeft <= 10 ? "#f87171" : "#4A90D9"}
                  strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - progress)}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-4xl font-extrabold font-mono ${timeLeft <= 10 ? "text-red-400 animate-pulse" : "text-white"}`}>
                  {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
                </span>
                <span className="text-xs text-gray-500 mt-1">remaining</span>
              </div>
            </div>

            {/* Audio Visualizer */}
            <div className="flex items-center gap-1">
              {[...Array(9)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-electric-400 rounded-full"
                  style={{
                    animation: `barPulse ${0.3 + Math.random() * 0.4}s ease-in-out infinite alternate`,
                    animationDelay: `${i * 0.06}s`,
                  }}
                />
              ))}
            </div>
            <p className="text-sm text-gray-400">🔴 Recording... speak now</p>

            <button onClick={() => setPhase("rating")} className="btn-secondary text-sm">
              Finish Early
            </button>
          </div>
        )}

        {phase === "rating" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in">
            <div className="text-5xl">🎬</div>
            <h3 className="text-xl font-bold text-white">Rate Your Performance</h3>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} onClick={() => setRating(s)} className="transition-transform hover:scale-125">
                  <Star size={36} className={s <= rating
                    ? "text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                    : "text-gray-600 hover:text-gray-400"} />
                </button>
              ))}
            </div>
            {rating > 0 && <p className="text-sm text-electric-400 animate-fade-in">+{xp} XP</p>}
            <button
              onClick={submitRating}
              disabled={rating === 0}
              className={`btn-primary ${rating === 0 ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              Submit Rating
            </button>
          </div>
        )}

        {phase === "done" && (
          <div className="flex flex-col items-center gap-5 animate-fade-in">
            <div className="text-5xl">✅</div>
            <h3 className="text-2xl font-bold text-white">Assessment Complete!</h3>
            <div className="glass-card p-5 min-w-[250px] text-center">
              <p className="text-3xl font-extrabold gradient-text">+{xp} XP</p>
              <p className="text-sm text-gray-400 mt-1">Rating: {"⭐".repeat(rating)}</p>
            </div>
            <button onClick={onClose} className="btn-primary">Done</button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes barPulse {
          0% { height: 8px; }
          100% { height: 28px; }
        }
      `}</style>
    </div>
  )
}

export default function Assessments({ onActivityComplete }) {
  const [active, setActive] = useState(null)

  const USER_NAME = localStorage.getItem("cs_user") || "default_user"
  const API_BASE = `http://${window.location.hostname}:8000/api/tasks`

  const getHistory = (id) => {
    try {
      return JSON.parse(localStorage.getItem(`cogni_assessment_${id}`) || "[]")
    } catch { return [] }
  }

  const handleComplete = async (assessmentId, xp) => {
    try {
      await fetch(`${API_BASE}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_name: USER_NAME, task_id: `assessment_${assessmentId}`, xp_earned: xp }),
      })
      onActivityComplete?.()
    } catch (err) {
      console.error("Failed to sync assessment completion to backend:", err)
    }
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ASSESSMENTS.map((a) => {
          const history = getHistory(a.id)
          const lastRating = history.length ? history[history.length - 1].rating : null
          const sparkData = history.slice(-10).map((h, i) => ({ x: i, y: h.rating }))

          return (
            <button
              key={a.id}
              onClick={() => setActive(a)}
              className={`glass-card-hover p-5 text-left border ${a.border}
                bg-gradient-to-br ${a.color} group cursor-pointer`}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="text-3xl group-hover:scale-110 transition-transform">{a.emoji}</div>
                <div className="flex-1">
                  <h4 className="font-bold text-white text-sm">{a.name}</h4>
                  <p className="text-xs text-gray-400 mt-0.5">{a.duration}s · {a.xpBase} XP max</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                {history.length > 0 ? (
                  <>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <span>Last: {"⭐".repeat(lastRating)}</span>
                      <span>· {history.length} attempts</span>
                    </div>
                    {sparkData.length >= 3 && (
                      <div className="w-16 h-6">
                        <ResponsiveContainer>
                          <LineChart data={sparkData}>
                            <Line type="monotone" dataKey="y" stroke="#4A90D9" strokeWidth={1.5} dot={false} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </>
                ) : (
                  <span className="text-xs text-electric-400/70">Not attempted yet →</span>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {active && (
        <AssessmentModal
          assessment={active}
          onClose={() => setActive(null)}
          onComplete={(xp) => handleComplete(active.id, xp)}
        />
      )}
    </div>
  )
}
