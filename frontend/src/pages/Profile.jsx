import { useState, useEffect } from "react"
import { ArrowLeft, Settings, User, Clock, Bell, Award, Sparkles, RefreshCw, AlertTriangle } from "lucide-react"

export default function Profile() {
  const [userName, setUserName] = useState("")
  const [severityInfo, setSeverityInfo] = useState(null)
  const [latestScore, setLatestScore] = useState(null)
  
  // Settings Form States
  const [reminderTime, setReminderTime] = useState("08:00")
  const [dailyGoalMins, setDailyGoalMins] = useState(15)
  const [therapyFocus, setTherapyFocus] = useState("combined")
  const [notificationsOn, setNotificationsOn] = useState(true)

  const [toastMessage, setToastMessage] = useState(null)

  // Load preferences
  useEffect(() => {
    const name = localStorage.getItem("cs_user") || ""
    setUserName(name)

    try {
      const sev = JSON.parse(localStorage.getItem("cs_severity_info"))
      setSeverityInfo(sev)

      const prefs = JSON.parse(localStorage.getItem("cs_preferences"))
      if (prefs) {
        setReminderTime(prefs.reminderTime || "08:00")
        setDailyGoalMins(prefs.dailyGoalMins || 15)
        setTherapyFocus(prefs.therapyFocus || "combined")
        setNotificationsOn(prefs.notificationsOn ?? true)
      }
    } catch (e) {
      console.error(e)
    }

    if (name) {
      fetch(`http://${window.location.hostname}:8000/api/history/${name}`)
        .then(res => {
          if (res.ok) return res.json()
          return []
        })
        .then(data => {
          if (data && data.length > 0) {
            const valid = data.find(s => s.overall_score != null)
            if (valid) {
              setLatestScore(valid.overall_score)
            }
          }
        })
        .catch(err => console.warn("Could not retrieve user history:", err))
    }
  }, [])

  // Save preferences
  const handleSavePreferences = (e) => {
    e.preventDefault()
    
    const prefs = {
      reminderTime,
      dailyGoalMins,
      therapyFocus,
      notificationsOn
    }

    localStorage.setItem("cs_preferences", JSON.stringify(prefs))
    const email = localStorage.getItem("cs_user_email")
    if (email) {
      localStorage.setItem(`cs_preferences_${email}`, JSON.stringify(prefs))
    }

    setToastMessage("Settings saved successfully! ⚙️")
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Clear data and restart onboarding
  const handleResetProfile = () => {
    if (window.confirm("Are you sure you want to reset your speaking quest profile? This will clear all XP progress, badges, and diagnostic scores.")) {
      const email = localStorage.getItem("cs_user_email")

      localStorage.removeItem("cs_user")
      localStorage.removeItem("cs_user_email")
      localStorage.removeItem("cs_severity_info")
      localStorage.removeItem("cs_preferences")
      localStorage.removeItem("cogni_daily_completed")
      localStorage.removeItem("cogni_forum_threads")
      localStorage.removeItem("cogni_cbt_logs")
      localStorage.removeItem("cogni_fear_hierarchy")
      localStorage.removeItem("cogni_game_scores")
      
      if (email) {
        localStorage.removeItem(`cs_severity_info_${email}`)
        localStorage.removeItem(`cs_preferences_${email}`)
        localStorage.removeItem(`cogni_cbt_logs_${email}`)
        localStorage.removeItem(`cogni_fear_hierarchy_${email}`)
        localStorage.removeItem(`cogni_daily_completed_${email}`)
        localStorage.removeItem(`cogni_game_scores_${email}`)
      }
      
      // Hard redirect to onboarding
      window.location.href = "/onboarding"
    }
  }

  // Log Out without resetting historical data
  const handleLogout = () => {
    const email = localStorage.getItem("cs_user_email")
    if (email) {
      // Backup all active user states before clearing
      const sev = localStorage.getItem("cs_severity_info")
      if (sev) localStorage.setItem(`cs_severity_info_${email}`, sev)

      const prefs = localStorage.getItem("cs_preferences")
      if (prefs) localStorage.setItem(`cs_preferences_${email}`, prefs)

      const cbt = localStorage.getItem("cogni_cbt_logs")
      if (cbt) localStorage.setItem(`cogni_cbt_logs_${email}`, cbt)

      const hierarchy = localStorage.getItem("cogni_fear_hierarchy")
      if (hierarchy) localStorage.setItem(`cogni_fear_hierarchy_${email}`, hierarchy)

      const completed = localStorage.getItem("cogni_daily_completed")
      if (completed) localStorage.setItem(`cogni_daily_completed_${email}`, completed)

      const scores = localStorage.getItem("cogni_game_scores")
      if (scores) localStorage.setItem(`cogni_game_scores_${email}`, scores)
    }

    localStorage.removeItem("cs_user")
    localStorage.removeItem("cs_user_email")
    localStorage.removeItem("cs_severity_info")
    localStorage.removeItem("cs_preferences")
    localStorage.removeItem("cogni_daily_completed")
    localStorage.removeItem("cogni_cbt_logs")
    localStorage.removeItem("cogni_fear_hierarchy")
    localStorage.removeItem("cogni_game_scores")

    window.location.href = "/auth"
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pt-24 space-y-6 animate-fade-in">
      
      {/* Toast alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-500 text-white px-5 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-2xl animate-bounce-in border border-emerald-400">
          <CheckCircle2 size={18} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main card */}
      <div className="glass-card p-6 md:p-8 bg-[#131314] border-white/5 shadow-2xl relative overflow-hidden space-y-8">
        
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Settings size={22} className="text-electric-400" />
            Speech Quest Profile Settings
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Configure your daily coaching goals, change therapy focus, or reset speech diagnostics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          
          {/* Stats overview column */}
          <div className="md:col-span-1 space-y-6 bg-white/3 p-5 border border-white/5 rounded-2xl">
            <div className="text-center space-y-2 border-b border-white/5 pb-4">
              <div className="w-16 h-16 rounded-full bg-electric-500/20 border border-electric-500/30 flex items-center justify-center mx-auto text-electric-400">
                <User size={32} />
              </div>
              <h3 className="text-lg font-bold text-white leading-none">{userName || "Vocal Questor"}</h3>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-electric-500/10 border border-electric-400/20 text-electric-400 text-3xs font-black uppercase">
                Active Student
              </span>
            </div>

            {severityInfo && (
              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-3xs font-semibold text-gray-500 uppercase tracking-wider block">Baseline Severity</span>
                  <span className="text-white font-bold block mt-0.5">
                    {severityInfo.severityScore} / 100 ({severityInfo.severityScore <= 35 ? "Mild" : severityInfo.severityScore <= 70 ? "Moderate" : "Severe"})
                  </span>
                </div>
                {latestScore != null && (
                  <div>
                    <span className="text-3xs font-semibold text-gray-500 uppercase tracking-wider block">Latest Speaking Score</span>
                    <span className="text-emerald-400 font-bold block mt-0.5">
                      {Math.round(latestScore)} / 100
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-3xs font-semibold text-gray-500 uppercase tracking-wider block">Disfluency Focus</span>
                  <span className="text-amber-400 font-bold block mt-0.5 capitalize">
                    {severityInfo.stutterType || "Mixed"}
                  </span>
                </div>
                <div>
                  <span className="text-3xs font-semibold text-gray-500 uppercase tracking-wider block">Diagnostic Completed</span>
                  <span className="text-gray-400 font-medium block mt-0.5">
                    {new Date(severityInfo.registeredAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Preferences editing form */}
          <form onSubmit={handleSavePreferences} className="md:col-span-2 space-y-4">
            <h3 className="font-bold text-white text-base">Practice Preferences</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-400 uppercase flex items-center gap-1.5">
                  <Clock size={14} className="text-purple-400" />
                  Preferred Reminder Time
                </label>
                <input
                  type="time"
                  required
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-electric-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-400 uppercase flex items-center gap-1.5">
                  <Sparkles size={14} className="text-electric-400" />
                  Daily Practice Goal
                </label>
                <select
                  value={dailyGoalMins}
                  onChange={(e) => setDailyGoalMins(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-electric-500"
                >
                  <option className="bg-[#131314]" value="10">10 Minutes / Day</option>
                  <option className="bg-[#131314]" value="15">15 Minutes / Day</option>
                  <option className="bg-[#131314]" value="20">20 Minutes / Day</option>
                  <option className="bg-[#131314]" value="30">30 Minutes / Day</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-400 uppercase flex items-center gap-1.5">
                <Award size={14} className="text-amber-400" />
                Primary Therapy Approach
              </label>
              <select
                value={therapyFocus}
                onChange={(e) => setTherapyFocus(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-electric-500"
              >
                <option className="bg-[#131314]" value="combined">Combined (Fluency Shaping + Stutter Modification + CBT)</option>
                <option className="bg-[#131314]" value="fluency">Fluency Shaping (Easy Onset, Breathing focus)</option>
                <option className="bg-[#131314]" value="modification">Stutter Modification (Desensitization, Pull-outs)</option>
                <option className="bg-[#131314]" value="cbt">CBT Mindset (Anxiety logs, exposure ladder)</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2 pb-4">
              <input
                type="checkbox"
                id="notify-check"
                checked={notificationsOn}
                onChange={(e) => setNotificationsOn(e.target.checked)}
                className="accent-electric-500 w-4 h-4 cursor-pointer"
              />
              <label htmlFor="notify-check" className="text-xs font-semibold text-gray-400 cursor-pointer select-none flex items-center gap-1">
                <Bell size={12} className="text-gray-500" />
                Enable Web Reminders & Daily Streak Warnings
              </label>
            </div>

            <div className="flex justify-between items-center border-t border-white/5 pt-6 flex-wrap gap-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-red-500/80 hover:text-white text-gray-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 shadow-lg"
                >
                  Log Out
                </button>
                <button
                  type="button"
                  onClick={handleResetProfile}
                  className="px-4 py-2 bg-red-500/10 border border-red-500/30 hover:bg-red-500 hover:text-white text-red-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 shadow-lg shadow-red-500/5"
                >
                  <RefreshCw size={12} />
                  Reset Profile
                </button>
              </div>

              <button
                type="submit"
                className="btn-primary text-xs font-bold px-6 py-2"
              >
                Save Preferences
              </button>
            </div>
          </form>

        </div>

      </div>

    </div>
  )
}

function CheckCircle2(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="lucide lucide-check-circle-2"
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}
