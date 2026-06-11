import { useState, useEffect, useRef, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { Heart, Sparkles, Wind, Mic, Play, RotateCcw, AlertCircle, ArrowLeft, MessageSquare, Brain, Target, BookOpen, Volume2, ShieldAlert, Award, Smile, Footprints, ShieldCheck, Flame, Send, Eraser, Undo, Palette, RefreshCw, Grid } from "lucide-react"

// Complete Exercise Catalog of 37 Exercises with specific timings
const EXERCISES = [
  // 1. Mudras
  { id: "e1", category: "mudras", title: "Gyan Mudra", subtitle: "Clarity & Focus", type: "deep", duration: 300, steps: ["Join tip of index finger to tip of thumb; other fingers extended straight", "Rest hands on knees, palms facing upward", "Close eyes and breathe slowly"], desc: "Ancient hand gesture that channels energy and improves mental concentration." },
  { id: "e2", category: "mudras", title: "Prana Mudra", subtitle: "Activate Life Force", type: "deep", duration: 300, steps: ["Touch tips of ring and little fingers to tip of thumb", "Index and middle fingers remain extended", "Hold while breathing deeply through the nose", "Imagine energy rising from your base upward"], desc: "Ignites vital life force energy and helps clear fatigue and sluggishness." },
  { id: "e3", category: "mudras", title: "Apana Vayu Mudra", subtitle: "Heart & Panic Relief", type: "quick", duration: 180, steps: ["Fold index finger to base of thumb", "Touch tips of middle and ring fingers to tip of thumb", "Extend little finger straight out", "Perform during chest tightness or panic moments"], desc: "Emergency hand seal for fast heart rate and panic relief. Helps clear chest tightness." },
  { id: "e4", category: "mudras", title: "Shuni Mudra", subtitle: "Patience & Calm", type: "deep", duration: 300, steps: ["Touch tip of middle finger to tip of thumb", "Other fingers gently extended", "Repeat internally: 'I am patient and at peace'"], desc: "Cultivates patience, discipline, and stable focus." },
  { id: "e5", category: "mudras", title: "Dhyana Mudra", subtitle: "Deep Meditation", type: "deep", duration: 600, steps: ["Place both hands in lap, right resting on left", "Touch tips of both thumbs lightly together to form an oval", "Hold in quiet meditation"], desc: "Traditional meditation gesture that promotes deep peace and contemplation." },
  { id: "e6", category: "mudras", title: "Vayu Mudra", subtitle: "Release Nervous Energy", type: "quick", duration: 120, steps: ["Bend index finger to touch base of thumb", "Press thumb gently over the index finger", "Keep other fingers extended"], desc: "Helps calm overactive thoughts and release nervous physical fidgeting." },
  { id: "e7", category: "mudras", title: "Abhaya Mudra", subtitle: "Remove Fear", type: "quick", duration: 120, steps: ["Raise right hand to shoulder height, palm facing outward", "Breathe in courage, exhale fear slowly"], desc: "Gesture of fearlessness and protective mental energy." },

  // 2. Breathwork
  { id: "e8", category: "breathwork", title: "Box Breathing", subtitle: "Navy SEAL Technique", type: "quick", duration: 240, steps: ["Inhale for 4 counts", "Hold full for 4 counts", "Exhale for 4 counts", "Hold empty for 4 counts", "Repeat 4-6 cycles"], desc: "Resets the autonomic nervous system and regulates flight-or-fight response." },
  { id: "e9", category: "breathwork", title: "4-7-8 Breathing", subtitle: "Sleep & Panic Reset", type: "quick", duration: 180, steps: ["Exhale completely first", "Inhale through nose for 4 counts", "Hold breath for 7 counts", "Exhale forcefully through mouth making a 'whoosh' sound for 8 counts", "Repeat for 4 cycles"], desc: "A natural tranquilizer for the nervous system. Excellent for insomnia and sudden spikes in panic." },
  { id: "e10", category: "breathwork", title: "Nadi Shodhana", subtitle: "Alternate Nostril Breathing", type: "deep", duration: 300, steps: ["Close right nostril with thumb, inhale left nostril for 4 counts", "Hold for 2 counts", "Exhale right nostril for 4 counts", "Inhale right nostril for 4 counts", "Hold for 2 counts", "Exhale left nostril for 4 counts", "Repeat for 5-10 cycles"], desc: "Balances the left and right hemispheres of the brain, calming thoughts." },
  { id: "e11", category: "breathwork", title: "Bhramari (Bee Breath)", subtitle: "Hum Away Tension", type: "quick", duration: 180, steps: ["Plug ears with thumbs, cover eyes with fingers", "Inhale deeply", "Exhale making a steady, high-pitched 'hmmm' humming sound", "Feel the vibration in your skull and chest", "Repeat 7 times"], desc: "Generates self-soothing sound vibrations that instantly trigger vagal nerve relaxation." },
  { id: "e12", category: "breathwork", title: "Ocean Breath (Ujjayi)", subtitle: "Soothing Throat Breath", type: "deep", duration: 300, steps: ["Breathe in and out through nose with slight throat constriction", "Create soft 'ocean wave' sound", "Match inhale/exhale to 4-6 counts each"], desc: "Slight throat constriction slows down respiration rate and builds mental focus." },
  { id: "e13", category: "breathwork", title: "Lion's Breath", subtitle: "Release Tension", type: "quick", duration: 120, steps: ["Inhale deeply through your nose", "Open mouth wide, stretch tongue out toward chin, and exhale with a loud 'haaaa' sound", "Repeat 3-5 times"], desc: "Excellent physical release of emotional pressure in jaw, neck, and throat muscles." },

  // 3. Body & Movement
  { id: "e14", category: "body", title: "Progressive Muscle Relaxation (PMR)", subtitle: "Tension Release", type: "deep", duration: 600, steps: ["Tense toes/feet for 5 seconds, then release for 10", "Tense calves, then release", "Move upward: thighs, abdomen, chest, arms, hands, neck, face", "Notice difference between tension and relaxation"], desc: "Systematically reduces somatic muscle tension, helping release physical stress." },
  { id: "e15", category: "body", title: "Cold Water Face Splash", subtitle: "Vagus Nerve Reset", type: "quick", duration: 120, steps: ["Fill a bowl with cold water", "Hold your breath, submerge your face for 15-30 seconds", "Repeat 2-3 times"], desc: "Triggers the mammalian dive reflex, instantly slowing down racing heart rates." },
  { id: "e16", category: "body", title: "Grounding Walk", subtitle: "Barefoot Earth Connection", type: "deep", duration: 600, steps: ["Remove your shoes", "Walk slowly on grass, soil, or sand", "Focus entirely on the sensory contact of your feet", "Identify 3 sights, 2 sounds, 1 smell"], desc: "Shifts overactive thoughts by connecting with physical earth sensations." },
  { id: "e17", category: "body", title: "Shoulder Roll", subtitle: "Release Upper Body Tightness", type: "quick", duration: 120, steps: ["Roll shoulders backward 5 times slowly", "Roll shoulders forward 5 times", "Inhale and shrug shoulders to ears, hold, then drop on exhale (3 times)"], desc: "Quick tension release for the shoulders and neck where stress accumulates." },
  { id: "e18", category: "body", title: "Child's Pose", subtitle: "Yoga Rest & Surrender", type: "deep", duration: 240, steps: ["Kneel on floor, sit back on your heels", "Extend arms forward on ground, lower chest to thighs and forehead to floor", "Breathe deeply, expanding your lower back on inhale"], desc: "Encourages mental surrender and resting safety." },
  { id: "e19", category: "body", title: "Legs Up the Wall", subtitle: "Passive Reversal", type: "deep", duration: 300, steps: ["Lie flat on back close to a wall", "Swing legs up to rest vertically on the wall, hips close to the base", "Relax arms by your sides and close eyes"], desc: "Improves blood circulation, calms the CNS, and induces deep relaxation." },
  { id: "e20", category: "body", title: "Diaphragmatic Breathing", subtitle: "Belly Breathing", type: "quick", duration: 180, steps: ["Place one hand on your chest, one on your belly", "Inhale through nose making your belly rise; chest should stay still", "Exhale slowly through pursed lips"], desc: "Deep belly breathing activates natural relaxation responses immediately." },

  // 4. Mindfulness
  { id: "e21", category: "mindfulness", title: "5-4-3-2-1 Grounding", subtitle: "Instant Panic Anchor", type: "quick", duration: 180, steps: ["Acknowledge 5 things you can SEE around you", "Acknowledge 4 things you can TOUCH", "Acknowledge 3 things you can HEAR", "Acknowledge 2 things you can SMELL", "Acknowledge 1 thing you can TASTE"], desc: "Cognitive anchoring tool designed to pull your awareness back to the physical present." },
  { id: "e22", category: "mindfulness", title: "Body Scan Meditation", subtitle: "Somatosensory Awareness", type: "deep", duration: 600, steps: ["Lie flat or sit comfortably, close eyes", "Direct focus slowly to toes, foot, ankles, calves, moving up to head", "Observe sensations, tightness, or temperature without judging or trying to fix it"], desc: "Develops body-mind integration and releases accumulated physical stress." },
  { id: "e23", category: "mindfulness", title: "Loving-Kindness (Metta)", subtitle: "Compassion Cultivation", type: "deep", duration: 600, steps: ["Repeat internally: 'May I be happy. May I be safe. May I be healthy.'", "Extend thoughts to loved ones", "Extend thoughts to neutral people", "Extend thoughts to difficult people", "Extend to all living beings"], desc: "Reduces negative self-talk, builds self-compassion, and calms emotional anxiety." },
  { id: "e24", category: "mindfulness", title: "Worry Journal", subtitle: "Cognitive Defusion", type: "deep", duration: 300, steps: ["Write down all your worries for 5 minutes without filtering", "Read each item and tag it: 'I can act on this' OR 'I release this'", "Close the journal, visualizing the worries staying inside the paper"], desc: "Externalizes thoughts, preventing worries from looping continuously inside your head." },
  { id: "e25", category: "mindfulness", title: "Safe Place Visualization", subtitle: "Mental Sanctuary", type: "deep", duration: 300, steps: ["Close eyes, take 3 slow belly breaths", "Imagine a place of absolute safety (beach, forest, cozy room)", "Incorporate sights, smells, textures, and sounds", "Rest in this sanctuary for 5 minutes"], desc: "Uses mental imagery to create a safe cognitive harbor and slow heart rate." },
  { id: "e26", category: "mindfulness", title: "Gratitude Practice", subtitle: "Positive Reappraisal", type: "deep", duration: 180, steps: ["Name 3 specific things you are grateful for today", "Spend 20 seconds sitting with the feeling of appreciation for each item", "End by placing a hand on your heart"], desc: "Rewires the brain to focus on positive stimuli, decreasing anxiety activity." },

  // 5. Sound & Senses
  { id: "e27", category: "sound", title: "Solfeggio 528Hz Frequency", subtitle: "Cellular Healing Tone", type: "deep", duration: 600, steps: ["Put on headphones, sit or lie comfortably", "Close eyes and play 528Hz ambient sounds", "Focus entirely on the tone, breathing slowly"], desc: "Sound frequency associated with anxiety reduction, focus, and deep relaxation." },
  { id: "e28", category: "sound", title: "Rain Sound Bathing", subtitle: "Auditory Cleansing", type: "deep", duration: 600, steps: ["Play high-quality rain or forest ambient sounds", "Let the sound cover your thoughts", "Gently return attention to the water sounds if your mind wanders"], desc: "Pink noise rain signals promote slow, restful brainwave states." },
  { id: "e29", category: "sound", title: "Eye Palming", subtitle: "Optic Nerve Relief", type: "quick", duration: 120, steps: ["Rub your palms together for 20 seconds until they feel hot", "Cup your warm palms over your closed eyes (don't press eyeballs)", "Breathe slowly and absorb the warm darkness"], desc: "Blocks all light and warms the optic nerve, immediately soothing the brain's sensory cortex." },
  { id: "e30", category: "sound", title: "Singing Bowl Humming", subtitle: "Somatic Vibration", type: "quick", duration: 180, steps: ["Inhale deeply", "Exhale humming a single low pitch", "Feel the vibrations resonance in your chest, throat, and skull"], desc: "Vibrations stimulate the vagus nerve, signaling the heart to slow down." },

  // 6. Calming Games
  { id: "e31", category: "games", title: "Bubble Wrap Popping", subtitle: "Repetitive Calming", type: "game", duration: 180, steps: ["Pop bubbles slowly and mindfully", "Focus entirely on the popping sensation and sound", "Repetitive action calms the nervous system"], desc: "Sensory replacement therapy. Focuses hands and eyes on simple, repetitive, rewarding actions." },
  { id: "e32", category: "games", title: "Tetris Block Puzzle", subtitle: "Cognitive Distraction", type: "game", duration: 600, steps: ["Drag or click shapes to fit the grid", "Let your mind fully engage with visual patterns", "Play when anxiety starts to build"], desc: "Evidence-based therapy. Visual puzzle tasks block the brain from forming trauma/anxiety loops." },
  { id: "e33", category: "games", title: "Mandala Coloring", subtitle: "Meditative Art Therapy", type: "game", duration: 900, steps: ["Select a color from the palette", "Click sections of the circular Mandala template to fill them", "Observe the symmetrical patterns grow"], desc: "Symmetrical coloring relaxes both hemispheres, creating a meditative state." },
  { id: "e34", category: "games", title: "Zentangle Drawing", subtitle: "Structured Doodling", type: "game", duration: 600, steps: ["Select drawing brush size", "Draw grids, waves, or spirals on the digital canvas", "There are no mistakes in doodling"], desc: "Shifts brain from anxiety and overthinking into a flow state within minutes." },
  { id: "e35", category: "games", title: "Pinwheel Breathing Game", subtitle: "Spin Paced Breathing", type: "game", duration: 180, steps: ["Inhale slowly through your nose", "Blow out (hold the blow button) to spin the pinwheel as long as possible", "Keep a steady pressure to unlock spin streaks"], desc: "Gamifies respiration pacing, helping prevent hyperventilation." },
  { id: "e36", category: "games", title: "Color Hunt Game", subtitle: "Sensory Grounding Hunt", type: "game", duration: 180, steps: ["Get a random color target", "Find and count objects of that color in your room before the timer ends"], desc: "Redirects hyper-focused panic thoughts outward into environment exploration." },
  { id: "e37", category: "games", title: "Count Backwards Game", subtitle: "Amygdala Hack", type: "game", duration: 120, steps: ["Solve arithmetic countdown equations", "Subtract numbers sequentially or spell words backwards", "Blocks overactive emotional signals"], desc: "Mathematical counting tasks hijack overactive amygdala signals, breaking anxiety loops." },
  { id: "e38", category: "games", title: "Zen Soundscape Mixer", subtitle: "Soothing Audio Creation", type: "game", duration: 600, steps: ["Toggle ambient sound loops on or off", "Use volume sliders to mix rain, waves, birds, and singing bowls", "Close eyes and let the sounds surround you"], desc: "Sound therapy designed to create custom relaxing audio environments." },
  { id: "e39", category: "games", title: "Balloon Breath Game", subtitle: "Deep Respiration Game", type: "game", duration: 180, steps: ["Hold the inflate button to inhale deeply and blow up the balloon", "Release the button to exhale slowly and let the balloon fly away", "Breathe in harmony with the balloon expansion"], desc: "Visual biofeedback that helps regulate breathing and reduce acute physical anxiety." },
]

// Vector SVG Illustrations for Mudras & Poses
function ExerciseIllustration({ id, phase = "", isThumbnail = false }) {
  const strokeColor = "#4A90D9"
  const fillAccent = "rgba(74,144,217,0.15)"

  const mudraImages = {
    e1: "/images/mudras/gyan_mudra.png",
    e2: "/images/mudras/prana_mudra.png",
    e3: "/images/mudras/apana_vayu_mudra.png",
    e4: "/images/mudras/shuni_mudra.png",
    e5: "/images/mudras/dhyana_mudra.png",
    e6: "/images/mudras/vayu_mudra.png",
  }

  if (mudraImages[id]) {
    if (isThumbnail) {
      return (
        <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-lg bg-black/20">
          <img 
            src={mudraImages[id]} 
            alt="Mudra thumbnail" 
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-300" 
          />
        </div>
      )
    }
    return (
      <div className="w-full h-full max-w-[200px] max-h-[200px] mx-auto flex items-center justify-center overflow-hidden rounded-2xl bg-black/45 border border-white/10 shadow-2xl p-1 animate-scale-up">
        <img 
          src={mudraImages[id]} 
          alt="Mudra gesture guide" 
          className="w-full h-full object-contain rounded-xl" 
        />
      </div>
    )
  }

  switch (id) {
    case "e1": // Gyan Mudra (fallback)
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M50,85 C30,80 25,60 25,40 C25,25 35,15 45,25 C48,28 50,35 45,38 C40,41 35,32 38,28 C41,24 45,25 45,25" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M50,35 C55,25 60,15 65,25" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M54,38 C60,28 67,18 72,27" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M57,42 C64,32 72,22 76,32" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <circle cx="41" cy="30" r="4" fill={strokeColor} opacity="0.3" />
        </svg>
      )
    case "e2": // Prana Mudra (fallback)
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M50,85 C30,80 25,60 25,40 C25,25 32,20 38,30 C43,38 48,35 44,28" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M44,28 C40,20 46,12 52,22 C55,28 58,25 54,20" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M54,20 C50,12 60,10 65,22" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M54,38 C64,28 72,18 76,28" fill="none" stroke={strokeColor} strokeWidth="2.5" />
        </svg>
      )
    case "e3": // Apana Vayu Mudra (fallback)
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M50,85 C30,80 25,60 25,40 C25,25 32,28 35,38 C38,48 42,42 40,32" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M40,32 C38,25 45,18 52,28" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M52,28 C50,22 58,18 64,28" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M52,42 C62,32 70,22 75,32" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M30,30 C30,22 36,15 42,22" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="2" />
        </svg>
      )
    case "e4": // Shuni Mudra (fallback)
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M50,85 C30,80 25,60 25,40 C25,25 35,15 42,25 C45,28 48,32 42,35 C38,38 32,28 36,22 C39,18 42,22 42,22" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M50,38 C56,26 62,16 68,26" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M54,42 C62,30 70,20 75,30" fill="none" stroke={strokeColor} strokeWidth="2.5" />
        </svg>
      )
    case "e5": // Dhyana Mudra (fallback)
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M15,60 C25,65 35,65 48,58 C52,58 65,65 85,60" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M18,65 C28,70 38,70 50,62 C62,70 72,70 82,65" fill="none" stroke={strokeColor} strokeWidth="2" />
          <circle cx="50" cy="54" r="5" fill="none" stroke={strokeColor} strokeWidth="2" />
        </svg>
      )
    case "e6": // Vayu Mudra (fallback)
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M50,85 C30,80 25,60 25,40 C25,25 35,32 38,42 C40,48 45,40 42,30" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M50,38 C56,26 62,16 68,26" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M54,42 C62,30 70,20 75,30" fill="none" stroke={strokeColor} strokeWidth="2.5" />
        </svg>
      )
    case "e7": // Abhaya Mudra (glowing neon hand)
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <defs>
            <filter id="glow-abhaya" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="neon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="50%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          <g filter="url(#glow-abhaya)">
            <path d="M50,85 C38,85 34,70 34,50 C34,32 38,25 43,28 C43,15 48,12 51,20 C51,10 56,8 59,18 C59,12 64,10 66,20 C66,16 71,15 73,28 C73,48 68,85 50,85 Z" fill="rgba(99,102,241,0.05)" stroke="url(#neon-grad)" strokeWidth="2.5" />
            <path d="M40,55 C42,50 48,50 50,55" fill="none" stroke="#8B5CF6" strokeWidth="1.5" />
          </g>
        </svg>
      )
    case "e8": // Box Breathing
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <rect x="20" y="20" width="60" height="60" fill="none" stroke={strokeColor} strokeWidth="3" rx="6" />
          <circle
            cx={
              phase.includes("Inhale") ? 20 :
              phase.includes("Hold Empty") ? 20 : 80
            }
            cy={
              phase.includes("Inhale") ? 80 :
              phase.includes("Exhale") ? 80 : 20
            }
            r="6" fill={strokeColor} className="transition-all duration-1000 ease-in-out" />
        </svg>
      )
    case "e9": // 4-7-8 Breathing
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="35" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M50,15 L50,85 M15,50 L85,50" fill="none" stroke={strokeColor} strokeWidth="1.0" strokeDasharray="3" opacity="0.4" />
          <circle cx="50" cy="50" r={phase.includes("Inhale") ? 42 : phase.includes("Exhale") ? 22 : 32} fill="none" stroke={strokeColor} strokeWidth="1" opacity="0.3" className="transition-all duration-1000" />
        </svg>
      )
    case "e10": // Nadi Shodhana
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="35" r="15" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M50,50 L50,85 M50,55 L35,70 M50,55 L65,70" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M48,32 C48,30 52,30 52,32 L53,42 L47,42 Z" fill={strokeColor} opacity="0.6" />
          <path d="M40,45 Q44,40 50,45" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )
    case "e11": // Bhramari
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="45" r="22" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M22,45 C22,45 28,40 32,43 M78,45 C78,45 72,40 68,43" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M25,55 L32,50 M75,55 L68,50" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M44,45 C44,45 47,43 50,45 C53,43 56,45 56,45" fill="none" stroke={strokeColor} strokeWidth="1.5" />
          <circle cx="50" cy="50" r="1.5" fill={strokeColor} />
        </svg>
      )
    case "e12": // Ocean Breath
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="30" fill="none" stroke={strokeColor} strokeWidth="2" strokeDasharray="3" />
          <path d="M50,20 C35,35 65,35 50,50 C35,65 65,65 50,80" fill="none" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
        </svg>
      )
    case "e13": // Lion's Breath
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="45" r="20" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <circle cx="50" cy="52" r="5" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M49,54 C49,62 51,62 51,54" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
          <circle cx="43" cy="40" r="2" fill={strokeColor} />
          <circle cx="57" cy="40" r="2" fill={strokeColor} />
          <path d="M40,35 Q43,32 45,35 M60,35 Q57,32 55,35" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )
    case "e14": // PMR
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M50,15 C54,15 54,23 50,23 C46,23 46,15 50,15 Z" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M50,23 L50,55 M50,28 L30,42 M50,28 L70,42 M50,55 L38,85 M50,55 L62,85" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="50" cy="38" r="8" fill={fillAccent} />
        </svg>
      )
    case "e15": // Cold Water face splash
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M15,65 Q50,90 85,65" fill="none" stroke={strokeColor} strokeWidth="3" />
          <path d="M35,45 Q40,30 45,45 M50,40 Q55,25 60,40 M65,45 Q70,30 75,45" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case "e16": // Grounding walk
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M40,50 C38,40 45,30 43,20 C42,10 48,15 48,15" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M60,70 C58,60 65,50 63,40 C62,30 68,35 68,35" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <circle cx="42" cy="12" r="3" fill={strokeColor} />
          <circle cx="62" cy="32" r="3" fill={strokeColor} />
        </svg>
      )
    case "e17": // Shoulder Roll
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M30,80 L35,55 C35,55 50,45 65,55 L70,80" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <circle cx="50" cy="35" r="10" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M30,55 A8,8 0 1,1 42,55" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
          <path d="M40,51 L42,55 L38,57" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M70,55 A8,8 0 1,0 58,55" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
          <path d="M60,51 L58,55 L62,57" fill="none" stroke={strokeColor} strokeWidth="2" />
        </svg>
      )
    case "e18": // Child pose
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M15,75 C25,75 35,50 48,50 C62,50 75,70 85,75" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <circle cx="48" cy="42" r="4" fill={strokeColor} />
        </svg>
      )
    case "e19": // Legs up the wall
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M25,80 L75,80 M75,80 L75,20" fill="none" stroke={strokeColor} strokeWidth="2" opacity="0.5" />
          <path d="M35,80 C45,80 65,80 68,80 C70,80 73,78 73,73 L73,30" fill="none" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
          <circle cx="45" cy="73" r="5" fill={strokeColor} />
        </svg>
      )
    case "e20": // Diaphragmatic Breathing
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M35,90 L38,40 Q50,30 62,40 L65,90" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M32,45 L48,45 M32,65 L48,65" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
          <circle cx="50" cy="22" r="8" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M48,65 Q58,65 58,72 M48,65 Q58,65 58,58" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )
    case "e21": // 5-4-3-2-1
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="30" fill="none" stroke={strokeColor} strokeWidth="2" />
          <circle cx="50" cy="50" r="2" fill={strokeColor} />
          <path d="M50,10 L50,20 M50,80 L50,90 M10,50 L20,50 M80,50 L90,50" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )
    case "e22": // Body Scan
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="22" r="8" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M50,30 L50,65 M50,40 L35,55 M50,40 L65,55 M50,65 L40,88 M50,65 L60,88" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="20" y1="40" x2="80" y2="40" stroke="#10B981" strokeWidth="2" opacity="0.8">
            <animate attributeName="y1" values="20;85;20" dur="4s" repeatCount="indefinite" />
            <animate attributeName="y2" values="20;85;20" dur="4s" repeatCount="indefinite" />
          </line>
        </svg>
      )
    case "e23": // Loving-Kindness
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M50,40 C45,25 25,28 35,50 L50,75 L65,50 C75,28 55,25 50,40 Z" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M50,45 C48,35 32,37 40,52 M50,45 C52,35 68,37 60,52" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="2" opacity="0.7" />
          <circle cx="50" cy="48" r="3" fill="#EF4444" opacity="0.8" />
        </svg>
      )
    case "e24": // Worry Journal
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <rect x="25" y="20" width="50" height="60" rx="4" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <line x1="32" y1="35" x2="68" y2="35" stroke={strokeColor} strokeWidth="2" />
          <line x1="32" y1="50" x2="68" y2="50" stroke={strokeColor} strokeWidth="2" />
          <line x1="32" y1="65" x2="55" y2="65" stroke={strokeColor} strokeWidth="2" />
          <path d="M60,18 C60,15 65,12 70,15 C75,12 80,16 78,20 C82,22 80,27 75,26" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="2" />
        </svg>
      )
    case "e25": // Safe Place
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M20,70 Q50,60 80,70" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M45,70 Q45,45 50,30" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M50,30 Q60,35 68,30 M50,30 Q40,25 32,32" fill="none" stroke={strokeColor} strokeWidth="2" />
        </svg>
      )
    case "e26": // Gratitude
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M50,35 C40,20 25,25 35,45 L50,65 L65,45 C75,25 60,20 50,35 Z" fill={fillAccent} stroke={strokeColor} strokeWidth="2.5" />
        </svg>
      )
    case "e27": // Solfeggio 528Hz
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M15,50 Q25,35 35,50 Q45,65 55,50 Q65,35 75,50 Q85,65 95,50" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M25,50 Q35,40 45,50 Q55,60 65,50 Q75,40 85,50" fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.6" />
        </svg>
      )
    case "e28": // Rain
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M30,45 Q20,40 30,30 Q45,20 60,30 Q75,25 70,40 Q80,45 70,55" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M35,65 L30,75 M50,65 L45,75 M65,65 L60,75" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case "e29": // Eye Palming
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="35" cy="50" r="12" fill="none" stroke={strokeColor} strokeWidth="2" />
          <circle cx="65" cy="50" r="12" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M20,45 C25,30 45,30 50,45 M50,45 C55,30 75,30 80,45" fill="none" stroke={strokeColor} strokeWidth="2.5" />
        </svg>
      )
    case "e30": // Singing Bowl
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <path d="M20,40 Q50,20 80,40 L70,70 Q50,85 30,70 Z" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <circle cx="50" cy="52" r="15" fill="none" stroke={strokeColor} strokeWidth="1.0" strokeDasharray="3" />
        </svg>
      )
    case "e31": // Bubble Wrap
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="25" cy="25" r="12" fill={fillAccent} stroke={strokeColor} strokeWidth="2" />
          <circle cx="75" cy="25" r="12" fill={fillAccent} stroke={strokeColor} strokeWidth="2" />
          <circle cx="25" cy="75" r="12" fill={fillAccent} stroke={strokeColor} strokeWidth="2" />
          <circle cx="75" cy="75" r="12" fill="none" stroke={strokeColor} strokeWidth="2" strokeDasharray="3" />
        </svg>
      )
    case "e32": // Tetris Block
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <rect x="20" y="20" width="25" height="25" rx="2" fill="none" stroke={strokeColor} strokeWidth="2" />
          <rect x="47" y="20" width="25" height="25" rx="2" fill="none" stroke={strokeColor} strokeWidth="2" />
          <rect x="20" y="47" width="25" height="25" rx="2" fill="none" stroke={strokeColor} strokeWidth="2" />
          <rect x="47" y="47" width="25" height="25" rx="2" fill={fillAccent} stroke={strokeColor} strokeWidth="2" />
        </svg>
      )
    case "e33": // Mandala
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="38" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M50,12 L50,88 M12,50 L88,50 M23,23 L77,77 M23,77 L77,23" fill="none" stroke={strokeColor} strokeWidth="1.5" />
          <circle cx="50" cy="50" r="15" fill={fillAccent} stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )
    case "e34": // Zentangle
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <rect x="15" y="15" width="70" height="70" rx="4" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M15,45 Q50,15 85,45 Q50,75 15,45" fill="none" stroke={strokeColor} strokeWidth="1.5" />
          <path d="M30,30 L70,70 M30,70 L70,30" fill="none" stroke={strokeColor} strokeWidth="1" strokeDasharray="2" />
        </svg>
      )
    case "e35": // Pinwheel
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="6" fill={strokeColor} />
          <path d="M50,50 L50,15 Q60,25 50,35 Z" fill={fillAccent} stroke={strokeColor} strokeWidth="1.5" />
          <path d="M50,50 L85,50 Q75,60 65,50 Z" fill={fillAccent} stroke={strokeColor} strokeWidth="1.5" />
          <path d="M50,50 L50,85 Q40,75 50,65 Z" fill={fillAccent} stroke={strokeColor} strokeWidth="1.5" />
          <path d="M50,50 L15,50 Q25,40 35,50 Z" fill={fillAccent} stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )
    case "e36": // Color Hunt
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="40" cy="40" r="25" fill="none" stroke={strokeColor} strokeWidth="2" />
          <line x1="58" y1="58" x2="85" y2="85" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
          <rect x="30" y="30" width="20" height="20" fill={fillAccent} />
        </svg>
      )
    case "e37": // Count Backwards
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="35" fill="none" stroke={strokeColor} strokeWidth="2" />
          <text x="28" y="58" fill={strokeColor} fontSize="20" fontWeight="bold" fontFamily="monospace">3-2-1</text>
        </svg>
      )
    case "e38": // Zen Soundscape
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <rect x="20" y="25" width="60" height="50" rx="6" fill="none" stroke={strokeColor} strokeWidth="2" />
          <line x1="35" y1="35" x2="65" y2="35" stroke={strokeColor} strokeWidth="2" />
          <line x1="35" y1="50" x2="65" y2="50" stroke={strokeColor} strokeWidth="2" />
          <line x1="35" y1="65" x2="65" y2="65" stroke={strokeColor} strokeWidth="2" />
          <circle cx="45" cy="35" r="4" fill={strokeColor} />
          <circle cx="55" cy="50" r="4" fill={strokeColor} />
          <circle cx="40" cy="65" r="4" fill={strokeColor} />
        </svg>
      )
    case "e39": // Balloon Breath
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="40" r="22" fill={fillAccent} stroke={strokeColor} strokeWidth="2" />
          <path d="M50,62 L47,68 L53,68 Z M50,68 L50,88" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )
    default:
      return (
        <svg className="w-full h-full max-w-[128px] max-h-[128px] mx-auto" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="30" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M50,35 L50,55 M50,65 L50,67" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
        </svg>
      )
  }
}export default function Wellness() {
  const navigate = useNavigate()
  const userName = localStorage.getItem("cs_user") || "Vocal Questor"
  const userEmail = localStorage.getItem("cs_user_email") || ""

  // Core navigation tabs
  const [activeTab, setActiveTab] = useState("coach") // "coach" | "exercises" | "tracker" | "games"
  const [selectedExercise, setSelectedExercise] = useState(null)
  
  // Exercise Category Filters
  const [categoryFilter, setCategoryFilter] = useState("all")

  // Mood Tracker State
  const [moodBefore, setMoodBefore] = useState(5)
  const [moodAfter, setMoodAfter] = useState(5)
  const [moodStep, setMoodStep] = useState("before") // "before" | "after" | "saved"
  const [moodLogs, setMoodLogs] = useState([])

  // Chatbot State
  const [chatMessages, setChatMessages] = useState([
    { sender: "ai", text: `Hi ${userName}! I am your CogniSpeak Wellness AI 🧘. I'm here to walk you through mudras, breathing, and calming exercises. How are you feeling right now? (e.g., panicked, can't sleep, overthinking, physically tense...)` }
  ])
  const [chatInput, setChatInput] = useState("")
  const chatEndRef = useRef(null)

  // Interactive Breathing Visualizer State
  const [breathPhase, setBreathPhase] = useState("Ready") // Ready, Inhale, Hold, Exhale, Hold Empty
  const [breathTimer, setBreathTimer] = useState(0)
  const [breathCycleActive, setBreathCycleActive] = useState(false)
  const [breathCount, setBreathCount] = useState(0)
  const breathTimerRef = useRef(null)
  const audioCtxRef = useRef(null)

  // Active Timer for deep practices & mudras
  const [exerciseTimeLeft, setExerciseTimeLeft] = useState(0)
  const [exerciseTimerActive, setExerciseTimerActive] = useState(false)
  const exerciseIntervalRef = useRef(null)

  // Playable Games States
  const [activeGame, setActiveGame] = useState(null) // null | "bubble" | "color-hunt" | "backwards" | "tetris" | "mandala" | "zentangle" | "pinwheel" | "soundscape-mixer" | "balloon-breath" | "tictactoe"

  // Tic-Tac-Toe states
  const [ticTacToeBoard, setTicTacToeBoard] = useState(Array(9).fill(null))
  const [ticTacToeTurn, setTicTacToeTurn] = useState("X") // "X" is player, "O" is AI
  const [ticTacToeWinner, setTicTacToeWinner] = useState(null) // null | "X" | "O" | "Draw"
  const [ticTacToeScore, setTicTacToeScore] = useState({ wins: 0, losses: 0, draws: 0 })

  // Zen Soundscape Mixer States
  const [mixerActive, setMixerActive] = useState(false)
  const [mixerVolumes, setMixerVolumes] = useState({ rain: 40, waves: 40, campfire: 40, wind: 40, bowl: 40 })

  // Soothing Balloon Breath States
  const [balloonInhaleTime, setBalloonInhaleTime] = useState(0) // 0 to 4s
  const [balloonState, setBalloonState] = useState("resting") // "resting" | "inhaling" | "exhaling" | "flying"
  const [balloonScale, setBalloonScale] = useState(1.0)
  const [balloonStreak, setBalloonStreak] = useState(0)
  const balloonTimerRef = useRef(null)
  const balloonOscRef = useRef(null)

  // Worry Journal states
  const [worryText, setWorryText] = useState("")
  const [worryReleased, setWorryReleased] = useState(false)

  // Grounding states
  const [groundingStep, setGroundingStep] = useState(0)
  const [groundingInputs, setGroundingInputs] = useState({
    see: ["", "", "", "", ""],
    touch: ["", "", "", ""],
    hear: ["", "", ""],
    smell: ["", ""],
    taste: [""]
  })

  // Gratitude states
  const [gratitudeInputs, setGratitudeInputs] = useState(["", "", ""])
  const [activeGratitudeIndex, setActiveGratitudeIndex] = useState(0)
  const [gratitudeTimer, setGratitudeTimer] = useState(20)
  const [gratitudeTimerActive, setGratitudeTimerActive] = useState(false)
  const gratitudeTimerIntervalRef = useRef(null)

  // Web Audio Synth references
  const [isPlayingSound, setIsPlayingSound] = useState(false)
  const oscRef = useRef(null)
  const rainNodeRef = useRef(null)
  const bowlOscsRef = useRef([])
  const mixerCtxRef = useRef(null)
  const mixerNodesRef = useRef({
    rain: null, rainGain: null,
    waves: null, wavesGain: null, wavesLfo: null,
    campfire: null, campfireGain: null, campfireInterval: null,
    wind: null, windGain: null, windFilter: null, windLfo: null,
    bowl: null, bowlGain: null, bowlOscs: []
  })
  
  // 1. Bubble Wrap Popper Grid
  const [bubbles, setBubbles] = useState(Array(24).fill(false))
  const [bubblesPopped, setBubblesPopped] = useState(0)

  // 2. Color Hunt
  const [colorTarget, setColorTarget] = useState("")
  const [colorTimer, setColorTimer] = useState(120)
  const [colorActive, setColorActive] = useState(false)
  const [colorFoundCount, setColorFoundCount] = useState(0)
  const colorTimerRef = useRef(null)

  // 3. Count Backwards Game
  const [gameScore, setGameScore] = useState(0)
  const [currentBackNumber, setCurrentBackNumber] = useState(300)
  const [mathAnswer, setMathAnswer] = useState("")
  const [spellingWord, setSpellingWord] = useState("CALM")
  const [spellingAnswer, setSpellingAnswer] = useState("")
  const [mathCompleted, setMathCompleted] = useState(false)

  // 4. Playable Block/Tetris Game Grid
  const [tetrisGrid, setTetrisGrid] = useState(Array(80).fill(null)) // 8x10 grid
  const [tetrisPoints, setTetrisPoints] = useState(0)

  // 5. Meditative Mandala Coloring Template
  const [mandalaColors, setMandalaColors] = useState(Array(17).fill("none")) // 17 segments
  const [activeColorSelection, setActiveColorSelection] = useState("#4A90D9")

  // 6. Zentangle Canvas References
  const canvasRef = useRef(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [brushSize, setBrushSize] = useState(3)

  // 7. Pinwheel Breathing Game
  const [pinwheelAngle, setPinwheelAngle] = useState(0)
  const [pinwheelSpeed, setPinwheelSpeed] = useState(0)
  const [pinwheelHolding, setPinwheelHolding] = useState(false)
  const [pinwheelStreak, setPinwheelStreak] = useState(0)
  const animationFrameRef = useRef(null)

  // Load mood logs on mount
  useEffect(() => {
    try {
      const logsKey = userEmail ? `cs_wellness_logs_${userEmail}` : "cs_wellness_logs"
      const saved = JSON.parse(localStorage.getItem(logsKey) || "[]")
      setMoodLogs(saved)
    } catch {}
  }, [userEmail])

  // Scroll chat window to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chatMessages])

  // Play synthetic tone helper
  const playBeep = (freq = 600, dur = 0.08) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioCtxRef.current
      if (ctx.state === "suspended") ctx.resume()
      
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      
      osc.connect(gain)
      gain.connect(ctx.destination)
      
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      gain.gain.setValueAtTime(0.04, ctx.currentTime)
      
      osc.start()
      osc.stop(ctx.currentTime + dur)
    } catch {}
  }

  // Interactive Breathing Visualizer Loop
  useEffect(() => {
    if (breathCycleActive && selectedExercise) {
      const isBox = selectedExercise.title.includes("Box")
      const is478 = selectedExercise.title.includes("4-7-8")

      let phase = "Inhale"
      let duration = 4
      setBreathPhase("Inhale 🌬️")
      setBreathTimer(duration)
      playBeep(528, 0.15)

      breathTimerRef.current = setInterval(() => {
        setBreathTimer((t) => {
          if (t <= 1) {
            // Swap phase
            if (isBox) {
              if (phase === "Inhale") {
                phase = "Hold"
                duration = 4
                setBreathPhase("Hold 🧘")
                playBeep(600, 0.08)
              } else if (phase === "Hold") {
                phase = "Exhale"
                duration = 4
                setBreathPhase("Exhale 🍃")
                playBeep(440, 0.12)
              } else if (phase === "Exhale") {
                phase = "Hold Empty"
                duration = 4
                setBreathPhase("Hold Empty 🧘")
                playBeep(350, 0.08)
              } else {
                phase = "Inhale"
                duration = 4
                setBreathPhase("Inhale 🌬️")
                playBeep(528, 0.15)
                setBreathCount((c) => c + 1)
              }
            } else if (is478) {
              if (phase === "Inhale") {
                phase = "Hold"
                duration = 7
                setBreathPhase("Hold 🧘")
                playBeep(600, 0.08)
              } else if (phase === "Hold") {
                phase = "Exhale"
                duration = 8
                setBreathPhase("Exhale 🍃")
                playBeep(440, 0.12)
              } else {
                phase = "Inhale"
                duration = 4
                setBreathPhase("Inhale 🌬️")
                playBeep(528, 0.15)
                setBreathCount((c) => c + 1)
              }
            } else {
              // Diaphragmatic (Belly) default 4-2-4
              if (phase === "Inhale") {
                phase = "Hold"
                duration = 2
                setBreathPhase("Hold 🧘")
                playBeep(600, 0.08)
              } else if (phase === "Hold") {
                phase = "Exhale"
                duration = 4
                setBreathPhase("Exhale 🍃")
                playBeep(440, 0.12)
              } else {
                phase = "Inhale"
                duration = 4
                setBreathPhase("Inhale 🌬️")
                playBeep(528, 0.15)
                setBreathCount((c) => c + 1)
              }
            }
            return duration
          }
          return t - 1
        })
      }, 1000)
    } else {
      clearInterval(breathTimerRef.current)
      setBreathPhase("Ready")
      setBreathTimer(0)
    }

    return () => clearInterval(breathTimerRef.current)
  }, [breathCycleActive, selectedExercise])

  // General Countdown Timer for Exercises & Mudras
  useEffect(() => {
    if (selectedExercise) {
      setExerciseTimeLeft(selectedExercise.duration)
      setExerciseTimerActive(false)
    }
  }, [selectedExercise])

  useEffect(() => {
    if (exerciseTimerActive) {
      exerciseIntervalRef.current = setInterval(() => {
        setExerciseTimeLeft((t) => {
          if (t <= 1) {
            setExerciseTimerActive(false)
            clearInterval(exerciseIntervalRef.current)
            playBeep(880, 0.3)
            return 0
          }
          if (t > 1 && t % 60 === 0 && selectedExercise && selectedExercise.category === "mudras") {
            playBeep(528, 0.2);
            setTimeout(() => playBeep(659, 0.3), 150);
          }
          return t - 1
        })
      }, 1000)
    } else {
      clearInterval(exerciseIntervalRef.current)
    }
    return () => clearInterval(exerciseIntervalRef.current)
  }, [exerciseTimerActive])

  // Color Hunt Game Timer
  useEffect(() => {
    if (colorActive) {
      colorTimerRef.current = setInterval(() => {
        setColorTimer((t) => {
          if (t <= 1) {
            setColorActive(false)
            clearInterval(colorTimerRef.current)
            return 0
          }
          return t - 1
        })
      }, 1000)
    } else {
      clearInterval(colorTimerRef.current)
    }
    return () => clearInterval(colorTimerRef.current)
  }, [colorActive])

  // Pinwheel Breathing Spin Loop
  useEffect(() => {
    const handleSpinAnimation = () => {
      setPinwheelAngle((angle) => (angle + pinwheelSpeed) % 360)
      if (pinwheelHolding) {
        setPinwheelSpeed((s) => Math.min(25, s + 0.4))
        setPinwheelStreak((s) => s + 1)
      } else {
        setPinwheelSpeed((s) => Math.max(0, s - 0.2))
      }
      animationFrameRef.current = requestAnimationFrame(handleSpinAnimation)
    }

    if (activeGame === "pinwheel") {
      animationFrameRef.current = requestAnimationFrame(handleSpinAnimation)
    }

    return () => cancelAnimationFrame(animationFrameRef.current)
  }, [activeGame, pinwheelHolding, pinwheelSpeed])

  // Tetris simple block-puzzle helper
  const handlePlaceBlock = (idx) => {
    if (tetrisGrid[idx]) return
    const grid = [...tetrisGrid]
    grid[idx] = "#4A90D9"
    setTetrisGrid(grid)
    setTetrisPoints((p) => p + 10)
    playBeep(700, 0.05)

    // Simulating clearing rows randomly
    if (Math.random() > 0.8) {
      setTimeout(() => {
        playBeep(900, 0.1)
        alert("Line cleared! Cognitive focus restored.")
        setTetrisGrid(Array(80).fill(null))
      }, 300)
    }
  }

  // Mandala click color fill helper
  const handleColorMandalaSegment = (idx) => {
    const nextColors = [...mandalaColors]
    nextColors[idx] = activeColorSelection
    setMandalaColors(nextColors)
    playBeep(650, 0.05)
  }

  // Zentangle sketch canvas logic
  useEffect(() => {
    if (activeGame === "zentangle" && canvasRef.current) {
      const canvas = canvasRef.current
      const ctx = canvas.getContext("2d")
      ctx.strokeStyle = "#FFFFFF"
      ctx.lineWidth = brushSize
      ctx.lineCap = "round"
    }
  }, [activeGame, brushSize])

  const startZentangleDrawing = ({ nativeEvent }) => {
    const { offsetX, offsetY } = nativeEvent
    const ctx = canvasRef.current.getContext("2d")
    ctx.beginPath()
    ctx.moveTo(offsetX, offsetY)
    setIsDrawing(true)
  }

  const drawZentangle = ({ nativeEvent }) => {
    if (!isDrawing) return
    const { offsetX, offsetY } = nativeEvent
    const ctx = canvasRef.current.getContext("2d")
    ctx.lineTo(offsetX, offsetY)
    ctx.stroke()
  }

  const stopZentangleDrawing = () => {
    setIsDrawing(false)
  }

  const clearZentangleCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    playBeep(400, 0.1)
  }

  // Tic-Tac-Toe Game Logic
  const checkWinner = (board) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ]
    for (let line of lines) {
      const [a, b, c] = line
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a]
      }
    }
    if (board.every(cell => cell !== null)) {
      return "Draw"
    }
    return null
  }

  const handlePlayerMove = (idx) => {
    if (ticTacToeBoard[idx] !== null || ticTacToeTurn !== "X" || ticTacToeWinner) return

    playBeep(528, 0.08)
    const nextBoard = [...ticTacToeBoard]
    nextBoard[idx] = "X"
    setTicTacToeBoard(nextBoard)

    const win = checkWinner(nextBoard)
    if (win) {
      setTicTacToeWinner(win)
      if (win === "X") {
        setTicTacToeScore(prev => ({ ...prev, wins: prev.wins + 1 }))
        playBeep(660, 0.2)
      } else {
        setTicTacToeScore(prev => ({ ...prev, draws: prev.draws + 1 }))
        playBeep(450, 0.15)
      }
    } else {
      setTicTacToeTurn("O")
    }
  }

  const resetTicTacToe = () => {
    setTicTacToeBoard(Array(9).fill(null))
    setTicTacToeTurn("X")
    setTicTacToeWinner(null)
    playBeep(480, 0.1)
  }

  useEffect(() => {
    if (activeGame === "tictactoe" && ticTacToeTurn === "O" && !ticTacToeWinner) {
      const timer = setTimeout(() => {
        const available = []
        ticTacToeBoard.forEach((cell, idx) => {
          if (cell === null) available.push(idx)
        })

        if (available.length === 0) return

        const lines = [
          [0, 1, 2], [3, 4, 5], [6, 7, 8],
          [0, 3, 6], [1, 4, 7], [2, 5, 8],
          [0, 4, 8], [2, 4, 6]
        ]

        let move = -1

        // 1. AI check win
        for (let line of lines) {
          const [a, b, c] = line
          if (ticTacToeBoard[a] === "O" && ticTacToeBoard[b] === "O" && ticTacToeBoard[c] === null) move = c
          else if (ticTacToeBoard[a] === "O" && ticTacToeBoard[c] === "O" && ticTacToeBoard[b] === null) move = b
          else if (ticTacToeBoard[b] === "O" && ticTacToeBoard[c] === "O" && ticTacToeBoard[a] === null) move = a
          if (move !== -1) break
        }

        // 2. Block player
        if (move === -1) {
          for (let line of lines) {
            const [a, b, c] = line
            if (ticTacToeBoard[a] === "X" && ticTacToeBoard[b] === "X" && ticTacToeBoard[c] === null) move = c
            else if (ticTacToeBoard[a] === "X" && ticTacToeBoard[c] === "X" && ticTacToeBoard[b] === null) move = b
            else if (ticTacToeBoard[b] === "X" && ticTacToeBoard[c] === "X" && ticTacToeBoard[a] === null) move = a
            if (move !== -1) break
          }
        }

        // 3. Take center
        if (move === -1 && available.includes(4)) {
          move = 4
        }

        // 4. Random Corners
        if (move === -1) {
          const corners = [0, 2, 6, 8].filter(c => available.includes(c))
          if (corners.length > 0) {
            move = corners[Math.floor(Math.random() * corners.length)]
          }
        }

        // 5. Random
        if (move === -1) {
          move = available[Math.floor(Math.random() * available.length)]
        }

        const nextBoard = [...ticTacToeBoard]
        nextBoard[move] = "O"
        setTicTacToeBoard(nextBoard)

        const win = checkWinner(nextBoard)
        if (win) {
          setTicTacToeWinner(win)
          if (win === "O") {
            setTicTacToeScore(prev => ({ ...prev, losses: prev.losses + 1 }))
            playBeep(300, 0.3)
          } else {
            setTicTacToeScore(prev => ({ ...prev, draws: prev.draws + 1 }))
            playBeep(450, 0.15)
          }
        } else {
          setTicTacToeTurn("X")
        }
      }, 700)

      return () => clearTimeout(timer)
    }
  }, [activeGame, ticTacToeTurn, ticTacToeBoard, ticTacToeWinner])

  // Save mood logs helper
  const handleSaveMood = () => {
    const log = {
      date: new Date().toISOString(),
      before: moodBefore,
      after: moodAfter,
      diff: moodBefore - moodAfter
    }
    const updated = [log, ...moodLogs].slice(0, 30)
    setMoodLogs(updated)
    const logsKey = userEmail ? `cs_wellness_logs_${userEmail}` : "cs_wellness_logs"
    localStorage.setItem(logsKey, JSON.stringify(updated))
    setMoodStep("saved")
    
    // Add XP rewards for doing a wellness check-in
    try {
      fetch(`http://${window.location.hostname}:8000/api/tasks/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_name: userName, task_id: "wellness_checkin", xp_earned: 20 }),
      })
    } catch {}
  }

  // Gratitude Timer useEffect
  useEffect(() => {
    if (gratitudeTimerActive) {
      gratitudeTimerIntervalRef.current = setInterval(() => {
        setGratitudeTimer(t => {
          if (t <= 1) {
            setGratitudeTimerActive(false)
            clearInterval(gratitudeTimerIntervalRef.current)
            playBeep(880, 0.2)
            if (activeGratitudeIndex < 2) {
              setActiveGratitudeIndex(idx => idx + 1)
              return 20
            }
            return 0
          }
          return t - 1
        })
      }, 1000)
    } else {
      clearInterval(gratitudeTimerIntervalRef.current)
    }
    return () => clearInterval(gratitudeTimerIntervalRef.current)
  }, [gratitudeTimerActive, activeGratitudeIndex])

  // Web Audio Synthesizer Functions
  const startSolfeggio = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioCtxRef.current
      if (ctx.state === "suspended") ctx.resume()

      stopSolfeggio()

      const osc = ctx.createOscillator()
      const oscGain = ctx.createGain()
      osc.frequency.setValueAtTime(528, ctx.currentTime)
      oscGain.gain.setValueAtTime(0.04, ctx.currentTime)
      osc.connect(oscGain)
      oscGain.connect(ctx.destination)
      osc.start()
      oscRef.current = osc

      const bufferSize = ctx.sampleRate * 2
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
      const noise = ctx.createBufferSource()
      noise.buffer = buffer
      noise.loop = true

      const filter = ctx.createBiquadFilter()
      filter.type = "lowpass"
      filter.frequency.setValueAtTime(350, ctx.currentTime)

      const noiseGain = ctx.createGain()
      noiseGain.gain.setValueAtTime(0.03, ctx.currentTime)

      noise.connect(filter)
      filter.connect(noiseGain)
      noiseGain.connect(ctx.destination)
      noise.start()
      rainNodeRef.current = noise

      setIsPlayingSound(true)
    } catch {}
  }

  const stopSolfeggio = () => {
    try {
      if (oscRef.current) {
        oscRef.current.stop()
        oscRef.current.disconnect()
        oscRef.current = null
      }
      if (rainNodeRef.current) {
        rainNodeRef.current.stop()
        rainNodeRef.current.disconnect()
        rainNodeRef.current = null
      }
    } catch {}
    setIsPlayingSound(false)
  }

  const startRain = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioCtxRef.current
      if (ctx.state === "suspended") ctx.resume()

      stopSolfeggio()

      const bufferSize = ctx.sampleRate * 2
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
      const noiseNode = ctx.createBufferSource()
      noiseNode.buffer = buffer
      noiseNode.loop = true

      const filter = ctx.createBiquadFilter()
      filter.type = "lowpass"
      filter.frequency.setValueAtTime(500, ctx.currentTime)

      const lfo = ctx.createOscillator()
      lfo.frequency.value = 0.08
      const lfoGain = ctx.createGain()
      lfoGain.gain.value = 150
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)
      lfo.start()

      const noiseGain = ctx.createGain()
      noiseGain.gain.setValueAtTime(0.08, ctx.currentTime)

      noiseNode.connect(filter)
      filter.connect(noiseGain)
      noiseGain.connect(ctx.destination)
      noiseNode.start()

      oscRef.current = lfo
      rainNodeRef.current = noiseNode
      setIsPlayingSound(true)
    } catch {}
  }

  const strikeSingingBowl = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioCtxRef.current
      if (ctx.state === "suspended") ctx.resume()

      bowlOscsRef.current.forEach(o => { try { o.stop(); o.disconnect(); } catch {} })
      bowlOscsRef.current = []

      const freqs = [180, 361.5, 543, 726]
      const gains = [0.06, 0.03, 0.015, 0.008]

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        const mod = ctx.createOscillator()
        const modGain = ctx.createGain()
        mod.frequency.value = 4 + idx * 0.5
        modGain.gain.value = 1.2
        mod.connect(modGain)
        modGain.connect(osc.frequency)

        osc.frequency.value = f
        gain.gain.setValueAtTime(gains[idx], ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 6.0)

        osc.connect(gain)
        gain.connect(ctx.destination)

        mod.start()
        osc.start()

        bowlOscsRef.current.push(osc)
        bowlOscsRef.current.push(mod)
      })
    } catch {}
  }

  // Soundscape Mixer Synthesizers
  const setupRainChannel = (ctx) => {
    const bufferSize = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.value = 350

    const gain = ctx.createGain()
    gain.gain.value = (mixerVolumes.rain / 100) * 0.08

    src.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    src.start()

    mixerNodesRef.current.rain = src
    mixerNodesRef.current.rainGain = gain
  }

  const setupWavesChannel = (ctx) => {
    const bufferSize = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.value = 300

    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.08
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 180
    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)
    lfo.start()

    const gain = ctx.createGain()
    gain.gain.value = (mixerVolumes.waves / 100) * 0.1

    src.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    src.start()

    mixerNodesRef.current.waves = src
    mixerNodesRef.current.wavesGain = gain
    mixerNodesRef.current.wavesLfo = lfo
  }

  const setupCampfireChannel = (ctx) => {
    const bufferSize = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) { data[i] = (Math.random() * 2 - 1) * 0.15; }
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = "bandpass"
    filter.frequency.value = 150

    const gain = ctx.createGain()
    gain.gain.value = (mixerVolumes.campfire / 100) * 0.04

    src.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    src.start()

    mixerNodesRef.current.campfire = src
    mixerNodesRef.current.campfireGain = gain

    mixerNodesRef.current.campfireInterval = setInterval(() => {
      if (Math.random() > 0.4) {
        const clickOsc = ctx.createOscillator()
        const clickGain = ctx.createGain()
        clickOsc.type = "triangle"
        clickOsc.frequency.setValueAtTime(1200 + Math.random() * 1800, ctx.currentTime)
        clickGain.gain.setValueAtTime((mixerVolumes.campfire / 100) * 0.08, ctx.currentTime)
        clickGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.01 + Math.random() * 0.02)
        clickOsc.connect(clickGain)
        clickGain.connect(ctx.destination)
        clickOsc.start()
        clickOsc.stop(ctx.currentTime + 0.05)
      }
    }, 80)
  }

  const setupWindChannel = (ctx) => {
    const bufferSize = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = "bandpass"
    filter.Q.value = 5.0
    filter.frequency.value = 500

    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.05
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 250
    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)
    lfo.start()

    const gain = ctx.createGain()
    gain.gain.value = (mixerVolumes.wind / 100) * 0.06

    src.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    src.start()

    mixerNodesRef.current.wind = src
    mixerNodesRef.current.windGain = gain
    mixerNodesRef.current.windLfo = lfo
  }

  const setupBowlChannel = (ctx) => {
    const gain = ctx.createGain()
    gain.gain.value = (mixerVolumes.bowl / 100) * 0.05
    gain.connect(ctx.destination)

    const osc1 = ctx.createOscillator()
    osc1.frequency.value = 220

    const osc2 = ctx.createOscillator()
    osc2.frequency.value = 220.6

    osc1.connect(gain)
    osc2.connect(gain)

    osc1.start()
    osc2.start()

    mixerNodesRef.current.bowlGain = gain
    mixerNodesRef.current.bowlOscs = [osc1, osc2]
  }

  const startMixerSound = () => {
    try {
      if (!mixerCtxRef.current) {
        mixerCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = mixerCtxRef.current
      if (ctx.state === "suspended") ctx.resume()

      stopMixerSound()

      setupRainChannel(ctx)
      setupWavesChannel(ctx)
      setupCampfireChannel(ctx)
      setupWindChannel(ctx)
      setupBowlChannel(ctx)

      setMixerActive(true)
    } catch {}
  }

  const stopMixerSound = () => {
    try {
      const refs = mixerNodesRef.current
      if (refs.rain) { refs.rain.stop(); refs.rain.disconnect(); refs.rain = null; }
      if (refs.rainGain) { refs.rainGain.disconnect(); refs.rainGain = null; }

      if (refs.waves) { refs.waves.stop(); refs.waves.disconnect(); refs.waves = null; }
      if (refs.wavesLfo) { refs.wavesLfo.stop(); refs.wavesLfo.disconnect(); refs.wavesLfo = null; }
      if (refs.wavesGain) { refs.wavesGain.disconnect(); refs.wavesGain = null; }

      if (refs.campfire) { refs.campfire.stop(); refs.campfire.disconnect(); refs.campfire = null; }
      if (refs.campfireGain) { refs.campfireGain.disconnect(); refs.campfireGain = null; }
      if (refs.campfireInterval) { clearInterval(refs.campfireInterval); refs.campfireInterval = null; }

      if (refs.wind) { refs.wind.stop(); refs.wind.disconnect(); refs.wind = null; }
      if (refs.windLfo) { refs.windLfo.stop(); refs.windLfo.disconnect(); refs.windLfo = null; }
      if (refs.windGain) { refs.windGain.disconnect(); refs.windGain = null; }

      if (refs.bowlOscs) {
        refs.bowlOscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} })
        refs.bowlOscs = []
      }
      if (refs.bowlGain) { refs.bowlGain.disconnect(); refs.bowlGain = null; }

      setMixerActive(false)
    } catch {}
  }

  const handleVolumeChange = (channel, val) => {
    setMixerVolumes(v => ({ ...v, [channel]: val }))
    const gainNode = mixerNodesRef.current[`${channel}Gain`]
    if (gainNode) {
      gainNode.gain.setValueAtTime((val / 100) * (channel === "waves" ? 0.1 : channel === "rain" ? 0.08 : channel === "campfire" ? 0.04 : channel === "wind" ? 0.06 : 0.05), mixerCtxRef.current ? mixerCtxRef.current.currentTime : 0)
    }
  }

  const startBalloonInhaleSynth = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioCtxRef.current
      if (ctx.state === "suspended") ctx.resume()

      if (balloonOscRef.current) {
        balloonOscRef.current.stop()
        balloonOscRef.current = null
      }

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime(200, ctx.currentTime)
      osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 4.0)
      gain.gain.setValueAtTime(0.04, ctx.currentTime)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      balloonOscRef.current = osc
    } catch {}
  }

  const stopBalloonInhaleSynth = (success) => {
    try {
      if (balloonOscRef.current) {
        balloonOscRef.current.stop()
        balloonOscRef.current = null
      }
      if (success) {
        playBeep(600, 0.1)
        setTimeout(() => playBeep(800, 0.15), 100)
      } else {
        playBeep(250, 0.2)
      }
    } catch {}
  }

  const getBreathInstruction = (title, phase) => {
    if (title.includes("Box")) {
      if (phase.includes("Inhale")) return "Inhale slowly through your nose..."
      if (phase.includes("Hold") && !phase.includes("Empty")) return "Hold your breath in..."
      if (phase.includes("Exhale")) return "Exhale smoothly..."
      return "Hold empty..."
    }
    if (title.includes("4-7-8")) {
      if (phase.includes("Inhale")) return "Inhale quietly through your nose (4s)"
      if (phase.includes("Hold")) return "Hold your breath (7s)"
      return "Exhale completely with whoosh sound (8s)"
    }
    if (title.includes("Nostril") || title.includes("Nadi")) {
      if (phase.includes("Inhale")) return "Close Right Nostril, Inhale Left (4s)"
      if (phase.includes("Hold")) return "Hold both nostrils closed (2s)"
      if (phase.includes("Exhale")) return "Open Right, Exhale (4s)"
      return "Hold empty (2s)"
    }
    if (title.includes("Bee") || title.includes("Bhramari")) {
      if (phase.includes("Inhale")) return "Plug ears with thumbs, Inhale deeply..."
      return "Hum and buzz like a bee as you exhale (hmmmm)..."
    }
    if (title.includes("Ocean") || title.includes("Ujjayi")) {
      if (phase.includes("Inhale")) return "Inhale slowly with throat constricted..."
      return "Exhale with ocean-wave sound..."
    }
    if (title.includes("Lion")) {
      if (phase.includes("Inhale")) return "Inhale deeply through your nose..."
      if (phase.includes("Hold")) return "Hold your breath, prepare..."
      return "Open mouth, stick tongue out, and exhale with 'HA'!"
    }
    return "Inhale..."
  }

  const getPMRAction = (timeLeft) => {
    const PMR_STEPS = [
      { time: 600, muscle: "Toes and Feet", action: "Tense your toes and curl your feet downwards. Hold tight..." },
      { time: 585, muscle: "Toes and Feet", action: "Release. Let all tension drain. Feel the warmth and relaxation..." },
      { time: 570, muscle: "Calves and Ankles", action: "Flex your ankles and pull your toes up toward your shins. Tense your calves..." },
      { time: 555, muscle: "Calves and Ankles", action: "Release. Let your calves go completely soft..." },
      { time: 540, muscle: "Thighs and Hips", action: "Squeeze your thigh muscles and press your knees down..." },
      { time: 525, muscle: "Thighs and Hips", action: "Release. Let your thighs sink heavily into the floor..." },
      { time: 510, muscle: "Glutes and Pelvis", action: "Squeeze your buttocks tight..." },
      { time: 495, muscle: "Glutes and Pelvis", action: "Release. Relax your pelvis completely..." },
      { time: 480, muscle: "Abdomen", action: "Pull your stomach in, tensing your core..." },
      { time: 465, muscle: "Abdomen", action: "Release. Let your belly rise and fall naturally with your breath..." },
      { time: 450, muscle: "Chest and Upper Back", action: "Take a deep breath and hold it, squeezing your shoulder blades together..." },
      { time: 435, muscle: "Chest and Upper Back", action: "Release. Breathe out, letting your shoulders drop..." },
      { time: 420, muscle: "Hands and Forearms", action: "Make tight fists with both hands..." },
      { time: 405, muscle: "Hands and Forearms", action: "Release. Spread your fingers out, let hands relax..." },
      { time: 390, muscle: "Shoulders and Neck", action: "Shrug your shoulders up to your ears, tensing your neck..." },
      { time: 375, muscle: "Shoulders and Neck", action: "Release. Drop your shoulders down..." },
      { time: 360, muscle: "Face and Jaw", action: "Clench your jaw, squint your eyes, and wrinkle your forehead..." },
      { time: 345, muscle: "Face and Jaw", action: "Release. Let your jaw hang loose and smooth out your forehead..." },
      { time: 330, muscle: "Whole Body", action: "Tense every single muscle in your body simultaneously..." },
      { time: 315, muscle: "Whole Body", action: "Release. Let your entire body rest in complete stillness and deep peace..." }
    ];
    const step = PMR_STEPS.find(s => timeLeft >= s.time - 15);
    return step ? step : { muscle: "Deep Rest", action: "Rest silently, enjoying the complete relaxation of your muscles..." };
  }

  // Simulated local NLP Chatbot
  const handleSendMessage = (e) => {
    e.preventDefault()
    if (!chatInput.trim()) return

    const userMsg = chatInput.trim()
    setChatMessages((prev) => [...prev, { sender: "user", text: userMsg }])
    setChatInput("")

    // Simulated parsing delay
    setTimeout(() => {
      const msgLower = userMsg.toLowerCase()
      let replyText = ""
      let recommendedEx = null

      // Crisis check
      if (msgLower.match(/(suicide|kill myself|self harm|die|hurt myself|want to end it)/)) {
        replyText = "I hear that you're going through something really painful right now. Please reach out to a professional or helpline immediately. You are not alone. In India: iCall — 9152987821. In US: call or text 988."
        setChatMessages((prev) => [...prev, { sender: "ai", text: replyText, isEmergency: true }])
        return
      }

      // Keyword matching
      if (msgLower.match(/(panic|chest tightness|racing heart|heart beating|dizzy|gasping|choking|hyperventilating|scared)/)) {
        recommendedEx = EXERCISES.find(e => e.id === "e9") // 4-7-8 Breathing
        replyText = "I hear you. Let's slow this down together. I recommend doing **4-7-8 Breathing** or **Apana Vayu Mudra** (Heart & Panic Relief) immediately to calm your somatic system. Would you like to launch the breathing visualizer right now?"
      } else if (msgLower.match(/(social|public|crowd|people|judgment|presentation|interview|meeting|speech)/)) {
        recommendedEx = EXERCISES.find(e => e.id === "e6") // Vayu Mudra
        replyText = "Fears of judgment or situational panic are very real. Let's practice **Vayu Mudra** to release nervous hand energy, or do the **Loving-Kindness (Metta)** exercise to calm your racing mind. Shall we launch the Vayu Mudra instructions?"
      } else if (msgLower.match(/(sleep|night|insomnia|bedtime|awake|racing thoughts at night)/)) {
        recommendedEx = EXERCISES.find(e => e.id === "e19") // Legs up the wall
        replyText = "Nighttime anxiety is exhausting. Let's wind your body down. I recommend practicing **Legs Up the Wall** combined with **Dhyana Mudra** to soothe your nervous system. Want to review the steps?"
      } else if (msgLower.match(/(worry|can't relax|generalized|stress|tense|always on edge)/)) {
        recommendedEx = EXERCISES.find(e => e.id === "e24") // Worry Journal
        replyText = "Constant worry lives in loops inside our head. Let's break the loop by externalizing it in a **Worry Journal** or performing a **Body Scan Meditation** to ground your somatosensory awareness. Do you want to write a Worry Journal?"
      } else if (msgLower.match(/(clenched|jaw|muscle tension|jaw clenching|headache|stiff neck|body tense)/)) {
        recommendedEx = EXERCISES.find(e => e.id === "e14") // PMR
        replyText = "Stress frequently accumulates in our body muscles. Let's practice **Progressive Muscle Relaxation (PMR)** or **Child's Pose** to release the physical pressure. Shall we start PMR?"
      } else if (msgLower.match(/(game|play|distract|fun)/)) {
        recommendedEx = EXERCISES.find(e => e.id === "e31") // Bubble Wrap
        replyText = "Let's play a meditative game to distract your amygdala! I recommend **Bubble Wrap Popping** or the **Color Hunt Game**. Want to launch the Bubble Wrap room?"
      } else {
        replyText = "Thank you for sharing that with me. I validate what you're feeling. To help me recommend the best technique, tell me: is your anxiety feeling more physical (tight chest, fast heart rate) or mental (racing thoughts, worry)?"
      }

      setChatMessages((prev) => [
        ...prev,
        { sender: "ai", text: replyText, recommendedEx }
      ])
    }, 800)
  }

  // Bubble Wrap Popping Handler
  const handlePopBubble = (idx) => {
    if (bubbles[idx]) return
    const newBubbles = [...bubbles]
    newBubbles[idx] = true
    setBubbles(newBubbles)
    setBubblesPopped((p) => p + 1)
    playBeep(880, 0.05)
  }

  const handleResetBubbles = () => {
    setBubbles(Array(24).fill(false))
    setBubblesPopped(0)
    playBeep(440, 0.1)
  }

  // Color Hunt Start
  const startColorHunt = () => {
    const colors = ["RED 🔴", "GREEN 🟢", "BLUE 🔵", "YELLOW 🟡", "WHITE ⚪", "BLACK ⚫"]
    const chosen = colors[Math.floor(Math.random() * colors.length)]
    setColorTarget(chosen)
    setColorTimer(120)
    setColorFoundCount(0)
    setColorActive(true)
    playBeep(528, 0.15)
  }

  // Count Backwards Game Handlers
  const handleMathSubmit = (e) => {
    e.preventDefault()
    const nextVal = currentBackNumber - 3
    if (parseInt(mathAnswer) === nextVal) {
      setGameScore((s) => s + 10)
      setCurrentBackNumber(nextVal)
      setMathAnswer("")
      playBeep(800, 0.05)
      if (nextVal <= 270) {
        setMathCompleted(true)
      }
    } else {
      playBeep(300, 0.15)
      alert("Oops, calculate carefully! Subtract 3 from " + currentBackNumber)
    }
  }

  const handleSpellingSubmit = (e) => {
    e.preventDefault()
    const reversed = spellingWord.split("").reverse().join("")
    if (spellingAnswer.toUpperCase() === reversed) {
      setGameScore((s) => s + 20)
      setSpellingAnswer("")
      const words = ["CALM", "PEACE", "BREATHE", "SERENE", "FOCUS", "CENTERED"]
      const nextWord = words[Math.floor(Math.random() * words.length)]
      setSpellingWord(nextWord)
      playBeep(1000, 0.08)
    } else {
      playBeep(300, 0.15)
      alert("Try again! Spell the word backwards.")
    }
  }

  // Complete exercise state and save completion
  const handleCompleteExercise = async () => {
    if (!selectedExercise) return
    
    // Trigger local audio completion tune
    playBeep(528, 0.1)
    setTimeout(() => playBeep(659, 0.1), 120)
    setTimeout(() => playBeep(784, 0.15), 240)

    try {
      await fetch(`http://${window.location.hostname}:8000/api/tasks/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_name: userName, task_id: `wellness_${selectedExercise.id}`, xp_earned: 50 }),
      })
    } catch {}

    alert(`Great job completing ${selectedExercise.title}! You earned +50 XP 🌟`)
    setSelectedExercise(null)
    setBreathCycleActive(false)
    setExerciseTimerActive(false)
  }

  // Filtered Exercises list
  const filteredExercises = categoryFilter === "all"
    ? EXERCISES
    : EXERCISES.filter(e => e.category === categoryFilter)

  // Format MM:SS timing strings
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${String(secs).padStart(2, "0")}`
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pt-24 space-y-8 animate-fade-in font-sans">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            <Heart className="text-red-400 fill-red-400/20 animate-pulse" />
            Anxiety Relief & Wellness Center 🧘
          </h1>
          <p className="text-gray-400 text-sm mt-1 max-w-2xl">
            Soothe your body, quiet your mind, and play your way to calm. Engage with mudras, breathwork, mindfulness, and visual relaxation games.
          </p>
        </div>
        
        {/* Quick Emergency Button */}
        <button
          onClick={() => {
            const emergencyEx = EXERCISES.find(e => e.id === "e9") // 4-7-8 Breathing
            setSelectedExercise(emergencyEx)
            setActiveTab("exercises")
          }}
          className="px-5 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-500/20 flex items-center gap-1.5 active:scale-95 shrink-0"
        >
          <ShieldAlert size={14} />
          Emergency Panic Button
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="flex gap-2 bg-white/5 p-1 rounded-xl border border-white/10 flex-wrap">
        {[
          { id: "coach", label: "Wellness AI Coach 💬", icon: MessageSquare },
          { id: "exercises", label: "Exercise Library 📚", icon: BookOpen },
          { id: "games", label: "Calming Games 🎮", icon: Smile },
          { id: "tracker", label: "Anxiety Tracker 📊", icon: Target },
        ].map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSelectedExercise(null); setActiveGame(null); }}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-all duration-200
                ${active
                  ? "bg-electric-500/20 text-electric-300 border border-electric-400/30 shadow-lg shadow-electric-500/10"
                  : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Main Tab Content */}
      <div className="min-h-[400px]">
        
        {/* TAB 1: WELLNESS AI COACH */}
        {activeTab === "coach" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            
            {/* Left Column: Chat Console */}
            <div className="lg:col-span-2 glass-card p-5 border-white/10 flex flex-col justify-between min-h-[460px]">
              <div className="border-b border-white/5 pb-3 mb-4 flex items-center gap-2">
                <Brain size={18} className="text-electric-400" />
                <h3 className="font-extrabold text-white text-sm">CogniSpeak Wellness AI</h3>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto max-h-[300px] space-y-3 pr-2 scrollbar-thin">
                {chatMessages.map((m, idx) => (
                  <div key={idx} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed space-y-2
                      ${m.sender === "user"
                        ? "bg-electric-500 text-white rounded-tr-none"
                        : m.isEmergency
                        ? "bg-red-500/10 border border-red-500/30 text-red-300 rounded-tl-none shadow-md shadow-red-500/5"
                        : "bg-white/5 border border-white/5 text-gray-300 rounded-tl-none"
                      }`}
                    >
                      <p>{m.text}</p>
                      
                      {/* Interactive Recommendation Button inside chat */}
                      {m.recommendedEx && (
                        <button
                          onClick={() => {
                            setSelectedExercise(m.recommendedEx)
                            setActiveTab("exercises")
                          }}
                          className="mt-2 py-1.5 px-3 bg-electric-500 hover:bg-electric-600 text-white rounded-lg font-bold text-[10px] flex items-center gap-1 transition-all"
                        >
                          <Play size={10} className="fill-white" />
                          Launch {m.recommendedEx.title}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="mt-4 pt-3 border-t border-white/5 flex gap-2">
                <input
                  type="text"
                  placeholder="Tell me how you are feeling (e.g. panic, racing thoughts, jaw tension)..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-electric-500"
                />
                <button type="submit" className="p-3 bg-electric-500 hover:bg-electric-600 text-white rounded-xl transition-all active:scale-95">
                  <Send size={14} />
                </button>
              </form>
            </div>

            {/* Right Column: Classification quick guide */}
            <div className="space-y-4">
              <div className="glass-card p-5 border-white/5 bg-gradient-to-br from-purple-500/5 to-blue-500/5 space-y-3">
                <h4 className="font-extrabold text-white text-xs flex items-center gap-1.5 uppercase">
                  <ShieldCheck size={14} className="text-purple-400" />
                  Your Soothing Guidelines
                </h4>
                <ul className="space-y-2.5 text-xs text-gray-400">
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-0.5">🌿</span>
                    <span><strong>Physical Tension?</strong> PMR, child's pose, and shoulder rolls release muscular stress.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-0.5">🌬️</span>
                    <span><strong>Panic / Fast Heart?</strong> Box breathing, 4-7-8, and cold water splash reset the vagus nerve.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-0.5">🧠</span>
                    <span><strong>Mental Loops / Worry?</strong> Worry journals, body scans, and counting backwards hijack loops.</span>
                  </li>
                </ul>
              </div>

              <div className="glass-card p-5 border-white/5 bg-white/2 space-y-2">
                <h4 className="font-bold text-white text-xs">Recommended Daily Routine</h4>
                <p className="text-3xs text-gray-500 uppercase tracking-wider">Morning and Bedtime Practice</p>
                <p className="text-xs text-gray-400 leading-normal">
                  Commit to a mudra, a breathwork, and a mindfulness exercise twice daily to build neuroplastic resilience against anxiety triggers.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: EXERCISE LIBRARY */}
        {activeTab === "exercises" && (
          <div className="space-y-6 animate-fade-in">
            {!selectedExercise ? (
              <div className="space-y-6">
                
                {/* Category filters */}
                <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none">
                  {[
                    { id: "all", label: "All Catalog" },
                    { id: "mudras", label: "Mudras 🤌" },
                    { id: "breathwork", label: "Breathwork 🌬️" },
                    { id: "body", label: "Body & PMR 🧘" },
                    { id: "mindfulness", label: "Mindfulness 🌿" },
                    { id: "sound", label: "Sound & Senses 🔔" },
                    { id: "games", label: "Games 🎮" },
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setCategoryFilter(filter.id)}
                      className={`px-3 py-1.5 rounded-lg text-2xs font-bold whitespace-nowrap border transition-all
                        ${categoryFilter === filter.id
                          ? "bg-white/10 text-white border-white/20"
                          : "bg-white/2 text-gray-400 border-transparent hover:text-white"}`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                {/* Exercise Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredExercises.map((e) => (
                    <button
                      key={e.id}
                      onClick={() => setSelectedExercise(e)}
                      className="glass-card-hover p-5 text-left border border-white/10 bg-white/2 group cursor-pointer flex flex-col justify-between min-h-[220px]"
                    >
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border
                            ${e.type === "quick" ? "bg-red-400/10 text-red-400 border-red-400/20" : "bg-purple-400/10 text-purple-400 border-purple-400/20"}`}>
                            {e.type === "quick" ? "⚡ Quick Relief" : "🧘 Deep Practice"}
                          </span>
                          <span className="text-gray-500 text-3xs font-mono font-bold">{Math.round(e.duration / 60)}m</span>
                        </div>
                        
                        {/* Inline SVG/Image thumbnail */}
                        <div className="h-10 w-10 flex items-center justify-center opacity-70 flex-shrink-0">
                          <ExerciseIllustration id={e.id} isThumbnail={true} />
                        </div>
                        
                        <h4 className="font-bold text-white text-sm group-hover:text-electric-400 transition-colors">{e.title}</h4>
                        <p className="text-gray-500 text-3xs italic">{e.subtitle}</p>
                        <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed">{e.desc}</p>
                      </div>
                      <div className="text-electric-400 text-3xs font-bold uppercase tracking-wider mt-4">
                        Practice Exercise →
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              // Active Exercise Session Player
              <div className="glass-card p-6 md:p-8 border border-electric-500/20 bg-gradient-to-br from-electric-500/5 to-blue-500/5 animate-scale-up max-w-xl mx-auto space-y-6">
                
                {/* Back Link */}
                <button
                  onClick={() => { setSelectedExercise(null); setBreathCycleActive(false); setExerciseTimerActive(false); }}
                  className="flex items-center gap-1 text-gray-400 hover:text-white text-xs font-bold"
                >
                  <ArrowLeft size={14} /> Back to Library
                </button>

                <div className="text-center space-y-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-electric-500/10 border border-electric-400/20 text-electric-300 text-3xs font-black uppercase">
                    {selectedExercise.category}
                  </span>
                  <h2 className="text-xl font-black text-white">{selectedExercise.title}</h2>
                  <p className="text-gray-400 text-xs italic">{selectedExercise.subtitle}</p>
                </div>

                {/* SVG Visual Position Illustration */}
                <div className="bg-black/25 rounded-2xl p-4 border border-white/5 flex items-center justify-center">
                  <ExerciseIllustration id={selectedExercise.id} phase={breathPhase} />
                </div>

                {/* Countdown Timer with Specific Posture Timing */}
                <div className="text-center bg-white/3 p-4 border border-white/5 rounded-2xl">
                  <span className="text-3xs font-semibold text-gray-500 uppercase tracking-widest block">POSTURE PRACTICE TIME</span>
                  <span className="text-3xl font-black text-white font-mono block mt-1">
                    {formatTime(exerciseTimeLeft)}
                  </span>
                  <div className="flex justify-center gap-2 mt-3">
                    {!exerciseTimerActive ? (
                      <button
                        onClick={() => {
                          setExerciseTimerActive(true)
                          if (exerciseTimeLeft === 0) setExerciseTimeLeft(selectedExercise.duration)
                        }}
                        className="btn-primary text-xs py-1.5 px-4 font-bold"
                      >
                        Start Posture Timer
                      </button>
                    ) : (
                      <button
                        onClick={() => setExerciseTimerActive(false)}
                        className="btn-secondary text-xs py-1.5 px-4"
                      >
                        Pause Timer
                      </button>
                    )}
                    <button
                      onClick={() => { setExerciseTimeLeft(selectedExercise.duration); setExerciseTimerActive(false); }}
                      className="btn-secondary text-xs p-1.5"
                    >
                      <RotateCcw size={12} />
                    </button>
                  </div>
                </div>

                {/* Category Specific Players */}
                {selectedExercise.category === "breathwork" && (
                  <div className="space-y-6 text-center animate-fade-in">
                    <p className="text-xs text-electric-300 font-bold mb-2">
                      {getBreathInstruction(selectedExercise.title, breathPhase)}
                    </p>
                    <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                      <div
                        className="absolute rounded-full bg-electric-500/10 border-2 border-electric-500/40 transition-transform duration-1000 ease-in-out"
                        style={{
                          transform: `scale(${breathPhase === "Inhale" || breathPhase.includes("Inhale") ? 1.6 : breathPhase === "Exhale" || breathPhase.includes("Exhale") ? 0.9 : 1.4})`,
                          width: "100%",
                          height: "100%",
                        }}
                      />
                      <div className="z-10 text-center">
                        <p className="text-white font-extrabold text-xs">{breathPhase}</p>
                        {breathTimer > 0 && <p className="text-lg font-black text-white font-mono mt-0.5">{breathTimer}s</p>}
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-400">Cycles Completed: <span className="text-white font-bold">{breathCount}</span></p>

                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => setBreathCycleActive(!breathCycleActive)}
                        className="btn-primary text-xs py-2 px-5"
                      >
                        {breathCycleActive ? "Pause Paced Breath" : "Start Paced Breath"}
                      </button>
                      <button
                        onClick={() => { setBreathCycleActive(false); setBreathCount(0); }}
                        className="btn-secondary text-xs p-2"
                        title="Reset"
                      >
                        <RotateCcw size={12} />
                      </button>
                    </div>
                  </div>
                )}

                {selectedExercise.category === "mudras" && (
                  <div className="space-y-4 text-center py-2 animate-fade-in">
                    <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full bg-electric-500/5 border border-electric-500/20 animate-pulse" style={{ animationDuration: '3s' }} />
                      <div className="absolute inset-2 rounded-full bg-electric-500/10 border border-electric-500/35 animate-pulse" style={{ animationDuration: '1.5s' }} />
                      <span className="text-3xs font-extrabold text-electric-300 tracking-wider">HOLD SEAL</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                      <div className="bg-black/35 border border-white/5 rounded-xl p-3">
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Focus Word</p>
                        <p className="text-xs font-black text-white mt-0.5 transition-all">
                          {["Breathe", "Stillness", "Let Go", "Center", "Presence", "Patience"][Math.floor((selectedExercise.duration - exerciseTimeLeft) / 60) % 6]}
                        </p>
                      </div>
                      <div className="bg-black/35 border border-white/5 rounded-xl p-3 flex flex-col justify-center">
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Rhythm Guide</p>
                        <p className="text-xs font-black text-electric-400 mt-0.5 animate-pulse">
                          Slow Deep Breathing
                        </p>
                      </div>
                    </div>

                    {/* Step-by-Step Instructions */}
                    <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-left max-w-sm mx-auto space-y-3 shadow-xl">
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                        <span className="text-3xs font-bold text-gray-400 uppercase tracking-wider">How to practice</span>
                        <span className="text-3xs bg-electric-500/20 text-electric-300 border border-electric-500/30 px-1.5 py-0.5 rounded font-black">GUIDE</span>
                      </div>
                      <ul className="space-y-2.5">
                        {selectedExercise.steps.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs text-gray-300 leading-relaxed">
                            <span className="flex-shrink-0 flex items-center justify-center h-4 w-4 rounded-full bg-electric-500/10 border border-electric-500/30 text-electric-400 text-[10px] font-bold">
                              {idx + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {selectedExercise.category === "body" && (
                  <div className="space-y-4 animate-fade-in">
                    {selectedExercise.id === "e14" ? (
                      <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-3 max-w-sm mx-auto">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-3xs font-bold text-gray-500 uppercase">Guided PMR Sequence</span>
                          <span className="px-2 py-0.5 bg-electric-500/20 text-electric-300 border border-electric-500/30 rounded text-[9px] font-bold">
                            {getPMRAction(exerciseTimeLeft).muscle}
                          </span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed min-h-[48px]">
                          {getPMRAction(exerciseTimeLeft).action}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-white/3 border border-white/5 rounded-xl p-3 text-center max-w-xs mx-auto">
                        <p className="text-3xs text-gray-500 uppercase tracking-widest font-bold">Respiration Pacing Guide</p>
                        <p className="text-2xs text-electric-300 mt-1 font-semibold animate-pulse">
                          Inhale (4s) ... Hold (2s) ... Exhale (4s)
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {selectedExercise.category === "mindfulness" && (
                  <div className="space-y-4 animate-fade-in max-w-md mx-auto">
                    {selectedExercise.id === "e21" && (
                      <div className="bg-black/30 border border-white/5 rounded-2xl p-4 space-y-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-3xs font-extrabold text-gray-500 uppercase">Grounding Checklist</span>
                          <span className="text-xs text-electric-400 font-bold">Step {groundingStep + 1} of 5</span>
                        </div>
                        
                        {groundingStep === 0 && (
                          <div className="space-y-2">
                            <p className="text-xs text-gray-300">Name **5 things** you can SEE around you:</p>
                            {groundingInputs.see.map((val, idx) => (
                              <input
                                key={idx}
                                type="text"
                                placeholder={`Item ${idx + 1}...`}
                                value={val}
                                onChange={(e) => {
                                  const next = [...groundingInputs.see];
                                  next[idx] = e.target.value;
                                  setGroundingInputs({ ...groundingInputs, see: next });
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                              />
                            ))}
                          </div>
                        )}

                        {groundingStep === 1 && (
                          <div className="space-y-2">
                            <p className="text-xs text-gray-300">Name **4 things** you can TOUCH (feel their texture):</p>
                            {groundingInputs.touch.map((val, idx) => (
                              <input
                                key={idx}
                                type="text"
                                placeholder={`Item ${idx + 1}...`}
                                value={val}
                                onChange={(e) => {
                                  const next = [...groundingInputs.touch];
                                  next[idx] = e.target.value;
                                  setGroundingInputs({ ...groundingInputs, touch: next });
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                              />
                            ))}
                          </div>
                        )}

                        {groundingStep === 2 && (
                          <div className="space-y-2">
                            <p className="text-xs text-gray-300">Name **3 things** you can HEAR:</p>
                            {groundingInputs.hear.map((val, idx) => (
                              <input
                                key={idx}
                                type="text"
                                placeholder={`Item ${idx + 1}...`}
                                value={val}
                                onChange={(e) => {
                                  const next = [...groundingInputs.hear];
                                  next[idx] = e.target.value;
                                  setGroundingInputs({ ...groundingInputs, hear: next });
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                              />
                            ))}
                          </div>
                        )}

                        {groundingStep === 3 && (
                          <div className="space-y-2">
                            <p className="text-xs text-gray-300">Name **2 things** you can SMELL:</p>
                            {groundingInputs.smell.map((val, idx) => (
                              <input
                                key={idx}
                                type="text"
                                placeholder={`Item ${idx + 1}...`}
                                value={val}
                                onChange={(e) => {
                                  const next = [...groundingInputs.smell];
                                  next[idx] = e.target.value;
                                  setGroundingInputs({ ...groundingInputs, smell: next });
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                              />
                            ))}
                          </div>
                        )}

                        {groundingStep === 4 && (
                          <div className="space-y-2">
                            <p className="text-xs text-gray-300">Name **1 thing** you can TASTE:</p>
                            <input
                              type="text"
                              placeholder="Describe taste..."
                              value={groundingInputs.taste[0]}
                              onChange={(e) => setGroundingInputs({ ...groundingInputs, taste: [e.target.value] })}
                              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                            />
                          </div>
                        )}

                        <div className="flex gap-2 justify-between pt-2">
                          <button
                            type="button"
                            disabled={groundingStep === 0}
                            onClick={() => setGroundingStep(s => s - 1)}
                            className="btn-secondary text-[10px] py-1 px-3 disabled:opacity-30"
                          >
                            Previous
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (groundingStep < 4) {
                                setGroundingStep(s => s + 1)
                                playBeep(700, 0.05)
                              } else {
                                playBeep(1000, 0.1)
                                alert("Grounding complete! Your awareness is anchored in the present.")
                              }
                            }}
                            className="btn-primary text-[10px] py-1 px-4 font-bold"
                          >
                            {groundingStep === 4 ? "Complete Grounding" : "Next Step"}
                          </button>
                        </div>
                      </div>
                    )}

                    {selectedExercise.id === "e24" && (
                      <div className="bg-black/30 border border-white/5 rounded-2xl p-4 space-y-3 text-center">
                        <p className="text-xs text-gray-300 text-left">Type all your looping worries below. Externalize them completely.</p>
                        <textarea
                          placeholder="My thoughts are racing because..."
                          rows={4}
                          value={worryText}
                          disabled={worryReleased}
                          onChange={(e) => setWorryText(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-electric-500 transition-all"
                        />
                        {!worryReleased ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (!worryText.trim()) return
                              playBeep(200, 0.3)
                              setWorryReleased(true)
                              setTimeout(() => {
                                setWorryText("")
                                setWorryReleased(false)
                                playBeep(900, 0.1)
                                alert("Your worries have dissolved into stardust. You are free of their loops!")
                              }, 1500)
                            }}
                            className="btn-primary w-full text-xs py-2 font-bold"
                          >
                            💨 Release Worries (Dissolve)
                          </button>
                        ) : (
                          <p className="text-xs text-electric-400 font-extrabold animate-pulse">Dissolving worries into space...</p>
                        )}
                      </div>
                    )}

                    {selectedExercise.id === "e26" && (
                      <div className="bg-black/30 border border-white/5 rounded-2xl p-4 space-y-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-3xs font-extrabold text-gray-500 uppercase">Gratitude Journal</span>
                          <span className="text-xs text-amber-400 font-bold font-mono">{gratitudeTimer}s reflection</span>
                        </div>

                        <div className="space-y-3">
                          {[0, 1, 2].map((idx) => (
                            <div key={idx} className={`space-y-1 ${activeGratitudeIndex === idx ? "opacity-100" : "opacity-40"}`}>
                              <span className="text-3xs text-gray-400 font-bold block">Thing #{idx + 1} I am grateful for:</span>
                              <input
                                type="text"
                                disabled={activeGratitudeIndex !== idx}
                                placeholder="I appreciate..."
                                value={gratitudeInputs[idx]}
                                onChange={(e) => {
                                  const next = [...gratitudeInputs];
                                  next[idx] = e.target.value;
                                  setGratitudeInputs(next);
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                              />
                            </div>
                          ))}
                        </div>

                        <div className="flex gap-2">
                          {!gratitudeTimerActive ? (
                            <button
                              type="button"
                              onClick={() => {
                                setGratitudeTimerActive(true)
                                setGratitudeTimer(20)
                                playBeep(528, 0.1)
                              }}
                              className="btn-primary text-xs py-2 flex-1 font-bold"
                            >
                              Start 20s Reflection for Item #{activeGratitudeIndex + 1}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setGratitudeTimerActive(false)}
                              className="btn-secondary text-xs py-2 flex-1"
                            >
                              Pause Reflection
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {selectedExercise.category === "sound" && (
                  <div className="space-y-4 text-center py-2 animate-fade-in">
                    <div className="bg-black/30 border border-white/5 rounded-2xl p-5 max-w-xs mx-auto space-y-4">
                      {selectedExercise.id === "e30" ? (
                        <button
                          type="button"
                          onClick={strikeSingingBowl}
                          className="w-24 h-24 rounded-full bg-amber-500/10 border-2 border-amber-400/30 hover:bg-amber-500/20 active:scale-95 transition-all text-amber-300 font-extrabold text-xs flex flex-col items-center justify-center gap-1 mx-auto shadow-lg shadow-amber-500/5"
                        >
                          🔔
                          <span>STRIKE BOWL</span>
                        </button>
                      ) : (
                        <div className="space-y-3">
                          <p className="text-3xs text-gray-500 uppercase tracking-widest font-bold">Sound Synthesizer Control</p>
                          <div className="flex justify-center">
                            {!isPlayingSound ? (
                              <button
                                type="button"
                                onClick={selectedExercise.id === "e27" ? startSolfeggio : startRain}
                                className="px-6 py-2.5 bg-electric-500 hover:bg-electric-600 text-white rounded-xl text-xs font-bold transition-all"
                              >
                                Play Sound Bath
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={stopSolfeggio}
                                className="px-6 py-2.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold transition-all"
                              >
                                Stop Sound Bath
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedExercise.category === "games" && (
                  <div className="space-y-3 py-2 text-center max-w-xs mx-auto">
                    <p className="text-xs text-gray-400">This exercise is an interactive game. Launch it in the Calm Games room!</p>
                    <button
                      onClick={() => {
                        const gameMap = {
                          e31: "bubble",
                          e32: "tetris",
                          e33: "mandala",
                          e34: "zentangle",
                          e35: "pinwheel",
                          e36: "color-hunt",
                          e37: "backwards",
                          e38: "soundscape-mixer",
                          e39: "balloon-breath"
                        };
                        setActiveGame(gameMap[selectedExercise.id]);
                        setActiveTab("games");
                        setSelectedExercise(null);
                      }}
                      className="btn-primary w-full text-xs py-2.5 font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-electric-500/20"
                    >
                      <Play size={12} className="fill-white" />
                      Play Interactive Game
                    </button>
                  </div>
                )}
                {/* Traditional slide steps */}
                <div className="space-y-4">
                  <div className="bg-black/20 rounded-xl p-4 border border-white/5 space-y-3">
                    <p className="text-3xs font-bold text-gray-500 uppercase tracking-widest">Step-by-Step Instructions</p>
                    {selectedExercise.steps.map((step, idx) => (
                      <div key={idx} className="flex gap-2 text-xs text-gray-300">
                        <span className="text-electric-400 font-bold font-mono">{idx + 1}.</span>
                        <p className="leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Science Note */}
                <div className="bg-white/3 rounded-xl p-3 border border-white/5 flex gap-2.5 items-start text-3xs text-gray-500 leading-normal">
                  <AlertCircle size={14} className="text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-gray-400 uppercase tracking-wider block font-bold">Science Note</strong>
                    {selectedExercise.desc}
                  </div>
                </div>

                {/* Complete Button */}
                <button
                  onClick={handleCompleteExercise}
                  className="btn-primary w-full text-xs py-3 font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-electric-500/20"
                >
                  <Award size={14} /> Completed Practice
                </button>

              </div>
            )}
          </div>
        )}

        {/* TAB 3: CALMING GAMES */}
        {activeTab === "games" && (
          <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
            
            {!activeGame ? (
              <div className="space-y-4">
                <div className="text-center space-y-1">
                  <h2 className="text-xl font-bold text-white">Interactive Calming Games Room 🎮</h2>
                  <p className="text-gray-400 text-xs">Engage your sensory-motor cortex to quiet hyperactive amygdala loops.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { id: "bubble", title: "Bubble Wrap Popping 🔨", desc: "Mindful popping of virtual bubble wraps. Plays pop sound beats.", icon: Flame, color: "from-amber-500/10 to-orange-500/5 border-amber-500/20" },
                    { id: "color-hunt", title: "Color Hunt Grounding 🎯", desc: "A fast-paced environment scanning search. Redirects overactive focus outwards.", icon: Target, color: "from-purple-500/10 to-blue-500/5 border-purple-500/20" },
                    { id: "backwards", title: "Count Backwards Game 🧠", desc: "Arithmetic countdown equations and spelling challenges designed to hijack overthinking.", icon: Brain, color: "from-emerald-500/10 to-teal-500/5 border-emerald-500/20" },
                    { id: "tetris", title: "Cognitive Tetris Block 🧱", desc: "Align blocks on the grid to keep your focus occupied and clear your thoughts.", icon: Target, color: "from-blue-500/10 to-cyan-500/5 border-blue-500/20" },
                    { id: "mandala", title: "Mandala Color Therapy 🎨", desc: "Click and paint circular symmetrical geometric templates.", icon: Palette, color: "from-pink-500/10 to-rose-500/5 border-pink-500/20" },
                    { id: "zentangle", title: "Zentangle drawing Canvas ✏️", desc: "Structured pattern drawing on a clear canvas board.", icon: Eraser, color: "from-rose-500/10 to-red-500/5 border-rose-500/20" },
                    { id: "pinwheel", title: "Pinwheel Breath game 🌀", desc: "Hold breath buttons to spin the pinwheel, gamifying paced breathing.", icon: Wind, color: "from-teal-500/10 to-emerald-500/5 border-teal-500/20" },
                    { id: "soundscape-mixer", title: "Zen Soundscape Mixer 🎧", desc: "Mix your custom ambient soundscape using rain, waves, wind, birds, and singing bowl sliders.", icon: Volume2, color: "from-indigo-500/10 to-blue-500/5 border-indigo-500/20" },
                    { id: "balloon-breath", title: "Soothing Balloon Breath 🎈", desc: "Hold to expand the balloon, release to exhale and let it soar. Regulates your breath.", icon: Wind, color: "from-pink-500/10 to-purple-500/5 border-pink-500/20" },
                    { id: "tictactoe", title: "3-in-a-Row (Tic-Tac-Toe) ⭕❌", desc: "Play a peaceful, slow-paced game of 3-in-a-row against a Zen AI to calm your thoughts.", icon: Grid, color: "from-blue-500/10 to-indigo-500/5 border-blue-500/20" },
                  ].map((game) => (
                    <button
                      key={game.id}
                      onClick={() => setActiveGame(game.id)}
                      className={`glass-card p-5 border text-left flex items-start gap-4 hover:scale-[1.02] transition-all bg-gradient-to-br ${game.color}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 shrink-0 text-white">
                        <game.icon size={18} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-white text-sm">{game.title}</h4>
                        <p className="text-gray-400 text-xs leading-relaxed">{game.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="glass-card p-6 border-white/10 bg-[#131314] shadow-2xl relative space-y-6">
                
                {/* Back Link */}
                <button
                  onClick={() => {
                    setActiveGame(null);
                    setColorActive(false);
                    setPinwheelHolding(false);
                    stopMixerSound();
                  }}
                  className="flex items-center gap-1 text-gray-400 hover:text-white text-xs font-bold"
                >
                  <ArrowLeft size={14} /> Back to Games
                </button>

                {/* GAME 1: BUBBLE WRAP POPPING */}
                {activeGame === "bubble" && (
                  <div className="text-center space-y-6 animate-scale-up">
                    <div>
                      <h3 className="text-lg font-bold text-white">Bubble Wrap Popping Room 🔨</h3>
                      <p className="text-xs text-gray-400 mt-1">Popped bubbles today: <span className="text-amber-400 font-bold">{bubblesPopped}</span></p>
                    </div>

                    <div className="grid grid-cols-6 gap-3 max-w-sm mx-auto p-4 bg-white/2 border border-white/5 rounded-2xl">
                      {bubbles.map((popped, idx) => (
                        <button
                          key={idx}
                          onClick={() => handlePopBubble(idx)}
                          className={`w-10 h-10 rounded-full transition-all duration-300 border focus:outline-none flex items-center justify-center
                            ${popped
                              ? "bg-white/5 border-white/10 text-gray-600 cursor-default shadow-inner"
                              : "bg-gradient-to-br from-amber-500 to-orange-500 border-amber-400/40 hover:scale-110 active:scale-95 shadow-[0_0_8px_rgba(245,158,11,0.2)]"
                            }`}
                        />
                      ))}
                    </div>

                    <button onClick={handleResetBubbles} className="btn-secondary text-xs py-2 px-5 mx-auto">
                      Reset Bubble Sheet
                    </button>
                  </div>
                )}

                {/* GAME 2: COLOR HUNT */}
                {activeGame === "color-hunt" && (
                  <div className="text-center space-y-6 animate-scale-up">
                    <div>
                      <h3 className="text-lg font-bold text-white">Color Hunt Grounding 🔴</h3>
                      <p className="text-xs text-gray-400 mt-1">Find and focus on objects in your physical surroundings.</p>
                    </div>

                    {colorActive ? (
                      <div className="space-y-4">
                        <div className="p-6 bg-white/2 border border-white/5 rounded-2xl max-w-xs mx-auto space-y-2">
                          <p className="text-3xs font-bold text-gray-500 uppercase tracking-widest">Find this color:</p>
                          <p className="text-2xl font-black text-white">{colorTarget}</p>
                        </div>

                        <div className="text-xs font-mono font-bold text-electric-400">
                          Timer: {colorTimer}s left
                        </div>

                        <div className="flex justify-center items-center gap-3">
                          <span className="text-xs text-gray-400 font-semibold">Objects Found: {colorFoundCount}</span>
                          <button
                            onClick={() => { setColorFoundCount((c) => c + 1); playBeep(900, 0.05); }}
                            className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-bold"
                          >
                            + Found 1
                          </button>
                        </div>

                        <button
                          onClick={() => {
                            setColorActive(false)
                            // Log XP
                            try {
                              fetch(`http://${window.location.hostname}:8000/api/tasks/complete`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ user_name: userName, task_id: "game_color-hunt", xp_earned: 40 }),
                              })
                            } catch {}
                            alert(`Excellent! You found ${colorFoundCount} objects and completed the Color Hunt. (+40 XP)`)
                            setActiveGame(null)
                          }}
                          className="btn-primary text-xs py-2.5 px-6"
                        >
                          Finish Hunt
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4 py-6">
                        <button onClick={startColorHunt} className="btn-primary text-xs py-3 px-8 font-bold mx-auto">
                          Start Color Hunt (2 Mins)
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* GAME 3: COUNT BACKWARDS */}
                {activeGame === "backwards" && (
                  <div className="text-center space-y-6 animate-scale-up">
                    <div className="flex justify-between items-center border-b border-white/5 pb-3">
                      <h3 className="text-base font-bold text-white">Count Backwards & Spell 🧠</h3>
                      <span className="text-xs text-electric-400 font-bold">Score: {gameScore} XP</span>
                    </div>

                    {!mathCompleted ? (
                      // Stage 1: Math Count Backwards by 3s
                      <form onSubmit={handleMathSubmit} className="space-y-4 max-w-xs mx-auto">
                        <p className="text-xs text-gray-400 leading-normal">
                          Subtract **3** from the number below and enter the answer. Reach 270 to unlock the next spelling stage!
                        </p>
                        <div className="text-3xl font-black text-white font-mono">{currentBackNumber}</div>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            required
                            placeholder="Next number..."
                            value={mathAnswer}
                            onChange={(e) => setMathAnswer(e.target.value)}
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white text-center focus:outline-none focus:border-electric-500"
                          />
                          <button type="submit" className="btn-primary text-xs px-5 font-bold">Submit</button>
                        </div>
                      </form>
                    ) : (
                      // Stage 2: Reverse Spelling
                      <form onSubmit={handleSpellingSubmit} className="space-y-4 max-w-xs mx-auto">
                        <p className="text-xs text-gray-400 leading-normal">
                          Type the word below **backwards** to quiet your thoughts!
                        </p>
                        <div className="text-2xl font-black text-white uppercase tracking-widest font-mono">{spellingWord}</div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Spell backwards..."
                            value={spellingAnswer}
                            onChange={(e) => setSpellingAnswer(e.target.value)}
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white text-center focus:outline-none focus:border-electric-500"
                          />
                          <button type="submit" className="btn-primary text-xs px-5 font-bold">Submit</button>
                        </div>
                        <button
                          onClick={() => {
                            // Log XP
                            try {
                              fetch(`http://${window.location.hostname}:8000/api/tasks/complete`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ user_name: userName, task_id: "game_backwards", xp_earned: gameScore }),
                              })
                            } catch {}
                            alert(`Awesome! You completed the Cognitive loop breaker. Total Score: ${gameScore} XP.`)
                            setActiveGame(null)
                          }}
                          type="button"
                          className="w-full btn-secondary text-xs mt-4"
                        >
                          Finish Game
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* GAME 4: TETRIS / BLOCK PUZZLE */}
                {activeGame === "tetris" && (
                  <div className="text-center space-y-4 animate-scale-up">
                    <div>
                      <h3 className="text-lg font-bold text-white">Cognitive Block Puzzle 🧱</h3>
                      <p className="text-xs text-gray-400 mt-1">Score: <span className="text-electric-300 font-bold">{tetrisPoints}</span></p>
                    </div>

                    <div className="grid grid-cols-8 gap-1 p-2 bg-black/40 border border-white/5 rounded-xl max-w-xs mx-auto">
                      {tetrisGrid.map((color, idx) => (
                        <button
                          key={idx}
                          onClick={() => handlePlaceBlock(idx)}
                          className="w-8 h-8 rounded border border-white/5 transition-all duration-300 hover:bg-white/5 focus:outline-none"
                          style={{ backgroundColor: color || "transparent" }}
                        />
                      ))}
                    </div>

                    <button onClick={() => setTetrisGrid(Array(80).fill(null))} className="btn-secondary text-xs py-2 px-5 mx-auto">
                      Reset Board
                    </button>
                  </div>
                )}

                {/* GAME 5: MANDALA COLOR THERAPY */}
                {activeGame === "mandala" && (
                  <div className="text-center space-y-4 animate-scale-up">
                    <div>
                      <h3 className="text-lg font-bold text-white">Mandala Art Paint 🎨</h3>
                      <p className="text-xs text-gray-400">Choose a color below, then paint the geometric mandala templates.</p>
                    </div>

                    {/* Palette */}
                    <div className="flex gap-2 justify-center py-2">
                      {["#4A90D9", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#E0F2FE"].map((col) => (
                        <button
                          key={col}
                          onClick={() => setActiveColorSelection(col)}
                          className={`w-6 h-6 rounded-full border-2 ${activeColorSelection === col ? "border-white scale-115" : "border-transparent"}`}
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>

                    {/* SVG Mandala */}
                    <svg className="w-52 h-52 mx-auto bg-black/25 rounded-full p-2" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" fill="none" stroke="#FFFFFF" strokeWidth="0.5" />
                      {/* Outer petals */}
                      {[...Array(8)].map((_, i) => {
                        const angle = (i * 360) / 8
                        return (
                          <path
                            key={`outer-${i}`}
                            d="M50,50 Q40,15 50,5 Z"
                            transform={`rotate(${angle} 50 50)`}
                            fill={mandalaColors[i] || "none"}
                            stroke="#FFFFFF"
                            strokeWidth="0.5"
                            onClick={() => handleColorMandalaSegment(i)}
                            className="cursor-pointer hover:opacity-85 transition-colors"
                          />
                        )
                      })}
                      {/* Inner Petals */}
                      {[...Array(8)].map((_, i) => {
                        const angle = (i * 360) / 8 + 22.5
                        return (
                          <path
                            key={`inner-${i}`}
                            d="M50,50 Q43,28 50,15 Z"
                            transform={`rotate(${angle} 50 50)`}
                            fill={mandalaColors[i + 8] || "none"}
                            stroke="#FFFFFF"
                            strokeWidth="0.5"
                            onClick={() => handleColorMandalaSegment(i + 8)}
                            className="cursor-pointer hover:opacity-85 transition-colors"
                          />
                        )
                      })}
                      {/* Core circle */}
                      <circle
                        cx="50" cy="50" r="10"
                        fill={mandalaColors[16] || "none"}
                        stroke="#FFFFFF"
                        strokeWidth="0.5"
                        onClick={() => handleColorMandalaSegment(16)}
                        className="cursor-pointer hover:opacity-85 transition-colors"
                      />
                    </svg>

                    <button onClick={() => setMandalaColors(Array(17).fill("none"))} className="btn-secondary text-xs py-2 px-5 mx-auto">
                      Clear Palette Fill
                    </button>
                  </div>
                )}

                {/* GAME 6: ZENTANGLE DRAWING CANVAS */}
                {activeGame === "zentangle" && (
                  <div className="text-center space-y-4 animate-scale-up">
                    <div className="flex justify-between items-center px-2">
                      <div>
                        <h3 className="text-base font-bold text-white text-left">Zentangle drawing Canvas ✏️</h3>
                        <p className="text-gray-500 text-3xs text-left">Draw grids, spirals, and waves to ease your mind.</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={brushSize}
                          onChange={(e) => setBrushSize(Number(e.target.value))}
                          className="bg-white/5 border border-white/10 rounded-lg text-xs p-1 text-white"
                        >
                          <option className="bg-[#131314]" value="1">Fine</option>
                          <option className="bg-[#131314]" value="3">Normal</option>
                          <option className="bg-[#131314]" value="5">Bold</option>
                        </select>
                        <button onClick={clearZentangleCanvas} className="p-1.5 hover:bg-white/10 rounded text-red-400" title="Clear Canvas">
                          <Eraser size={14} />
                        </button>
                      </div>
                    </div>

                    <canvas
                      ref={canvasRef}
                      width={300}
                      height={250}
                      onMouseDown={startZentangleDrawing}
                      onMouseMove={drawZentangle}
                      onMouseUp={stopZentangleDrawing}
                      onMouseLeave={stopZentangleDrawing}
                      className="bg-black/60 border border-white/10 rounded-2xl mx-auto cursor-crosshair block shadow-inner touch-none"
                    />
                  </div>
                )}

                {/* GAME 7: PINWHEEL BREATH GAME */}
                {activeGame === "pinwheel" && (
                  <div className="text-center space-y-6 animate-scale-up">
                    <div>
                      <h3 className="text-lg font-bold text-white">Pinwheel Paced Spin 🌀</h3>
                      <p className="text-xs text-gray-400 mt-1">Hold the blow button to breathe out steadily and spin the pinwheel.</p>
                    </div>

                    {/* SVG Pinwheel */}
                    <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
                      <svg
                        className="w-32 h-32"
                        viewBox="0 0 100 100"
                        style={{ transform: `rotate(${pinwheelAngle}deg)` }}
                      >
                        <circle cx="50" cy="50" r="4" fill="#FFFFFF" />
                        <path d="M50,50 L50,10 Q60,15 50,30 Z" fill="#4A90D9" stroke="#FFFFFF" strokeWidth="0.5" />
                        <path d="M50,50 L90,50 Q85,60 70,50 Z" fill="#10B981" stroke="#FFFFFF" strokeWidth="0.5" />
                        <path d="M50,50 L50,90 Q40,85 50,70 Z" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="0.5" />
                        <path d="M50,50 L10,50 Q15,40 30,50 Z" fill="#EF4444" stroke="#FFFFFF" strokeWidth="0.5" />
                      </svg>
                      {/* Stand */}
                      <div className="absolute top-[80%] left-[49%] w-1.5 h-16 bg-white/20 rounded-full z-[-1]" />
                    </div>

                    <div className="text-xs font-semibold text-gray-400">
                      Steady Exhale Streak: <span className="text-electric-300 font-mono font-bold">{Math.round(pinwheelStreak / 10)}</span>
                    </div>

                    <button
                      onMouseDown={() => { setPinwheelHolding(true); playBeep(528, 0.1); }}
                      onMouseUp={() => setPinwheelHolding(false)}
                      onMouseLeave={() => setPinwheelHolding(false)}
                      onTouchStart={() => { setPinwheelHolding(true); playBeep(528, 0.1); }}
                      onTouchEnd={() => setPinwheelHolding(false)}
                      className="px-8 py-4 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white rounded-xl font-bold text-xs select-none active:scale-95 shadow-lg shadow-teal-500/10"
                    >
                      HOLD TO EXHALE (Blow) 🌬️
                    </button>
                  </div>
                )}

                {/* GAME 8: ZEN SOUNDSCAPE MIXER */}
                {activeGame === "soundscape-mixer" && (
                  <div className="text-center space-y-6 animate-scale-up max-w-sm mx-auto">
                    <div>
                      <h3 className="text-lg font-bold text-white">Zen Soundscape Mixer 🎧</h3>
                      <p className="text-xs text-gray-400 mt-1">Mix and match soothing ambient sounds to create your custom calm.</p>
                    </div>

                    <div className="space-y-4 bg-white/2 border border-white/5 rounded-2xl p-4 text-left">
                      {[
                        { id: "rain", label: "Rain Noise 🌧️" },
                        { id: "waves", label: "Ocean Waves 🌊" },
                        { id: "campfire", label: "Campfire Crackle 🔥" },
                        { id: "wind", label: "Howling Wind 🍃" },
                        { id: "bowl", label: "Singing Bowl Hum 🔔" }
                      ].map((ch) => (
                        <div key={ch.id} className="space-y-1">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-gray-300 font-semibold">{ch.label}</span>
                            <span className="text-gray-500 font-mono text-3xs">{mixerVolumes[ch.id]}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            disabled={!mixerActive}
                            value={mixerVolumes[ch.id]}
                            onChange={(e) => handleVolumeChange(ch.id, Number(e.target.value))}
                            className="w-full accent-electric-500 cursor-pointer disabled:opacity-30"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-center pt-2">
                      {!mixerActive ? (
                        <button
                          onClick={startMixerSound}
                          className="px-8 py-3 bg-electric-500 hover:bg-electric-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-electric-500/20 active:scale-95"
                        >
                          Start Audio Mixer
                        </button>
                      ) : (
                        <button
                          onClick={stopMixerSound}
                          className="px-8 py-3 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold transition-all active:scale-95"
                        >
                          Stop Audio Mixer
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* GAME 9: SOOTHING BALLOON BREATH */}
                {activeGame === "balloon-breath" && (
                  <div className="text-center space-y-6 animate-scale-up max-w-sm mx-auto">
                    <div>
                      <h3 className="text-lg font-bold text-white">Soothing Balloon Breath 🎈</h3>
                      <p className="text-xs text-gray-400 mt-1">Regulate your breathing. Hold to inhale, release to exhale.</p>
                    </div>

                    <div className="h-44 flex items-center justify-center">
                      <div
                        className="rounded-full bg-gradient-to-tr from-pink-500 to-rose-400 border border-white/20 flex items-center justify-center text-white relative transition-transform duration-100 ease-out"
                        style={{
                          transform: `scale(${balloonScale})`,
                          width: "70px",
                          height: "70px",
                          transition: balloonState === "inhaling" ? "none" : "transform 1.5s ease"
                        }}
                      >
                        {balloonState === "flying" && (
                          <div className="absolute inset-0 animate-ping rounded-full bg-pink-500/40" />
                        )}
                        <Wind className="text-white/40" size={18} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-extrabold text-white">
                        {balloonState === "resting" && "Press & Hold below to Inhale 🌬️"}
                        {balloonState === "inhaling" && `Inhaling... ${balloonInhaleTime.toFixed(1)}s`}
                        {balloonState === "flying" && "Breathe Out (Exhale) and let it fly! 🎈"}
                      </p>
                      <p className="text-3xs text-gray-500">Streak: {balloonStreak} fully released balloons</p>
                    </div>

                    <button
                      onMouseDown={() => {
                        if (balloonState !== "resting" && balloonState !== "flying") return
                        setBalloonState("inhaling")
                        setBalloonInhaleTime(0)
                        startBalloonInhaleSynth()
                        
                        balloonTimerRef.current = setInterval(() => {
                          setBalloonInhaleTime(t => {
                            if (t >= 4.0) {
                              clearInterval(balloonTimerRef.current)
                              return 4.0
                            }
                            setBalloonScale(1.0 + ((t + 0.1) / 4) * 1.2)
                            return t + 0.1
                          })
                        }, 100)
                      }}
                      onMouseUp={() => {
                        if (balloonState !== "inhaling") return
                        clearInterval(balloonTimerRef.current)
                        
                        if (balloonInhaleTime >= 3.0) {
                          setBalloonState("flying")
                          stopBalloonInhaleSynth(true)
                          setBalloonScale(0.1)
                          setBalloonStreak(s => s + 1)
                          
                          try {
                            fetch(`http://${window.location.hostname}:8000/api/tasks/complete`, {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ user_name: userName, task_id: "game_balloon-breath", xp_earned: 15 }),
                            })
                          } catch {}

                          setTimeout(() => {
                            setBalloonScale(1.0)
                            setBalloonState("resting")
                          }, 2500)
                        } else {
                          setBalloonState("resting")
                          setBalloonScale(1.0)
                          stopBalloonInhaleSynth(false)
                          alert("Try holding for at least 3 seconds to take a full deep breath!")
                        }
                      }}
                      onMouseLeave={() => {
                        if (balloonState === "inhaling") {
                          clearInterval(balloonTimerRef.current)
                          setBalloonState("resting")
                          setBalloonScale(1.0)
                          stopBalloonInhaleSynth(false)
                        }
                      }}
                      onTouchStart={() => {
                        if (balloonState !== "resting" && balloonState !== "flying") return
                        setBalloonState("inhaling")
                        setBalloonInhaleTime(0)
                        startBalloonInhaleSynth()
                        
                        balloonTimerRef.current = setInterval(() => {
                          setBalloonInhaleTime(t => {
                            if (t >= 4.0) {
                              clearInterval(balloonTimerRef.current)
                              return 4.0
                            }
                            setBalloonScale(1.0 + ((t + 0.1) / 4) * 1.2)
                            return t + 0.1
                          })
                        }, 100)
                      }}
                      onTouchEnd={() => {
                        if (balloonState !== "inhaling") return
                        clearInterval(balloonTimerRef.current)
                        
                        if (balloonInhaleTime >= 3.0) {
                          setBalloonState("flying")
                          stopBalloonInhaleSynth(true)
                          setBalloonScale(0.1)
                          setBalloonStreak(s => s + 1)
                          setTimeout(() => {
                            setBalloonScale(1.0)
                            setBalloonState("resting")
                          }, 2500)
                        } else {
                          setBalloonState("resting")
                          setBalloonScale(1.0)
                          stopBalloonInhaleSynth(false)
                          alert("Try holding for at least 3 seconds to take a full deep breath!")
                        }
                      }}
                      className="w-full py-4 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-xl font-bold text-xs select-none active:scale-95 shadow-lg shadow-pink-500/10"
                    >
                      HOLD TO INHALE (Expand Balloon) 💨
                    </button>
                  </div>
                )}

                {/* GAME 10: 3-IN-A-ROW (TIC-TAC-TOE) */}
                {activeGame === "tictactoe" && (
                  <div className="text-center space-y-6 animate-scale-up max-w-sm mx-auto">
                    <div>
                      <h3 className="text-lg font-bold text-white">3-in-a-Row (Tic-Tac-Toe) ⭕❌</h3>
                      <p className="text-xs text-gray-400 mt-1">
                        {ticTacToeWinner 
                          ? (ticTacToeWinner === "Draw" ? "It's a draw! 🤝" : (ticTacToeWinner === "X" ? "You won! 🎉 +15 XP" : "AI won. Take a deep breath 🧘"))
                          : (ticTacToeTurn === "X" ? "Your turn (X) — pick a spot" : "AI is thinking (O)...")}
                      </p>
                    </div>

                    {/* Scores */}
                    <div className="flex justify-center gap-6 text-xs font-semibold text-gray-400">
                      <div>Wins: <span className="text-emerald-400 font-bold">{ticTacToeScore.wins}</span></div>
                      <div>Losses: <span className="text-red-400 font-bold">{ticTacToeScore.losses}</span></div>
                      <div>Draws: <span className="text-amber-400 font-bold">{ticTacToeScore.draws}</span></div>
                    </div>

                    {/* Tic-Tac-Toe Grid */}
                    <div className="grid grid-cols-3 gap-2 p-3 bg-black/40 border border-white/5 rounded-2xl max-w-[240px] mx-auto">
                      {ticTacToeBoard.map((cell, idx) => (
                        <button
                          key={idx}
                          disabled={cell !== null || ticTacToeTurn !== "X" || !!ticTacToeWinner}
                          onClick={() => handlePlayerMove(idx)}
                          className={`w-16 h-16 rounded-xl border border-white/10 flex items-center justify-center text-2xl font-black transition-all duration-300 focus:outline-none 
                            ${cell === null && ticTacToeTurn === "X" && !ticTacToeWinner ? "hover:bg-white/5 cursor-pointer hover:border-electric-500/55" : "cursor-default"}
                            ${cell === "X" ? "text-electric-400 bg-electric-500/5 border-electric-500/35 shadow-[0_0_15px_rgba(59,130,246,0.15)]" : ""}
                            ${cell === "O" ? "text-pink-400 bg-pink-500/5 border-pink-500/35 shadow-[0_0_15px_rgba(236,72,153,0.15)]" : ""}
                          `}
                        >
                          {cell === "X" && "✕"}
                          {cell === "O" && "◯"}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-2 justify-center">
                      <button onClick={resetTicTacToe} className="btn-primary text-xs py-2 px-5">
                        New Game
                      </button>
                      <button 
                        onClick={() => {
                          setTicTacToeScore({ wins: 0, losses: 0, draws: 0 });
                          resetTicTacToe();
                        }} 
                        className="btn-secondary text-xs py-2 px-5"
                      >
                        Reset Scores
                      </button>
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>
        )}

        {/* TAB 4: ANXIETY TRACKER */}
        {activeTab === "tracker" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            
            {/* Left Column: Log Entry Form */}
            <div className="lg:col-span-1 glass-card p-5 border-white/10 space-y-6">
              <h3 className="font-extrabold text-white text-base flex items-center gap-1.5">
                <Target size={18} className="text-electric-400" />
                Mood Check-in
              </h3>

              {moodStep === "before" && (
                <div className="space-y-4">
                  <p className="text-xs text-gray-400 leading-normal">
                    Rate your **current anxiety level** before starting your wellness exercises. (1 = Calm, 10 = High Panic)
                  </p>
                  <div className="text-center font-mono text-3xl font-black text-white">{moodBefore}</div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={moodBefore}
                    onChange={(e) => setMoodBefore(Number(e.target.value))}
                    className="w-full accent-electric-500 cursor-pointer"
                  />
                  <button onClick={() => setMoodStep("after")} className="btn-primary w-full text-xs py-2.5 font-bold">
                    Next
                  </button>
                </div>
              )}

              {moodStep === "after" && (
                <div className="space-y-4">
                  <p className="text-xs text-gray-400 leading-normal">
                    Rate your **anxiety level** after completing your wellness practices.
                  </p>
                  <div className="text-center font-mono text-3xl font-black text-white">{moodAfter}</div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={moodAfter}
                    onChange={(e) => setMoodAfter(Number(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => setMoodStep("before")} className="btn-secondary text-xs flex-1">Back</button>
                    <button onClick={handleSaveMood} className="btn-primary text-xs flex-1 font-bold">Save Log</button>
                  </div>
                </div>
              )}

              {moodStep === "saved" && (
                <div className="space-y-4 text-center py-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 animate-bounce-gentle">
                    <ShieldCheck size={24} />
                  </div>
                  <h4 className="font-bold text-white text-sm">Check-in Saved!</h4>
                  <p className="text-xs text-gray-400 leading-normal">
                    Great job tracking your wellness history. Check your progress logs to see anxiety relief trends.
                  </p>
                  <button onClick={() => setMoodStep("before")} className="btn-secondary text-xs w-full py-2">
                    Do Another Check-in
                  </button>
                </div>
              )}
            </div>

            {/* Right Column: Historical Logs Grid */}
            <div className="lg:col-span-2 glass-card p-5 border-white/10 space-y-4">
              <h3 className="font-extrabold text-white text-base">Anxiety Trend Log</h3>
              
              {moodLogs.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-xs">
                  <AlertCircle size={32} className="mx-auto mb-2 opacity-30" />
                  No check-ins logged yet. Do your first check-in to start tracking!
                </div>
              ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
                  {moodLogs.map((log, idx) => (
                    <div key={idx} className="glass-card p-3 bg-white/2 border-white/5 flex justify-between items-center text-xs">
                      <div>
                        <div className="text-white font-bold">
                          {new Date(log.date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                        </div>
                        <div className="text-gray-500 text-3xs mt-0.5">
                          {new Date(log.date).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <span className="text-gray-500 text-3xs block uppercase font-bold">Before</span>
                          <span className="text-red-400 font-bold text-sm">{log.before}</span>
                        </div>
                        <div className="text-center">
                          <span className="text-gray-500 text-3xs block uppercase font-bold">After</span>
                          <span className="text-emerald-400 font-bold text-sm">{log.after}</span>
                        </div>
                        <div className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-2xs font-bold">
                          -{log.diff} Relief
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  )
}
