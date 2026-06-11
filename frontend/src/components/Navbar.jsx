import { Link, useLocation } from "react-router-dom"
import { Mic, BarChart2, Clock, Home, ListChecks, Wrench, MessageSquare, BookOpen, Settings, Heart } from "lucide-react"

export default function Navbar() {
  const location = useLocation()
  const hasUser = !!localStorage.getItem("cs_user")
  
  const links = hasUser
    ? [
        { to: "/dashboard", label: "Dashboard 🏠", icon: Home },
        { to: "/session", label: "Speech Quest 🎙️", icon: Mic },
        { to: "/wellness", label: "Wellness 🧘", icon: Heart },
        { to: "/history", label: "History ⏰", icon: Clock },
        { to: "/tools", label: "Tools 🛠️", icon: Wrench },
        { to: "/tasks", label: "Quests 🎮", icon: ListChecks },
        { to: "/learn", label: "Learn 📖", icon: BookOpen },
        { to: "/profile", label: "Settings ⚙️", icon: Settings },
      ]
    : [
        { to: "/", label: "Home 🏠", icon: Home },
        { to: "/session", label: "Speech Quest 🎙️", icon: Mic },
        { to: "/tools", label: "Tools 🛠️", icon: Wrench },
        { to: "/tasks", label: "Quests 🎮", icon: ListChecks },
        { to: "/learn", label: "Learn 📖", icon: BookOpen },
        { to: "/profile", label: "Settings ⚙️", icon: Settings },
      ]
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card rounded-none border-x-0 border-t-0 border-b border-white/10 px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-electric-500 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Mic size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg gradient-text">CogniSpeak AI</span>
        </Link>
        <div className="flex items-center gap-1">
          {links.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-electric-500/20 text-electric-400 border border-electric-500/30"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon size={15} />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
