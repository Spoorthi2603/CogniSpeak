import { useState } from "react"
import { Mic, Wind, BookOpen, PenTool, ArrowLeft } from "lucide-react"
import DAFTool from "../components/tools/DAFTool"
import BreathingTimer from "../components/tools/BreathingTimer"
import CBTJournal from "../components/tools/CBTJournal"
import ReadAloud from "../components/tools/ReadAloud"

const TOOLS = [
  {
    id: "daf",
    title: "Delayed Auditory Feedback (DAF) 🎙️",
    desc: "Speak into uvicorn with a adjustable millisecond delay. Forces a slower, more deliberate talking pace to reduce stammering blocks.",
    icon: Mic,
    color: "text-electric-400 hover:text-electric-300",
    bgClass: "from-electric-500/10 to-blue-500/5 hover:border-electric-500/40"
  },
  {
    id: "breathing",
    title: "Paced Breathing Timer 🌬️",
    desc: "Practice diaphragmatic and costal breathing. Focus your body with custom cycles and automated box, costal, and 4-7-8 timer presets.",
    icon: Wind,
    color: "text-purple-400 hover:text-purple-300",
    bgClass: "from-purple-500/10 to-pink-500/5 hover:border-purple-500/40"
  },
  {
    id: "read-aloud",
    title: "Read Aloud Passage Quest 📖",
    desc: "Record your voice reading curated stories or speeches. Playback the audio and tap on words to identify and flag disfluency triggers.",
    icon: BookOpen,
    color: "text-emerald-400 hover:text-emerald-300",
    bgClass: "from-emerald-500/10 to-teal-500/5 hover:border-emerald-500/40"
  },
  {
    id: "cbt",
    title: "CBT Speech Journal 📝",
    desc: "Reframer anxiety-provoking speech triggers. Construct a personal Fear Hierarchy, log speaking situations, and build speech resilience.",
    icon: PenTool,
    color: "text-amber-400 hover:text-amber-300",
    bgClass: "from-amber-500/10 to-yellow-500/5 hover:border-amber-500/40"
  }
]

export default function Tools() {
  const [activeTool, setActiveTool] = useState(null)

  const handleClose = () => setActiveTool(null)

  // Render launched tool inside a focused layout
  if (activeTool === "daf") {
    return <DAFTool onClose={handleClose} />
  }
  if (activeTool === "breathing") {
    return <BreathingTimer onClose={handleClose} />
  }
  if (activeTool === "read-aloud") {
    return <ReadAloud onClose={handleClose} />
  }
  if (activeTool === "cbt") {
    return <CBTJournal onClose={handleClose} />
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pt-24 space-y-8 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-wide">Speech Therapy Tools 🛠️</h1>
          <p className="text-gray-400 text-sm mt-1 max-w-2xl">
            Fluency shaping, stuttering modification, and cognitive reframing tools inspired by advanced speech therapy clinics.
          </p>
        </div>
      </div>

      {/* Grid of Tool Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {TOOLS.map((tool) => {
          const Icon = tool.icon
          return (
            <div
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              className={`glass-card p-6 flex flex-col justify-between cursor-pointer border border-white/10 transition-all duration-300 transform hover:scale-[1.02] bg-gradient-to-br ${tool.bgClass} shadow-xl`}
            >
              <div>
                <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-5 ${tool.color} border border-white/10`}>
                  <Icon size={24} />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">{tool.title}</h2>
                <p className="text-gray-400 text-sm leading-relaxed mb-6">{tool.desc}</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white/75 group hover:text-white uppercase tracking-wider">
                Launch Tool <span>🚀</span>
              </div>
            </div>
          )
        })}
      </div>
      
    </div>
  )
}
