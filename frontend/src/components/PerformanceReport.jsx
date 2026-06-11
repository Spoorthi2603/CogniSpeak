import { CheckCircle, AlertCircle, Lightbulb } from "lucide-react"

function CircleGauge({ score, label, color = "#4A90D9", size = 100 }) {
  const r = size * 0.38
  const circ = 2 * Math.PI * r
  const offset = circ - (Math.min(100, Math.max(0, score)) / 100) * circ
  const cx = size / 2, cy = size / 2
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="9" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="9"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: "stroke-dashoffset 1.5s ease-out" }} />
        <text x={cx} y={cy + 4} textAnchor="middle" fill="white" fontSize={size * 0.16} fontWeight="700">{Math.round(score)}</text>
      </svg>
      <span className="text-gray-400 text-xs text-center">{label}</span>
    </div>
  )
}

export default function PerformanceReport({ report }) {
  if (!report) return null
  const metrics = report.detailed_metrics || {}
  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <h2 className="text-white font-semibold mb-5 text-center">Score Overview</h2>
        <div className="flex flex-wrap justify-center gap-6">
          <CircleGauge score={report.overall_score || 0} label="Overall" color="#4A90D9" />
          <CircleGauge score={metrics.avg_confidence || 0} label="Confidence" color="#10b981" />
          <CircleGauge score={metrics.avg_eye_contact || 0} label="Eye Contact" color="#8b5cf6" />
          <CircleGauge score={100 - (metrics.avg_anxiety || 0)} label="Calmness" color="#f59e0b" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><CheckCircle size={16} className="text-emerald-400" /> Strengths</h3>
          <ul className="space-y-2">
            {(report.strengths || []).map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <CheckCircle size={13} className="text-emerald-400 shrink-0 mt-0.5" />{s}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass-card p-5">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><AlertCircle size={16} className="text-amber-400" /> To Improve</h3>
          <ul className="space-y-2">
            {(report.areas_to_improve || []).length > 0
              ? (report.areas_to_improve || []).map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                  <AlertCircle size={13} className="text-amber-400 shrink-0 mt-0.5" />{s}
                </li>
              ))
              : <li className="text-emerald-400 text-sm">Excellent work — no major issues!</li>
            }
          </ul>
        </div>
      </div>
      {(report.personalized_suggestions || []).length > 0 && (
        <div className="glass-card p-5">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><Lightbulb size={16} className="text-electric-400" /> Personalized Tips</h3>
          <ul className="space-y-2">
            {(report.personalized_suggestions || []).map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <Lightbulb size={13} className="text-electric-400 shrink-0 mt-0.5" />{s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
