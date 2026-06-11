import { Routes, Route, Navigate } from "react-router-dom"
import Navbar from "./components/Navbar"
import Home from "./pages/Home"
import Session from "./pages/Session"
import Report from "./pages/Report"
import History from "./pages/History"
import Tasks from "./pages/Tasks"
import Tools from "./pages/Tools"
import Onboarding from "./pages/Onboarding"
import Dashboard from "./pages/Dashboard"
import Community from "./pages/Community"
import Learn from "./pages/Learn"
import Profile from "./pages/Profile"
import Auth from "./pages/Auth"
import Wellness from "./pages/Wellness"

export default function App() {
  const hasUser = !!localStorage.getItem("cs_user")

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Playful Floating Background Bubbles */}
      <div className="bg-bubble w-32 h-32 left-[10%] animate-[floatBubble_20s_infinite_linear]" style={{ animationDelay: '0s' }} />
      <div className="bg-bubble w-48 h-48 left-[30%] animate-[floatBubble_28s_infinite_linear]" style={{ animationDelay: '-5s' }} />
      <div className="bg-bubble w-40 h-40 left-[55%] animate-[floatBubble_22s_infinite_linear]" style={{ animationDelay: '-10s' }} />
      <div className="bg-bubble w-64 h-64 left-[75%] animate-[floatBubble_32s_infinite_linear]" style={{ animationDelay: '-3s' }} />
      <div className="bg-bubble w-36 h-36 left-[90%] animate-[floatBubble_25s_infinite_linear]" style={{ animationDelay: '-15s' }} />

      <Navbar />
      <main className="relative z-10">
        <Routes>
          <Route path="/" element={hasUser ? <Navigate to="/dashboard" replace /> : <Navigate to="/auth" replace />} />
          <Route path="/auth" element={hasUser ? <Navigate to="/dashboard" replace /> : <Auth />} />
          <Route path="/onboarding" element={hasUser ? <Onboarding /> : <Navigate to="/auth" replace />} />
          <Route path="/dashboard" element={hasUser ? <Dashboard /> : <Navigate to="/auth" replace />} />
          <Route path="/wellness" element={hasUser ? <Wellness /> : <Navigate to="/auth" replace />} />
          <Route path="/session" element={hasUser ? <Session /> : <Navigate to="/auth" replace />} />
          <Route path="/report/:sessionId" element={hasUser ? <Report /> : <Navigate to="/auth" replace />} />
          <Route path="/history" element={hasUser ? <History /> : <Navigate to="/auth" replace />} />
          <Route path="/tasks" element={hasUser ? <Tasks /> : <Navigate to="/auth" replace />} />
          <Route path="/tools" element={hasUser ? <Tools /> : <Navigate to="/auth" replace />} />
          <Route path="/community" element={hasUser ? <Community /> : <Navigate to="/auth" replace />} />
          <Route path="/learn" element={hasUser ? <Learn /> : <Navigate to="/auth" replace />} />
          <Route path="/profile" element={hasUser ? <Profile /> : <Navigate to="/auth" replace />} />
        </Routes>
      </main>
    </div>
  )
}

