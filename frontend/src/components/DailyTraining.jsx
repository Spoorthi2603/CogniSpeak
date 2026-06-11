import { useState, useEffect, useRef } from "react"
import { Wind, Mic, ChevronRight, X, Play, RotateCcw, AlertCircle, Sparkles, Volume2 } from "lucide-react"

const WORDS_LIGHT_CONTACT = ["Baby 🍼", "Paper 📄", "Table 🪑", "Cable 🔌", "Moment ⏰"]
const WORDS_EASY_ONSET = ["Apple 🍎", "Orange 🍊", "Easy 🟢", "Under ⬇️", "Open 🚪"]

const PACED_SENTENCE = "I am taking control of my speech step by step today."

export default function DailyTraining({ onClose, onComplete }) {
  const [step, setStep] = useState(0) // 0: intro, 1: breathing, 2: light contacts, 3: easy onset, 4: pacing, 5: modification, 6: done
  const [breathingPhase, setBreathingPhase] = useState("Inhale") // Inhale, Hold, Exhale
  const [breathingTimer, setBreathingTimer] = useState(60)
  const [breathingCircleScale, setBreathingCircleScale] = useState(1.0)
  const [timerActive, setTimerActive] = useState(false)
  const [currentWordIdx, setCurrentWordIdx] = useState(0)
  
  // Pacing sentence states
  const [pacedWordIdx, setPacedWordIdx] = useState(-1)
  const [pacingSpeed, setPacingSpeed] = useState(600) // ms per word
  
  // Audio recording simulation
  const [isRecording, setIsRecording] = useState(false)
  const [recTimer, setRecTimer] = useState(30)
  
  const timerIntervalRef = useRef(null)
  const breathingCycleRef = useRef(null)

  // Clean timers on unmount
  useEffect(() => {
    return () => {
      clearInterval(timerIntervalRef.current)
      clearInterval(breathingCycleRef.current)
    }
  }, [])

  // Breathing Timer & Animation Cycle
  useEffect(() => {
    if (step === 1 && timerActive) {
      // Countdown Timer
      timerIntervalRef.current = setInterval(() => {
        setBreathingTimer((t) => {
          if (t <= 1) {
            setTimerActive(false)
            clearInterval(timerIntervalRef.current)
            clearInterval(breathingCycleRef.current)
            return 0
          }
          return t - 1
        })
      }, 1000)

      // 4-4-6 Breathing Cycle (Inhale 4s, Hold 4s, Exhale 6s)
      let count = 0
      const cycle = () => {
        count = (count + 1) % 14
        if (count < 4) {
          setBreathingPhase("Inhale 🌬️")
          setBreathingCircleScale(1.5)
        } else if (count < 8) {
          setBreathingPhase("Hold 🧘")
          setBreathingCircleScale(1.5)
        } else {
          setBreathingPhase("Exhale 🍃")
          setBreathingCircleScale(0.8)
        }
      }
      
      cycle()
      breathingCycleRef.current = setInterval(cycle, 1000)
    } else {
      clearInterval(timerIntervalRef.current)
      clearInterval(breathingCycleRef.current)
    }

    return () => {
      clearInterval(timerIntervalRef.current)
      clearInterval(breathingCycleRef.current)
    }
  }, [step, timerActive])

  // Rhythmic Pacing Player
  const startPacing = () => {
    setPacedWordIdx(0)
    const words = PACED_SENTENCE.split(" ")
    let current = 0
    
    // Play tick sound (audio API synthetic beep)
    const playBeep = () => {
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
        const osc = audioCtx.createOscillator()
        const gain = audioCtx.createGain()
        osc.connect(gain)
        gain.connect(audioCtx.destination)
        osc.frequency.setValueAtTime(800, audioCtx.currentTime)
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime)
        osc.start()
        osc.stop(audioCtx.currentTime + 0.05)
      } catch {}
    }

    const interval = setInterval(() => {
      current += 1
      if (current >= words.length) {
        clearInterval(interval)
        setPacedWordIdx(-1)
      } else {
        setPacedWordIdx(current)
        playBeep()
      }
    }, pacingSpeed)
  }

  // Simulating 30s Recording
  useEffect(() => {
    if (isRecording) {
      setRecTimer(30)
      const interval = setInterval(() => {
        setRecTimer((t) => {
          if (t <= 1) {
            setIsRecording(false)
            clearInterval(interval)
            return 0
          }
          return t - 1
        })
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [isRecording])

  const nextStep = () => setStep((s) => s + 1)
  const prevStep = () => setStep((s) => s - 1)

  const handleFinish = () => {
    onComplete?.()
  }

  const progressPct = (step / 6) * 100

  return (
    <div className="fixed inset-0 z-[100] bg-navy-950/95 backdrop-blur-lg flex flex-col justify-center items-center p-4 sm:p-6 animate-fade-in">
      <div className="glass-card max-w-xl w-full p-6 md:p-8 border border-white/10 bg-[#131314] shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[500px]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/10 transition-colors z-10"
          title="Quit Training"
        >
          <X size={18} className="text-gray-400" />
        </button>

        {/* Progress Bar */}
        {step > 0 && step < 6 && (
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/5">
            <div
              className="h-full bg-gradient-to-r from-electric-500 to-purple-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        {/* Dynamic Step Content */}
        <div className="flex-1 flex flex-col justify-center py-6 text-center">
          
          {/* Step 0: Welcome Intro */}
          {step === 0 && (
            <div className="space-y-6 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-electric-500/30 to-purple-600/30 flex items-center justify-center border border-electric-400/30 mx-auto text-electric-400 animate-bounce-gentle">
                <Sparkles size={32} />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-black text-white">Daily Speech Gym 🏋️‍♂️</h1>
                <p className="text-gray-400 text-sm max-w-sm mx-auto leading-relaxed">
                  Start your daily training program. We will walk you through core breathing and fluency shaping techniques to prepare your voice.
                </p>
              </div>
              <button
                id="start-training-wizard-btn"
                onClick={nextStep}
                className="btn-primary px-8 py-3.5 font-bold flex items-center justify-center gap-1.5 mx-auto text-sm"
              >
                Launch Practice Plan
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          {/* Step 1: Paced Breathing */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <span className="text-3xs font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-md">Exercise 1 of 5</span>
              <h2 className="text-xl font-bold text-white">Diaphragmatic Rib Breathing 🌬️</h2>
              <p className="text-gray-400 text-xs max-w-xs mx-auto">Calm your body and build vocal support. Expand your ribs on inhale, and push air smoothly.</p>

              {/* Breathing Circle Guide */}
              <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                <div
                  className="absolute rounded-full bg-purple-500/10 border-2 border-purple-500/30 transition-transform duration-[4000ms] ease-in-out"
                  style={{
                    transform: `scale(${timerActive ? breathingCircleScale : 1.0})`,
                    width: "100%",
                    height: "100%",
                  }}
                />
                <div className="z-10 text-center">
                  <p className="text-white font-extrabold text-sm">{timerActive ? breathingPhase : "Press Start"}</p>
                  {timerActive && <p className="text-xs text-purple-300 font-mono mt-1">{breathingTimer}s left</p>}
                </div>
              </div>

              <div className="flex justify-center gap-3">
                {!timerActive ? (
                  <button
                    onClick={() => { setTimerActive(true); if (breathingTimer === 0) setBreathingTimer(60) }}
                    className="btn-primary text-xs py-2 px-4 flex items-center gap-1"
                  >
                    <Play size={12} className="fill-white" /> Start Timer
                  </button>
                ) : (
                  <button
                    onClick={() => setTimerActive(false)}
                    className="btn-secondary text-xs py-2 px-4"
                  >
                    Pause
                  </button>
                )}
                <button
                  onClick={() => { setBreathingTimer(60); setTimerActive(false) }}
                  className="btn-secondary text-xs p-2"
                  title="Reset"
                >
                  <RotateCcw size={12} />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Light Contacts */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <span className="text-3xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md">Exercise 2 of 5</span>
              <h2 className="text-xl font-bold text-white">Light Articulatory Contacts 👄</h2>
              <p className="text-gray-400 text-xs max-w-xs mx-auto">Touch your lips, teeth, or tongue very softly when speaking. Don't press hard on consonants.</p>

              <div className="glass-card max-w-xs mx-auto p-4 space-y-3 bg-white/2 border-white/5">
                <p className="text-3xs font-semibold text-gray-500 uppercase">Say this word softly:</p>
                <p className="text-2xl font-black text-white">{WORDS_LIGHT_CONTACT[currentWordIdx]}</p>
                <p className="text-3xs text-gray-400">Glide through the consonant gently without letting tension build.</p>
              </div>

              <div className="flex justify-center items-center gap-4">
                <button
                  onClick={() => setCurrentWordIdx((i) => (i > 0 ? i - 1 : WORDS_LIGHT_CONTACT.length - 1))}
                  className="text-gray-400 hover:text-white text-xs font-bold"
                >
                  ← Prev
                </button>
                <span className="text-xs text-gray-500 font-mono font-bold">{currentWordIdx + 1} / {WORDS_LIGHT_CONTACT.length}</span>
                <button
                  onClick={() => setCurrentWordIdx((i) => (i < WORDS_LIGHT_CONTACT.length - 1 ? i + 1 : 0))}
                  className="text-electric-400 hover:text-electric-300 text-xs font-bold"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Easy Onset */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <span className="text-3xs font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-md">Exercise 3 of 5</span>
              <h2 className="text-xl font-bold text-white">Easy Onsets (Soft Vowels) 🎙️</h2>
              <p className="text-gray-400 text-xs max-w-xs mx-auto">Start vocal cord vibrations gently. Slide into the vowels by stretching them slightly.</p>

              <div className="glass-card max-w-xs mx-auto p-4 space-y-3 bg-white/2 border-white/5">
                <p className="text-3xs font-semibold text-gray-500 uppercase">Slide gently into:</p>
                <p className="text-2xl font-black text-white">{WORDS_EASY_ONSET[currentWordIdx]}</p>
                <p className="text-3xs text-gray-400">Breathe out slightly, start whispering, then add your voice smoothly.</p>
              </div>

              <div className="flex justify-center items-center gap-4">
                <button
                  onClick={() => setCurrentWordIdx((i) => (i > 0 ? i - 1 : WORDS_EASY_ONSET.length - 1))}
                  className="text-gray-400 hover:text-white text-xs font-bold"
                >
                  ← Prev
                </button>
                <span className="text-xs text-gray-500 font-mono font-bold">{currentWordIdx + 1} / {WORDS_EASY_ONSET.length}</span>
                <button
                  onClick={() => setCurrentWordIdx((i) => (i < WORDS_EASY_ONSET.length - 1 ? i + 1 : 0))}
                  className="text-electric-400 hover:text-electric-300 text-xs font-bold"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Rhythmic Pacing */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <span className="text-3xs font-bold uppercase tracking-wider text-electric-400 bg-electric-500/10 px-2.5 py-1 rounded-md">Exercise 4 of 5</span>
              <h2 className="text-xl font-bold text-white">Rhythmic Paced Speech ⏱️</h2>
              <p className="text-gray-400 text-xs max-w-xs mx-auto">Pace your talking to create natural breaks. Speak with a steady beat to ease syllables blocks.</p>

              <div className="glass-card p-5 space-y-4 bg-white/2 border-white/5 text-center">
                <p className="text-3xs font-semibold text-gray-500 uppercase">Syllable / Word Pacer</p>
                <div className="flex flex-wrap gap-1.5 justify-center leading-relaxed text-lg max-w-md mx-auto">
                  {PACED_SENTENCE.split(" ").map((w, idx) => (
                    <span
                      key={idx}
                      className={`px-1.5 py-0.5 rounded transition-all duration-300 font-bold ${
                        pacedWordIdx === idx
                          ? "bg-electric-500 text-white shadow-lg scale-115"
                          : "text-gray-400"
                      }`}
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-center items-center gap-3">
                <button
                  onClick={startPacing}
                  className="btn-primary text-xs py-2 px-5 flex items-center gap-1.5"
                >
                  <Volume2 size={12} /> Play Rhythmic Beat
                </button>
              </div>
            </div>
          )}

          {/* Step 5: Stutter Modification */}
          {step === 5 && (
            <div className="space-y-6 animate-fade-in">
              <span className="text-3xs font-bold uppercase tracking-wider text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-md">Exercise 5 of 5</span>
              <h2 className="text-xl font-bold text-white">Pull-outs & Cancellations 🛡️</h2>
              <p className="text-gray-400 text-xs max-w-xs mx-auto">
                **Pull-out:** Slide out of blocks smoothly.<br />
                **Cancellation:** If you stutter, pause, relax, and repeat smoothly.
              </p>

              <div className="glass-card max-w-sm mx-auto p-5 space-y-4 bg-white/2 border-white/5">
                <div className="text-xs text-gray-400">
                  <p className="font-semibold text-white mb-1">Practice Scenario:</p>
                  "Describe your plans or schedule for today in 30 seconds. If you feel a block, pull out gently."
                </div>
                {isRecording ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-center gap-2 text-red-400 text-xs font-bold animate-pulse">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                      RECORDING: {recTimer}s left
                    </div>
                    <button
                      onClick={() => setIsRecording(false)}
                      className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold"
                    >
                      Stop Practice
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsRecording(true)}
                    className="btn-primary text-xs py-2 px-5 mx-auto flex items-center gap-1.5"
                  >
                    <Mic size={12} /> Record Practice Speech
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Step 6: Done */}
          {step === 6 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-5xl">🏆</div>
              <h2 className="text-2xl font-black text-white">Daily Speech Gym Cleared!</h2>
              <p className="text-gray-400 text-sm max-w-xs mx-auto">Excellent! You completed your guided costal breathing, light contacts, and pacing warmups.</p>
              
              <div className="glass-card p-5 max-w-xs mx-auto border border-electric-500/20 bg-electric-500/5">
                <p className="text-3xl font-mono font-black text-electric-400">+150 XP</p>
                <p className="text-xs text-gray-500 mt-1 uppercase font-bold tracking-wider">Session Rewards Claimed</p>
              </div>

              <button
                id="finish-training-wizard-btn"
                onClick={handleFinish}
                className="btn-primary px-8 py-3.5 font-bold mx-auto text-sm shadow-lg shadow-electric-500/20"
              >
                Return to Dashboard
              </button>
            </div>
          )}

        </div>

        {/* Footer Navigation */}
        {step > 0 && step < 6 && (
          <div className="flex justify-between items-center pt-4 border-t border-white/5 mt-4">
            <button
              onClick={prevStep}
              className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white transition-colors"
            >
              Back
            </button>
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Stage {step} of 5</span>
            <button
              onClick={nextStep}
              className="px-4 py-2 text-xs font-bold text-electric-400 hover:text-electric-300 transition-colors"
            >
              Skip / Continue
            </button>
          </div>
        )}

      </div>
    </div>
  )
}
