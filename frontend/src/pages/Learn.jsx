import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, BookOpen, Clock, Play, Search, Tag } from "lucide-react"

const ARTICLES = [
  {
    id: "mod-vs-shaping",
    title: "Stuttering Modification vs Fluency Shaping 🎙️",
    category: "therapy",
    readTime: "5 min read",
    summary: "Understand the core speech therapy methodologies: speaking more fluently (shaping) versus stuttering with ease and reduced struggle (modification).",
    body: `
### The Two Pillars of Speech Therapy

If you are working on your stammering, you will encounter two primary clinical methodologies: **Fluency Shaping** and **Stuttering Modification**. Both are highly effective, but they approach speech mechanics from opposite angles.

---

### 1. Fluency Shaping (Speak More Fluently)
The primary goal of Fluency Shaping is to prevent disfluencies from occurring. It focuses on altered speech mechanics to achieve high levels of fluency. Key techniques include:
- **Easy Onset:** Starting voiced sounds with a soft, breathy whisper (e.g. starting a word with a gentle "h" sound) to prevent the vocal cords from slamming shut and blocking.
- **Light Articulatory Contacts:** Touching your lips, tongue, and teeth together with minimal pressure during consonants (like "t", "p", "b") to prevent articulation blocks.
- **Flexible Rate / Pausing:** Slowing down the first syllable of a sentence and inserting natural pauses to give your speech motor system time to prepare the next word.

---

### 2. Stuttering Modification (Stutter More Easily)
Stuttering Modification accepts that stuttering will happen. Instead of trying to eliminate it, this method aims to reduce physical tension, struggle, and speech avoidance. Developed by Charles Van Riper, it utilizes three main phases:
- **Cancellation:** If you stutter on a word, stop. Pause, analyze the tension, and repeat the word using a soft, easy release.
- **Pull-Out:** When you get stuck inside a block, do not force through it. Hold the block, release the tension in your throat or tongue slowly, and "slide" out of the word.
- **Preparatory Sets:** Anticipate a block before it happens, prepare your vocal cords to be relaxed, and start the word with an easy onset.

---

### Combining Both for Success
Modern digital speech coaches (like Stamurai) recommend a **combined approach**. Use Fluency Shaping (easy onset, breathing) to build a smooth baseline, and Stuttering Modification (pull-out, cancellation) to navigate blocks calmly when they occur.
`,
    exercises: [
      { name: "Easy Onset Warmup", path: "/session" },
      { name: "Costal Breathing Timer", path: "/tools" },
      { name: "Delayed Auditory Feedback (DAF)", path: "/tools" }
    ]
  },
  {
    id: "cbt-for-speech",
    title: "Anxiety & Public Speaking: The CBT Approach 🧠",
    category: "cbt",
    readTime: "4 min read",
    summary: "Defeat speaking anxiety. Learn how Cognitive Behavioral Therapy (CBT) helps you challenge automatic negative thoughts and build speaking confidence.",
    body: `
### Speaking Fear is in the Mind, Not the Tongue

Speaking anxiety and stammering are deeply intertwined. For many who stutter, the fear of stuttering in public creates a feedback loop: **Anxiety leads to muscle tension, which increases stuttering, which increases anxiety.**

Cognitive Behavioral Therapy (CBT) breaks this cycle by targeting your thoughts and behaviors.

---

### 1. Identifying Automatic Negative Thoughts (ANTs)
Before you even speak, your brain might generate rapid, subconscious warnings like:
- *"I will block on my name and look foolish."*
- *"If I stutter, the other person will think I'm incompetent."*
- *"I must speak perfectly or I'm a failure."*

These thoughts are often driven by **Cognitive Distortions**—irrational filters like *Catastrophizing* (expecting the absolute worst) or *Mind Reading* (assuming people are judging you negatively).

---

### 2. Restructuring Your Thoughts (Reframing)
Once you catch an ANT, challenge it with rational, balanced evidence:
- **Negative Thought:** *"I will block and the line behind me will get angry."*
- **Rational Reframe:** *"I might block, and that's okay. Most people are patient. A few seconds delay is normal in everyday life."*

---

### 3. Systematic Desensitization (Exposure)
Avoidance feeds fear. If you avoid phone calls or ordering food, your brain learns that these situations are dangerous. 

By building a **Fear Hierarchy** (a list of speaking situations ranked from 1 to 10 in anxiety) and exposing yourself to them starting with the easiest task, you teach your nervous system that you can handle these situations—even if you stutter.
`,
    exercises: [
      { name: "CBT Reframer Log", path: "/tools" },
      { name: "CBT Fear Hierarchy Builder", path: "/tools" }
    ]
  },
  {
    id: "breathing-foundation",
    title: "Diaphragmatic Breathing: Vocal Power 🌬️",
    category: "breathing",
    readTime: "3 min read",
    summary: "Vocal control starts in your lungs. Master costal and diaphragmatic breathing to stabilize your vocal cords and support easy onset.",
    body: `
### Speech is Breath in Motion

Every word you say is powered by air leaving your lungs. If your breathing is shallow, rapid, or disorganized, your vocal folds will not receive steady pressure, making blocks and repetitions far more likely.

---

### 1. Shallow Chest Breathing vs. Diaphragmatic Breathing
Many people who stammer breathe from their upper chests when anxious. This creates throat tension and deprives the voice of air support.
- **Diaphragmatic Breathing** involves expanding your stomach as you inhale. This pulls the diaphragm muscle down, filling the lower lobes of your lungs and relaxing your shoulders.

---

### 2. Costal Breathing (Ribcage Projection)
In fluency therapy, **Costal Breathing** is a specific method where you expand your ribcage laterally during inhalation.
- This creates a stable reservoir of air.
- As you start speaking, you release this air slowly, matching it with an **easy onset** (starting vocal cord vibration gently).
- Maintaining this air support keeps your vocal folds open and prevents the clamping sensation of a block.

---

### How to Practice
1. Sit comfortably. Place one hand on your chest and one on your abdomen.
2. Inhale through your nose, making sure the hand on your abdomen rises while the hand on your chest stays relatively still.
3. Exhale slowly through your mouth, letting your stomach sink.
4. Integrate this with a Costal Breathing Timer: Inhale (4s) -> Hold (2s) -> Exhale (4s) -> Hold (2s).
`,
    exercises: [
      { name: "Costal Breathing Timer", path: "/tools" },
      { name: "Box Breathing Pacer", path: "/tools" }
    ]
  }
]

export default function Learn() {
  const navigate = useNavigate()
  const [activeArticleId, setActiveArticleId] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")

  const activeArticle = ARTICLES.find((a) => a.id === activeArticleId)

  // Filter articles
  const filteredArticles = ARTICLES.filter((a) => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) return true
    return a.title.toLowerCase().includes(query) || a.summary.toLowerCase().includes(query) || a.category.toLowerCase().includes(query)
  })

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pt-24 space-y-6 animate-fade-in">
      
      {activeArticleId ? (
        /* Reading Pane */
        <div className="space-y-6 animate-fade-in">
          <button
            onClick={() => setActiveArticleId(null)}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors py-1.5 px-3 rounded-lg hover:bg-white/5 active:scale-95 text-sm font-semibold"
          >
            <ArrowLeft size={16} />
            Back to Library
          </button>

          <div className="glass-card p-6 md:p-10 bg-[#131314] border-white/5 shadow-2xl space-y-6">
            {/* Meta */}
            <div className="flex items-center gap-2 text-2xs text-gray-500 font-bold uppercase tracking-wider">
              <span className="px-2.5 py-0.5 bg-electric-500/10 border border-electric-400/20 text-electric-300 rounded-full">
                {activeArticle.category}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock size={11} />
                {activeArticle.readTime}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white leading-snug">{activeArticle.title}</h1>
            
            {/* Body rendered as paragraphs/lists */}
            <div className="text-gray-300 text-sm md:text-base leading-relaxed space-y-4 text-left border-y border-white/5 py-6 font-light">
              {activeArticle.body.split("\n\n").map((para, i) => {
                if (para.startsWith("###")) {
                  return <h3 key={i} className="text-lg font-bold text-white pt-4 pb-1">{para.replace("###", "").trim()}</h3>
                }
                if (para.startsWith("-")) {
                  return (
                    <ul key={i} className="list-disc pl-5 space-y-1 text-sm md:text-base">
                      {para.split("\n").map((li, j) => (
                        <li key={j} className="text-gray-300">
                          {li.replace("-", "").trim().split("**").map((text, idx) => {
                            if (idx % 2 === 1) return <strong key={idx} className="text-white font-semibold">{text}</strong>
                            return text
                          })}
                        </li>
                      ))}
                    </ul>
                  )
                }
                return (
                  <p key={i} className="text-gray-300">
                    {para.trim().split("**").map((text, idx) => {
                      if (idx % 2 === 1) return <strong key={idx} className="text-white font-semibold">{text}</strong>
                      return text
                    })}
                  </p>
                )
              })}
            </div>

            {/* Recommended exercises */}
            <div className="space-y-4 pt-2">
              <h3 className="font-bold text-white text-sm">Recommended Practice Exercises</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeArticle.exercises.map((ex, i) => (
                  <div
                    key={i}
                    onClick={() => navigate(ex.path)}
                    className="glass-card p-4 border border-white/10 hover:border-electric-500/40 bg-white/3 hover:bg-white/5 cursor-pointer transition-all duration-200 flex items-center justify-between gap-4"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-white">{ex.name}</h4>
                      <span className="text-3xs text-gray-500 uppercase font-semibold">Fluency Training</span>
                    </div>
                    <button className="p-2 bg-electric-500/20 text-electric-300 hover:bg-electric-500 rounded-lg transition-colors active:scale-95">
                      <Play size={12} className="fill-electric-300 hover:fill-white" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* Articles list */
        <div className="space-y-6">
          {/* Header */}
          <div className="border-b border-white/5 pb-6">
            <h1 className="text-2xl font-black text-white">Vocal Coach Library 📖</h1>
            <p className="text-gray-400 text-sm mt-1">
              Read scientific articles on stuttering mechanics, fluency shaping tricks, diaphragmatic breath work, and cognitive public speaking restructures.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-4 top-3.5 text-gray-500" size={16} />
            <input
              type="text"
              placeholder="Search therapy articles (e.g. breathing, CBT)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-electric-500 transition-colors"
            />
          </div>

          {/* Grid of articles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredArticles.length === 0 ? (
              <div className="col-span-2 glass-card p-12 text-center text-gray-500 text-sm">
                <BookOpen size={32} className="mx-auto mb-2 opacity-35" />
                <p>No articles found matching your query.</p>
              </div>
            ) : (
              filteredArticles.map((art) => (
                <div
                  key={art.id}
                  onClick={() => setActiveArticleId(art.id)}
                  className="glass-card p-5 border border-white/10 hover:border-electric-500/40 bg-white/3 hover:bg-white/5 cursor-pointer transition-all duration-200 flex flex-col justify-between min-h-[180px] animate-slide-up"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-3xs text-gray-500 font-bold uppercase tracking-wider">
                      <span className="flex items-center gap-1"><Tag size={10} /> {art.category}</span>
                      <span className="flex items-center gap-1"><Clock size={10} /> {art.readTime}</span>
                    </div>
                    <h3 className="text-base font-bold text-white leading-snug">{art.title}</h3>
                    <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed">{art.summary}</p>
                  </div>

                  <span className="text-3xs text-electric-400 font-bold uppercase tracking-wider mt-4 block">
                    Read Article & Start Practice →
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  )
}
