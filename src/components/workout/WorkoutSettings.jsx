import { useState } from 'react';
import { X, Save } from 'lucide-react';
import { LIFT_NAMES, UPPER_LIFTS, LOWER_LIFTS } from '../../utils/fiveThreeOne';

/**
 * Settings sheet for updating Training Maxes and resetting progress.
 */
export default function WorkoutSettings({ config, onSave, onClose }) {
  const [maxes, setMaxes] = useState({ ...config.trainingMaxes });
  const [week,  setWeek]  = useState(config.currentWeek);
  const [day,   setDay]   = useState(config.currentDay);

  function handleSave() {
    const numeric = Object.fromEntries(
      Object.entries(maxes).map(([k, v]) => [k, parseFloat(v) || 0])
    );
    onSave({ trainingMaxes: numeric, currentWeek: week, currentDay: day });
    onClose();
  }

  const sections = [
    { label: 'Upper Body', lifts: UPPER_LIFTS },
    { label: 'Lower Body', lifts: LOWER_LIFTS },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-slide-up">
      {/* Header */}
      <div className="px-5 pt-12 pb-4 shadow-sm flex justify-between items-center">
        <h2 className="font-bold text-xl text-gray-900">Settings</h2>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200"
        >
          <X size={18} className="text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-5">
        {/* Current week / day */}
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
          Current Position
        </p>
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
          <div className="flex gap-3 mb-4">
            {[1, 2, 3].map((w) => (
              <button
                key={w}
                onClick={() => setWeek(w)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  week === w
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                Week {w}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            {['upper', 'lower'].map((d) => (
              <button
                key={d}
                onClick={() => setDay(d)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold capitalize transition-colors ${
                  day === d
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {d === 'upper' ? 'Upper Day' : 'Lower Day'}
              </button>
            ))}
          </div>
        </div>

        {/* Training Maxes */}
        {sections.map(({ label, lifts }) => (
          <div key={label} className="mb-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
              {label} — Training Maxes (kg)
            </p>
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              {lifts.map((liftKey, idx) => (
                <div
                  key={liftKey}
                  className={`flex items-center justify-between px-4 py-3 ${
                    idx < lifts.length - 1 ? 'border-b border-gray-50' : ''
                  }`}
                >
                  <label className="text-sm font-medium text-gray-700 flex-1">
                    {LIFT_NAMES[liftKey]}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      inputMode="decimal"
                      value={maxes[liftKey]}
                      onChange={(e) =>
                        setMaxes((prev) => ({ ...prev, [liftKey]: e.target.value }))
                      }
                      className="w-20 text-center border border-gray-200 rounded-xl py-2 text-sm font-semibold focus:border-blue-400 focus:outline-none"
                    />
                    <span className="text-xs text-gray-400 w-5">kg</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        <p className="text-xs text-gray-400 text-center pb-4">
          After a full 3-week cycle, increase each lift's TM by 2.5–5 kg.
        </p>
      </div>

      {/* Save */}
      <div className="px-5 py-4 bg-white border-t border-gray-100 pb-safe">
        <button
          onClick={handleSave}
          className="w-full bg-blue-500 text-white font-bold rounded-2xl py-4 flex items-center justify-center gap-2 active:opacity-80"
        >
          <Save size={18} />
          Save Changes
        </button>
      </div>
    </div>
  );
}
