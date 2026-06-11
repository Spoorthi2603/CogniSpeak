import { Brain, Mic, Eye, Zap, MessageSquare, Activity } from "lucide-react"
import GoogleAssistantCard from "./GoogleAssistantCard"

function MetricBar({ value, max = 100, color = "bg-electric-500" }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className="w-full bg-white/5 rounded-full h-2 mt-1">
      <div className={`${color} h-2 rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
    </div>
  )
}

function MetricCard({ icon: Icon, label, value, unit = "", color, barColor, showBar = true }) {
  return (
    <div className="metric-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={14} className={color} />
          <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">{label}</span>
        </div>
        <span className="text-white font-bold text-sm">
          {value != null ? `${typeof value === "number" ? Math.round(value) : value}${unit}` : "--"}
        </span>
      </div>
      {showBar && value != null && <MetricBar value={value} color={barColor} />}
    </div>
  )
}

export default function LiveFeedback({
  feedback,
  isRecording,
  currentCaption,
  interimTranscript,
  isListening,
  finalTranscript
}) {
  const anxietyLevel = feedback?.anxiety_level || "Low"
  const anxietyConfig = {
    Low: { cls: "anxiety-low", label: "Low Anxiety", pulse: false },
    Moderate: { cls: "anxiety-moderate", label: "Moderate Anxiety", pulse: false },
    High: { cls: "anxiety-high", label: "High Anxiety", pulse: true },
  }[anxietyLevel]

  const fillerWords = feedback?.filler_words_detected || []
  const suggestions = feedback?.suggestions || []

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Google Assistant-style Speak Card */}
      <GoogleAssistantCard
        isRecording={isRecording}
        isListening={isListening}
        currentCaption={currentCaption}
        interimTranscript={interimTranscript}
        finalTranscript={finalTranscript}
        feedback={feedback}
      />

      {/* No Face Warning Banner */}
      {isRecording && feedback?.eye_contact === 0 && (
        <div className="bg-red-500/20 border border-red-500/40 text-red-300 px-4 py-3 rounded-2xl flex items-center gap-2 text-sm font-semibold animate-pulse shadow-lg shadow-red-500/10">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
          <span>No face detected. Align your camera so we can see you! 👁️</span>
        </div>
      )}

      {/* Anxiety Level Badge */}
      <div className={`glass-card p-4 border ${anxietyConfig.cls} relative overflow-hidden`}>
        {anxietyConfig.pulse && (
          <span className={`absolute inset-0 rounded-2xl border ${anxietyConfig.cls} anxiety-ring pointer-events-none`} />
        )}
        <div className="flex items-center gap-3">
          <div className={`relative w-10 h-10 rounded-xl flex items-center justify-center ${anxietyConfig.cls}`}>
            <Brain size={20} />
          </div>
          <div>
            <div className="text-xs text-gray-400 uppercase tracking-wider font-medium">Anxiety Level 👾</div>
            <div className={`font-bold text-lg ${anxietyConfig.cls.split(" ")[0]}`}>{anxietyConfig.label}</div>
          </div>
        </div>
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-500">Anxiety Score</span>
            <span className="text-white font-medium">{Math.round(feedback?.anxiety_score ?? 0)} / 100</span>
          </div>
          <MetricBar value={feedback?.anxiety_score ?? 0} color={anxietyLevel === "Low" ? "bg-emerald-400" : anxietyLevel === "Moderate" ? "bg-amber-400" : "bg-red-400"} />
        </div>
      </div>

      {/* Metrics */}
      <MetricCard
        icon={Zap}
        label="Hero Confidence 😎"
        value={feedback?.confidence_score}
        unit="%"
        color="text-electric-400"
        barColor="bg-electric-500"
      />
      <MetricCard
        icon={Mic}
        label="Speech Speed ⏱️"
        value={feedback?.speech_rate}
        unit=" wpm"
        color="text-purple-400"
        barColor="bg-purple-500"
        showBar={false}
      />
      <MetricCard
        icon={Eye}
        label="Eye Laser Focus 👁️"
        value={feedback?.eye_contact}
        unit="%"
        color="text-emerald-400"
        barColor="bg-emerald-500"
      />

      {/* Filler words */}
      <div className="metric-card">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Activity size={14} className="text-amber-400" />
            <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">Filler Monsters 👾</span>
          </div>
          <span className="text-white font-bold text-sm">{fillerWords.length}</span>
        </div>
        {fillerWords.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {[...new Set(fillerWords)].slice(0, 6).map((fw, i) => (
              <span key={i} className="px-2 py-0.5 rounded-md bg-amber-400/10 border border-amber-400/20 text-amber-300 text-xs">{fw}</span>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 text-xs">{isRecording ? "None detected yet" : "Start your speech quest!"}</p>
        )}
      </div>

      {/* Latest suggestion */}
      {suggestions.length > 0 && (
        <div className="glass-card p-4 border border-electric-500/20 bg-electric-500/5 flex-1">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare size={14} className="text-electric-400" />
            <span className="text-electric-400 text-xs font-medium uppercase tracking-wider">Speaking Buddy Says 💬</span>
          </div>
          <ul className="space-y-2">
            {suggestions.slice(0, 3).map((s, i) => (
              <li key={i} className="text-gray-300 text-xs leading-relaxed flex items-start gap-2">
                <span className="text-electric-400 mt-0.5 shrink-0">›</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!isRecording && !feedback && (
        <div className="glass-card p-6 text-center text-gray-500 text-sm flex-1 flex items-center justify-center">
          <div>
            <Activity size={32} className="mx-auto mb-2 opacity-30" />
            <p>Live speech stars will appear here when you start talking!</p>
          </div>
        </div>
      )}
    </div>
  )
}
