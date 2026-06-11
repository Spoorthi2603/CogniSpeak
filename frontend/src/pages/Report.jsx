import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { CheckCircle, AlertCircle, Lightbulb, Mic, ArrowLeft, Trophy, Brain, Eye, Zap, Activity, Clock, MessageSquare, BarChart2, Hash, Download } from "lucide-react"
import { getReport, completeTask } from "../services/api"
import { useXP } from "../components/XPToast"

function CircleGauge({ score, label, color = "#4A90D9" }) {
  const r = 50
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="120" height="120" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
        <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="12"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          transform="rotate(-90 65 65)" style={{ transition: "stroke-dashoffset 1.5s ease-out" }} />
        <text x="65" y="60" textAnchor="middle" fill="white" fontSize="22" fontWeight="800">{Math.round(score)}</text>
        <text x="65" y="78" textAnchor="middle" fill="#9ca3af" fontSize="10">/ 100</text>
      </svg>
      <span className="text-gray-400 text-xs font-medium text-center">{label}</span>
    </div>
  )
}

function MetricRow({ icon: Icon, label, value, unit = "", color, sublabel }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-2.5">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center bg-white/5`}>
          <Icon size={13} className={color} />
        </div>
        <div>
          <div className="text-gray-300 text-sm">{label}</div>
          {sublabel && <div className="text-gray-600 text-[10px]">{sublabel}</div>}
        </div>
      </div>
      <div className={`font-bold text-sm ${color}`}>
        {value != null && value !== "" ? `${value}${unit}` : "—"}
      </div>
    </div>
  )
}

function Tag({ text, color = "text-amber-300", bg = "bg-amber-400/10", border = "border-amber-400/20" }) {
  return (
    <span className={`inline-flex px-2.5 py-1 rounded-lg ${bg} border ${border} ${color} text-xs font-medium`}>
      {text}
    </span>
  )
}

export default function Report() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [downloading, setDownloading] = useState(false)
  const showXP = useXP()

  async function downloadReport(r, metrics) {
    setDownloading(true)
    const durationSec = r?.duration_seconds || 0
    const durationMin = Math.floor(durationSec / 60)
    const durationRemSec = Math.round(durationSec % 60)
    const avgRate = metrics.avg_speech_rate || 0
    const avgAnxiety = metrics.avg_anxiety || 0
    const avgConf = metrics.avg_confidence || 0
    const avgEye = metrics.avg_eye_contact || 0
    const avgFacial = metrics.avg_facial_anxiety || 0
    const totalFillers = Math.round((metrics.avg_filler_count || 0) * (metrics.total_analysis_points || 1))
    const totalPauses = metrics.total_pauses || 0
    const overallScore = r?.overall_score || 0
    const now = new Date().toLocaleString()

    const rateLabel = avgRate === 0 ? "No data" : avgRate < 100 ? "Too slow" : avgRate <= 150 ? "Ideal (100–150 wpm)" : "Too fast"
    const anxietyLabel = avgAnxiety < 33 ? "Low" : avgAnxiety < 66 ? "Moderate" : "High"
    const confLabel = avgConf >= 70 ? "High" : avgConf >= 40 ? "Moderate" : "Needs work"
    const eyeLabel = avgEye >= 70 ? "Excellent" : avgEye >= 50 ? "Good" : avgEye > 0 ? "Needs work" : "No data"

    const strengthsList = (r?.strengths || []).map(s => `<li>${s}</li>`).join("") || "<li>Complete a longer session to see your strengths.</li>"
    const improveList = (r?.areas_to_improve || []).map(s => `<li>${s}</li>`).join("") || "<li>No major improvement areas detected — great job!</li>"
    const suggList = (r?.personalized_suggestions || []).map(s => `<li>${s}</li>`).join("") || "<li>Complete a session to get personalized tips.</li>"

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #ffffff; color: #222; padding: 24px; width: 820px; }
  .report { width: 100%; background: #fff; overflow: hidden; }
  .header { background: linear-gradient(135deg, #1a1f5e 0%, #2d3494 50%, #1a3a6b 100%); color: white; padding: 28px 32px; border-radius: 12px 12px 0 0; }
  .header h1 { font-size: 22px; font-weight: 800; margin-bottom: 4px; }
  .header .sub { font-size: 12px; opacity: 0.75; }
  .header .meta { margin-top: 10px; display: flex; gap: 12px; flex-wrap: wrap; font-size: 11px; }
  .header .meta span { background: rgba(255,255,255,0.18); padding: 2px 10px; border-radius: 20px; }
  .section { padding: 18px 32px; border-bottom: 1px solid #f0f0f7; }
  .section:last-of-type { border-bottom: none; }
  .section h2 { font-size: 11px; font-weight: 700; color: #1a1f5e; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
  .scores-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .score-box { text-align: center; padding: 12px 6px; border-radius: 8px; background: #f4f5ff; border: 1px solid #e0e2f7; }
  .score-box .val { font-size: 26px; font-weight: 900; color: #2d3494; }
  .score-box .lbl { font-size: 9px; color: #666; margin-top: 2px; }
  .metrics-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .metric-row { display: flex; justify-content: space-between; align-items: center; padding: 7px 10px; background: #f8f9ff; border-radius: 6px; }
  .metric-row .name { font-size: 11px; color: #444; }
  .metric-row .value { font-size: 11px; font-weight: 700; color: #2d3494; }
  ul { padding-left: 16px; }
  ul li { font-size: 11px; line-height: 1.9; color: #333; }
  .green-box { background: #f0fff7; border: 1px solid #b2f5d4; border-radius: 8px; padding: 12px 16px; }
  .amber-box { background: #fffbf0; border: 1px solid #f9e0a0; border-radius: 8px; padding: 12px 16px; }
  .blue-box { background: #f0f4ff; border: 1px solid #c7d4f9; border-radius: 8px; padding: 12px 16px; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .footer { background: #f4f5ff; padding: 12px 32px; text-align: center; font-size: 10px; color: #888; border-radius: 0 0 12px 12px; }
</style>
</head>
<body>
<div class="report">
  <div class="header">
    <h1>&#127908; CogniSpeak AI &ndash; Session Report</h1>
    <p class="sub">AI-Powered Public Speaking Analysis</p>
    <div class="meta">
      <span>&#128100; ${r?.user_name || "—"}</span>
      <span>&#9201; ${durationMin}m ${durationRemSec}s</span>
      <span>&#128202; ${metrics.total_analysis_points || 0} analysis points</span>
      <span>&#128467; ${now}</span>
    </div>
  </div>
  <div class="section">
    <h2>Overall Scores</h2>
    <div class="scores-grid">
      <div class="score-box"><div class="val">${Math.round(overallScore)}</div><div class="lbl">Overall Score</div></div>
      <div class="score-box"><div class="val">${Math.round(avgConf)}%</div><div class="lbl">Confidence</div></div>
      <div class="score-box"><div class="val">${Math.round(avgEye)}%</div><div class="lbl">Eye Contact</div></div>
      <div class="score-box"><div class="val">${Math.round(Math.max(0, 100 - avgAnxiety))}</div><div class="lbl">Calmness</div></div>
    </div>
  </div>
  <div class="section">
    <h2>Detailed Metrics</h2>
    <div class="metrics-grid">
      <div class="metric-row"><span class="name">Speech Rate</span><span class="value">${avgRate > 0 ? Math.round(avgRate) + " wpm" : "—"} (${rateLabel})</span></div>
      <div class="metric-row"><span class="name">Avg Anxiety</span><span class="value">${Math.round(avgAnxiety)} / 100 (${anxietyLabel})</span></div>
      <div class="metric-row"><span class="name">Avg Confidence</span><span class="value">${Math.round(avgConf)}% (${confLabel})</span></div>
      <div class="metric-row"><span class="name">Eye Contact</span><span class="value">${Math.round(avgEye)}% (${eyeLabel})</span></div>
      <div class="metric-row"><span class="name">Facial Tension</span><span class="value">${Math.round(avgFacial)}%</span></div>
      <div class="metric-row"><span class="name">Filler Words (total)</span><span class="value">${totalFillers}</span></div>
      <div class="metric-row"><span class="name">Pauses Detected</span><span class="value">${totalPauses}</span></div>
      <div class="metric-row"><span class="name">Session Duration</span><span class="value">${durationMin}m ${durationRemSec}s</span></div>
    </div>
  </div>
  <div class="section">
    <h2>Strengths &amp; Areas to Improve</h2>
    <div class="two-col">
      <div class="green-box">
        <strong style="color:#15803d;font-size:11px;">&#9989; Strengths</strong>
        <ul style="margin-top:7px;">${strengthsList}</ul>
      </div>
      <div class="amber-box">
        <strong style="color:#b45309;font-size:11px;">&#9888; Areas to Improve</strong>
        <ul style="margin-top:7px;">${improveList}</ul>
      </div>
    </div>
  </div>
  <div class="section">
    <h2>Personalized Improvement Suggestions</h2>
    <div class="blue-box">
      <ul>${suggList}</ul>
    </div>
  </div>
  <div class="footer">
    Generated by CogniSpeak AI &nbsp;|&nbsp; ${now} &nbsp;|&nbsp; All analysis performed locally &mdash; your privacy is protected.
  </div>
</div>
</script>
</body>
</html>`

    // Render in a hidden off-screen iframe — completely isolated, zero effect on current page
    const iframe = document.createElement("iframe")
    iframe.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:868px;height:1px;border:none;visibility:hidden;"
    document.body.appendChild(iframe)

    const iDoc = iframe.contentDocument || iframe.contentWindow.document
    iDoc.open()
    iDoc.write(html)
    iDoc.close()

    try {
      // Wait for iframe fonts/layout to settle
      await new Promise(res => setTimeout(res, 700))

      const html2canvas = (await import("html2canvas")).default
      const { jsPDF } = await import("jspdf")

      // Size iframe to full content height before capture so nothing is clipped
      const reportEl = iDoc.querySelector(".report")
      const fullHeight = reportEl.scrollHeight
      iframe.style.height = fullHeight + "px"

      await new Promise(res => setTimeout(res, 150)) // let reflow settle

      const canvas = await html2canvas(reportEl, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        windowWidth: 868,
        scrollX: 0,
        scrollY: 0,
      })

      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" })
      const pageW = pdf.internal.pageSize.getWidth()
      const pageH = pdf.internal.pageSize.getHeight()
      const imgW = pageW
      const imgH = (canvas.height * imgW) / canvas.width
      const imgData = canvas.toDataURL("image/jpeg", 0.97)

      // Paginate: slice the full-height image across A4 pages
      let yOffset = 0
      let remaining = imgH
      let first = true
      while (remaining > 0) {
        if (!first) pdf.addPage()
        pdf.addImage(imgData, "JPEG", 0, -yOffset, imgW, imgH)
        yOffset += pageH
        remaining -= pageH
        first = false
      }

      pdf.save(`CogniSpeak_Report_Session${sessionId}_${new Date().toISOString().slice(0, 10)}.pdf`)
    } finally {
      document.body.removeChild(iframe)
      setDownloading(false)
    }
  }

  useEffect(() => {
    async function fetchReport() {
      try {
        const data = await getReport(sessionId)
        setReport(data)

        const pendingXp = sessionStorage.getItem("cs_toast_xp")
        const pendingLabel = sessionStorage.getItem("cs_toast_label")
        if (pendingXp) {
          showXP?.(parseInt(pendingXp), pendingLabel)
          sessionStorage.removeItem("cs_toast_xp")
          sessionStorage.removeItem("cs_toast_label")
        }

        const userName = localStorage.getItem("cs_user") || "default_user"
        try {
          await completeTask(userName, "review_session", 30)
          showXP?.(30, "Quest Report Card! 🏆")
        } catch {
          // Already completed today
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchReport()
  }, [sessionId, showXP])

  if (loading) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-electric-500/30 border-t-electric-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Generating your quest report...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen pt-24 flex items-center justify-center px-4">
      <div className="glass-card p-8 text-center max-w-md">
        <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Failed to load report</h2>
        <p className="text-gray-400 text-sm mb-6">{error}</p>
        <button onClick={() => navigate("/")} className="btn-primary">Go Home</button>
      </div>
    </div>
  )

  const r = report?.report || report
  const metrics = r?.detailed_metrics || {}
  const timeline = r?.timeline_data || []
  const overallScore = r?.overall_score || 0

  // Duration formatting
  const durationSec = r?.duration_seconds || 0
  const durationMin = Math.floor(durationSec / 60)
  const durationRemSec = Math.round(durationSec % 60)

  // Speech-rate bucket
  const avgRate = metrics.avg_speech_rate || 0
  const rateLabel = avgRate === 0 ? "No data"
    : avgRate < 100 ? "Too slow"
    : avgRate <= 150 ? "Perfect pace ✓"
    : "Too fast"
  const rateColor = avgRate === 0 ? "text-gray-500"
    : avgRate < 100 ? "text-amber-400"
    : avgRate <= 150 ? "text-emerald-400"
    : "text-red-400"

  // Anxiety bucket
  const avgAnxiety = metrics.avg_anxiety || 0
  const anxietyLabel = avgAnxiety < 33 ? "Low 🟢" : avgAnxiety < 66 ? "Moderate 🟡" : "High 🔴"
  const anxietyColor = avgAnxiety < 33 ? "text-emerald-400" : avgAnxiety < 66 ? "text-amber-400" : "text-red-400"

  // Confidence bucket
  const avgConf = metrics.avg_confidence || 0
  const confLabel = avgConf >= 70 ? "High ✓" : avgConf >= 40 ? "Moderate" : "Needs work"
  const confColor = avgConf >= 70 ? "text-emerald-400" : avgConf >= 40 ? "text-amber-400" : "text-red-400"

  // Eye contact
  const avgEye = metrics.avg_eye_contact || 0
  const eyeLabel = avgEye >= 70 ? "Excellent ✓" : avgEye >= 50 ? "Good" : avgEye > 0 ? "Needs work" : "No data"
  const eyeColor = avgEye >= 70 ? "text-emerald-400" : avgEye >= 50 ? "text-sky-400" : "text-amber-400"

  const scoreCards = [
    { label: "Total Power ⚡", value: overallScore, color: "#4A90D9" },
    { label: "Hero Confidence 😎", value: avgConf, color: "#10b981" },
    { label: "Eye Laser Focus 👁️", value: avgEye, color: "#8b5cf6" },
    { label: "Calmness Power 🧘", value: Math.max(0, 100 - avgAnxiety), color: "#f59e0b" },
  ]

  const chartData = timeline.map((t, i) => ({
    time: `${i + 1}s`,
    Anxiety: Math.round(t.anxiety_score),
    Confidence: Math.round(t.confidence_score),
    "Speech Rate": Math.round(t.speech_rate / 2),
  }))

  const totalFillers = Math.round((metrics.avg_filler_count || 0) * (metrics.total_analysis_points || 1))
  const totalPauses = metrics.total_pauses || 0

  return (
    <div className="min-h-screen pt-20 px-4 pb-12">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-8 animate-fade-in">
          <div className="flex items-center gap-3">
            <button id="back-btn" onClick={() => navigate("/")} className="p-2 rounded-lg glass-card hover:bg-white/10 transition-colors">
              <ArrowLeft size={20} className="text-gray-400" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Trophy size={24} className="text-electric-400 animate-bounce-gentle" /> Quest Report Card 🏆
              </h1>
              <p className="text-gray-400 text-sm">
                Hero: <span className="text-white font-medium">{r?.user_name}</span>
                &nbsp;|&nbsp;
                Duration: <span className="text-white font-medium">{durationMin}m {durationRemSec}s</span>
                &nbsp;|&nbsp;
                Analyzed: <span className="text-white font-medium">{metrics.total_analysis_points || 0} points</span>
              </p>
            </div>
          </div>
          <button
            id="download-report-btn"
            onClick={() => downloadReport(r, metrics)}
            disabled={downloading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-electric-500/10 border border-electric-500/30 text-electric-400 hover:bg-electric-500/20 hover:border-electric-500/50 transition-all duration-200 text-sm font-medium shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Download full session report as PDF"
          >
            {downloading
              ? <><span className="w-4 h-4 border-2 border-electric-400/40 border-t-electric-400 rounded-full animate-spin" /> Generating PDF…</>
              : <><Download size={16} /> Download PDF</>}
          </button>
        </div>

        {/* Score gauges */}
        <div className="glass-card p-6 mb-6 animate-slide-up">
          <h2 className="text-lg font-semibold text-white mb-6 text-center">Your Talking Power Scores ⭐</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 justify-items-center">
            {scoreCards.map((s) => <CircleGauge key={s.label} score={s.value} label={s.label} color={s.color} />)}
          </div>
        </div>

        {/* Detailed metrics breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Speech metrics */}
          <div className="glass-card p-5 animate-slide-up">
            <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2 uppercase tracking-wider">
              <BarChart2 size={15} className="text-electric-400" /> Speech Metrics
            </h2>
            <MetricRow icon={Activity} label="Speech Rate" value={avgRate > 0 ? Math.round(avgRate) : null} unit=" wpm"
              color={rateColor} sublabel={rateLabel} />
            <MetricRow icon={Clock} label="Session Duration" value={`${durationMin}m ${durationRemSec}s`}
              color="text-sky-300" />
            <MetricRow icon={MessageSquare} label="Filler Words (total)" value={totalFillers}
              color={totalFillers > 5 ? "text-amber-400" : "text-emerald-400"}
              sublabel={totalFillers > 5 ? "Try to reduce um/uh/like" : "Clean speech ✓"} />
            <MetricRow icon={Hash} label="Pauses Detected" value={totalPauses}
              color={totalPauses > 8 ? "text-amber-400" : "text-gray-300"}
              sublabel={totalPauses > 8 ? "Work on flow between ideas" : "Good flow"} />
          </div>

          {/* Confidence & anxiety */}
          <div className="glass-card p-5 animate-slide-up">
            <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2 uppercase tracking-wider">
              <Brain size={15} className="text-purple-400" /> Mind & Presence
            </h2>
            <MetricRow icon={Zap} label="Avg Confidence" value={avgConf > 0 ? `${Math.round(avgConf)}%` : null}
              color={confColor} sublabel={confLabel} />
            <MetricRow icon={Brain} label="Avg Anxiety Score" value={avgAnxiety > 0 ? Math.round(avgAnxiety) : null} unit="/100"
              color={anxietyColor} sublabel={anxietyLabel} />
            <MetricRow icon={Eye} label="Avg Eye Contact" value={avgEye > 0 ? `${Math.round(avgEye)}%` : null}
              color={eyeColor} sublabel={eyeLabel} />
            <MetricRow icon={Activity} label="Facial Tension" value={metrics.avg_facial_anxiety > 0 ? `${Math.round(metrics.avg_facial_anxiety)}%` : null}
              color={metrics.avg_facial_anxiety > 60 ? "text-red-400" : "text-emerald-400"}
              sublabel={metrics.avg_facial_anxiety > 60 ? "High tension detected" : "Relaxed expression ✓"} />
          </div>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="glass-card p-6 mb-6 animate-slide-up">
            <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2 uppercase tracking-wider">
              <Activity size={15} className="text-electric-400" /> Session Timeline
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: "#1E2761", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} labelStyle={{ color: "#fff" }} />
                <Legend wrapperStyle={{ color: "#9ca3af" }} />
                <Line type="monotone" dataKey="Anxiety" stroke="#ef4444" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Confidence" stroke="#10b981" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Speech Rate" stroke="#4A90D9" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Strengths & Areas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          <div className="glass-card p-5 animate-slide-up border border-emerald-500/10">
            <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2 uppercase tracking-wider">
              <CheckCircle size={15} className="text-emerald-400" /> Super Strengths 🌟
            </h2>
            {(r?.strengths || []).length > 0 ? (
              <ul className="space-y-3">
                {(r.strengths).map((s, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-300 p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                    <CheckCircle size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm italic">Complete a longer session to see your strengths.</p>
            )}
          </div>

          {/* Improvements */}
          <div className="glass-card p-5 animate-slide-up border border-amber-500/10">
            <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2 uppercase tracking-wider">
              <AlertCircle size={15} className="text-amber-400" /> Monster Defeated (Improvement Areas) 👾
            </h2>
            {(r?.areas_to_improve || []).length > 0 ? (
              <ul className="space-y-3">
                {(r.areas_to_improve).map((s, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-300 p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/10">
                    <AlertCircle size={14} className="text-amber-400 mt-0.5 shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <Trophy size={16} className="text-emerald-400" />
                <span className="text-emerald-300 text-sm font-medium">No speaking monsters found! You're a legendary speaker! 🏆</span>
              </div>
            )}
          </div>
        </div>

        {/* Filler words breakdown (if any) */}
        {totalFillers > 0 && (
          <div className="glass-card p-5 mb-6 animate-slide-up border border-amber-500/10">
            <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2 uppercase tracking-wider">
              <MessageSquare size={15} className="text-amber-400" /> Filler Word Breakdown 🗣️
            </h2>
            <div className="flex items-center gap-2 mb-3">
              <div className="text-3xl font-bold text-amber-400">{totalFillers}</div>
              <div>
                <div className="text-white text-sm font-medium">total filler words</div>
                <div className="text-gray-500 text-xs">avg {(metrics.avg_filler_count || 0).toFixed(1)} per analysis point</div>
              </div>
            </div>
            <p className="text-gray-400 text-xs">
              {totalFillers <= 2
                ? "🟢 Excellent — very clean speech with minimal fillers."
                : totalFillers <= 5
                ? "🟡 Good — a few fillers present. Try pausing instead of saying 'um' or 'uh'."
                : "🔴 High filler usage. Practice the silent pause technique: when unsure, breathe instead of filling."}
            </p>
          </div>
        )}

        {/* Personalized tips */}
        <div className="glass-card p-5 mb-8 animate-slide-up border border-electric-500/10">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2 uppercase tracking-wider">
            <Lightbulb size={15} className="text-electric-400" /> Adventure Speaking Tips 💡
          </h2>
          {(r?.personalized_suggestions || []).length > 0 ? (
            <ul className="space-y-2.5">
              {(r.personalized_suggestions).map((s, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-300 p-3 rounded-xl bg-electric-500/5 border border-electric-500/10">
                  <Lightbulb size={14} className="text-electric-400 mt-0.5 shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-sm italic">Complete a session to get personalized tips.</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-center gap-4">
          <button id="practice-again-btn" onClick={() => navigate("/session")} className="btn-primary flex items-center gap-2">
            <Mic size={18} /> Play Quest Again 🎙️
          </button>
          <button
            id="download-report-btn-bottom"
            onClick={() => downloadReport(r, metrics)}
            disabled={downloading}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold transition-all duration-200 shadow-lg hover:shadow-indigo-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {downloading
              ? <><span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Generating PDF…</>
              : <><Download size={18} /> Download PDF 📄</>}
          </button>
          <button onClick={() => navigate("/history")} className="btn-secondary">My Journey Log ⏰</button>
        </div>

      </div>
    </div>
  )
}
