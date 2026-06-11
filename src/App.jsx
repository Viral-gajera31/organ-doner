/**
 * App.jsx
 * -------
 * Root component of the Organ Donor Compatibility Prediction System.
 *
 * Layout:
 *  - Header with project title and SDG badge
 *  - Two-column grid: PredictionForm  |  ResultCard
 *  - Footer
 *
 * State:
 *  - result: the JSON response from Flask /predict endpoint
 *            (null if no prediction has been made yet)
 */

import { useState, useEffect } from 'react';
import PredictionForm from './PredictionForm';
import ResultCard     from './ResultCard';
export default function App() {
  // result holds the API response: { compatibility_score, category }
  const [result, setResult] = useState(null);
  const [formKey, setFormKey] = useState(0);

  const handleReset = () => {
    setResult(null);
    setFormKey(prev => prev + 1);
  };

  useEffect(() => {
    // Immediate scroll to top
    window.scrollTo(0, 0);
    // Delayed scroll to top in case of layout shifts or browser restoration race
    const timeout = setTimeout(() => window.scrollTo(0, 0), 100);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">

      {/* ── Header ── */}
      <header className="sticky top-0 z-[100] px-6 py-4 md:px-8 flex items-center gap-4 border-b border-border-custom bg-bg-card/70 backdrop-blur-xl">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-accent to-success flex items-center justify-center shrink-0 shadow-lg shadow-accent/20">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z" fill="white" fillOpacity="0.9" />
            <path d="M12 7V15M8 11H16" stroke="#000" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
          </svg>
        </div>
        <div className="flex flex-col">
          <h1 className="text-lg md:text-xl font-bold text-text-primary tracking-tight">Organ Donor Compatibility System</h1>
          <p className="text-[11px] md:text-xs text-text-secondary mt-0.5">System for Predicting Organ Transplant Compatibility</p>
        </div>
        <div className="ml-auto bg-gradient-to-br from-success/20 to-accent/20 border border-success/30 rounded-full px-3 py-1.5 text-[11px] md:text-xs font-semibold text-success whitespace-nowrap shadow-sm">
          🌍 SDG 3 – Good Health
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-10 md:px-8 lg:py-16">
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent tracking-tight">
            Compatibility Prediction Engine
          </h2>
          <p className="text-sm md:text-base lg:text-lg text-text-secondary mt-4 max-w-2xl mx-auto">
            Enter donor and recipient details to get an instant compatibility score
          </p>
        </div>

        <div className={result ? "grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-8 items-start" : "max-w-4xl mx-auto w-full transition-all duration-500"}>
          {/* Left column: input form */}
          <div className="w-full">
            <PredictionForm key={formKey} onResult={setResult} />
          </div>

          {/* Right column: result display - only if result exists */}
          {result && (
            <div className="w-full lg:sticky lg:top-24 self-start animate-in fade-in slide-in-from-right-4 duration-500">
              <ResultCard result={result} onReset={handleReset} />
            </div>
          )}
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="text-center py-8 px-6 text-[11px] md:text-xs text-text-secondary border-t border-border-custom bg-bg-card/30">
        Organ Donor Compatibility Prediction System &nbsp;·&nbsp;
        SDG 3 – Good Health &amp; Well-being &nbsp;·&nbsp;
        Built With  Flask + scikit-learn
      </footer>

    </div>
  );
}
