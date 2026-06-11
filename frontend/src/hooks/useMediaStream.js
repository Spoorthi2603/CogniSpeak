import { useState, useRef, useCallback, useEffect } from "react"

export default function useMediaStream() {
  const [isRecording, setIsRecording] = useState(false)
  const [error, setError] = useState(null)
  const [permissionsGranted, setPermissionsGranted] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const canvasRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])

  useEffect(() => {
    canvasRef.current = document.createElement("canvas")
  }, [])

  const requestPermissions = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
        audio: { sampleRate: 16000, channelCount: 1, echoCancellation: true, noiseSuppression: true },
      })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setPermissionsGranted(true)
      setError(null)
      return stream
    } catch (err) {
      const msg = err.name === "NotAllowedError"
        ? "Camera and microphone access denied. Please allow permissions and refresh."
        : `Media access error: ${err.message}`
      setError(msg)
      setPermissionsGranted(false)
      return null
    }
  }, [])

  const startRecording = useCallback(async () => {
    let stream = streamRef.current
    if (!stream) stream = await requestPermissions()
    if (!stream) return false
    try {
      const audioStream = new MediaStream(stream.getAudioTracks())
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus" : "audio/webm"
      const recorder = new MediaRecorder(audioStream, { mimeType })
      audioChunksRef.current = []
      recorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data) }
      recorder.start(1000)
      mediaRecorderRef.current = recorder
      setIsRecording(true)
      return true
    } catch (err) {
      setError(`Recording error: ${err.message}`)
      return false
    }
  }, [requestPermissions])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop()
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setIsRecording(false)
    setPermissionsGranted(false)
  }, [])

  const captureFrame = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || video.readyState < 2) return null
    canvas.width = video.videoWidth || 320
    canvas.height = video.videoHeight || 240
    const ctx = canvas.getContext("2d")
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/jpeg", 0.7)
  }, [])

  const captureAudio = useCallback(async () => {
    if (!mediaRecorderRef.current || audioChunksRef.current.length === 0) return null
    return new Promise((resolve) => {
      const chunks = [...audioChunksRef.current]
      audioChunksRef.current = []
      const blob = new Blob(chunks, { type: "audio/webm" })
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result)
      reader.readAsDataURL(blob)
    })
  }, [])

  useEffect(() => { return () => { stopRecording() } }, [])

  return { videoRef, isRecording, error, permissionsGranted, startRecording, stopRecording, captureFrame, captureAudio, requestPermissions }
}
