/**
 * ResultCard.jsx
 * ---------------
 * Displays the ML prediction result sent back from the Flask API.
 *
 * Shows:
 *  - An animated SVG ring chart for the compatibility score
 *  - Colour-coded category badge (High / Moderate / Low)
 *  - Donor ID and Receiver ID for reference
 *  - Human-readable interpretation message
 *
 * When no result yet, shows an informational panel instead.
 */


// Map category string → CSS class suffix
const BADGE_CLASS = {
  "Highly Compatible":    "high",
  "Moderately Compatible": "moderate",
  "Low Compatibility":    "low"
};

// Colour for the SVG ring per category
const RING_COLOR = {
  "Highly Compatible":    "#10b981",
  "Moderately Compatible": "#f59e0b",
  "Low Compatibility":    "#ef4444"
};

// Interpretation messages for viva / presentation
const INTERPRETATION = {
  "Highly Compatible":
    "✅ Strong match detected. The organ shows excellent tissue compatibility, adequate health scores, and the transplant timeline is within the viable window. Recommended for priority scheduling.",
  "Moderately Compatible":
    "⚠️ Reasonable match. Some parameters need clinical review before proceeding. Consult specialist teams for additional cross-matching and patient assessment.",
  "Low Compatibility":
    "❌ Poor compatibility. Blood group mismatch, organ viability concerns, or low tissue scores indicate high rejection risk. Alternative donor search recommended."
};

export default function ResultCard({ result, onReset }) {

  // ── No result yet → show info panel ──────────────────────────────────────
  if (!result) return null;

  // ── Compute SVG ring values ───────────────────────────────────────────────
  const score    = result.compatibility_score;
  const category = result.category;
  const radius   = 65;
  const circumference = 2 * Math.PI * radius;
  const dashOffset    = circumference - (score / 100) * circumference;

  const ringColor  = RING_COLOR[category]  || "#3b82f6";
  const badgeClass = {
    "Highly Compatible": "bg-success/15 text-success border-success/30",
    "Moderately Compatible": "bg-warning/15 text-warning border-warning/30",
    "Low Compatibility": "bg-danger/15 text-danger border-danger/30"
  }[category];
  
  const interpretationClass = {
    "Highly Compatible": "bg-success/5 border-success/10",
    "Moderately Compatible": "bg-warning/5 border-warning/10",
    "Low Compatibility": "bg-danger/5 border-danger/10"
  }[category];

  const message = result.reason || INTERPRETATION[category] || "";
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="bg-bg-card border border-border-custom rounded-radius-lg p-7 md:p-8 shadow-2xl animate-in zoom-in-95 duration-400">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-[15px] font-bold text-text-primary">🔬 Prediction Result</h3>
        <span className="text-[11px] text-text-secondary font-medium px-2 py-0.5 bg-bg-dark rounded-md border border-border-custom">Generated at {now}</span>
      </div>

      {/* ── Score Ring ── */}
      <div className="flex flex-col items-center mb-10">
        <div className="relative w-40 h-40 mb-6 drop-shadow-[0_0_15px_rgba(0,0,0,0.4)]">
          <svg width="160" height="160" viewBox="0 0 160 160" className="-rotate-90">
            {/* Background track */}
            <circle className="fill-none stroke-border-custom stroke-[10]" cx="80" cy="80" r={radius} />
            {/* Filled arc */}
            <circle
              className="fill-none stroke-[10] stroke-round transition-[stroke-dashoffset] duration-1000 ease-out"
              cx="80"
              cy="80"
              r={radius}
              stroke={ringColor}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ strokeLinecap: 'round' }}
            />
          </svg>
          {/* Score text overlaid in the centre */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-4xl font-extrabold tracking-tighter tabular-nums leading-none" style={{ color: ringColor }}>
              {score}
            </span>
            <span className="text-[13px] font-semibold text-text-secondary mt-1">/ 100</span>
          </div>
        </div>

        {/* Category badge */}
        <span className={`px-5 py-2 rounded-full text-[13px] font-bold border ${badgeClass} shadow-lg shadow-black/20`}>
          {category}
        </span>
      </div>

      <hr className="border-border-custom mb-7" />

      {/* ── Interpretation ── */}
      <div className={`p-5 rounded-xl text-[13px] leading-relaxed text-text-secondary border ${interpretationClass} shadow-inner`}>
        <div className="font-bold text-text-primary mb-3 flex items-center gap-2">
          <span>📋</span> Compatibility Insights:
        </div>
        
        {result.reasons && result.reasons.length > 0 ? (
          <ul className="space-y-2">
            {result.reasons.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="shrink-0 mt-0.5 text-xs">
                  {note.toLowerCase().includes("healthy") || note.toLowerCase().includes("acceptable")
                    ? "✅" 
                    : "⚠️"}
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>{message}</p>
        )}

        {result.reasons && result.reasons.length > 0 && (
          <div className="mt-4 pt-3 border-t border-border-custom/30 text-[11px] italic opacity-70">
            {INTERPRETATION[category]}
          </div>
        )}
      </div>

      {/* ── Reset button ── */}
      <button
        id="new_prediction_btn"
        className="w-full mt-8 py-3 rounded-lg border border-border-custom bg-bg-dark/50 hover:bg-bg-dark text-text-secondary hover:text-text-primary text-[13px] font-bold transition-all shadow-sm"
        onClick={onReset}
      >
        ↩ New Prediction
      </button>

    </div>
  );
}
