import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Play, Pause, RotateCcw, Award, CheckCircle } from "lucide-react"

const PRESETS = {
  box: {
    name: "Box Breathing 📦",
    desc: "Used by elite performers to calm the nervous system and anchor focal stability.",
    phases: [
      { type: "Inhale", duration: 4, color: "border-electric-500 text-electric-400 bg-electric-500/10 shadow-[0_0_20px_rgba(74,144,217,0.3)]", scale: 1.4 },
      { type: "Hold", duration: 4, color: "border-amber-500 text-amber-400 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.3)]", scale: 1.4 },
      { type: "Exhale", duration: 4, color: "border-purple-500 text-purple-400 bg-purple-500/10 shadow-[0_0_20px_rgba(168,85,247,0.3)]", scale: 0.85 },
      { type: "Hold", duration: 4, color: "border-gray-500 text-gray-400 bg-gray-500/10", scale: 0.85 }
    ]
  },
  costal: {
    name: "Costal Breathing (Fluency) 🌬️",
    desc: "Specifically tailored for stammering therapy. Emphasizes ribcage projection followed by a brief pause.",
    phases: [
      { type: "Inhale", duration: 4, color: "border-electric-500 text-electric-400 bg-electric-500/10 shadow-[0_0_20px_rgba(74,144,217,0.3)]", scale: 1.4 },
      { type: "Hold", duration: 2, color: "border-amber-500 text-amber-400 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.3)]", scale: 1.4 },
      { type: "Exhale", duration: 4, color: "border-purple-500 text-purple-400 bg-purple-500/10 shadow-[0_0_20px_rgba(168,85,247,0.3)]", scale: 0.85 },
      { type: "Hold", duration: 2, color: "border-gray-500 text-gray-400 bg-gray-500/10", scale: 0.85 }
    ]
  },
  "4-7-8": {
    name: "4-7-8 Breathing 🧘",
    desc: "A natural tranquilizer for the nervous system to quickly reduce speaking anxiety.",
    phases: [
      { type: "Inhale", duration: 4, color: "border-electric-500 text-electric-400 bg-electric-500/10 shadow-[0_0_20px_rgba(74,144,217,0.3)]", scale: 1.4 },
      { type: "Hold", duration: 7, color: "border-amber-500 text-amber-400 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.3)]", scale: 1.4 },
      { type: "Exhale", duration: 8, color: "border-purple-500 text-purple-400 bg-purple-500/10 shadow-[0_0_20px_rgba(168,85,247,0.3)]", scale: 0.85 }
    ]
  }
}

export default function BreathingTimer({ onClose }) {
  const [presetKey, setPresetKey] = useState("costal")
  const [cyclesGoal, setCyclesGoal] = useState(4)
  const [currentCycle, setCurrentCycle] = useState(1)
  const [currentPhaseIdx, setCurrentPhaseIdx] = useState(0)
  const [secondsRemaining, setSecondsRemaining] = useState(PRESETS.costal.phases[0].duration)
  const [isRunning, setIsRunning] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)

  const timerRef = useRef(null)
  const preset = PRESETS[presetKey]
  const currentPhase = preset.phases[currentPhaseIdx]

  // Play a synthesized chime using Web Audio oscillator
  const playPhaseSound = (phaseType) => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      const ctx = new AudioContextClass()
      const osc = ctx.createOscillator()
      const gainNode = ctx.createGain()

      osc.connect(gainNode)
      gainNode.connect(ctx.destination)

      osc.type = "sine"
      gainNode.gain.setValueAtTime(0.08, ctx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)

      if (phaseType === "Inhale") {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime) // C5
      } else if (phaseType === "Exhale") {
        osc.frequency.setValueAtTime(392.00, ctx.currentTime) // G4
      } else {
        osc.frequency.setValueAtTime(329.63, ctx.currentTime) // E4
      }

      osc.start()
      osc.stop(ctx.currentTime + 0.5)
    } catch (e) {
      console.warn("Audio Context blocked or unsupported:", e)
    }
  }

  // Handle countdown
  useEffect(() => {
    if (!isRunning || isCompleted) return

    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          // Transition to next phase
          const nextIdx = (currentPhaseIdx + 1) % preset.phases.length
          
          if (nextIdx === 0) {
            // Completed a full cycle
            if (currentCycle >= cyclesGoal) {
              handleComplete()
              return 0
            } else {
              setCurrentCycle((c) => c + 1)
            }
          }

          setCurrentPhaseIdx(nextIdx)
          playPhaseSound(preset.phases[nextIdx].type)
          return preset.phases[nextIdx].duration
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timerRef.current)
  }, [isRunning, currentPhaseIdx, currentCycle, cyclesGoal, presetKey, isCompleted])

  const handleStartPause = () => {
    if (!isRunning && currentCycle === 1 && currentPhaseIdx === 0 && secondsRemaining === preset.phases[0].duration) {
      playPhaseSound("Inhale")
    }
    setIsRunning(!isRunning)
  }

  const handleReset = () => {
    setIsRunning(false)
    setIsCompleted(false)
    setCurrentCycle(1)
    setCurrentPhaseIdx(0)
    setSecondsRemaining(PRESETS[presetKey].phases[0].duration)
  }

  const handlePresetChange = (key) => {
    setPresetKey(key)
    setIsRunning(false)
    setIsCompleted(false)
    setCurrentCycle(1)
    setCurrentPhaseIdx(0)
    setSecondsRemaining(PRESETS[key].phases[0].duration)
  }

  const handleComplete = () => {
    setIsRunning(false)
    setIsCompleted(true)
    clearInterval(timerRef.current)

    // Award XP
    try {
      const saved = JSON.parse(localStorage.getItem("cogni_daily_completed") || "[]")
      saved.push({
        id: `breath_${Date.now()}`,
        text: `Completed ${cyclesGoal} cycles of ${preset.name}! 🌬️`,
        xp: 15,
        completed: true,
        date: new Date().toISOString()
      })
      localStorage.setItem("cogni_daily_completed", JSON.stringify(saved))
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 pt-24 animate-fade-in space-y-6">
      
      {/* Header back button */}
      <button
        onClick={onClose}
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors py-1.5 px-3 rounded-lg hover:bg-white/5 active:scale-95 text-sm font-semibold"
      >
        <ArrowLeft size={16} />
        Back to Tools
      </button>

      {isCompleted ? (
        /* Completion screen card */
        <div className="glass-card p-8 text-center space-y-6 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/20 shadow-2xl animate-bounce-in">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
            <CheckCircle size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">Speach Breath Completed! 🎉</h2>
            <p className="text-gray-400 text-sm max-w-md mx-auto">
              Outstanding work! You finished {cyclesGoal} cycles of {preset.name}. Your nervous system is now anchored and ready.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-sm">
            <Award size={16} />
            Earned +15 Speaking XP!
          </div>
          <div>
            <button
              onClick={handleReset}
              className="btn-primary"
            >
              Practice Again
            </button>
          </div>
        </div>
      ) : (
        /* Breathing interface card */
        <div className="glass-card p-6 md:p-8 flex flex-col items-center text-center space-y-8 bg-[#131314] border-white/5 shadow-2xl relative overflow-hidden">
          
          {/* Preset Selector */}
          <div className="w-full space-y-3">
            <div className="flex justify-center gap-2">
              {Object.keys(PRESETS).map((key) => (
                <button
                  key={key}
                  onClick={() => handlePresetChange(key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    presetKey === key
                      ? "bg-purple-500/20 border-purple-500/50 text-purple-300 shadow-md shadow-purple-500/5"
                      : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                  }`}
                >
                  {PRESETS[key].name.split(" ")[0]} {key.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="text-gray-500 text-xs max-w-md mx-auto italic">{preset.desc}</p>
          </div>

          {/* Animated Circle Container */}
          <div className="relative w-64 h-64 flex items-center justify-center">
            {/* Pulsing ring */}
            <div
              className={`absolute w-48 h-48 rounded-full border-4 border-dashed transition-all duration-[1000ms] ease-in-out ${currentPhase.color}`}
              style={{
                transform: `scale(${currentPhase.scale})`,
              }}
            />
            {/* Center timing circle */}
            <div className="relative z-10 text-center space-y-1">
              <span className="text-2xs font-semibold tracking-wider text-gray-500 uppercase">
                Cycle {currentCycle} / {cyclesGoal}
              </span>
              <h3 className="text-3xl font-black tracking-wide text-white animate-pulse">
                {currentPhase.type}
              </h3>
              <p className="text-4xl font-mono font-bold text-white/90">
                {secondsRemaining}s
              </p>
            </div>
          </div>

          {/* Setup controls */}
          {!isRunning && currentCycle === 1 && currentPhaseIdx === 0 && (
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl">
              <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Set Goal:</span>
              <select
                value={cyclesGoal}
                onChange={(e) => setCyclesGoal(Number(e.target.value))}
                className="bg-transparent text-white font-bold text-sm focus:outline-none cursor-pointer"
              >
                {[2, 4, 6, 8, 10, 12].map((n) => (
                  <option key={n} value={n} className="bg-[#131314]">
                    {n} Cycles
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Interaction controls */}
          <div className="flex gap-4 items-center">
            <button
              onClick={handleReset}
              className="p-3.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 transition-all active:scale-90"
              title="Reset Timer"
            >
              <RotateCcw size={18} />
            </button>

            <button
              onClick={handleStartPause}
              className={`flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold shadow-lg transition-all active:scale-95 ${
                isRunning
                  ? "bg-purple-600 hover:bg-purple-700 text-white shadow-purple-500/10"
                  : "btn-primary"
              }`}
            >
              {isRunning ? <Pause size={18} /> : <Play size={18} />}
              {isRunning ? "Pause Session" : "Start Session"}
            </button>
          </div>

        </div>
      )}

    </div>
  )
}
