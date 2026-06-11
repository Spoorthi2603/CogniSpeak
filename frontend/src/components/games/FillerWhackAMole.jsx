import { useState, useEffect, useCallback, useRef } from "react"
import { X, Heart, Zap, Trophy, RotateCcw } from "lucide-react"

const GOOD_WORDS = ["therefore", "however", "because", "indeed", "clearly", "precisely", "furthermore", "absolutely", "consequently", "specifically"]
const FILLER_WORDS = ["um", "uh", "like", "you know", "basically", "literally", "actually", "so", "right", "er"]

function randomPos() {
  return {
    x: 10 + Math.random() * 75,
    y: 10 + Math.random() * 70,
  }
}

export default function FillerWhackAMole({ onClose, onComplete }) {
  const [phase, setPhase] = useState("intro") // intro | playing | results
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [timeLeft, setTimeLeft] = useState(60)
  const [moles, setMoles] = useState([])
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [pops, setPops] = useState([]) // hit animations
  const moleIdRef = useRef(0)
  const spawnInterval = useRef(null)

  const spawnMole = useCallback(() => {
    const isFiller = Math.random() < 0.65
    const wordPool = isFiller ? FILLER_WORDS : GOOD_WORDS
    const word = wordPool[Math.floor(Math.random() * wordPool.length)]
    
    // Child-friendly monster or animal emoji prefixes
    const monsterEmojis = ["👾", "👻", "👹", "蛛", "👽", "👿"]
    const animalEmojis = ["🐹", "🐼", "🐶", "🐨", "🦁", "🦄", "🦊"]
    const emoji = isFiller 
      ? monsterEmojis[Math.floor(Math.random() * monsterEmojis.length)]
      : animalEmojis[Math.floor(Math.random() * animalEmojis.length)]

    const pos = randomPos()
    const id = ++moleIdRef.current
    const mole = { id, word, emoji, isFiller, ...pos, born: Date.now() }
    setMoles((prev) => [...prev.slice(-8), mole])
    // auto-remove after 2.5s
    setTimeout(() => {
      setMoles((prev) => prev.filter((m) => m.id !== id))
    }, 2500)
  }, [])

  const startGame = () => {
    setPhase("playing")
    setScore(0)
    setLives(3)
    setTimeLeft(60)
    setCombo(0)
    setMaxCombo(0)
    setMoles([])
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

  // Spawner — speeds up over time
  useEffect(() => {
    if (phase !== "playing") return
    const rate = Math.max(400, 1200 - (60 - timeLeft) * 12)
    spawnInterval.current = setInterval(spawnMole, rate)
    return () => clearInterval(spawnInterval.current)
  }, [phase, timeLeft, spawnMole])

  // End on lives
  useEffect(() => {
    if (lives <= 0 && phase === "playing") setPhase("results")
  }, [lives, phase])

  const whack = (mole) => {
    setMoles((prev) => prev.filter((m) => m.id !== mole.id))
    if (mole.isFiller) {
      const pts = 10 + combo * 5
      setScore((p) => p + pts)
      setCombo((p) => {
        const next = p + 1
        setMaxCombo((mc) => Math.max(mc, next))
        return next
      })
      setPops((p) => [...p, { id: mole.id, x: mole.x, y: mole.y, text: `💥 Whack! +${pts} XP`, color: "text-emerald-400 font-extrabold text-xl" }])
    } else {
      setLives((p) => p - 1)
      setCombo(0)
      setPops((p) => [...p, { id: mole.id, x: mole.x, y: mole.y, text: "😢 Save Me! −1 ❤️", color: "text-red-400 font-extrabold text-xl" }])
    }
    setTimeout(() => setPops((p) => p.filter((pp) => pp.id !== mole.id)), 800)
  }

  const xpEarned = Math.round(score * 0.8)

  return (
    <div className="fixed inset-0 z-[100] bg-navy-950/95 backdrop-blur-lg flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
            <Zap size={20} className="text-amber-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Filler Whack-a-Mole</h2>
            <p className="text-xs text-gray-400">Whack the filler words! Avoid good words.</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      {/* Game Area */}
      <div className={`flex-1 relative overflow-hidden ${phase === "playing" ? "game-cursor-hammer" : ""}`}>
        {phase === "intro" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 animate-fade-in">
            <div className="text-6xl">🔨</div>
            <h3 className="text-2xl font-bold text-white">Ready to Whack?</h3>
            <div className="glass-card p-5 max-w-sm text-center space-y-3">
              <p className="text-gray-300 text-sm">
                <span className="text-red-400 font-semibold">Filler monsters</span> pop up — whack them fast!<br />
                <span className="text-emerald-400 font-semibold">Animal friends</span> — don't hit them!
              </p>
              <div className="flex justify-center gap-4 text-sm text-gray-400">
                <span>⏱️ 60 seconds</span>
                <span>❤️ 3 lives</span>
                <span>🔥 Combo bonus</span>
              </div>
            </div>
            <button onClick={startGame} className="btn-primary text-lg px-10">Start Game</button>
          </div>
        )}

        {phase === "playing" && (
          <>
            {/* Stats Bar */}
            <div className="absolute top-4 left-0 right-0 px-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-4">
                <div className="glass-card px-3 py-1.5 flex items-center gap-2">
                  <Trophy size={14} className="text-amber-400" />
                  <span className="text-white font-bold">{score}</span>
                </div>
                <div className="glass-card px-3 py-1.5 flex items-center gap-1.5">
                  {[...Array(3)].map((_, i) => (
                    <Heart key={i} size={14} className={i < lives ? "text-red-400 fill-red-400 animate-pulse" : "text-gray-700"} />
                  ))}
                </div>
                {combo > 1 && (
                  <div className="glass-card px-3 py-1.5 border-amber-400/30 animate-bounce-gentle">
                    <span className="text-amber-400 font-bold text-sm">🔥 x{combo}</span>
                  </div>
                )}
              </div>
              <div className="glass-card px-4 py-1.5">
                <span className={`font-mono font-bold text-lg ${timeLeft <= 10 ? "text-red-400 animate-pulse" : "text-white"}`}>
                  {timeLeft}s
                </span>
              </div>
            </div>

            {/* Moles */}
            {moles.map((mole) => (
              <button
                key={mole.id}
                onClick={() => whack(mole)}
                className={`absolute px-4 py-2.5 rounded-2xl font-bold text-sm cursor-pointer
                  transition-all duration-150 transform hover:scale-110 active:scale-95
                  animate-bounce-in select-none flex items-center gap-2
                  ${mole.isFiller
                    ? "bg-red-500/25 border-2 border-red-400/50 text-red-100 hover:bg-red-500/40 shadow-lg shadow-red-500/30"
                    : "bg-emerald-500/25 border-2 border-emerald-400/50 text-emerald-100 hover:bg-emerald-500/40 shadow-lg shadow-emerald-500/30"
                  }`}
                style={{ left: `${mole.x}%`, top: `${mole.y}%` }}
              >
                <span className="text-lg">{mole.emoji}</span>
                <span>{mole.word}</span>
              </button>
            ))}

            {/* Pop Animations */}
            {pops.map((p) => (
              <div
                key={p.id}
                className={`absolute ${p.color} font-black text-xl pointer-events-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]`}
                style={{
                  left: `${p.x}%`, top: `${p.y}%`,
                  animation: "floatUp 0.8s ease-out forwards",
                }}
              >
                {p.text}
              </div>
            ))}
          </>
        )}

        {phase === "results" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 animate-fade-in">
            <div className="text-5xl">{score >= 200 ? "🏆 Super Whacker!" : score >= 100 ? "🌟 Great Job!" : "💪 Keep Practicing!"}</div>
            <h3 className="text-2xl font-bold text-white">Game Over!</h3>
            <div className="glass-card p-6 grid grid-cols-2 gap-4 min-w-[280px]">
              <div className="text-center">
                <p className="text-2xl font-bold text-electric-400">{score}</p>
                <p className="text-xs text-gray-400">Score</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-400">{maxCombo}x</p>
                <p className="text-xs text-gray-400">Max Combo</p>
              </div>
              <div className="text-center col-span-2">
                <p className="text-3xl font-extrabold gradient-text animate-pulse">+{xpEarned} XP</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={startGame} className="btn-secondary flex items-center gap-2">
                <RotateCcw size={16} /> Play Again
              </button>
              <button onClick={() => { onComplete?.(xpEarned); onClose() }} className="btn-primary">
                Claim XP
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-40px); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
