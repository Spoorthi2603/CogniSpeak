import { useState, useEffect } from "react"
import { ArrowLeft, BookOpen, AlertCircle, Plus, Trash2, ShieldAlert, Award, Star } from "lucide-react"

export default function CBTJournal({ onClose }) {
  const [activeTab, setActiveTab] = useState("reframer") // "reframer" | "hierarchy"
  
  // Thought Reframer States
  const [situation, setSituation] = useState("")
  const [negativeThought, setNegativeThought] = useState("")
  const [distortion, setDistortion] = useState("Catastrophizing")
  const [rationalReframe, setRationalReframe] = useState("")
  const [reframerLogs, setReframerLogs] = useState([])

  // Fear Hierarchy States
  const [newSituation, setNewSituation] = useState("")
  const [newAnxiety, setNewAnxiety] = useState(5)
  const [fearHierarchy, setFearHierarchy] = useState([])

  const [xpToast, setXpToast] = useState(false)

  // Load logs
  useEffect(() => {
    try {
      const savedLogs = JSON.parse(localStorage.getItem("cogni_cbt_logs") || "[]")
      setReframerLogs(savedLogs)

      const savedHierarchy = JSON.parse(localStorage.getItem("cogni_fear_hierarchy") || "[]")
      if (savedHierarchy.length === 0) {
        // Seed default hierarchy items
        const defaults = [
          { id: "1", situation: "Saying my own name to a stranger", anxiety: 8 },
          { id: "2", situation: "Ordering food at a busy counter", anxiety: 6 },
          { id: "3", situation: "Asking for directions from a store clerk", anxiety: 4 },
          { id: "4", situation: "Giving a formal presentation to coworkers", anxiety: 9 },
          { id: "5", situation: "Chatting with a close friend", anxiety: 2 }
        ]
        localStorage.setItem("cogni_fear_hierarchy", JSON.stringify(defaults))
        setFearHierarchy(defaults)
      } else {
        setFearHierarchy(savedHierarchy)
      }
    } catch (e) {
      console.error(e)
    }
  }, [])

  // Award XP helper
  const awardXP = (amount, activityLabel) => {
    try {
      const saved = JSON.parse(localStorage.getItem("cogni_daily_completed") || "[]")
      saved.push({
        id: `cbt_${Date.now()}`,
        text: activityLabel,
        xp: amount,
        completed: true,
        date: new Date().toISOString()
      })
      localStorage.setItem("cogni_daily_completed", JSON.stringify(saved))
      setXpToast(true)
      setTimeout(() => setXpToast(false), 3000)
    } catch (e) {
      console.error(e)
    }
  }

  // Handle saving Thought Reframer Log
  const handleSaveLog = (e) => {
    e.preventDefault()
    if (!situation.trim() || !negativeThought.trim() || !rationalReframe.trim()) return

    const newLog = {
      id: `log_${Date.now()}`,
      date: new Date().toLocaleDateString(),
      situation: situation.trim(),
      negativeThought: negativeThought.trim(),
      distortion,
      rationalReframe: rationalReframe.trim()
    }

    const updatedLogs = [newLog, ...reframerLogs]
    setReframerLogs(updatedLogs)
    localStorage.setItem("cogni_cbt_logs", JSON.stringify(updatedLogs))

    // Clear inputs
    setSituation("")
    setNegativeThought("")
    setRationalReframe("")

    awardXP(10, "Logged and reframed a negative speaking thought! 🧠")
  }

  // Delete log entry
  const handleDeleteLog = (id) => {
    const updated = reframerLogs.filter(log => log.id !== id)
    setReframerLogs(updated)
    localStorage.setItem("cogni_cbt_logs", JSON.stringify(updated))
  }

  // Add Item to Fear Hierarchy
  const handleAddHierarchyItem = (e) => {
    e.preventDefault()
    if (!newSituation.trim()) return

    const newItem = {
      id: `fear_${Date.now()}`,
      situation: newSituation.trim(),
      anxiety: newAnxiety
    }

    const updated = [...fearHierarchy, newItem]
    setFearHierarchy(updated)
    localStorage.setItem("cogni_fear_hierarchy", JSON.stringify(updated))

    setNewSituation("")
    setNewAnxiety(5)

    awardXP(5, "Expanded Speaking Fear Hierarchy! 🛡️")
  }

  // Update anxiety rating on the fly
  const handleUpdateAnxiety = (id, val) => {
    const updated = fearHierarchy.map(item => {
      if (item.id === id) {
        return { ...item, anxiety: Number(val) }
      }
      return item
    })
    setFearHierarchy(updated)
    localStorage.setItem("cogni_fear_hierarchy", JSON.stringify(updated))
  }

  // Delete hierarchy item
  const handleDeleteHierarchyItem = (id) => {
    const updated = fearHierarchy.filter(item => item.id !== id)
    setFearHierarchy(updated)
    localStorage.setItem("cogni_fear_hierarchy", JSON.stringify(updated))
  }

  // Sort hierarchy: lowest anxiety to highest anxiety
  const sortedHierarchy = [...fearHierarchy].sort((a, b) => a.anxiety - b.anxiety)

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pt-24 animate-fade-in space-y-6">
      
      {/* Header back button */}
      <button
        onClick={onClose}
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors py-1.5 px-3 rounded-lg hover:bg-white/5 active:scale-95 text-sm font-semibold"
      >
        <ArrowLeft size={16} />
        Back to Tools
      </button>

      {/* Floating XP reward notification */}
      {xpToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-500 text-white px-5 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-2xl animate-bounce-in border border-emerald-400">
          <Award size={18} />
          <span>Earned XP & level progress! 🌟</span>
        </div>
      )}

      {/* Main card wrapper */}
      <div className="glass-card p-6 md:p-8 bg-[#131314] border-white/5 shadow-2xl relative overflow-hidden space-y-8">
        
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            CBT Speech Journal 📝
          </h2>
          <p className="text-gray-400 text-sm mt-1.5 max-w-xl">
            Cognitive Behavioral Therapy helps you build speaking confidence by changing negative thought patterns and exposing yourself to feared speech tasks.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex gap-2 p-1 bg-white/5 border border-white/10 rounded-xl">
          <button
            onClick={() => setActiveTab("reframer")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "reframer"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Thought Reframer 🧠
          </button>
          <button
            onClick={() => setActiveTab("hierarchy")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "hierarchy"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Fear Hierarchy Builder 🛡️
          </button>
        </div>

        {/* Tab 1: Thought Reframer */}
        {activeTab === "reframer" && (
          <div className="space-y-8 animate-fade-in">
            {/* Form */}
            <form onSubmit={handleSaveLog} className="space-y-4 bg-white/5 p-5 border border-white/10 rounded-2xl">
              <h3 className="font-bold text-white text-base">Reframer a Speech Anxiety Thought</h3>
              
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-400 uppercase">1. What is the Speaking Situation?</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Ordering coffee at Starbucks, raising hand in class..."
                  value={situation}
                  onChange={(e) => setSituation(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-400 uppercase">2. Automatic Negative Thought</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="e.g., I will stutter on the order, hold up the line, and everyone will laugh at me."
                    value={negativeThought}
                    onChange={(e) => setNegativeThought(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-400 uppercase">3. Distortion Type</label>
                  <select
                    value={distortion}
                    onChange={(e) => setDistortion(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                  >
                    <option className="bg-[#131314]" value="Catastrophizing">Catastrophizing (Assuming worst outcomes)</option>
                    <option className="bg-[#131314]" value="Mind Reading">Mind Reading (Thinking others judge you)</option>
                    <option className="bg-[#131314]" value="All-or-Nothing">All-or-Nothing (Fluent or failure)</option>
                    <option className="bg-[#131314]" value="Overgeneralization">Overgeneralization (Stuttered once = will always fail)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-400 uppercase">4. Rational Thought Reframe</label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g., I might stutter, and that's okay. People order coffee all the time, and a few seconds delay is normal. They are focused on their own day."
                  value={rationalReframe}
                  onChange={(e) => setRationalReframe(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex justify-end">
                <button type="submit" className="btn-primary bg-amber-500 hover:bg-amber-600 shadow-amber-500/10 flex items-center gap-1.5 font-bold py-2.5">
                  <Plus size={16} />
                  Save Reframe Log
                </button>
              </div>
            </form>

            {/* List Logs */}
            <div className="space-y-4">
              <h3 className="font-bold text-white text-base">Thought Reframing Diary</h3>
              {reframerLogs.length === 0 ? (
                <p className="text-gray-600 text-sm italic">Your journal is currently empty. Record your first thought reframe!</p>
              ) : (
                <div className="space-y-4 max-h-[300px] overflow-y-auto scrollbar-none pr-1">
                  {reframerLogs.map((log) => (
                    <div key={log.id} className="glass-card p-4 border border-white/5 bg-white/3 flex justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-2xs font-semibold text-gray-500">{log.date}</span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-2xs font-semibold">
                            {log.distortion}
                          </span>
                        </div>
                        <p className="text-sm text-white font-bold"><span className="text-gray-400 font-medium">Situation:</span> {log.situation}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 border-t border-white/5">
                          <p className="text-xs text-red-300 leading-normal"><span className="text-gray-500 font-bold block">Negative Thought:</span> {log.negativeThought}</p>
                          <p className="text-xs text-emerald-300 leading-normal"><span className="text-gray-500 font-bold block">Reframed:</span> {log.rationalReframe}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="text-gray-500 hover:text-red-400 self-start transition-colors p-1"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Fear Hierarchy Builder */}
        {activeTab === "hierarchy" && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 p-4 rounded-xl flex items-start gap-2.5 text-xs leading-normal">
              <AlertCircle size={16} className="shrink-0 text-amber-400 mt-0.5" />
              <p>
                List your speaking situations and rate them from 1 (lowest anxiety) to 10 (highest anxiety). The checklist is automatically ordered from easiest to hardest. Practice exposing yourself starting with the easiest tasks!
              </p>
            </div>

            {/* Form to add item */}
            <form onSubmit={handleAddHierarchyItem} className="flex flex-col sm:flex-row gap-3 bg-white/5 p-4 border border-white/10 rounded-2xl items-end">
              <div className="flex-1 w-full space-y-1 text-left">
                <label className="text-2xs font-bold text-gray-400 uppercase">Feared Situation</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Asking store clerk for assistance..."
                  value={newSituation}
                  onChange={(e) => setNewSituation(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="w-full sm:w-44 space-y-1 text-left">
                <div className="flex justify-between text-2xs font-bold text-gray-400 uppercase">
                  <span>Anxiety Score</span>
                  <span className="text-amber-400 font-bold">{newAnxiety}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={newAnxiety}
                  onChange={(e) => setNewAnxiety(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer h-1.5 bg-white/5 rounded-full"
                />
              </div>

              <button type="submit" className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shrink-0">
                <Plus size={14} />
                Add Task
              </button>
            </form>

            {/* List Hierarchy */}
            <div className="space-y-4">
              <h3 className="font-bold text-white text-base">Fear Ladder (Easiest to Hardest)</h3>
              <div className="space-y-2 max-h-[300px] overflow-y-auto scrollbar-none pr-1">
                {sortedHierarchy.map((item, idx) => {
                  const levelColor =
                    item.anxiety <= 3
                      ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/20"
                      : item.anxiety <= 7
                      ? "text-amber-400 bg-amber-400/10 border-amber-400/20"
                      : "text-red-400 bg-red-400/10 border-red-400/20"

                  return (
                    <div key={item.id} className="glass-card px-4 py-3 border border-white/5 bg-white/2 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-6 h-6 rounded-full bg-white/5 text-gray-400 text-xs font-bold flex items-center justify-center border border-white/10">
                          {idx + 1}
                        </div>
                        <p className="text-xs text-white font-medium flex-1">{item.situation}</p>
                      </div>

                      {/* Anxiety Rating Adjustment */}
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end gap-1">
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={item.anxiety}
                            onChange={(e) => handleUpdateAnxiety(item.id, e.target.value)}
                            className="w-20 sm:w-28 accent-amber-500 cursor-pointer h-1 bg-white/5 rounded-full"
                          />
                          <span className={`px-2 py-0.5 rounded-full text-3xs font-black border uppercase tracking-wider ${levelColor}`}>
                            Anxiety: {item.anxiety}/10
                          </span>
                        </div>

                        <button
                          onClick={() => handleDeleteHierarchyItem(item.id)}
                          className="text-gray-600 hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  )
}
