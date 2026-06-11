import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Play, Square, Volume2, Award, CheckCircle, RotateCcw, AlertCircle, Mic, Star } from "lucide-react"

const PASSAGES = [
  {
    id: "tortoise",
    title: "The Tortoise and the Hare 🐢🐰",
    difficulty: "Easy",
    text: "A Hare was making fun of the Tortoise one day for being so slow. Do you ever get there? he asked with a laugh. Yes, replied the Tortoise, and I get there sooner than you think. Run a race and you will see. The Hare was amused and agreed. So the Fox was chosen as the judge. The race started and the Hare was soon far out of sight. To show how easy it was, he lay down to take a nap. The Tortoise walked slowly but steadily. He passed the sleeping Hare and finished the race first!"
  },
  {
    id: "gettysburg",
    title: "Gettysburg Address (Excerpt) 🇺🇸",
    difficulty: "Medium",
    text: "Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal. Now we are engaged in a great civil war, testing whether that nation, or any nation so conceived and so dedicated, can long endure. We are met on a great battlefield of that war. We have come to dedicate a portion of that field, as a final resting place for those who here gave their lives that that nation might live."
  },
  {
    id: "universe",
    title: "The Universe and Space 🌌",
    difficulty: "Hard",
    text: "The universe is an infinite expanse of space and time, containing billions of galaxies, stars, planets, and black holes. Space is not completely empty; it is a near-perfect vacuum containing a low density of particles, predominantly a plasma of hydrogen and helium. The cosmic microwave background radiation is the oldest electromagnetic radiation in the universe, dating back to the epoch of recombination. Cosmic expansion continues to accelerate, driven by dark energy, which constitutes approximately sixty-eight percent of the universe."
  }
]

export default function ReadAloud({ onClose }) {
  const [selectedIdx, setSelectedIdx] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [isReviewMode, setIsReviewMode] = useState(false)
  const [audioUrl, setAudioUrl] = useState(null)
  const [flaggedWords, setFlaggedWords] = useState([]) // indices of flagged words
  const [selfRating, setSelfRating] = useState(3)
  const [isCompleted, setIsCompleted] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)

  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const recordingTimerRef = useRef(null)

  const passage = selectedIdx !== null ? PASSAGES[selectedIdx] : null

  // Recording timer
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1)
      }, 1000)
    } else {
      clearInterval(recordingTimerRef.current)
    }
    return () => clearInterval(recordingTimerRef.current)
  }, [isRecording])

  // Clean up audio URL
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
  }, [audioUrl])

  const startRecording = async () => {
    audioChunksRef.current = []
    setRecordingSeconds(0)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data)
        }
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" })
        const url = URL.createObjectURL(audioBlob)
        setAudioUrl(url)
        setIsReviewMode(true)
        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (err) {
      alert("Could not access microphone. Please check permissions and try again.")
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const toggleWordFlag = (index) => {
    setFlaggedWords((prev) => {
      if (prev.includes(index)) {
        return prev.filter((i) => i !== index)
      } else {
        return [...prev, index]
      }
    })
  }

  const handleReset = () => {
    setIsRecording(false)
    setIsReviewMode(false)
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(null)
    setFlaggedWords([])
    setSelfRating(3)
    setIsCompleted(false)
    setRecordingSeconds(0)
  }

  const handleComplete = () => {
    setIsCompleted(true)

    // Award XP in LocalStorage
    try {
      const saved = JSON.parse(localStorage.getItem("cogni_daily_completed") || "[]")
      saved.push({
        id: `read_${Date.now()}`,
        text: `Completed Read Aloud: ${passage.title}! 📖`,
        xp: 20,
        completed: true,
        date: new Date().toISOString()
      })
      localStorage.setItem("cogni_daily_completed", JSON.stringify(saved))
    } catch (e) {
      console.error(e)
    }
  }

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 pt-24 animate-fade-in space-y-6">
      
      {/* Header back button */}
      <button
        onClick={selectedIdx !== null && !isRecording && !isReviewMode && !isCompleted ? () => setSelectedIdx(null) : onClose}
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors py-1.5 px-3 rounded-lg hover:bg-white/5 active:scale-95 text-sm font-semibold"
      >
        <ArrowLeft size={16} />
        {selectedIdx !== null && !isRecording && !isReviewMode && !isCompleted ? "Change Passage" : "Back to Tools"}
      </button>

      {selectedIdx === null ? (
        /* Passage Library selection screen */
        <div className="glass-card p-6 md:p-8 bg-[#131314] border-white/5 shadow-2xl space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Read Aloud Passage Library 📖</h2>
            <p className="text-gray-400 text-sm mt-1">
              Select a passage to practice. Record your voice as you read, play it back, and flag words where you experience blocks or repetitions.
            </p>
          </div>

          <div className="space-y-4">
            {PASSAGES.map((p, idx) => {
              const diffColor =
                p.difficulty === "Easy"
                  ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/20"
                  : p.difficulty === "Medium"
                  ? "text-amber-400 bg-amber-400/10 border-amber-400/20"
                  : "text-red-400 bg-red-400/10 border-red-400/20"
              
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedIdx(idx)}
                  className="glass-card p-5 border border-white/10 hover:border-electric-500/50 bg-white/5 hover:bg-white/10 cursor-pointer transition-all duration-200 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-white">{p.title}</h3>
                    <p className="text-gray-500 text-xs line-clamp-1">{p.text}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-2xs font-bold border uppercase tracking-wider ${diffColor}`}>
                    {p.difficulty}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      ) : isCompleted ? (
        /* Completed Quest summary */
        <div className="glass-card p-8 text-center space-y-6 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/20 shadow-2xl animate-bounce-in">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
            <CheckCircle size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">Passage Quest Completed! 🏆</h2>
            <p className="text-gray-400 text-sm max-w-md mx-auto">
              Fantastic reading! You completed "{passage.title}" with a self-rating of {selfRating} stars, and marked {flaggedWords.length} disfluent moments.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-sm">
            <Award size={16} />
            Earned +20 Speaking XP!
          </div>
          <div>
            <button
              onClick={handleReset}
              className="btn-primary"
            >
              Read Another Passage
            </button>
          </div>
        </div>
      ) : (
        /* Active Reading or Review mode card */
        <div className="glass-card p-6 md:p-8 bg-[#131314] border-white/5 shadow-2xl relative overflow-hidden space-y-6">
          
          <div className="flex justify-between items-start border-b border-white/5 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white">{passage.title}</h2>
              <span className="text-gray-400 text-xs">
                {isReviewMode ? "Step 2: Playback & Flag Disfluencies" : "Step 1: Record Reading Passage"}
              </span>
            </div>
            {isRecording && (
              <div className="flex items-center gap-2 bg-red-500/25 border border-red-500/40 text-red-300 px-3 py-1 rounded-full text-xs font-semibold animate-pulse">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                {formatTime(recordingSeconds)} REC
              </div>
            )}
          </div>

          {/* Reading text block */}
          <div className="w-full bg-black/40 border border-white/5 p-6 rounded-2xl min-h-[160px] max-h-[300px] overflow-y-auto leading-relaxed select-none">
            {isReviewMode ? (
              /* Review Mode: Clickable words */
              <div className="flex flex-wrap gap-x-1.5 gap-y-2.5">
                {passage.text.split(" ").map((word, idx) => {
                  const isFlagged = flaggedWords.includes(idx)
                  return (
                    <button
                      key={idx}
                      onClick={() => toggleWordFlag(idx)}
                      className={`px-1.5 py-0.5 rounded-lg text-sm font-normal transition-all active:scale-95 ${
                        isFlagged
                          ? "bg-red-500/20 border border-red-500/40 text-red-300 font-medium"
                          : "text-gray-300 hover:bg-white/5 border border-transparent hover:border-white/10"
                      }`}
                    >
                      {word}
                    </button>
                  )
                })}
              </div>
            ) : (
              /* Normal Reading Mode */
              <p className="text-gray-300 text-base font-light text-left leading-relaxed">
                {passage.text}
              </p>
            )}
          </div>

          {/* Interaction controls block */}
          {isReviewMode ? (
            /* Review panel */
            <div className="space-y-6 pt-4 border-t border-white/5 animate-fade-in">
              <div className="bg-white/5 p-4 border border-white/10 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Volume2 size={20} className="text-electric-400" />
                  <audio src={audioUrl} controls className="h-9 focus:outline-none accent-electric-500" />
                </div>
                <div className="text-center md:text-right">
                  <span className="text-xs text-gray-500 block">Flagged Disfluencies</span>
                  <span className="text-red-400 font-bold font-mono text-base">{flaggedWords.length} words</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Self rating stars */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-400 uppercase">Fluency Self-Rating:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setSelfRating(star)}
                        className="p-1 hover:scale-110 active:scale-90 transition-transform"
                      >
                        <Star
                          size={18}
                          className={star <= selfRating ? "text-amber-400 fill-amber-400" : "text-gray-600"}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all"
                  >
                    <RotateCcw size={14} />
                    Retry
                  </button>
                  <button
                    onClick={handleComplete}
                    className="btn-primary text-sm font-bold px-6 py-2 flex items-center gap-1.5"
                  >
                    <Award size={16} />
                    Claim Rewards
                  </button>
                </div>
              </div>

              <div className="bg-amber-500/15 border border-amber-500/20 text-amber-300 p-4 rounded-xl flex items-start gap-2.5 text-xs leading-normal">
                <AlertCircle size={16} className="shrink-0 text-amber-400 mt-0.5" />
                <p>
                  Click on words in the passage above that felt difficult, blocked, or repeated. Manually identifying disfluent triggers builds motor awareness, a core stuttering modification technique.
                </p>
              </div>
            </div>
          ) : (
            /* Recording panel */
            <div className="flex justify-center pt-2">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="btn-primary flex items-center gap-2 px-8 py-3.5 font-bold"
                >
                  <Mic size={18} className="animate-pulse" />
                  Start Recording Reading
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold flex items-center gap-2 px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-red-500/20 active:scale-95"
                >
                  <Square size={16} />
                  Stop & Review Reading
                </button>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  )
}
