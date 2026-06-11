import { useState, useEffect, useRef, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { Mic, MicOff, Video, VideoOff, Wifi, WifiOff, Clock, AlertTriangle } from "lucide-react"
import useWebSocket from "../hooks/useWebSocket"
import useMediaStream from "../hooks/useMediaStream"
import useSpeechRecognition from "../hooks/useSpeechRecognition"
import LiveFeedback from "../components/LiveFeedback"
import { startSession, endSession } from "../services/api"

export default function Session() {
  const navigate = useNavigate()
  const [sessionId, setSessionId] = useState(null)
  const [userName, setUserName] = useState(() => localStorage.getItem("cs_user") || "")
  const [nameInput, setNameInput] = useState("")
  const [sessionStarted, setSessionStarted] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [tickerMessages, setTickerMessages] = useState(["Welcome! Click Start Session to begin your coaching session."])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const timerRef = useRef(null)
  const frameIntervalRef = useRef(null)

  const { feedback, isConnected, sendFrame, disconnect } = useWebSocket()
  const { videoRef, isRecording, error: mediaError, startRecording, stopRecording, captureFrame, captureAudio, requestPermissions } = useMediaStream()
  const { 
    isListening, 
    finalTranscript, 
    interimTranscript, 
    currentCaption, 
    error: speechError, 
    start: startSpeech, 
    stop: stopSpeech, 
    getNewText 
  } = useSpeechRecognition()

  // Update ticker when feedback arrives
  useEffect(() => {
    if (feedback?.suggestions?.length > 0) {
      setTickerMessages(feedback.suggestions)
    }
    if (feedback?.feedback) {
      setTickerMessages((prev) => [feedback.feedback, ...prev].slice(0, 5))
    }
  }, [feedback])

  // Timer
  useEffect(() => {
    if (sessionStarted) {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [sessionStarted])

  // Frame capture loop
  useEffect(() => {
    if (!sessionStarted || !sessionId) return
    frameIntervalRef.current = setInterval(async () => {
      const frameB64 = captureFrame()
      const audioB64 = await captureAudio()
      const browserTranscript = getNewText()
      sendFrame({ 
        session_id: sessionId, 
        frame_b64: frameB64, 
        audio_b64: audioB64, 
        audio_duration: 1.0,
        browser_transcript: browserTranscript || null
      })
    }, 1000)
    return () => clearInterval(frameIntervalRef.current)
  }, [sessionStarted, sessionId, captureFrame, captureAudio, sendFrame, getNewText])

  const handleSetName = (e) => {
    e.preventDefault()
    if (!nameInput.trim()) return
    const name = nameInput.trim()
    setUserName(name)
    localStorage.setItem("cs_user", name)
  }

  const handleStart = async () => {
    if (!userName) return
    setLoading(true)
    setError(null)
    try {
      const session = await startSession(userName)
      setSessionId(session.id)
      const started = await startRecording()
      if (!started) { setError("Failed to access camera/microphone."); setLoading(false); return }
      
      startSpeech()
      setSessionStarted(true)
      setElapsed(0)
    } catch (err) {
      setError(err.message || "Failed to start session. Is the backend running?")
    } finally {
      setLoading(false)
    }
  }

  const handleStop = async () => {
    clearInterval(frameIntervalRef.current)
    stopRecording()
    stopSpeech()
    disconnect()
    setSessionStarted(false)
    if (sessionId) {
      try {
        const res = await endSession(sessionId)
        if (res?.auto_completed) {
          sessionStorage.setItem("cs_toast_xp", res.auto_completed.xp_earned)
          sessionStorage.setItem("cs_toast_label", "Speech Quest Completed!")
        }
        navigate(`/report/${sessionId}`)
      } catch (err) {
        setError("Session ended but failed to generate report: " + err.message)
      }
    }
  }

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`

  const anxietyColor = {
    Low: "anxiety-low",
    Moderate: "anxiety-moderate",
    High: "anxiety-high",
  }[feedback?.anxiety_level] || "anxiety-low"

  if (!userName) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center px-4">
        <div className="glass-card p-10 max-w-md w-full text-center animate-fade-in">
          <Mic size={48} className="text-electric-400 mx-auto mb-4 animate-bounce-gentle" />
          <h1 className="text-2xl font-bold text-white mb-2">Welcome to your Speaking Adventure! 🚀</h1>
          <p className="text-gray-400 mb-8 text-sm">Enter your name to start earning stars & XP!</p>
          <form onSubmit={handleSetName} className="flex flex-col gap-4">
            <input
              id="user-name-input"
              type="text"
              placeholder="Your name..."
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-electric-500 transition-colors"
            />
            <button id="set-name-btn" type="submit" className="btn-primary">Continue</button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-20 px-4 pb-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 animate-fade-in">
          <div>
            <h1 className="text-2xl font-bold text-white">Speaking Quest 🎙️</h1>
            <p className="text-gray-400 text-sm">Hi, {userName} — Ready to defeat the speaking monsters?</p>
          </div>
          <div className="flex items-center gap-3">
            {sessionStarted && (
              <div className="glass-card px-4 py-2 flex items-center gap-2 text-white font-mono text-lg">
                <Clock size={16} className="text-electric-400" />
                {formatTime(elapsed)}
              </div>
            )}
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border ${isConnected ? "anxiety-low" : "text-red-400 bg-red-400/10 border-red-400/30"}`}>
              {isConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
              {isConnected ? "Connected" : "Disconnected"}
            </div>
          </div>
        </div>

        {error && (
          <div className="glass-card border border-red-500/30 bg-red-500/10 p-4 mb-4 flex items-center gap-3 text-red-300 rounded-xl">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}
        {speechError && (
          <div className="glass-card border border-amber-500/30 bg-amber-500/10 p-4 mb-4 flex items-center gap-3 text-amber-300 rounded-xl">
            <AlertTriangle size={18} />
            {speechError}
          </div>
        )}
        {mediaError && (
          <div className="glass-card border border-amber-500/30 bg-amber-500/10 p-4 mb-4 flex items-center gap-3 text-amber-300 rounded-xl">
            <AlertTriangle size={18} />
            {mediaError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Camera */}
          <div className="lg:col-span-2">
            <div className="glass-card overflow-hidden relative">
              <video
                id="camera-preview"
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full aspect-video object-cover bg-black"
                style={{ transform: "scaleX(-1)" }}
              />
              {!isRecording && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                  <div className="text-center">
                    <VideoOff size={48} className="text-gray-500 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Camera not active</p>
                  </div>
                </div>
              )}
              {/* Google-style animated captions overlay */}
              {sessionStarted && (() => {
                const capWords = currentCaption ? currentCaption.trim().split(/\s+/) : []
                const recentCap = capWords.length > 5 ? capWords.slice(-5).join(" ") : currentCaption
                return (
                  <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-11/12 max-w-xl text-center z-10 pointer-events-none animate-fade-in">
                    <div className="bg-black/80 backdrop-blur-md text-white px-5 py-3 rounded-full text-base font-normal tracking-wide inline-flex items-center gap-3 shadow-2xl border border-white/10 select-none max-w-full">
                      {/* Bouncing Google dots */}
                      <div className="flex gap-1 items-center shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-bounce" style={{ animationDelay: '450ms' }} />
                      </div>
                      <div className="text-left overflow-hidden text-ellipsis whitespace-nowrap max-w-[400px]">
                        {recentCap || interimTranscript ? (
                          <>
                            {recentCap && <span className="opacity-50 font-light">{recentCap} </span>}
                            <span className="text-white font-medium">{interimTranscript}</span>
                          </>
                        ) : (
                          <span className="text-gray-400 text-sm font-light italic">Listening...</span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })()}
              {/* Anxiety overlay badge */}
              {feedback && sessionStarted && (
                <div className="absolute top-4 left-4">
                  <div className={`relative flex items-center gap-2 px-4 py-2 rounded-full border font-semibold text-sm ${anxietyColor}`}>
                    {feedback.anxiety_level === "High" && (
                      <span className={`absolute inset-0 rounded-full border ${anxietyColor} anxiety-ring`} />
                    )}
                    <span className="relative z-10">Anxiety: {feedback.anxiety_level}</span>
                  </div>
                </div>
              )}
              {isRecording && (
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-500/90 text-white px-3 py-1 rounded-full text-sm font-medium">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  REC
                </div>
              )}
            </div>

            {/* Feedback ticker */}
            <div className="glass-card mt-4 p-3 overflow-hidden h-12 flex items-center border border-electric-500/20">
              <div className="flex-shrink-0 text-electric-400 mr-3 font-semibold text-xs uppercase tracking-wider">Live</div>
              <div className="flex-1 overflow-hidden">
                <p className="ticker-text text-gray-300 text-sm whitespace-nowrap">
                  {tickerMessages.join("   •   ")}
                </p>
              </div>
            </div>

            {/* Control Button */}
            <div className="mt-4 flex justify-center">
              {!sessionStarted ? (
                <button
                  id="start-recording-btn"
                  onClick={handleStart}
                  disabled={loading}
                  className="btn-primary flex items-center gap-3 text-lg px-10 py-4 font-bold"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Mic size={22} className="animate-pulse" />
                  )}
                  {loading ? "Preparing..." : "Start Speaking Quest 🎙️"}
                </button>
              ) : (
                <button
                  id="stop-recording-btn"
                  onClick={handleStop}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold flex items-center gap-3 text-lg px-10 py-4 rounded-xl transition-all shadow-lg shadow-red-500/30 hover:scale-105 active:scale-95"
                >
                  <MicOff size={22} />
                  Finish & Claim Rewards 🏆
                </button>
              )}
            </div>
          </div>

          {/* Live metrics sidebar */}
          <div className="flex flex-col gap-4">
            <LiveFeedback
              feedback={feedback}
              isRecording={sessionStarted}
              currentCaption={currentCaption}
              interimTranscript={interimTranscript}
              isListening={isListening}
              finalTranscript={finalTranscript}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

