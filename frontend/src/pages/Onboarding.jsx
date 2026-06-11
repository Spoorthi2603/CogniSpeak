import { useState } from "react"
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle, Mic, Star } from "lucide-react"

export default function Onboarding() {
  const [step, setStep] = useState(0)
  
  // Data State
  const [name, setName] = useState("")
  const [ageGroup, setAgeGroup] = useState("Adult")
  const [severity, setSeverity] = useState("Moderate")
  const [stutterType, setStutterType] = useState("repetitions")
  const [fearedSituations, setFearedSituations] = useState([])
  const [dailyTime, setDailyTime] = useState(15)

  const situationsList = [
    { id: "phone", label: "Answering Phone Calls 📞" },
    { id: "ordering", label: "Ordering Food in Public 🍔" },
    { id: "presentations", label: "Giving Public Presentations 🎤" },
    { id: "strangers", label: "Talking with Strangers 👥" },
    { id: "meetings", label: "Speaking Up in Meetings 💼" }
  ]

  const handleNext = () => setStep((s) => s + 1)
  const handleBack = () => setStep((s) => s - 1)

  const toggleSituation = (id) => {
    setFearedSituations((prev) => {
      if (prev.includes(id)) {
        return prev.filter((s) => s !== id)
      } else {
        return [...prev, id]
      }
    })
  }

  const handleFinish = () => {
    if (!name.trim()) return

    // Calculate baseline scores
    let severityScore = 50 // moderate base
    if (severity === "Mild") severityScore = 25
    if (severity === "Severe") severityScore = 80
    
    // Add weights for feared situations
    severityScore += fearedSituations.length * 3
    severityScore = Math.min(100, severityScore)

    const fluencyScore = Math.round((100 - severityScore) / 10)

    // Save user details
    localStorage.setItem("cs_user", name.trim())
    const email = localStorage.getItem("cs_user_email") || ""

    const severityInfo = {
      severityScore,
      fluencyScore,
      stutterType,
      fearedSituations,
      ageGroup,
      registeredAt: new Date().toISOString()
    }
    localStorage.setItem("cs_severity_info", JSON.stringify(severityInfo))
    if (email) {
      localStorage.setItem(`cs_severity_info_${email}`, JSON.stringify(severityInfo))
    }

    // Save preferences defaults
    const preferencesInfo = {
      reminderTime: "08:00",
      dailyGoalMins: dailyTime,
      therapyFocus: "combined",
      notificationsOn: true
    }
    localStorage.setItem("cs_preferences", JSON.stringify(preferencesInfo))
    if (email) {
      localStorage.setItem(`cs_preferences_${email}`, JSON.stringify(preferencesInfo))
    }

    // Redirect to dashboard with a hard reload to update navbar state
    window.location.href = "/dashboard"
  }

  return (
    <div className="min-h-screen pt-24 pb-12 flex items-center justify-center px-4">
      <div className="glass-card max-w-lg w-full p-8 md:p-10 bg-[#131314] border-white/10 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[460px] animate-fade-in">
        
        {/* Step progress bar */}
        {step > 0 && step < 7 && (
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/5">
            <div
              className="h-full bg-gradient-to-r from-electric-500 to-purple-500 transition-all duration-300"
              style={{ width: `${(step / 6) * 100}%` }}
            />
          </div>
        )}

        {/* Step 0: Welcome Intro */}
        {step === 0 && (
          <div className="space-y-6 text-center animate-fade-in py-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-electric-500/30 to-purple-600/30 flex items-center justify-center border border-electric-400/30 mx-auto text-electric-400 animate-bounce-gentle">
              <Mic size={32} />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-white">Your Speaking Journey! 🚀</h1>
              <p className="text-gray-400 text-sm max-w-xs mx-auto leading-relaxed">
                Take a 2-minute speaking assessment to unlock your personalized costal, fluency, and CBT speech training plan!
              </p>
            </div>
            <button
              onClick={handleNext}
              className="btn-primary w-full py-3.5 font-bold flex items-center justify-center gap-1.5 text-base"
            >
              Start Diagnostic Quest
              <ArrowRight size={18} />
            </button>
          </div>
        )}

        {/* Step 1: User Name */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in py-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-3xs font-bold uppercase tracking-wider text-electric-400 bg-electric-500/10 px-2 py-1 rounded-md">Step 1 of 6</span>
              <h2 className="text-2xl font-black text-white">What should we call you?</h2>
              <p className="text-gray-400 text-sm leading-relaxed">Your animal buddies and speech coaches will address you by this name.</p>
              <input
                type="text"
                required
                placeholder="Enter your name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/20 rounded-2xl px-5 py-4 text-white text-lg placeholder-gray-500 focus:outline-none focus:border-electric-500 transition-colors mt-2"
              />
            </div>
            <div className="flex gap-4 mt-6 pt-4 border-t border-white/5">
              <button onClick={handleBack} className="btn-secondary flex-1 py-3 text-sm">Back</button>
              <button
                onClick={handleNext}
                disabled={!name.trim()}
                className={`btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-1.5 ${!name.trim() ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                Continue
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Age Group */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in py-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-3xs font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2 py-1 rounded-md">Step 2 of 6</span>
              <h2 className="text-2xl font-black text-white">Select your age group</h2>
              <p className="text-gray-400 text-sm">We tailor speech exercises and gameplay themes to your age group.</p>
              <div className="grid grid-cols-1 gap-3 mt-4">
                {["Child (under 12) 🐣", "Teen (12-18) 🎒", "Adult (18+) 💼"].map((opt) => {
                  const val = opt.split(" ")[0]
                  return (
                    <button
                      key={opt}
                      onClick={() => setAgeGroup(val)}
                      className={`w-full p-4 rounded-xl border text-left font-bold transition-all text-sm ${
                        ageGroup === val
                          ? "bg-purple-500/15 border-purple-500/50 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.1)]"
                          : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                      }`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="flex gap-4 mt-6 pt-4 border-t border-white/5">
              <button onClick={handleBack} className="btn-secondary flex-1 py-3 text-sm">Back</button>
              <button onClick={handleNext} className="btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-1.5">
                Continue
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Self-Severity */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in py-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-3xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">Step 3 of 6</span>
              <h2 className="text-2xl font-black text-white">How would you describe your speaking confidence?</h2>
              <p className="text-gray-400 text-sm">This acts as our starting baseline severity marker.</p>
              <div className="grid grid-cols-1 gap-3 mt-4">
                {[
                  { id: "Mild", label: "Mild 🌟", desc: "Occasional disfluencies, mostly confident in public settings." },
                  { id: "Moderate", label: "Moderate 🛡️", desc: "Frequent blocks/repetitions, causes slight speaking anxiety." },
                  { id: "Severe", label: "Severe ⚡", desc: "Significant tension/blocking, heavy speech avoidance." }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setSeverity(opt.id)}
                    className={`w-full p-4 rounded-xl border text-left transition-all ${
                      severity === opt.id
                        ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
                        : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    <div className="font-bold text-sm">{opt.label}</div>
                    <div className="text-xs text-gray-500 mt-0.5 font-normal">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-4 mt-6 pt-4 border-t border-white/5">
              <button onClick={handleBack} className="btn-secondary flex-1 py-3 text-sm">Back</button>
              <button onClick={handleNext} className="btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-1.5">
                Continue
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Disfluency Type */}
        {step === 4 && (
          <div className="space-y-6 animate-fade-in py-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-3xs font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-1 rounded-md">Step 4 of 6</span>
              <h2 className="text-2xl font-black text-white">Which disfluency patterns do you experience?</h2>
              <p className="text-gray-400 text-sm">Helps us select matching motor contact exercises.</p>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {[
                  { id: "repetitions", label: "Repetitions 🌀", desc: "b-b-bottle" },
                  { id: "blocks", label: "Silent Blocks ⏹️", desc: "....bottle (stuck)" },
                  { id: "prolongations", label: "Prolongations 〰️", desc: "sssssinging" },
                  { id: "mixed", label: "Mixed / General 🔄", desc: "A blend of patterns" }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setStutterType(opt.id)}
                    className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                      stutterType === opt.id
                        ? "bg-amber-500/15 border-amber-500/50 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.1)]"
                        : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    <div className="font-bold text-sm">{opt.label}</div>
                    <div className="text-xs text-gray-500 mt-1 font-mono font-medium">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-4 mt-6 pt-4 border-t border-white/5">
              <button onClick={handleBack} className="btn-secondary flex-1 py-3 text-sm">Back</button>
              <button onClick={handleNext} className="btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-1.5">
                Continue
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Feared situations */}
        {step === 5 && (
          <div className="space-y-6 animate-fade-in py-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-3xs font-bold uppercase tracking-wider text-rose-400 bg-rose-500/10 px-2 py-1 rounded-md">Step 5 of 6</span>
              <h2 className="text-2xl font-black text-white">Choose feared speaking tasks</h2>
              <p className="text-gray-400 text-sm">We populate your CBT Journal fear hierarchy with these situations.</p>
              <div className="space-y-2 mt-4 max-h-[200px] overflow-y-auto scrollbar-none pr-1">
                {situationsList.map((sit) => {
                  const selected = fearedSituations.includes(sit.id)
                  return (
                    <button
                      key={sit.id}
                      onClick={() => toggleSituation(sit.id)}
                      className={`w-full p-3.5 rounded-xl border text-left text-sm font-semibold transition-all ${
                        selected
                          ? "bg-rose-500/15 border-rose-500/50 text-rose-300"
                          : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                      }`}
                    >
                      {sit.label}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="flex gap-4 mt-6 pt-4 border-t border-white/5">
              <button onClick={handleBack} className="btn-secondary flex-1 py-3 text-sm">Back</button>
              <button onClick={handleNext} className="btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-1.5">
                Continue
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 6: Daily Time commitment */}
        {step === 6 && (
          <div className="space-y-6 animate-fade-in py-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-3xs font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-1 rounded-md">Step 6 of 6</span>
              <h2 className="text-2xl font-black text-white">How much time do you have?</h2>
              <p className="text-gray-400 text-sm">Choose a comfortable daily practice routine.</p>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {[10, 15, 20, 30].map((t) => (
                  <button
                    key={t}
                    onClick={() => setDailyTime(t)}
                    className={`p-5 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                      dailyTime === t
                        ? "bg-blue-500/15 border-blue-500/50 text-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.1)]"
                        : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    <div className="font-extrabold text-lg">{t} mins</div>
                    <div className="text-3xs text-gray-500 uppercase tracking-wider mt-1">Daily Quest</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-4 mt-6 pt-4 border-t border-white/5">
              <button onClick={handleBack} className="btn-secondary flex-1 py-3 text-sm">Back</button>
              <button onClick={handleNext} className="btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-1.5">
                Calculate Plan
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 7: Summary / Generated Plan */}
        {step === 7 && (
          <div className="space-y-6 text-center animate-fade-in py-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle size={24} />
              </div>
              <h2 className="text-2xl font-black text-white">Speech Plan Compiled! 🎉</h2>
              
              <div className="glass-card p-5 border border-white/10 bg-white/3 space-y-4 text-left">
                <div>
                  <span className="text-3xs font-extrabold text-gray-500 uppercase">Fluency Diagnostic Baseline</span>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-xs text-gray-300 font-semibold">Anxiety Severity Rating:</span>
                    <span className="text-sm font-bold text-rose-400">
                      {severity === "Mild" ? "Mild (25/100)" : severity === "Moderate" ? "Moderate (55/100)" : "Severe (80/100)"}
                    </span>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3">
                  <span className="text-3xs font-extrabold text-gray-500 uppercase">Your Personalized Path</span>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                    We've calibrated a <span className="text-electric-300 font-bold">combined Fluency Shaping & CBT program</span> for you. You'll work on costal breathing, light contacts, and anxiety thought exposure for {dailyTime} minutes a day.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="btn-primary w-full py-3.5 font-bold flex items-center justify-center gap-1.5 mt-6"
            >
              Enter Dashboard
              <Sparkles size={16} />
            </button>
          </div>
        )}

      </div>
    </div>
  )
}
