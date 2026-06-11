import { useNavigate } from "react-router-dom"
import { Mic, Brain, TrendingUp, FileText, ChevronRight, Zap, Shield, Star } from "lucide-react"

const features = [
  { icon: Mic, title: "Speech Playground 🎙️", desc: "Speak into the microphone and watch your words turn into stars! Get instant feedback as you talk.", color: "text-electric-400" },
  { icon: Brain, title: "Anxiety Monsters 👾", desc: "Learn to defeat speaking monsters like fast-talking and filler words with help from your animal sidekicks!", color: "text-purple-400" },
  { icon: TrendingUp, title: "Super Growth Map 🗺️", desc: "Follow your talking journey! Watch your levels rise and track your speaking streak.", color: "text-emerald-400" },
  { icon: FileText, title: "Star Speaker Badges 🏆", desc: "Get detailed report cards filled with achievements, strength badges, and speaking tips!", color: "text-amber-400" },
]

const steps = [
  { number: "01", title: "Start the Quest 🚀", desc: "Press the Start button, turn on your microphone, and speak about your favorite things!", icon: Mic },
  { number: "02", title: "Defeat Speaking Monsters 👾", desc: "Our speech buddy listens and helps you see your confidence stars and speech speed in real time.", icon: Brain },
  { number: "03", title: "Level Up! 🌟", desc: "Earn massive XP, collect badges, keep your streak alive, and become a legendary presenter!", icon: TrendingUp },
]

export default function Home() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen pt-20">
      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-24 text-center">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-64 h-64 bg-electric-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow" />
        </div>
        <div className="relative max-w-4xl mx-auto animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-electric-500/30 text-electric-400 text-sm font-medium mb-6">
            <Zap size={14} className="animate-pulse" />
            Your AI Speaking Buddy
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            <span className="gradient-text">CogniSpeak AI</span>
            <br />
            <span className="text-white text-3xl md:text-4xl font-semibold">Your Playful Public Speaking Buddy!</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Defeat speaking jitters and level up your talk power! Play fun games, record speeches, and unlock cool achievements along the way.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button id="start-session-btn" onClick={() => navigate("/session")} className="btn-primary flex items-center gap-2 text-lg px-8 py-4">
              <Mic size={20} />
              Start Speaking Quest
              <ChevronRight size={18} />
            </button>
            <button onClick={() => navigate("/history")} className="btn-secondary flex items-center gap-2 text-lg px-8 py-4">
              <TrendingUp size={20} />
              View My Journeys
            </button>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-gray-500">
            {["No Signup Required 🎉", "Instant Fun Stars 🌟", "100% Private & Safe 🔒"].map((t) => (
              <div key={t} className="flex items-center gap-2 font-medium">
                <Shield size={14} className="text-electric-500" />
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Speak with Confidence!</h2>
          <p className="text-gray-400 max-w-xl mx-auto">Fun-filled talking tools that help you speak clearly, confidently, and easily!</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="glass-card-hover p-6 animate-slide-up">
              <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4 ${color}`}>
                <Icon size={24} />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 py-20 max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">How It Works</h2>
          <p className="text-gray-400">Three simple steps to better public speaking</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map(({ number, title, desc, icon: Icon }, i) => (
            <div key={number} className="relative">
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-electric-500/50 to-transparent z-0" />
              )}
              <div className="glass-card p-8 text-center relative z-10">
                <div className="text-electric-400 font-black text-5xl mb-4 opacity-30">{number}</div>
                <div className="w-14 h-14 rounded-2xl bg-electric-500/20 border border-electric-500/30 flex items-center justify-center mx-auto mb-4">
                  <Icon size={24} className="text-electric-400" />
                </div>
                <h3 className="text-white font-bold text-xl mb-3">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 text-center">
        <div className="max-w-2xl mx-auto glass-card p-12 border border-electric-500/20">
          <Star size={32} className="text-electric-400 mx-auto mb-4 animate-bounce-gentle" />
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Start Your Speaking Quest?</h2>
          <p className="text-gray-400 mb-8">Defeat the talking monsters, earn XP, and become a Speech Superstar today!</p>
          <button id="cta-start-btn" onClick={() => navigate("/session")} className="btn-primary text-lg px-10 py-4 flex items-center gap-2 mx-auto">
            <Mic size={20} />
            Start Your First Quest!
          </button>
        </div>
      </section>
    </div>
  )
}
