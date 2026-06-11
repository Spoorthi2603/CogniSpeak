import { useState, useEffect } from "react"
import { ArrowLeft, MessageSquare, ThumbsUp, Send, User, Award, Plus, X } from "lucide-react"

const DEFAULT_THREADS = [
  {
    id: "thread_1",
    title: "Completed my first 5-day costal breathing streak! 🌟",
    desc: "I used to skip daily warmups, but using the breathing timer daily for the last 5 days has really calmed my chest muscles before calls. Highly recommend costal breathing!",
    category: "wins",
    author: "SpeechQuestHero",
    isAnonymous: false,
    upvotes: 18,
    upvotedUsers: [],
    createdAt: new Date(Date.now() - 3600000 * 4).toLocaleString(), // 4h ago
    replies: [
      { id: "rep_1", author: "VocalScout", text: "Big congratulations! Consistent breathing really makes a huge difference in anchoring speech.", createdAt: new Date(Date.now() - 3600000 * 2).toLocaleString() }
    ]
  },
  {
    id: "thread_2",
    title: "Any advice for silent blocks on hard consonants? ⏹️",
    desc: "I struggle heavily with silent blocks when starting sentences starting with 'T' or 'P'. I feel my throat locking up. Does the easy onset technique help you guys with this?",
    category: "questions",
    author: "Anonymous",
    isAnonymous: true,
    upvotes: 12,
    upvotedUsers: [],
    createdAt: new Date(Date.now() - 3600000 * 20).toLocaleString(), // 20h ago
    replies: [
      { id: "rep_2", author: "WordWizard", text: "Yes! Easy onset is designed exactly for this. Try whispering the first sound slightly or blending it with a soft 'H' sound to release vocal cord tension.", createdAt: new Date(Date.now() - 3600000 * 18).toLocaleString() }
    ]
  },
  {
    id: "thread_3",
    title: "Teletherapy Tip: The Triangle Eye Contact Technique 👁️",
    desc: "I've been using the mirror/camera drill to look at one eye, the other eye, then the mouth. It keeps me engaged and stops me from looking away during blocks. Hope this helps someone!",
    category: "tips",
    author: "SpeakerShield",
    isAnonymous: false,
    upvotes: 24,
    upvotedUsers: [],
    createdAt: new Date(Date.now() - 86400000 * 2).toLocaleString(), // 2d ago
    replies: []
  }
]

export default function Community() {
  const [activeCategory, setActiveCategory] = useState("all")
  const [threads, setThreads] = useState([])
  const [expandedThreadId, setExpandedThreadId] = useState(null)
  
  // Create Thread Modal / Form States
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newDesc, setNewDesc] = useState("")
  const [newCategory, setNewCategory] = useState("general")
  const [isAnon, setIsAnon] = useState(false)

  // Reply State
  const [replyText, setReplyText] = useState("")
  
  const [xpToast, setXpToast] = useState(false)
  const userName = localStorage.getItem("cs_user") || "default_user"

  // Load threads
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("cogni_forum_threads") || "[]")
      if (saved.length === 0) {
        localStorage.setItem("cogni_forum_threads", JSON.stringify(DEFAULT_THREADS))
        setThreads(DEFAULT_THREADS)
      } else {
        setThreads(saved)
      }
    } catch {
      setThreads(DEFAULT_THREADS)
    }
  }, [])

  // Save threads helper
  const saveThreads = (updatedThreads) => {
    setThreads(updatedThreads)
    localStorage.setItem("cogni_forum_threads", JSON.stringify(updatedThreads))
  }

  // Award XP helper
  const awardXP = (amount, activityLabel) => {
    try {
      const saved = JSON.parse(localStorage.getItem("cogni_daily_completed") || "[]")
      saved.push({
        id: `forum_${Date.now()}`,
        text: activityLabel,
        xp: amount,
        completed: true,
        date: new Date().toISOString()
      })
      localStorage.setItem("cogni_daily_completed", JSON.stringify(saved))
      setXpToast(true)
      setTimeout(() => setXpToast(false), 3000)
    } catch (e) {
      console.error(e)
    }
  }

  // Create thread
  const handleCreateThread = (e) => {
    e.preventDefault()
    if (!newTitle.trim() || !newDesc.trim()) return

    const newThread = {
      id: `thread_${Date.now()}`,
      title: newTitle.trim(),
      desc: newDesc.trim(),
      category: newCategory,
      author: isAnon ? "Anonymous" : userName,
      isAnonymous: isAnon,
      upvotes: 0,
      upvotedUsers: [],
      createdAt: new Date().toLocaleString(),
      replies: []
    }

    const updated = [newThread, ...threads]
    saveThreads(updated)
    
    // Reset form
    setNewTitle("")
    setNewDesc("")
    setNewCategory("general")
    setIsAnon(false)
    setShowCreateForm(false)

    awardXP(10, "Posted a new speech quest forum thread! 💬")
  }

  // Handle upvoting
  const handleUpvote = (threadId, e) => {
    e.stopPropagation()
    const updated = threads.map((t) => {
      if (t.id === threadId) {
        const hasUpvoted = t.upvotedUsers?.includes(userName) || false
        let upvotes = t.upvotes || 0
        let upvotedUsers = t.upvotedUsers || []

        if (hasUpvoted) {
          upvotes = Math.max(0, upvotes - 1)
          upvotedUsers = upvotedUsers.filter(u => u !== userName)
        } else {
          upvotes += 1
          upvotedUsers = [...upvotedUsers, userName]
        }
        return { ...t, upvotes, upvotedUsers }
      }
      return t
    })
    saveThreads(updated)
  }

  // Submit reply
  const handleSaveReply = (e) => {
    e.preventDefault()
    if (!replyText.trim()) return

    const newReply = {
      id: `rep_${Date.now()}`,
      author: userName,
      text: replyText.trim(),
      createdAt: new Date().toLocaleString()
    }

    const updated = threads.map((t) => {
      if (t.id === expandedThreadId) {
        return { ...t, replies: [...t.replies, newReply] }
      }
      return t
    })

    saveThreads(updated)
    setReplyText("")

    awardXP(5, "Replied to a peer speaking support thread! 🤝")
  }

  // Filter threads
  const filteredThreads = threads.filter((t) => {
    if (activeCategory === "all") return true
    return t.category === activeCategory
  })

  const categories = [
    { id: "all", label: "All Topics 📂" },
    { id: "wins", label: "Daily Wins 🏆" },
    { id: "questions", label: "Questions ❓" },
    { id: "tips", label: "Tips & Techniques 💡" },
    { id: "general", label: "General Chat 💬" }
  ]

  const expandedThread = threads.find(t => t.id === expandedThreadId)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pt-24 space-y-6 animate-fade-in">
      
      {/* Floating XP reward toast */}
      {xpToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-500 text-white px-5 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-2xl animate-bounce-in border border-emerald-400">
          <Award size={18} />
          <span>Forum XP Awarded! 🌟</span>
        </div>
      )}

      {expandedThreadId ? (
        /* Detailed Thread View */
        <div className="space-y-6 animate-fade-in">
          <button
            onClick={() => setExpandedThreadId(null)}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors py-1.5 px-3 rounded-lg hover:bg-white/5 active:scale-95 text-sm font-semibold"
          >
            <ArrowLeft size={16} />
            Back to Forums
          </button>

          <div className="glass-card p-6 bg-[#131314] border-white/5 shadow-2xl space-y-6">
            {/* Thread Header */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-2xs text-gray-500">
                <span className="px-2 py-0.5 bg-electric-500/10 border border-electric-400/20 text-electric-300 rounded-full font-bold uppercase">
                  {expandedThread.category}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-semibold">
                  <User size={10} />
                  {expandedThread.author}
                </span>
                <span>•</span>
                <span>{expandedThread.createdAt}</span>
              </div>
              <h2 className="text-xl font-bold text-white leading-snug">{expandedThread.title}</h2>
              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{expandedThread.desc}</p>
              
              {/* Upvote button */}
              <button
                onClick={(e) => handleUpvote(expandedThread.id, e)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-bold transition-all mt-2 ${
                  expandedThread.upvotedUsers?.includes(userName)
                    ? "bg-electric-500/20 border-electric-500/50 text-electric-300"
                    : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                }`}
              >
                <ThumbsUp size={12} />
                <span>{expandedThread.upvotes || 0} Upvotes</span>
              </button>
            </div>

            {/* Replies List */}
            <div className="border-t border-white/5 pt-6 space-y-4">
              <h3 className="font-bold text-white text-sm">Replies ({expandedThread.replies?.length || 0})</h3>
              
              <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                {expandedThread.replies?.length === 0 ? (
                  <p className="text-gray-600 text-xs italic">No replies yet. Be the first to reply!</p>
                ) : (
                  expandedThread.replies.map((reply) => (
                    <div key={reply.id} className="bg-white/3 border border-white/5 p-4 rounded-xl space-y-1.5">
                      <div className="flex items-center gap-2 text-3xs text-gray-500">
                        <span className="font-semibold text-gray-300 flex items-center gap-0.5"><User size={9} /> {reply.author}</span>
                        <span>•</span>
                        <span>{reply.createdAt}</span>
                      </div>
                      <p className="text-xs text-gray-200 leading-normal">{reply.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Reply submit box */}
            <form onSubmit={handleSaveReply} className="flex gap-2 border-t border-white/5 pt-6">
              <input
                type="text"
                required
                placeholder="Write a reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-electric-500"
              />
              <button type="submit" className="bg-electric-500 hover:bg-electric-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1 transition-colors">
                <Send size={12} />
                Reply
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Forums List View */
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 pb-6">
            <div>
              <h1 className="text-2xl font-black text-white">Peer Support Forums 💬</h1>
              <p className="text-gray-400 text-sm mt-1">
                Share daily speaking wins, ask questions about blocking/repeating, and swap techniques with speaking buddies.
              </p>
            </div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary flex items-center gap-1.5 text-xs font-bold py-2.5 px-4"
            >
              <Plus size={14} />
              New Topic
            </button>
          </div>

          {/* New Thread Modal */}
          {showCreateForm && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
              <form onSubmit={handleCreateThread} className="glass-card max-w-lg w-full p-6 bg-[#131314] border-white/10 shadow-2xl space-y-4 animate-bounce-in relative">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-white p-1"
                >
                  <X size={18} />
                </button>

                <h2 className="text-xl font-bold text-white">Create a Discussion Topic</h2>

                <div className="space-y-1">
                  <label className="text-3xs font-semibold text-gray-500 uppercase">Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Brief summary (e.g. Tips for meeting introductions...)"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-electric-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-3xs font-semibold text-gray-500 uppercase">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-electric-500"
                    >
                      <option className="bg-[#131314]" value="wins">Daily Wins 🏆</option>
                      <option className="bg-[#131314]" value="questions">Questions ❓</option>
                      <option className="bg-[#131314]" value="tips">Tips & Tech 💡</option>
                      <option className="bg-[#131314]" value="general">General Chat 💬</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 pt-5">
                    <input
                      type="checkbox"
                      id="anon-check"
                      checked={isAnon}
                      onChange={(e) => setIsAnon(e.target.checked)}
                      className="accent-electric-500 w-4 h-4 cursor-pointer"
                    />
                    <label htmlFor="anon-check" className="text-xs font-semibold text-gray-400 cursor-pointer select-none">
                      Post Anonymously
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-3xs font-semibold text-gray-500 uppercase">Description</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Explain your situation or tip in detail..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-electric-500 resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary text-xs font-bold px-5 py-2"
                  >
                    Post Topic
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border shrink-0 transition-all ${
                  activeCategory === cat.id
                    ? "bg-electric-500/20 border-electric-500/50 text-electric-300 shadow-lg shadow-electric-500/5"
                    : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Threads List Grid */}
          <div className="space-y-4">
            {filteredThreads.length === 0 ? (
              <div className="glass-card p-12 text-center text-gray-500 text-sm">
                <MessageSquare size={32} className="mx-auto mb-2 opacity-35 animate-bounce-gentle" />
                <p>No discussion threads found in this category. Start a new one!</p>
              </div>
            ) : (
              filteredThreads.map((thread) => (
                <div
                  key={thread.id}
                  onClick={() => setExpandedThreadId(thread.id)}
                  className="glass-card p-5 border border-white/10 hover:border-electric-500/40 bg-white/3 hover:bg-white/5 transition-all duration-200 cursor-pointer flex justify-between gap-4 animate-slide-up"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 text-3xs text-gray-500">
                      <span className="px-2 py-0.5 bg-electric-500/10 border border-electric-400/20 text-electric-300 rounded-full font-bold uppercase">
                        {thread.category}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5"><User size={9} /> {thread.author}</span>
                      <span>•</span>
                      <span>{thread.createdAt.split(",")[0]}</span>
                    </div>
                    <h3 className="text-base font-bold text-white leading-snug">{thread.title}</h3>
                    <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed">{thread.desc}</p>
                    
                    <div className="flex gap-4 pt-1 items-center text-3xs text-gray-500 font-bold">
                      <span className="flex items-center gap-1"><MessageSquare size={10} /> {thread.replies?.length || 0} Comments</span>
                      <span>•</span>
                      <span className="text-electric-400 hover:text-electric-300">View Discussion & Replies →</span>
                    </div>
                  </div>

                  {/* Upvote score button */}
                  <button
                    onClick={(e) => handleUpvote(thread.id, e)}
                    className={`h-11 w-11 rounded-xl border flex flex-col items-center justify-center transition-all shrink-0 hover:scale-105 active:scale-95 ${
                      thread.upvotedUsers?.includes(userName)
                        ? "bg-electric-500/20 border-electric-500/50 text-electric-300"
                        : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                    }`}
                  >
                    <ThumbsUp size={12} />
                    <span className="text-3xs font-extrabold mt-0.5 font-mono">{thread.upvotes || 0}</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  )
}
