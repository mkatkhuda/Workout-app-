import { useState } from 'react';
import { Dumbbell, ChevronRight, Info } from 'lucide-react';
import { LIFT_NAMES, UPPER_LIFTS, LOWER_LIFTS } from '../../utils/fiveThreeOne';

/**
 * First-launch wizard that collects Training Max for each lift.
 *
 * Training Max = ~90% of your true 1-rep max. It's what the 5/3/1
 * percentages are based on — using a slightly conservative number
 * keeps the program sustainable long-term.
 */

const ALL_LIFTS_ORDER = [...UPPER_LIFTS, ...LOWER_LIFTS];

export default function SetupWizard({ onComplete }) {
  const [step, setStep]   = useState(0); // 0 = intro, 1–8 = each lift, 9 = done
  const [maxes, setMaxes] = useState(
    Object.fromEntries(ALL_LIFTS_ORDER.map((k) => [k, '']))
  );

  const liftKey  = ALL_LIFTS_ORDER[step - 1];
  const liftName = liftKey ? LIFT_NAMES[liftKey] : '';
  const isUpper  = UPPER_LIFTS.includes(liftKey);

  function handleNext() {
    if (step === 0) { setStep(1); return; }

    const val = parseFloat(maxes[liftKey]);
    if (!val || val <= 0) return; // basic validation

    if (step < ALL_LIFTS_ORDER.length) {
      setStep((s) => s + 1);
    } else {
      // Convert all values to numbers and finish
      const numeric = Object.fromEntries(
        ALL_LIFTS_ORDER.map((k) => [k, parseFloat(maxes[k]) || 0])
      );
      onComplete(numeric);
    }
  }

  function handleBack() {
    if (step > 0) setStep((s) => s - 1);
  }

  function handleInput(e) {
    setMaxes((prev) => ({ ...prev, [liftKey]: e.target.value }));
  }

  // ── Intro screen ──────────────────────────────────────────────────
  if (step === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white px-6 animate-fade-in">
        <div className="w-20 h-20 rounded-3xl bg-blue-500 flex items-center justify-center mb-8 shadow-lg">
          <Dumbbell size={40} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3 text-center">
          Welcome to GainTrack
        </h1>
        <p className="text-gray-500 text-center text-base leading-relaxed mb-8 max-w-xs">
          Your personal 5/3/1 strength tracker and macro log — all offline, no login required.
        </p>

        <div className="bg-blue-50 rounded-2xl p-4 w-full max-w-sm mb-8">
          <div className="flex gap-3">
            <Info size={20} className="text-blue-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-blue-900 mb-1">About Training Max</p>
              <p className="text-sm text-blue-700 leading-relaxed">
                We'll ask for your <strong>Training Max</strong> for each lift — not your
                true 1-rep max. Use roughly <strong>90% of your 1RM</strong> (e.g. if you
                can bench 100 kg for 1 rep, enter 90 kg). This keeps the program sustainable.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleNext}
          className="w-full max-w-sm bg-blue-500 text-white font-semibold rounded-2xl py-4 text-lg flex items-center justify-center gap-2 active:opacity-80 transition-opacity"
        >
          Let's set up my lifts
          <ChevronRight size={20} />
        </button>
      </div>
    );
  }

  // ── Per-lift input screen ─────────────────────────────────────────
  const progress = ((step) / ALL_LIFTS_ORDER.length) * 100;

  return (
    <div className="flex flex-col min-h-screen bg-white px-6 pt-safe animate-fade-in">
      {/* Progress bar */}
      <div className="pt-12 pb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">
            {isUpper ? 'Upper Body' : 'Lower Body'}
          </span>
          <span className="text-xs text-gray-400">{step} / {ALL_LIFTS_ORDER.length}</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Lift name */}
      <div className="flex-1 flex flex-col justify-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">{liftName}</h2>
        <p className="text-gray-500 mb-8 leading-relaxed">
          Enter your <strong>Training Max</strong> in kg (about 90% of your 1-rep max).
          {liftKey === 'pullUps' && (
            <span className="block mt-2 text-sm">
              For weighted pull-ups, enter the <em>added</em> weight (not bodyweight + added).
              If you can't do weighted pull-ups yet, enter 0.
            </span>
          )}
        </p>

        <div className="relative mb-4">
          <input
            key={liftKey}
            type="number"
            inputMode="decimal"
            placeholder="e.g. 80"
            value={maxes[liftKey]}
            onChange={handleInput}
            onKeyDown={(e) => e.key === 'Enter' && handleNext()}
            autoFocus
            className="w-full border-2 border-gray-200 rounded-2xl px-5 py-4 text-2xl font-semibold text-gray-900 focus:border-blue-500 focus:outline-none transition-colors"
          />
          <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-lg">
            kg
          </span>
        </div>

        {/* Hint */}
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 leading-relaxed">
            Don't overthink it — you can always update your Training Max later in Settings.
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="pb-10 flex gap-3">
        <button
          onClick={handleBack}
          className="flex-1 border-2 border-gray-200 text-gray-600 font-semibold rounded-2xl py-4 active:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleNext}
          disabled={!maxes[liftKey] || parseFloat(maxes[liftKey]) <= 0}
          className="flex-2 bg-blue-500 text-white font-semibold rounded-2xl py-4 px-8 active:opacity-80 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
          style={{ flex: 2 }}
        >
          {step === ALL_LIFTS_ORDER.length ? 'Finish Setup' : 'Next'}
        </button>
      </div>
    </div>
  );
}
