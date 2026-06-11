import { createContext, useContext, useState, useCallback, useRef, useEffect } from "react"
import { Sparkles } from "lucide-react"

const XPContext = createContext(null)

export function useXP() {
  return useContext(XPContext)
}

function Toast({ xp, label, onDone }) {
  const [phase, setPhase] = useState("enter")

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("exit"), 2200)
    const t2 = setTimeout(onDone, 2700)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [onDone])

  const colors = ["#4A90D9", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#8b5cf6"]
  const shapes = ["rounded-full", "rounded-sm", ""]

  return (
    <div
      className={`fixed top-24 right-6 z-[200] pointer-events-none flex items-center gap-3
        px-6 py-4 rounded-2xl border border-electric-400/40
        bg-gradient-to-r from-electric-500/35 via-electric-600/45 to-navy-800/90
        backdrop-blur-xl shadow-[0_0_30px_rgba(74,144,217,0.45)]
        transition-all duration-500 ease-out animate-bounce-in
        ${phase === "enter" ? "translate-x-0 opacity-100 scale-100" : "translate-x-10 opacity-0 scale-95"}`}
      style={{ willChange: "transform, opacity" }}
    >
      <div className="w-10 h-10 rounded-full bg-electric-500/30 flex items-center justify-center animate-bounce">
        <Sparkles size={20} className="text-electric-300" />
      </div>
      <div>
        <p className="text-2xl font-black text-white tracking-wide">+{xp} XP</p>
        {label && <p className="text-xs text-electric-200 font-bold uppercase tracking-wider">{label}</p>}
      </div>
      {/* Confetti Explosion */}
      {[...Array(15)].map((_, i) => {
        const size = 6 + Math.random() * 8
        const color = colors[Math.floor(Math.random() * colors.length)]
        const shape = shapes[Math.floor(Math.random() * shapes.length)]
        const tx = `${(Math.random() - 0.5) * 180}px`
        const ty = `${(Math.random() - 0.5) * 180 - 45}px`
        const rot = `${Math.random() * 360}deg`
        return (
          <span
            key={i}
            className={`absolute ${shape} opacity-90`}
            style={{
              width: `${size}px`,
              height: `${shape === "" ? size / 2 : size}px`,
              backgroundColor: color,
              top: "50%",
              left: "50%",
              margin: `-${size/2}px`,
              "--tx": tx,
              "--ty": ty,
              "--rot": rot,
              animation: `floatParticle ${0.8 + Math.random() * 0.8}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${i * 0.03}s forwards`,
            }}
          />
        )
      })}
    </div>
  )
}

export function XPProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const showXP = useCallback((xp, label = "") => {
    const id = ++idRef.current
    setToasts((prev) => [...prev, { id, xp, label }])
  }, [])

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <XPContext.Provider value={showXP}>
      {children}
      {toasts.map((t) => (
        <Toast key={t.id} xp={t.xp} label={t.label} onDone={() => remove(t.id)} />
      ))}
    </XPContext.Provider>
  )
}
