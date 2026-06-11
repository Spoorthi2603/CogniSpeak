import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Volume2, Clock, AlertTriangle, Play, Square } from "lucide-react"

export default function DAFTool({ onClose }) {
  const [isActive, setIsActive] = useState(false)
  const [delayTime, setDelayTime] = useState(150) // ms
  const [volume, setVolume] = useState(80) // %
  const [error, setError] = useState(null)

  const audioContextRef = useRef(null)
  const delayNodeRef = useRef(null)
  const gainNodeRef = useRef(null)
  const streamRef = useRef(null)
  const analyserRef = useRef(null)
  const canvasRef = useRef(null)
  const animationFrameIdRef = useRef(null)

  // Real-time canvas visualizer
  useEffect(() => {
    if (!isActive || !analyserRef.current || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    const analyser = analyserRef.current
    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    const draw = () => {
      animationFrameIdRef.current = requestAnimationFrame(draw)
      analyser.getByteFrequencyData(dataArray)

      // Clear canvas
      ctx.fillStyle = "rgba(19, 19, 20, 0.3)"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw bars
      const barWidth = (canvas.width / bufferLength) * 2.5
      let barHeight
      let x = 0

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 1.5

        // Gradient coloring
        const red = (i * 2) % 255
        const green = 144
        const blue = 217

        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight)
        x += barWidth
      }
    }

    draw()

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current)
      }
    }
  }, [isActive])

  // Stop Web Audio nodes
  const stopDAF = () => {
    setIsActive(false)
    if (animationFrameIdRef.current) cancelAnimationFrame(animationFrameIdRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
    }
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close()
    }
    audioContextRef.current = null
    delayNodeRef.current = null
    gainNodeRef.current = null
    streamRef.current = null
    analyserRef.current = null
  }

  // Start DAF loop
  const startDAF = async () => {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      const audioCtx = new AudioContextClass()
      audioContextRef.current = audioCtx

      // Nodes
      const source = audioCtx.createMediaStreamSource(stream)
      const delayNode = audioCtx.createDelay(1.0)
      const gainNode = audioCtx.createGain()
      const analyser = audioCtx.createAnalyser()

      // Node settings
      delayNode.delayTime.value = delayTime / 1000
      gainNode.gain.value = volume / 100
      analyser.fftSize = 128

      // Connect nodes
      source.connect(analyser)
      source.connect(delayNode)
      delayNode.connect(gainNode)
      gainNode.connect(audioCtx.destination)

      delayNodeRef.current = delayNode
      gainNodeRef.current = gainNode
      analyserRef.current = analyser

      setIsActive(true)
    } catch (err) {
      console.error("[DAF] Microphone access error:", err)
      setError("Microphone permission denied or source unavailable. Please grant permissions and retry.")
    }
  }

  // Handle value modifications on the fly
  useEffect(() => {
    if (isActive && delayNodeRef.current && audioContextRef.current) {
      delayNodeRef.current.delayTime.setValueAtTime(delayTime / 1000, audioContextRef.current.currentTime)
    }
  }, [delayTime, isActive])

  useEffect(() => {
    if (isActive && gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.setValueAtTime(volume / 100, audioContextRef.current.currentTime)
    }
  }, [volume, isActive])

  useEffect(() => {
    return () => stopDAF()
  }, [])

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

      {/* Warning Banner */}
      <div className="bg-amber-500/15 border border-amber-500/30 text-amber-300 p-4 rounded-2xl flex items-start gap-3 text-sm leading-relaxed">
        <AlertTriangle size={20} className="shrink-0 text-amber-400" />
        <div>
          <span className="font-bold block text-white mb-0.5">Headphones Highly Recommended! 🎧</span>
          Without headphones, your speakers will play back your voice with a delay, feed back into the microphone, and create a loud high-pitched screech.
        </div>
      </div>

      {error && (
        <div className="bg-red-500/15 border border-red-500/30 text-red-300 p-4 rounded-xl flex items-center gap-3 text-sm">
          <AlertTriangle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Dashboard container */}
      <div className="glass-card p-6 md:p-8 flex flex-col items-center text-center space-y-8 bg-[#131314] border-white/5 shadow-2xl relative overflow-hidden">
        
        <div>
          <h2 className="text-2xl font-bold text-white">Delayed Auditory Feedback (DAF) 🎙️</h2>
          <p className="text-gray-400 text-sm mt-1.5 max-w-lg mx-auto">
            DAF delays your own voice slightly before you hear it. This forces a slower speech rate, reducing repetitions and blockages.
          </p>
        </div>

        {/* Visualizer Canvas */}
        <div className="w-full h-32 bg-black/40 border border-white/5 rounded-2xl relative overflow-hidden flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className="w-full h-full"
            width={400}
            height={128}
          />
          {!isActive && (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-500 select-none bg-black/25">
              Visualizer idle. Click Play to activate.
            </div>
          )}
        </div>

        {/* Play/Pause Button */}
        <div>
          {!isActive ? (
            <button
              onClick={startDAF}
              className="btn-primary flex items-center gap-2.5 text-base px-8 py-3.5 font-bold"
            >
              <Play size={18} />
              Start Feedback loop
            </button>
          ) : (
            <button
              onClick={stopDAF}
              className="bg-red-500 hover:bg-red-600 text-white font-bold flex items-center gap-2.5 text-base px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-red-500/20 active:scale-95"
            >
              <Square size={16} />
              Stop Feedback loop
            </button>
          )}
        </div>

        {/* Settings Sliders */}
        <div className="w-full space-y-6 pt-4 border-t border-white/5">
          {/* Delay Slider */}
          <div className="space-y-2 text-left">
            <div className="flex justify-between items-center text-sm font-semibold text-gray-300">
              <span className="flex items-center gap-1.5">
                <Clock size={16} className="text-electric-400" />
                Feedback Delay Time
              </span>
              <span className="text-electric-400 font-mono text-base font-bold">{delayTime} ms</span>
            </div>
            <input
              type="range"
              min="50"
              max="250"
              step="10"
              value={delayTime}
              onChange={(e) => setDelayTime(Number(e.target.value))}
              className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-electric-500 border border-white/10"
            />
            <div className="flex justify-between text-2xs text-gray-500">
              <span>50 ms (Fast Contacts)</span>
              <span>150 ms (Normal DAF)</span>
              <span>250 ms (Slower Speech Shaping)</span>
            </div>
          </div>

          {/* Volume Slider */}
          <div className="space-y-2 text-left">
            <div className="flex justify-between items-center text-sm font-semibold text-gray-300">
              <span className="flex items-center gap-1.5">
                <Volume2 size={16} className="text-purple-400" />
                Playback Volume
              </span>
              <span className="text-purple-400 font-mono text-base font-bold">{volume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-purple-500 border border-white/10"
            />
          </div>
        </div>

      </div>

    </div>
  )
}
