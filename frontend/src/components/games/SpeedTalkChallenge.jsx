import { useState, useEffect } from "react"
import { X, Zap, Trophy, RotateCcw, Timer, ChevronRight } from "lucide-react"

const PASSAGES = [
  { text: "The ability to speak confidently in public is one of the most valuable skills a person can develop. It opens doors to leadership opportunities and personal growth.", target: 140 },
  { text: "Great speakers understand that pauses are powerful. A well-timed silence can emphasize a point more effectively than any word ever could.", target: 130 },
  { text: "Body language communicates more than words alone. Standing tall with open gestures signals confidence and draws your audience closer to your message.", target: 135 },
  { text: "Practice does not make perfect. Practice makes permanent. The key is to practice deliberately with focused attention on specific areas of improvement.", target: 140 },
  { text: "Stories connect us. When you weave a personal narrative into your speech, you transform abstract ideas into vivid experiences that resonate with listeners.", target: 130 },
]

export default function SpeedTalkChallenge({ onClose, onComplete }) {
  const [phase, setPhase] = useState("intro") // intro | reading | feedback | results
  const [round, setRound] = useState(0)
  const [startTime, setStartTime] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const [scores, setScores] = useState([])
  const [isRunning, setIsRunning] = useState(false)

  const currentPassage = PASSAGES[round]

  // Timer
  useEffect(() => {
    if (!isRunning) return
    const t = setInterval(() => setElapsed(Date.now() - startTime), 50)
    return () => clearInterval(t)
  }, [isRunning, startTime])

  const startReading = () => {
    setPhase("reading")
    setStartTime(Date.now())
    setIsRunning(true)
    setElapsed(0)
  }

  const finishReading = () => {
    setIsRunning(false)
    const secs = (Date.now() - startTime) / 1000
    const wordCount = currentPassage.text.split(" ").length
    const wpm = Math.round((wordCount / secs) * 60)
    const target = currentPassage.target
    let rating, color, emoji
    if (wpm < target - 30) { rating = "Too Slow"; color = "text-amber-400"; emoji = "🐢" }
    else if (wpm > target + 30) { rating = "Too Fast"; color = "text-red-400"; emoji = "💨" }
    else { rating = "Perfect Pace!"; color = "text-emerald-400"; emoji = "✅" }

    setScores((prev) => [...prev, { wpm, target, rating, color, emoji, secs: secs.toFixed(1) }])
    setPhase("feedback")
  }

  const nextRound = () => {
    if (round + 1 >= PASSAGES.length) {
      setPhase("results")
    } else {
      setRound((r) => r + 1)
      setPhase("reading")
      setStartTime(Date.now())
      setIsRunning(true)
      setElapsed(0)
    }
  }

  const totalXP = scores.reduce((sum, s) => sum + (s.rating === "Perfect Pace!" ? 40 : 15), 0)

  return (
    <div className="fixed inset-0 z-[100] bg-navy-950/95 backdrop-blur-lg flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
            <Timer size={20} className="text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Speed Talk Challenge</h2>
            <p className="text-xs text-gray-400">Read at the perfect pace — not too fast, not too slow!</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {phase === "intro" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in max-w-lg text-center">
            <div className="text-6xl">🎙️</div>
            <h3 className="text-2xl font-bold text-white">Speed Talk</h3>
            <div className="glass-card p-5 space-y-3">
              <p className="text-gray-300 text-sm">
                Read each passage aloud at a <span className="text-electric-400 font-semibold">natural, conversational pace</span>.<br />
                Hit "Done" when you finish. We'll calculate your WPM!
              </p>
              <div className="flex justify-center gap-4 text-sm text-gray-400">
                <span>📝 5 rounds</span>
                <span>🎯 ~130-140 WPM target</span>
              </div>
            </div>
            <button onClick={startReading} className="btn-primary text-lg px-10">Start</button>
          </div>
        )}

        {phase === "reading" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">Round {round + 1} / {PASSAGES.length}</span>
              <div className="glass-card px-3 py-1 border-electric-500/30">
                <span className="font-mono text-lg text-electric-400 font-bold">
                  {(elapsed / 1000).toFixed(1)}s
                </span>
              </div>
            </div>
            <div className="glass-card p-8 text-center">
              <p className="text-xl text-white leading-relaxed font-medium tracking-wide">{currentPassage.text}</p>
            </div>
            <button onClick={finishReading} className="btn-primary text-lg px-10 flex items-center gap-2">
              <Zap size={18} /> Done Reading!
            </button>
          </div>
        )}

        {phase === "feedback" && (
          <div className="flex flex-col items-center gap-5 animate-fade-in">
            <div className="text-5xl">{scores[scores.length - 1].emoji}</div>
            <h3 className={`text-3xl font-extrabold ${scores[scores.length - 1].color}`}>
              {scores[scores.length - 1].rating}
            </h3>
            <div className="glass-card p-5 grid grid-cols-3 gap-4 min-w-[300px]">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{scores[scores.length - 1].wpm}</p>
                <p className="text-xs text-gray-400">Your WPM</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-electric-400">{scores[scores.length - 1].target}</p>
                <p className="text-xs text-gray-400">Target WPM</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-300">{scores[scores.length - 1].secs}s</p>
                <p className="text-xs text-gray-400">Time</p>
              </div>
            </div>
            <button onClick={nextRound} className="btn-primary flex items-center gap-2">
              {round + 1 >= PASSAGES.length ? "See Results" : "Next Round"} <ChevronRight size={16} />
            </button>
          </div>
        )}

        {phase === "results" && (
          <div className="flex flex-col items-center gap-5 animate-fade-in">
            <div className="text-5xl">🏆</div>
            <h3 className="text-2xl font-bold text-white">Challenge Complete!</h3>
            <div className="glass-card p-5 space-y-3 min-w-[320px]">
              {scores.map((s, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Round {i + 1}</span>
                  <span className="text-white font-mono">{s.wpm} WPM</span>
                  <span className={`font-semibold ${s.color}`}>{s.emoji} {s.rating}</span>
                </div>
              ))}
              <hr className="border-white/10 my-2" />
              <div className="text-center">
                <p className="text-3xl font-extrabold gradient-text">+{totalXP} XP</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setRound(0); setScores([]); setPhase("intro") }} className="btn-secondary flex items-center gap-2">
                <RotateCcw size={16} /> Retry
              </button>
              <button onClick={() => { onComplete?.(totalXP); onClose() }} className="btn-primary">Claim XP</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
