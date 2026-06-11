import { useState } from "react"
import { X, Star, ChevronRight, RotateCcw } from "lucide-react"

const EMOTIONS = ["Joy", "Anger", "Surprise", "Sadness", "Fear", "Confidence", "Sarcasm", "Excitement"]
const SENTENCES = [
  "I can't believe this is actually happening right now.",
  "Today is going to be a truly remarkable day.",
  "Well, that certainly wasn't what I expected to find here.",
  "I've been waiting for this moment my entire life.",
  "The results just came in and everything has changed.",
  "Somebody needs to take responsibility for this situation.",
  "I never thought I would see something quite like this.",
  "This is the beginning of something entirely new.",
]

function StarRating({ value, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          className="transition-all duration-150 transform hover:scale-125"
        >
          <Star
            size={28}
            className={s <= value
              ? "text-amber-400 fill-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]"
              : "text-gray-600 hover:text-gray-400"}
          />
        </button>
      ))}
    </div>
  )
}

export default function EmotionDelivery({ onClose, onComplete }) {
  const [phase, setPhase] = useState("intro")
  const [round, setRound] = useState(0)
  const [rating, setRating] = useState(0)
  const [scores, setScores] = useState([])

  const emotion = EMOTIONS[round % EMOTIONS.length]
  const sentence = SENTENCES[round % SENTENCES.length]

  const startGame = () => {
    setPhase("deliver")
    setRound(0)
    setScores([])
    setRating(0)
  }

  const submitRating = () => {
    if (rating === 0) return
    setScores((prev) => [...prev, { emotion, rating }])
    setRating(0)
    if (round + 1 >= 8) {
      setPhase("results")
    } else {
      setRound((r) => r + 1)
    }
  }

  const avgRating = scores.length ? (scores.reduce((s, x) => s + x.rating, 0) / scores.length).toFixed(1) : 0
  const xpEarned = scores.reduce((s, x) => s + x.rating * 12, 0)

  const emotionColors = {
    Joy: "from-amber-400 to-yellow-300",
    Anger: "from-red-500 to-orange-400",
    Surprise: "from-purple-400 to-pink-400",
    Sadness: "from-blue-400 to-indigo-400",
    Fear: "from-gray-400 to-slate-500",
    Confidence: "from-emerald-400 to-teal-400",
    Sarcasm: "from-pink-400 to-rose-400",
    Excitement: "from-electric-400 to-cyan-300",
  }

  return (
    <div className="fixed inset-0 z-[100] bg-navy-950/95 backdrop-blur-lg flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center">
            <span className="text-xl">🎭</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Emotion Delivery</h2>
            <p className="text-xs text-gray-400">Read sentences in different emotional tones</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {phase === "intro" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in text-center">
            <div className="text-6xl">🎭</div>
            <h3 className="text-2xl font-bold text-white">Emotion Delivery</h3>
            <div className="glass-card p-5 max-w-sm space-y-3">
              <p className="text-gray-300 text-sm">
                Read each sentence in the <span className="text-pink-400 font-semibold">specified emotion</span>.<br />
                Rate how well you delivered it. Be honest!
              </p>
              <div className="flex justify-center gap-4 text-sm text-gray-400">
                <span>🎭 8 rounds</span>
                <span>⭐ Self-rated</span>
              </div>
            </div>
            <button onClick={startGame} className="btn-primary text-lg px-10">Begin</button>
          </div>
        )}

        {phase === "deliver" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in max-w-lg w-full" key={round}>
            <span className="text-sm text-gray-400">Round {round + 1} / 8</span>

            {/* Emotion Badge */}
            <div className={`px-6 py-3 rounded-2xl bg-gradient-to-r ${emotionColors[emotion] || "from-electric-400 to-blue-300"} shadow-lg`}>
              <span className="text-xl font-extrabold text-navy-950 tracking-wide">{emotion.toUpperCase()}</span>
            </div>

            {/* Sentence */}
            <div className="glass-card p-8 text-center w-full">
              <p className="text-lg text-white leading-relaxed font-medium">"{sentence}"</p>
            </div>

            <p className="text-sm text-gray-400">Read it aloud with <span className="text-white font-semibold">{emotion}</span>, then rate yourself:</p>

            <StarRating value={rating} onChange={setRating} />

            <button
              onClick={submitRating}
              disabled={rating === 0}
              className={`btn-primary flex items-center gap-2 ${rating === 0 ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              {round + 1 >= 8 ? "Finish" : "Next"} <ChevronRight size={16} />
            </button>
          </div>
        )}

        {phase === "results" && (
          <div className="flex flex-col items-center gap-5 animate-fade-in">
            <div className="text-5xl">🌟</div>
            <h3 className="text-2xl font-bold text-white">Performance Review</h3>
            <div className="glass-card p-5 space-y-2 min-w-[300px] max-h-48 overflow-y-auto">
              {scores.map((s, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">{s.emotion}</span>
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} size={12} className={j < s.rating ? "text-amber-400 fill-amber-400" : "text-gray-700"} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="glass-card p-4 grid grid-cols-2 gap-4 min-w-[280px]">
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-400">⭐ {avgRating}</p>
                <p className="text-xs text-gray-400">Avg Rating</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-extrabold gradient-text">+{xpEarned} XP</p>
                <p className="text-xs text-gray-400">Earned</p>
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
