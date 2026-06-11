import { useState, useEffect } from "react"
import { X, Star, Trophy, RotateCcw, ChevronRight } from "lucide-react"

const TONGUE_TWISTERS = [
  "She sells seashells by the seashore.",
  "Peter Piper picked a peck of pickled peppers.",
  "How much wood would a woodchuck chuck if a woodchuck could chuck wood?",
  "Red lorry, yellow lorry, red lorry, yellow lorry.",
  "Betty Botter bought some butter, but the butter was bitter.",
  "Six slippery snails slid slowly seaward.",
  "Unique New York, unique New York, you know you need unique New York.",
  "The sixth sick sheikh's sixth sheep's sick.",
  "I saw Susie sitting in a shoeshine shop.",
  "Fuzzy Wuzzy was a bear, Fuzzy Wuzzy had no hair.",
  "A proper copper coffee pot.",
  "Toy boat, toy boat, toy boat.",
]

export default function TongueTwisterSpeedrun({ onClose, onComplete }) {
  const [phase, setPhase] = useState("intro")
  const [timeLeft, setTimeLeft] = useState(90)
  const [current, setCurrent] = useState(0)
  const [rating, setRating] = useState(0)
  const [scores, setScores] = useState([])
  const [twisters, setTwisters] = useState([])

  const initTwisters = () => {
    const shuffled = [...TONGUE_TWISTERS].sort(() => Math.random() - 0.5)
    setTwisters(shuffled)
  }

  const startGame = () => {
    initTwisters()
    setPhase("playing")
    setTimeLeft(90)
    setCurrent(0)
    setRating(0)
    setScores([])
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

  const submitRating = () => {
    if (rating === 0) return
    setScores((prev) => [...prev, { twister: twisters[current], rating }])
    setRating(0)
    if (current + 1 >= twisters.length) {
      setPhase("results")
    } else {
      setCurrent((c) => c + 1)
    }
  }

  const totalClarity = scores.reduce((s, x) => s + x.rating, 0)
  const avgClarity = scores.length ? (totalClarity / scores.length).toFixed(1) : 0
  const xpEarned = scores.length * 15 + totalClarity * 8

  return (
    <div className="fixed inset-0 z-[100] bg-navy-950/95 backdrop-blur-lg flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
            <span className="text-xl">👅</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Tongue Twister Speedrun</h2>
            <p className="text-xs text-gray-400">Read tongue twisters clearly and quickly!</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {phase === "intro" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in text-center">
            <div className="text-6xl">👅</div>
            <h3 className="text-2xl font-bold text-white">Tongue Twister Speedrun</h3>
            <div className="glass-card p-5 max-w-sm space-y-3">
              <p className="text-gray-300 text-sm">
                Read each tongue twister aloud as <span className="text-orange-400 font-semibold">clearly</span> and <span className="text-amber-400 font-semibold">quickly</span> as you can.
                Rate your clarity 1-3 stars. Get through as many as possible in 90 seconds!
              </p>
            </div>
            <button onClick={startGame} className="btn-primary text-lg px-10">Start Speedrun!</button>
          </div>
        )}

        {phase === "playing" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in max-w-lg w-full" key={current}>
            {/* Stats */}
            <div className="flex items-center justify-between w-full">
              <div className="glass-card px-3 py-1.5">
                <span className="text-sm text-gray-300">#{current + 1}</span>
              </div>
              <div className="glass-card px-4 py-1.5">
                <span className={`font-mono font-bold text-lg ${timeLeft <= 15 ? "text-red-400 animate-pulse" : "text-white"}`}>
                  {timeLeft}s
                </span>
              </div>
              <div className="glass-card px-3 py-1.5 flex items-center gap-1.5">
                <Trophy size={14} className="text-amber-400" />
                <span className="text-white font-bold">{scores.length}</span>
              </div>
            </div>

            {/* Twister */}
            <div className="glass-card p-8 text-center w-full border-2 border-orange-400/20">
              <div className="text-4xl mb-3 animate-bounce-gentle">👅</div>
              <p className="text-xl text-white leading-relaxed font-medium tracking-wide">
                {twisters[current]}
              </p>
            </div>

            <p className="text-sm text-gray-400">Rate your clarity:</p>

            {/* 1-3 Star Rating */}
            <div className="flex items-center gap-3">
              {[1, 2, 3].map((s) => (
                <button
                  key={s}
                  onClick={() => setRating(s)}
                  className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center transition-all duration-200 transform hover:scale-110 active:scale-95
                    ${rating === s
                      ? "bg-amber-400/20 border-amber-400 shadow-lg shadow-amber-400/20"
                      : "bg-white/5 border-white/20 hover:border-white/40"}`}
                >
                  <Star size={24} className={rating === s ? "text-amber-400 fill-amber-400 animate-bounce" : "text-gray-500 hover:text-gray-400"} />
                </button>
              ))}
            </div>
            <div className="flex gap-2 text-xs text-gray-500">
              <span>Rough</span><span>|</span><span>Good</span><span>|</span><span>Perfect</span>
            </div>

            <button
              onClick={submitRating}
              disabled={rating === 0}
              className={`btn-primary flex items-center gap-2 ${rating === 0 ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}

        {phase === "results" && (
          <div className="flex flex-col items-center gap-5 animate-fade-in text-center">
            <div className="text-5xl">{scores.length >= 8 ? "🏆 Legendary Speaker!" : scores.length >= 5 ? "🌟 Master Articulator!" : "💪 Keep Practicing!"}</div>
            <h3 className="text-2xl font-bold text-white">Speedrun Complete!</h3>
            <div className="glass-card p-5 grid grid-cols-3 gap-4 min-w-[300px]">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{scores.length}</p>
                <p className="text-xs text-gray-400">Completed</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-400 font-mono">⭐ {avgClarity}</p>
                <p className="text-xs text-gray-400">Avg Clarity</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-extrabold gradient-text animate-pulse">+{xpEarned}</p>
                <p className="text-xs text-gray-400">XP</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={startGame} className="btn-secondary flex items-center gap-2">
                <RotateCcw size={16} /> Retry
              </button>
              <button onClick={() => { onComplete?.(xpEarned); onClose() }} className="btn-primary">Claim XP</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
