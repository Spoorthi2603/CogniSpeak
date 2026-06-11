import { Mic } from "lucide-react"

// Common English filler words to detect locally
const FILLER_WORDS = [
  'um', 'uh', 'like', 'you know', 'actually', 'basically', 'literally',
  'right', 'well', 'hmm', 'er', 'ah', 'kind of', 'sort of', 'i mean',
  'okay so', 'so like', 'you see'
]

// Common English stop words
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'shall', 'can', 'this', 'that', 'these', 'those',
  'it', 'its', 'i', 'you', 'he', 'she', 'we', 'they', 'me', 'him', 'her',
  'us', 'them', 'my', 'your', 'his', 'our', 'their', 'what', 'which', 'who',
  'not', 'no', 'from', 'about', 'up', 'out', 'so', 'if', 'as', 'just',
])

function StatChip({ value, label, color = "text-white", bg = "bg-white/5" }) {
  return (
    <div className={`${bg} rounded-xl p-2 text-center flex flex-col items-center justify-center min-w-0`}>
      <div className={`font-bold text-sm leading-none ${color}`}>{value ?? "--"}</div>
      <div className="text-gray-500 text-[9px] uppercase tracking-wider mt-0.5 leading-none">{label}</div>
    </div>
  )
}

export default function GoogleAssistantCard({
  isRecording,
  currentCaption,
  interimTranscript,
  finalTranscript,
  feedback
}) {
  const hasSpeech = currentCaption || interimTranscript

  // Rolling caption: show last 6 finalized words dimmed + live interim bright
  const finalWordArr = currentCaption ? currentCaption.trim().split(/\s+/) : []
  const recentFinal = finalWordArr.length > 6 ? finalWordArr.slice(-6).join(" ") : currentCaption

  // ── Compute stats from transcript ──────────────────────────────
  const cleanText = (finalTranscript || "").trim()
  const allWords = cleanText ? cleanText.split(/\s+/).filter(Boolean) : []
  const wordCount = allWords.length

  // Unique meaningful words (excluding stop words)
  const meaningfulWords = allWords
    .map(w => w.toLowerCase().replace(/[^a-z']/g, ""))
    .filter(w => w.length > 1 && !STOP_WORDS.has(w))
  const uniqueWordCount = new Set(meaningfulWords).size

  // Stop word count
  const stopWordCount = allWords.filter(w =>
    STOP_WORDS.has(w.toLowerCase().replace(/[^a-z]/g, ""))
  ).length

  // Local filler word detection from transcript
  const lowerText = cleanText.toLowerCase()
  const localFillerInstances = []
  FILLER_WORDS.forEach(f => {
    const regex = new RegExp(`\\b${f}\\b`, "g")
    const matches = lowerText.match(regex)
    if (matches) localFillerInstances.push(...matches)
  })

  // Prefer backend-detected fillers (more accurate), fall back to local
  const backendFillers = feedback?.filler_words_detected || []
  const fillerInstances = backendFillers.length > 0 ? backendFillers : localFillerInstances
  const fillerCount = fillerInstances.length
  const uniqueFillers = [...new Set(fillerInstances.map(f => f.toLowerCase()))]

  // Backend metrics
  const confidence = feedback?.confidence_score
  const speechRate = feedback?.speech_rate
  const anxietyLevel = feedback?.anxiety_level

  const anxietyColor = { Low: "text-emerald-400", Moderate: "text-amber-400", High: "text-red-400" }[anxietyLevel] || "text-gray-500"
  const anxietyBg   = { Low: "bg-emerald-400/10", Moderate: "bg-amber-400/10", High: "bg-red-400/10" }[anxietyLevel] || "bg-white/5"

  return (
    <div className="w-full bg-[#0f0f10] rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden flex flex-col select-none transition-all duration-300">

      {/* ── Top Bar ──────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2 text-gray-400">
        {/* CogniSpeak AI Logo */}
        <svg className="w-7 h-7 shrink-0" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="cs-logo-grad2" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="50%" stopColor="#4f8ef7" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
            <linearGradient id="cs-wave-grad2" x1="0" y1="0" x2="32" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="15" stroke="url(#cs-logo-grad2)" strokeWidth="1" strokeOpacity="0.3" />
          <path d="M16 8 C13 8 10 9.5 9 12 C8 14 8.5 15.5 8 17 C7.5 18.5 7 20 8.5 21.5 C10 23 12 22.5 13 22 C14 21.5 15 21 16 21"
            stroke="url(#cs-logo-grad2)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M16 8 C19 8 22 9.5 23 12 C24 14 23.5 15.5 24 17 C24.5 18.5 25 20 23.5 21.5 C22 23 20 22.5 19 22 C18 21.5 17 21 16 21"
            stroke="url(#cs-logo-grad2)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1="16" y1="8" x2="16" y2="21" stroke="url(#cs-logo-grad2)" strokeWidth="1" strokeOpacity="0.5" strokeDasharray="2 2" />
          <path d="M10.5 13.5 C11.5 13 12.5 13.5 13 14.5" stroke="url(#cs-logo-grad2)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M21.5 13.5 C20.5 13 19.5 13.5 19 14.5" stroke="url(#cs-logo-grad2)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M11 24.5 Q16 26.5 21 24.5" stroke="url(#cs-wave-grad2)" strokeWidth="1.4" strokeLinecap="round" fill="none" strokeOpacity="0.9" />
          <path d="M13 27 Q16 28.5 19 27" stroke="url(#cs-wave-grad2)" strokeWidth="1.2" strokeLinecap="round" fill="none" strokeOpacity="0.6" />
        </svg>

        {/* Brand pill */}
        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-[10px] font-medium tracking-wide">
          <Mic size={9} className="text-indigo-400" />
          <span>CogniSpeak AI</span>
        </div>

        {/* Live indicator */}
        {isRecording && (
          <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            LIVE
          </div>
        )}
        {!isRecording && <div className="w-12" />}
      </div>

      {/* ── Live Transcription ───────────────────────────────── */}
      <div className="px-4 min-h-[80px] flex items-start">
        <p className="text-xl font-light leading-snug tracking-wide text-gray-100 break-words w-full">
          {isRecording ? (
            hasSpeech ? (
              <>
                {recentFinal && <span className="opacity-40">{recentFinal} </span>}
                <span className="text-white font-normal">{interimTranscript}</span>
              </>
            ) : (
              <span className="text-gray-500 italic font-light inline-flex items-center gap-1 text-base">
                Listening
                <span className="inline-flex gap-0.5 ml-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                </span>
              </span>
            )
          ) : (
            <span className="text-gray-600 text-base italic font-light">
              Start speaking to see live analysis...
            </span>
          )}
        </p>
      </div>

      {/* ── Real-time Stats Grid ─────────────────────────────── */}
      <div className="grid grid-cols-4 gap-1.5 px-4 mt-3">
        <StatChip
          value={wordCount > 0 ? wordCount : (isRecording ? "0" : "--")}
          label="Words"
          color="text-sky-300"
          bg="bg-sky-500/10"
        />
        <StatChip
          value={fillerCount > 0 ? fillerCount : (isRecording ? "0" : "--")}
          label="Fillers"
          color={fillerCount > 3 ? "text-amber-400" : fillerCount > 0 ? "text-amber-300" : "text-emerald-400"}
          bg={fillerCount > 3 ? "bg-amber-400/10" : fillerCount > 0 ? "bg-amber-400/8" : "bg-emerald-400/10"}
        />
        <StatChip
          value={uniqueWordCount > 0 ? uniqueWordCount : (isRecording ? "0" : "--")}
          label="Unique"
          color="text-purple-300"
          bg="bg-purple-500/10"
        />
        <StatChip
          value={stopWordCount > 0 ? stopWordCount : (isRecording ? "0" : "--")}
          label="Stop W."
          color="text-gray-400"
          bg="bg-white/5"
        />
      </div>

      {/* ── Backend Metrics Row ──────────────────────────────── */}
      <div className="grid grid-cols-3 gap-1.5 px-4 mt-1.5">
        <StatChip
          value={confidence != null ? `${Math.round(confidence)}%` : (isRecording ? "…" : "--")}
          label="Confidence"
          color="text-electric-400"
          bg="bg-electric-500/10"
        />
        <StatChip
          value={speechRate != null ? Math.round(speechRate) : (isRecording ? "…" : "--")}
          label="WPM"
          color="text-violet-300"
          bg="bg-violet-500/10"
        />
        <StatChip
          value={anxietyLevel || (isRecording ? "…" : "--")}
          label="Anxiety"
          color={anxietyColor}
          bg={anxietyBg}
        />
      </div>

      {/* ── Filler Word Tags ─────────────────────────────────── */}
      <div className="px-4 mt-2 min-h-[24px]">
        {uniqueFillers.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {uniqueFillers.slice(0, 6).map((fw, i) => (
              <span key={i} className="px-2 py-0.5 rounded-md bg-amber-400/10 border border-amber-400/20 text-amber-300 text-[10px] font-medium">
                {fw}
              </span>
            ))}
            {uniqueFillers.length > 6 && (
              <span className="px-2 py-0.5 rounded-md bg-white/5 text-gray-500 text-[10px]">
                +{uniqueFillers.length - 6} more
              </span>
            )}
          </div>
        ) : isRecording ? (
          <p className="text-gray-600 text-[10px] italic">No filler words detected yet ✓</p>
        ) : null}
      </div>

      {/* ── Bottom Glow Wave ─────────────────────────────────── */}
      <div className="h-9 w-full relative mt-3 flex items-end">
        {isRecording && (
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#6366f1]/15 via-[#4f8ef7]/5 to-transparent blur-md pointer-events-none rounded-b-2xl assistant-ambient-glow" />
        )}
        <svg viewBox="0 0 100 20" className="w-full h-7 block pointer-events-none z-10" preserveAspectRatio="none">
          <defs>
            <linearGradient id="cs-wave-bottom2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="33%" stopColor="#4f8ef7" />
              <stop offset="66%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            <filter id="cs-wave-glow2" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          {isRecording ? (
            <>
              <path d="M 0 19 Q 50 6 100 19" fill="none" stroke="url(#cs-wave-bottom2)" strokeWidth="1"
                className="opacity-40 assistant-wave-path" style={{ animationDelay: "-1s", transformOrigin: "bottom center" }} />
              <path d="M 0 19 Q 50 2 100 19" fill="none" stroke="url(#cs-wave-bottom2)" strokeWidth="2.5"
                className="assistant-wave-path" filter="url(#cs-wave-glow2)" />
            </>
          ) : (
            <line x1="0" y1="19" x2="100" y2="19" stroke="url(#cs-wave-bottom2)" strokeWidth="1.5" className="opacity-15" />
          )}
        </svg>
      </div>

    </div>
  )
}
