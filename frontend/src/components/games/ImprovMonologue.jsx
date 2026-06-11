import { useState, useEffect, useCallback } from "react"
import { X, Star, RotateCcw, Play } from "lucide-react"

const SCENARIOS = [
  { persona: "Pirate Captain", emoji: "🏴‍☠️", prompt: "You just found a treasure map, but it leads to your ex-partner's house. Explain to your crew what you plan to do." },
  { persona: "Astronaut", emoji: "🚀", prompt: "You've landed on Mars and the first thing you see is a drive-through restaurant. Describe this moment to mission control." },
  { persona: "Medieval Knight", emoji: "⚔️", prompt: "You've been asked to slay a dragon, but the dragon has started a book club you actually enjoy. Argue your case to the king." },
  { persona: "Chef", emoji: "👨‍🍳", prompt: "You're on a cooking show and you accidentally set the kitchen on fire, but the judges love the smoky flavor. Give your acceptance speech." },
  { persona: "Detective", emoji: "🕵️", prompt: "You've solved the mystery but it turns out the culprit is your own cat. Present your findings to the police department." },
  { persona: "Time Traveler", emoji: "⏰", prompt: "You went back to 1995 to warn people about social media. Explain Instagram to medieval peasants." },
  { persona: "Superhero", emoji: "🦸", prompt: "Your superpower is making people yawn. Convince the Avengers you're a valuable team member." },
  { persona: "Robot", emoji: "🤖", prompt: "You're a robot applying for a human job. Explain why you're perfect for the role of 'professional hugger'." },
]

export default function ImprovMonologue({ onClose, onComplete }) {
  const [phase, setPhase] = useState("intro")
  const [scenario, setScenario] = useState(null)
  const [countdown, setCountdown] = useState(5)
  const [speakTime, setSpeakTime] = useState(60)
  const [ratings, setRatings] = useState({ humor: 0, clarity: 0, confidence: 0 })

  const pickScenario = useCallback(() => {
    const s = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)]
    setScenario(s)
  }, [])

  const startCountdown = () => {
    pickScenario()
    setPhase("countdown")
    setCountdown(5)
  }

  // Countdown
  useEffect(() => {
    if (phase !== "countdown") return
    if (countdown <= 0) {
      setPhase("speaking")
      setSpeakTime(60)
      return
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, countdown])

  // Speaking timer
  useEffect(() => {
    if (phase !== "speaking") return
    if (speakTime <= 0) {
      setPhase("rating")
      return
    }
    const t = setInterval(() => setSpeakTime((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [phase, speakTime])

  const setRate = (key, val) => setRatings((prev) => ({ ...prev, [key]: val }))

  const canSubmit = ratings.humor > 0 && ratings.clarity > 0 && ratings.confidence > 0
  const xpEarned = (ratings.humor + ratings.clarity + ratings.confidence) * 15

  const RatingRow = ({ label, emoji, rKey }) => (
    <div className="flex items-center justify-between">
      <span className="text-gray-300 text-sm">{emoji} {label}</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((s) => (
          <button key={s} onClick={() => setRate(rKey, s)} className="transition-transform hover:scale-125">
            <Star size={20} className={s <= ratings[rKey] ? "text-amber-400 fill-amber-400" : "text-gray-600"} />
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div className="fixed inset-0 z-[100] bg-navy-950/95 backdrop-blur-lg flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
            <span className="text-xl">🎤</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Improv Monologue</h2>
            <p className="text-xs text-gray-400">Get a wild prompt and talk for 60 seconds!</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {phase === "intro" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in text-center">
            <div className="text-6xl">🎤</div>
            <h3 className="text-2xl font-bold text-white">Improv Monologue</h3>
            <div className="glass-card p-5 max-w-sm space-y-3">
              <p className="text-gray-300 text-sm">
                You'll get a <span className="text-cyan-400 font-semibold">random character</span> and a
                <span className="text-amber-400 font-semibold"> wild scenario</span>. After a 5-second
                countdown, speak for <span className="text-white font-bold">60 seconds</span>!
              </p>
              <p className="text-xs text-gray-400">Be creative, funny, and confident.</p>
            </div>
            <button onClick={startCountdown} className="btn-primary text-lg px-10 flex items-center gap-2">
              <Play size={18} /> Roll Scenario
            </button>
          </div>
        )}

        {phase === "countdown" && scenario && (
          <div className="flex flex-col items-center gap-8 animate-fade-in text-center">
            <div className="text-5xl">{scenario.emoji}</div>
            <h3 className="text-xl font-bold text-white">You are a <span className="gradient-text">{scenario.persona}</span></h3>
            <div className="glass-card p-6 max-w-md">
              <p className="text-gray-200 text-sm leading-relaxed">{scenario.prompt}</p>
            </div>
            <div className="w-24 h-24 rounded-full border-4 border-electric-400/60 flex items-center justify-center animate-pulse">
              <span className="text-4xl font-extrabold text-electric-400">{countdown}</span>
            </div>
            <p className="text-sm text-gray-400">Get ready to speak!</p>
          </div>
        )}

        {phase === "speaking" && scenario && (
          <div className="flex flex-col items-center gap-6 animate-fade-in text-center max-w-lg">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{scenario.emoji}</span>
              <h3 className="text-lg font-bold text-white">{scenario.persona}</h3>
            </div>
            <div className="glass-card p-6 max-w-md">
              <p className="text-gray-300 text-sm">{scenario.prompt}</p>
            </div>

            {/* Big Timer */}
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                <circle
                  cx="60" cy="60" r="54" fill="none"
                  stroke={speakTime <= 10 ? "#f87171" : "#4A90D9"}
                  strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={339.292}
                  strokeDashoffset={339.292 * (1 - speakTime / 60)}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={`text-3xl font-extrabold font-mono ${speakTime <= 10 ? "text-red-400" : "text-white"}`}>
                  {speakTime}
                </span>
              </div>
            </div>

            {/* Mic animation */}
            <div className="flex items-center gap-1">
              {[...Array(7)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-electric-400 rounded-full"
                  style={{
                    height: `${12 + Math.random() * 24}px`,
                    animation: `barPulse ${0.3 + Math.random() * 0.4}s ease-in-out infinite alternate`,
                    animationDelay: `${i * 0.05}s`,
                  }}
                />
              ))}
            </div>
            <p className="text-sm text-gray-400 animate-pulse">🔴 Speaking...</p>

            <button onClick={() => { setPhase("rating"); setRatings({ humor: 0, clarity: 0, confidence: 0 }) }}
              className="btn-secondary text-sm">
              Finish Early
            </button>
          </div>
        )}

        {phase === "rating" && (
          <div className="flex flex-col items-center gap-6 animate-fade-in max-w-sm w-full">
            <div className="text-5xl">🎬</div>
            <h3 className="text-xl font-bold text-white">Rate Your Performance</h3>

            <div className="glass-card p-5 space-y-4 w-full">
              <RatingRow label="Humor" emoji="😄" rKey="humor" />
              <RatingRow label="Clarity" emoji="🎯" rKey="clarity" />
              <RatingRow label="Confidence" emoji="💪" rKey="confidence" />
            </div>

            <button
              onClick={() => setPhase("results")}
              disabled={!canSubmit}
              className={`btn-primary ${!canSubmit ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              See Results
            </button>
          </div>
        )}

        {phase === "results" && (
          <div className="flex flex-col items-center gap-5 animate-fade-in">
            <div className="text-5xl">🌟</div>
            <h3 className="text-2xl font-bold text-white">Monologue Complete!</h3>
            <div className="glass-card p-5 space-y-3 min-w-[280px]">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">😄 Humor</span>
                <span className="text-amber-400 font-bold">{ratings.humor}/5</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">🎯 Clarity</span>
                <span className="text-amber-400 font-bold">{ratings.clarity}/5</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">💪 Confidence</span>
                <span className="text-amber-400 font-bold">{ratings.confidence}/5</span>
              </div>
              <hr className="border-white/10" />
              <div className="text-center">
                <p className="text-3xl font-extrabold gradient-text">+{xpEarned} XP</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setPhase("intro"); setRatings({ humor: 0, clarity: 0, confidence: 0 }) }}
                className="btn-secondary flex items-center gap-2">
                <RotateCcw size={16} /> New Scenario
              </button>
              <button onClick={() => { onComplete?.(xpEarned); onClose() }} className="btn-primary">Claim XP</button>
            </div>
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
