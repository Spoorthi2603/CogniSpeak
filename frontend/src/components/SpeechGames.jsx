import { useState, useCallback } from "react"
import { Gamepad2, Zap, Timer, MessageSquare, Smile, Languages, Mic } from "lucide-react"
import { useXP } from "./XPToast"
import FillerWhackAMole from "./games/FillerWhackAMole"
import SpeedTalkChallenge from "./games/SpeedTalkChallenge"
import WordAssociationBlitz from "./games/WordAssociationBlitz"
import EmotionDelivery from "./games/EmotionDelivery"
import TongueTwisterSpeedrun from "./games/TongueTwisterSpeedrun"
import ImprovMonologue from "./games/ImprovMonologue"

const GAMES = [
  {
    id: "filler-whack",
    name: "Filler Whack-a-Mole",
    emoji: "🔨",
    color: "from-amber-500/20 to-orange-500/20",
    border: "border-amber-400/30",
    icon: Zap,
    iconColor: "text-amber-400",
    desc: "Whack filler words before they escape! Avoid good words to keep your lives.",
    Component: FillerWhackAMole,
  },
  {
    id: "speed-talk",
    name: "Speed Talk",
    emoji: "🎙️",
    color: "from-blue-500/20 to-cyan-500/20",
    border: "border-blue-400/30",
    icon: Timer,
    iconColor: "text-blue-400",
    desc: "Read passages at the perfect pace — not too fast, not too slow!",
    Component: SpeedTalkChallenge,
  },
  {
    id: "word-blitz",
    name: "Word Association",
    emoji: "💡",
    color: "from-purple-500/20 to-pink-500/20",
    border: "border-purple-400/30",
    icon: MessageSquare,
    iconColor: "text-purple-400",
    desc: "Type associated words as fast as you can in a 30-second blitz!",
    Component: WordAssociationBlitz,
  },
  {
    id: "emotion-delivery",
    name: "Emotion Delivery",
    emoji: "🎭",
    color: "from-pink-500/20 to-rose-500/20",
    border: "border-pink-400/30",
    icon: Smile,
    iconColor: "text-pink-400",
    desc: "Read sentences in different emotional tones and rate your delivery.",
    Component: EmotionDelivery,
  },
  {
    id: "tongue-twister",
    name: "Tongue Twister",
    emoji: "👅",
    color: "from-orange-500/20 to-red-500/20",
    border: "border-orange-400/30",
    icon: Languages,
    iconColor: "text-orange-400",
    desc: "Race through tongue twisters as clearly and quickly as possible!",
    Component: TongueTwisterSpeedrun,
  },
  {
    id: "improv",
    name: "Improv Monologue",
    emoji: "🎤",
    color: "from-cyan-500/20 to-teal-500/20",
    border: "border-cyan-400/30",
    icon: Mic,
    iconColor: "text-cyan-400",
    desc: "Get a wild scenario, then improvise a 60-second monologue!",
    Component: ImprovMonologue,
  },
]

export default function SpeechGames({ onActivityComplete }) {
  const [activeGame, setActiveGame] = useState(null)
  const showXP = useXP()

  const USER_NAME = localStorage.getItem("cs_user") || "default_user"
  const API_BASE = `http://${window.location.hostname}:8000/api/tasks`

  // Load high scores from localStorage
  const getHighScore = (gameId) => {
    try {
      const scores = JSON.parse(localStorage.getItem("cogni_game_scores") || "{}")
      return scores[gameId] || { best: 0, plays: 0 }
    } catch { return { best: 0, plays: 0 } }
  }

  const saveScore = useCallback((gameId, xp) => {
    try {
      const scores = JSON.parse(localStorage.getItem("cogni_game_scores") || "{}")
      const prev = scores[gameId] || { best: 0, plays: 0 }
      scores[gameId] = { best: Math.max(prev.best, xp), plays: prev.plays + 1 }
      localStorage.setItem("cogni_game_scores", JSON.stringify(scores))
    } catch {}
  }, [])

  const handleComplete = useCallback(async (gameId, xp) => {
    saveScore(gameId, xp)
    showXP?.(xp, "Game Complete!")

    try {
      await fetch(`${API_BASE}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_name: USER_NAME, task_id: `game_${gameId}`, xp_earned: xp }),
      })
      onActivityComplete?.()
    } catch (err) {
      console.error("Failed to sync game completion to backend:", err)
    }
  }, [saveScore, showXP, onActivityComplete])

  const ActiveComponent = activeGame?.Component

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {GAMES.map((game) => {
          const stats = getHighScore(game.id)
          const Icon = game.icon
          return (
            <button
              key={game.id}
              onClick={() => setActiveGame(game)}
              className={`glass-card-hover p-5 text-left border ${game.border}
                bg-gradient-to-br ${game.color} group cursor-pointer`}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="text-3xl group-hover:scale-110 transition-transform">{game.emoji}</div>
                <div className="flex-1">
                  <h4 className="font-bold text-white text-sm">{game.name}</h4>
                  <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{game.desc}</p>
                </div>
                <Icon size={18} className={`${game.iconColor} opacity-60`} />
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                {stats.plays > 0 && (
                  <>
                    <span>🏆 Best: {stats.best} XP</span>
                    <span>▶️ {stats.plays} plays</span>
                  </>
                )}
                {stats.plays === 0 && <span className="text-electric-400/70">New! Try it →</span>}
              </div>
            </button>
          )
        })}
      </div>

      {ActiveComponent && (
        <ActiveComponent
          onClose={() => setActiveGame(null)}
          onComplete={(xp) => handleComplete(activeGame.id, xp)}
        />
      )}
    </div>
  )
}
