import { useState, useEffect, useRef, useCallback } from "react"

export default function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false)
  const [finalTranscript, setFinalTranscript] = useState("")
  const [interimTranscript, setInterimTranscript] = useState("")
  const [currentCaption, setCurrentCaption] = useState("")
  const [error, setError] = useState(null)
  
  const recognitionRef = useRef(null)
  const isStartedRef = useRef(false)
  const lastSentIndexRef = useRef(0)
  const silenceTimeoutRef = useRef(null)

  const initRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser. Please use Google Chrome or MS Edge.")
      return null
    }

    const rec = new SpeechRecognition()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = "en-US"

    rec.onstart = () => {
      setIsListening(true)
      setError(null)
    }

    rec.onresult = (event) => {
      // Clear silence timeout
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current)
      }

      // Accumulate ALL final results from the beginning
      let allFinal = ""
      let allInterim = ""

      for (let i = 0; i < event.results.length; ++i) {
        const result = event.results[i]
        if (result.isFinal) {
          allFinal += result[0].transcript + " "
        } else {
          allInterim += result[0].transcript
        }
      }

      // Track newly finalized text for sending to backend
      let newlyFinal = ""
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          newlyFinal += event.results[i][0].transcript + " "
        }
      }

      if (newlyFinal) {
        setFinalTranscript((prev) => prev + newlyFinal)
      }

      // Always update live display: finalized text as caption, current speech as interim
      setCurrentCaption(allFinal.trim())
      setInterimTranscript(allInterim)

      // Clear the live overlay captions after 3.5 seconds of silence
      silenceTimeoutRef.current = setTimeout(() => {
        setInterimTranscript("")
        setCurrentCaption("")
      }, 3500)
    }

    rec.onerror = (e) => {
      if (e.error === "no-speech") return // Ignore no speech warning
      console.error("[SpeechRecognition] Error:", e.error)
      setError(e.error)
    }

    rec.onend = () => {
      setIsListening(false)
      // Auto-restart if we intended to keep listening
      if (isStartedRef.current) {
        try {
          recognitionRef.current.start()
        } catch (err) {
          console.error("[SpeechRecognition] Failed to restart:", err)
        }
      }
    }

    recognitionRef.current = rec
    return rec
  }, [])

  const start = useCallback(() => {
    isStartedRef.current = true
    lastSentIndexRef.current = 0
    setFinalTranscript("")
    setInterimTranscript("")
    setCurrentCaption("")
    
    let rec = recognitionRef.current
    if (!rec) {
      rec = initRecognition()
    }
    if (!rec) return

    try {
      rec.start()
    } catch (err) {
      console.warn("[SpeechRecognition] Already started or failed to start:", err)
    }
  }, [initRecognition])

  const stop = useCallback(() => {
    isStartedRef.current = false
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current)
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch (err) {
        console.error("[SpeechRecognition] Failed to stop:", err)
      }
    }
    setIsListening(false)
  }, [])

  const getNewText = useCallback(() => {
    const fullText = finalTranscript.trim()
    if (lastSentIndexRef.current >= fullText.length) {
      return ""
    }
    const newText = fullText.slice(lastSentIndexRef.current).trim()
    lastSentIndexRef.current = fullText.length
    return newText
  }, [finalTranscript])

  useEffect(() => {
    return () => {
      isStartedRef.current = false
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current)
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (err) {
          // Ignore
        }
      }
    }
  }, [])

  return {
    isListening,
    finalTranscript,
    interimTranscript,
    currentCaption,
    error,
    start,
    stop,
    getNewText
  }
}
