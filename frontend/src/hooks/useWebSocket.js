import { useState, useEffect, useRef, useCallback } from "react"

const WS_URL = `ws://${window.location.hostname}:8000/ws/live-analysis`
const RECONNECT_DELAY_MS = 3000
const MAX_RECONNECT_ATTEMPTS = 5

export default function useWebSocket() {
  const [feedback, setFeedback] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const wsRef = useRef(null)
  const reconnectAttemptsRef = useRef(0)
  const reconnectTimerRef = useRef(null)
  const isManuallyClosedRef = useRef(false)

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return
    try {
      const ws = new WebSocket(WS_URL)
      wsRef.current = ws
      ws.onopen = () => {
        setIsConnected(true)
        reconnectAttemptsRef.current = 0
      }
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (!data.error) setFeedback(data)
        } catch (e) {
          console.error("[WS] Failed to parse message:", e)
        }
      }
      ws.onerror = (error) => console.error("[WS] Error:", error)
      ws.onclose = () => {
        setIsConnected(false)
        wsRef.current = null
        if (!isManuallyClosedRef.current && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttemptsRef.current += 1
          reconnectTimerRef.current = setTimeout(connect, RECONNECT_DELAY_MS)
        }
      }
    } catch (e) {
      console.error("[WS] Failed to connect:", e)
    }
  }, [])

  const disconnect = useCallback(() => {
    isManuallyClosedRef.current = true
    clearTimeout(reconnectTimerRef.current)
    if (wsRef.current) { wsRef.current.close(); wsRef.current = null }
    setIsConnected(false)
  }, [])

  const sendFrame = useCallback((payload) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      try { wsRef.current.send(JSON.stringify(payload)) }
      catch (e) { console.error("[WS] Failed to send frame:", e) }
    }
  }, [])

  useEffect(() => {
    isManuallyClosedRef.current = false
    connect()
    return () => {
      isManuallyClosedRef.current = true
      clearTimeout(reconnectTimerRef.current)
      if (wsRef.current) wsRef.current.close()
    }
  }, [connect])

  return { feedback, isConnected, sendFrame, connect, disconnect }
}
