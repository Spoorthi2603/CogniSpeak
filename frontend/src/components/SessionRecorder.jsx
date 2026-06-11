import { Mic, MicOff, Video } from "lucide-react"

export default function SessionRecorder({ isRecording, onStart, onStop, loading, error, videoRef }) {
  return (
    <div className="glass-card overflow-hidden">
      <video
        id="session-video-preview"
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full aspect-video object-cover bg-black"
        style={{ transform: "scaleX(-1)" }}
      />
      {error && (
        <div className="px-4 py-2 bg-red-500/20 border-t border-red-500/30 text-red-300 text-sm">{error}</div>
      )}
      <div className="p-4 flex justify-center">
        {!isRecording ? (
          <button id="recorder-start-btn" onClick={onStart} disabled={loading} className="btn-primary flex items-center gap-2 px-8">
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Mic size={18} />}
            {loading ? "Starting..." : "Start Recording"}
          </button>
        ) : (
          <button id="recorder-stop-btn" onClick={onStop} className="bg-red-500 hover:bg-red-600 text-white font-semibold flex items-center gap-2 px-8 py-3 rounded-xl transition-all">
            <MicOff size={18} /> Stop Recording
          </button>
        )}
      </div>
    </div>
  )
}
