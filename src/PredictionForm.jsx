/**
 * PredictionForm.jsx
 * ------------------
 * A clean input form that collects organ donor compatibility data
 * and sends it to the Flask /predict API endpoint.
 *
 * Features:
 *  - All fields required by the ML model
 *  - Blood-group match rendered as a toggle button (0 / 1)
 *  - City and organ_type as dropdowns (match training data categories)
 *  - auto-fills max_allowed_time based on selected organ_type
 *  - Sends JSON to Flask via fetch; calls onResult with the response
 */

import { useState, useEffect } from 'react';

// Organ types and their max viable transplant window (hours)
const ORGAN_MAX_TIME = {
  "Kidney": 36,
  "Heart": 6,
  "Liver": 24,
  "Eye": 72
};

// Blood groups for selection
const BLOOD_GROUPS = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];
const GENDERS = ["Male", "Female"];

// "How It Works" Data
const HOW_IT_WORKS = [
  { icon: "📋", title: "Fill the Form", text: "Enter medical details including Blood Groups and BMI." },
  { icon: "🤖", title: "Compatibility Analysis", text: "A Random Forest model analyzes compatibility factors." },
  { icon: "📊", title: "Key Factors", text: "Blood match, BMI range, and age gap drive the result." },
  { icon: "🌍", title: "SDG 3 Alignment", text: "Supports Good Health by accelerating medical decisions." }
];

// Initial form state
const INITIAL_STATE = {
  organ_type: "",
  donor_age: "",
  recipient_age: "",
  donor_blood_group: "",
  receiver_blood_group: "",
  donor_bmi: "",
  receiver_bmi: "",
  donor_gender: "",
  receiver_gender: "",
  time_since_donation: "",
  // Medical History
  donor_diabetes: "No", donor_hypertension: "No", donor_heart_disease: "No", donor_liver_disease: "No", donor_smoking_alcohol: "No",
  receiver_diabetes: "No", receiver_hypertension: "No", receiver_heart_disease: "No", receiver_liver_disease: "No", receiver_smoking_alcohol: "No"
};

const MEDICAL_FIELDS = [
  { id: "diabetes", label: "Diabetes" },
  { id: "hypertension", label: "Hypertension" },
  { id: "heart_disease", label: "Heart Disease" },
  { id: "liver_disease", label: "Liver Disease" },
  { id: "smoking_alcohol", label: "Smoking/Alcohol" }
];

const InfoTooltip = ({ children, forceShow, widthClass = "w-52" }) => (
  <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 ${widthClass} p-4 bg-bg-card2 border border-border-custom rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] text-[11px] leading-relaxed text-text-secondary transition-all duration-500 pointer-events-none z-50 transform origin-bottom
    ${forceShow
      ? 'opacity-100 scale-100 translate-y-0'
      : 'opacity-0 scale-90 translate-y-2 group-hover/info:opacity-100 group-hover/info:scale-100 group-hover/info:translate-y-0'
    }`}
  >
    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-bg-card2 border-b border-r border-border-custom rotate-45" />
    {children}
  </div>
);




const ThemedNumberInput = ({ name, label, value, min, max, step, placeholder, info, onChange, forceShowInfo, tooltipWidth }) => (
  <div className="flex flex-col gap-1.5 relative">
    <div className="flex items-center gap-1.5">
      <label className="text-[12px] uppercase font-bold text-text-secondary/80">{label}</label>
      {info && (
        <div className="relative group/info flex items-center">
          <span className="text-[11px] text-accent/60 cursor-help transition-colors hover:text-accent">ⓘ</span>
          <InfoTooltip forceShow={forceShowInfo} widthClass={tooltipWidth || "w-52"}>{info}</InfoTooltip>
        </div>
      )}
    </div>
    <div className="relative">
      <input
        type="number"
        name={name}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        onWheel={(e) => e.target.blur()}
        placeholder={placeholder}
        className="w-full bg-bg-dark border border-border-custom rounded-lg px-3.5 py-2 text-text-primary text-sm outline-none focus:border-accent transition-all appearance-none"
        required
      />
    </div>
  </div>
);




const ConditionToggle = ({ id, label, prefix, value, onChange }) => {
  const name = `${prefix}_${id}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12px] uppercase font-bold text-text-secondary/80">{label}</label>
      <div className="flex bg-bg-dark rounded-lg p-1 border border-border-custom">
        {["No", "Yes"].map(option => (
          <button
            key={option}
            type="button"
            onClick={() => onChange({ target: { name, value: option } })}
            className={`flex-1 py-1 text-[10px] font-bold rounded transition-all ${value === option
              ? (option === "Yes" ? "bg-danger text-white shadow-lg shadow-danger/20" : "bg-bg-card2 text-text-primary")
              : "text-text-secondary/40 hover:text-text-secondary"
              }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
};


const BMI_INFO = (
  <div className="space-y-2 text-[10px] leading-snug">
    <div className="font-bold text-accent mb-1 flex items-center gap-1.5 text-[12px]">
      <span>⚖️</span> BMI Health Indicator
    </div>
    <div className="space-y-2.5">
      <p><strong className="text-text-primary block mb-0.5">Role:</strong> Preliminary indicator for general body condition.</p>

      <div>
        <strong className="text-text-primary block mb-1">Classification:</strong>
        <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 bg-bg-dark rounded p-2 border border-border-custom text-[10px]">
          <span className="text-warning text-right font-bold w-16">&lt; 18.5</span> <span>Underweight (Weak)</span>
          <span className="text-success text-right font-bold">18.5 - 24.9</span> <span>Normal (Ideal)</span>
          <span className="text-text-primary text-right font-bold">25 - 29.9</span> <span>Overweight (Accept)</span>
          <span className="text-orange-400 text-right font-bold">30 - 34.9</span> <span>Obese I (Risky)</span>
          <span className="text-orange-500 text-right font-bold">35 - 39.9</span> <span>Obese II (High Risk)</span>
          <span className="text-danger text-right font-bold">≥ 40</span> <span>Obese III (Not Acceptable)</span>
        </div>
      </div>

      <p><strong className="text-text-primary block mb-0.5">Limitations:</strong> Does not differentiate muscle/fat or organ health. Cannot solely determine eligibility.</p>
      <p><strong className="text-text-primary block mb-0.5">Impact:</strong> Extreme values increase risk & lower compatibility score. Moderates improve chances.</p>
    </div>
  </div>
);

export default function PredictionForm({ onResult }) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showTooltips, setShowTooltips] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  // Show Time tooltip for 5 seconds after an organ is selected
  useEffect(() => {
    if (form.organ_type) {
      setShowTooltips(true);
      const timer = setTimeout(() => setShowTooltips(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [form.organ_type]);

  // Generic change handler for text / number / select inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm(prev => ({ ...prev, [name]: value }));
    setError(null);
  };

  // Build and submit the prediction request
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Final check for empty numeric fields and selections
    const requiredFields = [
      "organ_type", "donor_age", "recipient_age", "donor_bmi", "receiver_bmi",
      "time_since_donation", "donor_blood_group", "receiver_blood_group",
      "donor_gender", "receiver_gender"
    ];
    const isAnyEmpty = requiredFields.some(field => form[field] === "");
    if (isAnyEmpty) {
      setError("Please fill out all fields and make all selections.");
      return;
    }

    setLoading(true);
    setError(null);

    // max_allowed_time is derived from organ_type
    const payload = {
      ...form,
      donor_age: Number(form.donor_age),
      recipient_age: Number(form.recipient_age),
      donor_bmi: Number(form.donor_bmi),
      receiver_bmi: Number(form.receiver_bmi),
      time_since_donation: Number(form.time_since_donation),
      max_allowed_time: ORGAN_MAX_TIME[form.organ_type]
    };

    try {
      const API_URL =
        import.meta.env.DEV
          ? "http://localhost:5000"
          : "https://organ-doner-backend.vercel.app";

      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Server error");
      }

      const result = await response.json();
      onResult(result);
    } catch (err) {
      setError(err.message || "Failed to connect to the prediction server.");
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="bg-bg-dark/10 backdrop-blur-xl border border-border-custom/40 rounded-radius-lg p-6 md:p-8 shadow-[0_0_50px_rgba(0,0,0,0.3)] hover:border-accent/30 transition-all duration-500 ring-1 ring-white/5">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-base font-bold text-text-primary flex items-center gap-2 before:content-[''] before:w-1 before:h-4.5 before:bg-gradient-to-b before:from-accent before:to-success before:rounded-full">
          Advanced Compatibility Analysis
        </h3>

        {/* How It Works Info Icon & Tooltip */}
        <div className="flex items-center gap-2 relative group/howitworks">
          <span className="text-[10px] uppercase font-bold text-text-secondary/70 tracking-tight">How It Works ?</span>
          <button
            type="button"
            onClick={() => setShowHowItWorks(!showHowItWorks)}
            className={`w-6 h-6 rounded-full border border-border-custom flex items-center justify-center text-[10px] text-text-secondary transition-all cursor-help ${showHowItWorks ? 'text-accent border-accent' : 'hover:text-accent hover:border-accent'}`}
            aria-label="How it works"
          >
            ⓘ
          </button>

          {/* Detailed Tooltip */}
          <div className={`absolute top-0 right-full mr-4 w-72 md:w-80 p-5 bg-bg-card2 border border-border-custom rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-all duration-300 z-[100] origin-right
            ${showHowItWorks
              ? 'opacity-100 scale-100 translate-x-0 pointer-events-auto'
              : 'opacity-0 scale-95 translate-x-2 pointer-events-none group-hover/howitworks:opacity-100 group-hover/howitworks:scale-100 group-hover/howitworks:translate-x-0'
            }`}
          >
            <div className="absolute top-3 -right-1.5 w-3 h-3 bg-bg-card2 border-t border-r border-border-custom rotate-45" />
            <h4 className="text-[13px] font-bold text-text-primary mb-4 flex items-center gap-2">
              <span>🏥</span> How It Works
            </h4>
            <div className="space-y-3">
              {HOW_IT_WORKS.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 p-2.5 bg-bg-dark/40 border border-border-custom/50 rounded-xl">
                  <span className="text-base shrink-0">{item.icon}</span>
                  <div className="flex flex-col">
                    <strong className="text-[11px] font-bold text-text-primary tracking-wide uppercase">{item.title}</strong>
                    <span className="text-[10px] text-text-secondary leading-relaxed mt-0.5">{item.text}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-border-custom/50 text-[9px] text-text-secondary/60 italic text-center">
              Organ Matching System
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">

        {/* ── Section: Basics ── */}
        <div className="space-y-6">
          <p className="text-[12px] font-bold uppercase tracking-[2px] text-text-secondary mb-4 opacity-70">Primary Information</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="organ_type" className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Organ</label>
              <select id="organ_type" name="organ_type" value={form.organ_type} onChange={handleChange} className="bg-bg-dark border border-border-custom rounded-lg px-3.5 py-2.5 text-text-primary text-sm outline-none focus:border-accent appearance-none cursor-pointer" required>
                <option value="" disabled hidden>Select Organ</option>
                {Object.keys(ORGAN_MAX_TIME).map(o => <option key={o} value={o} className="bg-bg-card2">{o}</option>)}
              </select>
            </div>
            <ThemedNumberInput
              name="time_since_donation"
              label="Time (hrs)"
              value={form.time_since_donation}
              min={0}
              step={0.5}
              placeholder="e.g. 12"
              forceShowInfo={showTooltips}
              info={
                <div className="space-y-1.5">
                  <div className="font-bold text-accent mb-1 flex items-center gap-1.5">
                    <span>⏱️</span> Viability Window
                  </div>
                  <p>Maximum time for {form.organ_type}:</p>
                  <div className="bg-bg-dark rounded px-2 py-1 font-mono text-[10px] text-accent/90 border border-border-custom italic text-center">
                    {ORGAN_MAX_TIME[form.organ_type]} hours
                  </div>
                  <p className="text-[9px] mt-1 opacity-60">Transplants after this window have significantly lower success rates.</p>
                </div>
              }
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Donor & Receiver Side-by-Side Assessment Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* ── Donor Assessment ── */}
          <div className="bg-bg-dark/20 border border-border-custom rounded-radius-lg p-6 space-y-8">
            <div className="flex items-center gap-3">
              <h3 className="text-[13px] font-bold text-success uppercase tracking-[0.2em]">Donor Assessment</h3>
              <div className="h-[1px] flex-1 bg-gradient-to-r from-success/30 to-transparent" />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <ThemedNumberInput name="donor_age" label="Age" value={form.donor_age} min={1} max={100} placeholder="e.g. 25" onChange={handleChange} />
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] uppercase font-bold text-text-secondary/80">Blood Group</label>
                <select name="donor_blood_group" value={form.donor_blood_group} onChange={handleChange} className="bg-bg-dark border border-border-custom rounded-lg px-3.5 py-2 text-text-primary text-sm outline-none focus:border-accent appearance-none cursor-pointer" required>
                  <option value="" disabled hidden>Select Blood Group</option>
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <ThemedNumberInput
                name="donor_bmi"
                label="BMI"
                value={form.donor_bmi}
                min={1}
                step={0.1}
                placeholder="e.g. 22.5"
                info={BMI_INFO}
                tooltipWidth="w-72"
                onChange={handleChange}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] uppercase font-bold text-text-secondary/80">Gender</label>
                <select name="donor_gender" value={form.donor_gender} onChange={handleChange} className="bg-bg-dark border border-border-custom rounded-lg px-3.5 py-2 text-text-primary text-sm outline-none focus:border-accent appearance-none cursor-pointer" required>
                  <option value="" disabled hidden>Select Gender</option>
                  {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[12px] uppercase font-bold text-text-secondary/80">Donor Conditions</label>
              <div className="grid grid-cols-2 gap-4 md:gap-6">
                {MEDICAL_FIELDS.map(field => (
                  <ConditionToggle
                    key={field.id}
                    id={field.id}
                    label={field.label}
                    prefix="donor"
                    value={form[`donor_${field.id}`]}
                    onChange={handleChange}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* ── Receiver Assessment ── */}
          <div className="bg-bg-dark/20 border border-border-custom rounded-radius-lg p-6 space-y-8">
            <div className="flex items-center gap-3">
              <h3 className="text-[13px] font-bold text-accent uppercase tracking-[0.2em]">Receiver Assessment</h3>
              <div className="h-[1px] flex-1 bg-gradient-to-r from-accent/30 to-transparent" />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <ThemedNumberInput name="recipient_age" label="Age" value={form.recipient_age} min={1} max={100} placeholder="e.g. 30" onChange={handleChange} />
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] uppercase font-bold text-text-secondary/80">Blood Group</label>
                <select name="receiver_blood_group" value={form.receiver_blood_group} onChange={handleChange} className="bg-bg-dark border border-border-custom rounded-lg px-3.5 py-2 text-text-primary text-sm outline-none focus:border-accent appearance-none cursor-pointer" required>
                  <option value="" disabled hidden>Select Blood Group</option>
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <ThemedNumberInput
                name="receiver_bmi"
                label="BMI"
                value={form.receiver_bmi}
                min={1}
                step={0.1}
                placeholder="e.g. 23.0"
                info={BMI_INFO}
                tooltipWidth="w-72"
                onChange={handleChange}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] uppercase font-bold text-text-secondary/80">Gender</label>
                <select name="receiver_gender" value={form.receiver_gender} onChange={handleChange} className="bg-bg-dark border border-border-custom rounded-lg px-3.5 py-2 text-text-primary text-sm outline-none focus:border-accent appearance-none cursor-pointer" required>
                  <option value="" disabled hidden>Select Gender</option>
                  {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[12px] uppercase font-bold text-text-secondary/80">Recipient Conditions</label>
              <div className="grid grid-cols-2 gap-4 md:gap-6">
                {MEDICAL_FIELDS.map(field => (
                  <ConditionToggle
                    key={field.id}
                    id={field.id}
                    label={field.label}
                    prefix="receiver"
                    value={form[`receiver_${field.id}`]}
                    onChange={handleChange}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Submit ── */}
        <div className="pt-4">
          <button
            type="submit"
            id="predict_submit_btn"
            disabled={loading}
            className="w-full py-5 rounded-2xl bg-gradient-to-br from-accent to-blue-700 text-white text-base font-bold hover:translate-y-[-2px] active:translate-y-0 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-xl shadow-accent/20"
          >
            {loading ? <><span className="spinner" /> Medical Analysis in Progress...</> : <>🔬 Run Compatibility Prediction</>}
          </button>

          {error && (
            <div className="mt-6 p-4 bg-danger/10 border border-danger/30 rounded-xl text-red-400 text-sm flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
              <span className="text-lg">⚠️</span> {error}
            </div>
          )}
        </div>

      </form>
    </div>
  );
}


