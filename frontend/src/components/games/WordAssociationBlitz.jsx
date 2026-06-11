import { useState, useEffect, useRef, useCallback } from "react"
import { X, Zap, Trophy, RotateCcw } from "lucide-react"

const SEED_WORDS = [
  "Ocean", "Mountain", "Technology", "Freedom", "Music",
  "Fire", "Journey", "Power", "Dream", "Storm",
  "Innovation", "Silence", "Adventure", "Courage", "Light"
]

export default function WordAssociationBlitz({ onClose, onComplete }) {
  const [phase, setPhase] = useState("intro")
  const [seedWord, setSeedWord] = useState("")
  const [timeLeft, setTimeLeft] = useState(30)
  const [words, setWords] = useState([])
  const [input, setInput] = useState("")
  const [totalScore, setTotalScore] = useState(0)
  const [round, setRound] = useState(0)
  const [flash, setFlash] = useState(null)
  const inputRef = useRef(null)

  const pickSeed = useCallback(() => {
    const w = SEED_WORDS[Math.floor(Math.random() * SEED_WORDS.length)]
    setSeedWord(w)
  }, [])

  const startGame = () => {
    setPhase("playing")
    setTimeLeft(30)
    setWords([])
    setInput("")
    setTotalScore(0)
    setRound((r) => r + 1)
    pickSeed()
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  // Timer
  useEffect(() => {
    if (phase !== "playing") return
    const t = setInterval(() => {
      setTimeLeft((p) => {
        if (p <= 1) { setPhase("results"); return 0 }
        return p - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [phase])

  const submitWord = (e) => {
    e.preventDefault()
    const w = input.trim().toLowerCase()
    if (!w || w.length < 2) return
    if (words.some((ww) => ww.word === w)) {
      setFlash("duplicate")
      setTimeout(() => setFlash(null), 500)
      setInput("")
      return
    }
    // Scoring: longer words = more points, bonus for speed
    const lengthBonus = Math.min(w.length, 10)
    const speedBonus = Math.max(0, Math.floor(timeLeft / 5))
    const pts = lengthBonus + speedBonus + 5
    setWords((prev) => [...prev, { word: w, pts }])
    setTotalScore((p) => p + pts)
    setFlash("good")
    setTimeout(() => setFlash(null), 300)
    setInput("")
  }

  const xpEarned = Math.round(totalScore * 0.6)

  return (
    <div className="fixed inset-0 z-[100] bg-navy-950/95 backdrop-blur-lg flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <Zap size={20} className="text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Word Association Blitz</h2>
            <p className="text-xs text-gray-400">Type words associated with the seed word — fast!</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {phase === "intro" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in text-center">
            <div className="text-6xl">💡</div>
            <h3 className="text-2xl font-bold text-white">Word Association Blitz</h3>
            <div className="glass-card p-5 max-w-sm space-y-3">
              <p className="text-gray-300 text-sm">
                A <span className="text-purple-400 font-semibold">seed word</span> appears.
                Type as many related words as you can in <span className="text-amber-400 font-semibold">30 seconds</span>!
              </p>
              <p className="text-xs text-gray-400">Longer words & faster typing = more points</p>
            </div>
            <button onClick={startGame} className="btn-primary text-lg px-10">Start Blitz!</button>
          </div>
        )}

        {phase === "playing" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in w-full max-w-lg">
            {/* Timer + Score */}
            <div className="flex items-center justify-between w-full">
              <div className="glass-card px-3 py-1.5 flex items-center gap-2">
                <Trophy size={14} className="text-amber-400" />
                <span className="text-white font-bold">{totalScore}</span>
              </div>
              <div className="glass-card px-4 py-1.5">
                <span className={`font-mono font-bold text-lg ${timeLeft <= 10 ? "text-red-400 animate-pulse" : "text-white"}`}>
                  {timeLeft}s
                </span>
              </div>
              <div className="glass-card px-3 py-1.5">
                <span className="text-gray-300 text-sm">{words.length} words</span>
              </div>
            </div>

            {/* Seed Word */}
            <div className={`glass-card p-8 text-center w-full border-2 transition-colors duration-200
              ${flash === "good" ? "border-emerald-400/60" : flash === "duplicate" ? "border-red-400/60" : "border-white/10"}`}>
              <p className="text-xs text-gray-400 mb-2">SEED WORD</p>
              <p className="text-4xl font-extrabold gradient-text tracking-wider">{seedWord}</p>
            </div>

            {/* Input */}
            <form onSubmit={submitWord} className="w-full">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type an associated word..."
                className="w-full glass-card px-5 py-3 text-lg text-white placeholder-gray-500
                  border border-white/20 focus:border-electric-400/60 focus:outline-none
                  rounded-xl bg-white/5 transition-colors"
                autoComplete="off"
              />
            </form>

            {/* Words Cloud */}
            <div className="flex flex-wrap gap-2 justify-center max-h-32 overflow-y-auto">
              {words.map((w, i) => (
                <span key={i} className="px-3 py-1 rounded-full bg-electric-500/15 text-electric-300 text-sm border border-electric-400/20 animate-fade-in">
                  {w.word} <span className="text-electric-400/60">+{w.pts}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {phase === "results" && (
          <div className="flex flex-col items-center gap-5 animate-fade-in">
            <div className="text-5xl">{words.length >= 15 ? "🏆" : words.length >= 8 ? "⭐" : "💪"}</div>
            <h3 className="text-2xl font-bold text-white">Time's Up!</h3>
            <div className="glass-card p-6 grid grid-cols-2 gap-4 min-w-[280px]">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{words.length}</p>
                <p className="text-xs text-gray-400">Words</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-400">{totalScore}</p>
                <p className="text-xs text-gray-400">Score</p>
              </div>
              <div className="text-center col-span-2">
                <p className="text-3xl font-extrabold gradient-text">+{xpEarned} XP</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={startGame} className="btn-secondary flex items-center gap-2">
                <RotateCcw size={16} /> Play Again
              </button>
              <button onClick={() => { onComplete?.(xpEarned); onClose() }} className="btn-primary">Claim XP</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
