import { useState } from 'react';
import { Plus, Settings, Trash2, Scale } from 'lucide-react';
import FoodSearch  from './FoodSearch';
import MacroTargets from './MacroTargets';

/**
 * Daily macro dashboard.
 * Shows: date selector, remaining macros, progress bars, food log.
 */

function MacroBar({ label, current, target, color, unit = 'g' }) {
  const pct     = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  const over    = current > target;
  const remain  = Math.max(target - current, 0);

  return (
    <div className="mb-4">
      <div className="flex justify-between items-baseline mb-1.5">
        <span className="text-sm font-semibold text-gray-700">{label}</span>
        <span className="text-xs text-gray-400">
          {current}{unit} / {target}{unit}
          {over && <span className="text-red-500 font-bold ml-1">+{current - target}</span>}
        </span>
      </div>
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            over ? 'bg-red-400' : color
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {!over && (
        <p className="text-xs text-gray-400 mt-1">{remain}{unit} remaining</p>
      )}
    </div>
  );
}

export default function NutritionDashboard({ log, targets, onAddFood, onRemoveFood, onUpdateTargets }) {
  const [showSearch,   setShowSearch]   = useState(false);
  const [showTargets,  setShowTargets]  = useState(false);
  const [showWeight,   setShowWeight]   = useState(false);
  const [weightInput,  setWeightInput]  = useState('');

  // Use today's date
  const today    = new Date().toISOString().split('T')[0];
  const todayLog = log[today] || [];

  // Sum today's macros
  const totals = todayLog.reduce(
    (acc, item) => ({
      calories: acc.calories + (item.calories || 0),
      protein:  acc.protein  + (item.protein  || 0),
      carbs:    acc.carbs    + (item.carbs    || 0),
      fat:      acc.fat      + (item.fat      || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const calRemain = Math.max(targets.calories - totals.calories, 0);

  const dateLabel = new Date(today + 'T00:00:00').toLocaleDateString('en-GB', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-24 no-scrollbar overflow-y-auto">
      {/* Header */}
      <div className="bg-white px-5 pt-14 pb-5 shadow-sm">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm text-gray-400 font-medium">{dateLabel}</p>
            <h1 className="text-2xl font-bold text-gray-900 mt-0.5">Nutrition</h1>
          </div>
          <button
            onClick={() => setShowTargets(true)}
            className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200"
          >
            <Settings size={18} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="px-5 mt-5 flex flex-col gap-5 animate-slide-up">
        {/* Calorie ring + summary */}
        <div className="bg-white rounded-3xl shadow-sm p-5">
          <div className="flex justify-between items-center mb-5">
            {/* Remaining calories */}
            <div className="text-center flex-1">
              <p className="text-3xl font-bold text-gray-900">{calRemain}</p>
              <p className="text-xs text-gray-400 mt-0.5">kcal remaining</p>
            </div>
            <div className="w-px h-12 bg-gray-100 mx-4" />
            <div className="text-center flex-1">
              <p className="text-lg font-bold text-orange-500">{totals.calories}</p>
              <p className="text-xs text-gray-400 mt-0.5">eaten</p>
            </div>
            <div className="w-px h-12 bg-gray-100 mx-4" />
            <div className="text-center flex-1">
              <p className="text-lg font-bold text-gray-700">{targets.calories}</p>
              <p className="text-xs text-gray-400 mt-0.5">goal</p>
            </div>
          </div>

          <MacroBar
            label="Protein"
            current={Math.round(totals.protein)}
            target={targets.protein}
            color="bg-blue-500"
          />
          <MacroBar
            label="Carbs"
            current={Math.round(totals.carbs)}
            target={targets.carbs}
            color="bg-yellow-400"
          />
          <MacroBar
            label="Fat"
            current={Math.round(totals.fat)}
            target={targets.fat}
            color="bg-red-400"
          />
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => setShowSearch(true)}
            className="flex-1 bg-blue-500 text-white rounded-2xl py-3.5 font-semibold text-sm flex items-center justify-center gap-2 active:opacity-80 shadow-sm shadow-blue-200"
          >
            <Plus size={18} />
            Add Food
          </button>
          <button
            onClick={() => setShowWeight(true)}
            className="flex-1 bg-white text-gray-700 rounded-2xl py-3.5 font-semibold text-sm flex items-center justify-center gap-2 active:bg-gray-50 shadow-sm border border-gray-100"
          >
            <Scale size={18} className="text-gray-500" />
            Log Weight
          </button>
        </div>

        {/* Food log */}
        {todayLog.length > 0 ? (
          <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50">
              <h2 className="font-bold text-gray-900">Today's Foods</h2>
              <p className="text-xs text-gray-400 mt-0.5">{todayLog.length} items logged</p>
            </div>
            {todayLog.map((item) => (
              <div key={item.id} className="px-5 py-4 border-b border-gray-50 last:border-0">
                <div className="flex justify-between items-start">
                  <div className="flex-1 mr-3">
                    <p className="font-medium text-gray-800 text-sm leading-snug">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.quantity}g</p>
                    <div className="flex gap-2 mt-2 flex-wrap">
                      <span className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full font-medium">
                        {item.calories} kcal
                      </span>
                      <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                        P {item.protein}g
                      </span>
                      <span className="text-xs bg-yellow-50 text-yellow-700 px-2 py-0.5 rounded-full font-medium">
                        C {item.carbs}g
                      </span>
                      <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-medium">
                        F {item.fat}g
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveFood(today, item.id)}
                    className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center shrink-0 mt-1 active:bg-red-100"
                  >
                    <Trash2 size={14} className="text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 text-center shadow-sm">
            <p className="text-4xl mb-3">🥗</p>
            <p className="font-semibold text-gray-700">Nothing logged yet</p>
            <p className="text-sm text-gray-400 mt-1">Tap Add Food to search and log a meal</p>
          </div>
        )}
      </div>

      {/* Modals */}
      {showSearch && (
        <FoodSearch
          onAdd={(entry) => { onAddFood(today, entry); setShowSearch(false); }}
          onClose={() => setShowSearch(false)}
        />
      )}

      {showTargets && (
        <MacroTargets
          targets={targets}
          onSave={onUpdateTargets}
          onClose={() => setShowTargets(false)}
        />
      )}

      {/* Log bodyweight mini-sheet */}
      {showWeight && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end animate-fade-in">
          <div className="bg-white w-full rounded-t-3xl p-6 pb-10 animate-slide-up">
            <h3 className="font-bold text-gray-900 text-lg mb-1">Log Bodyweight</h3>
            <p className="text-sm text-gray-400 mb-4">Today, {dateLabel}</p>
            <div className="relative mb-5">
              <input
                type="number"
                inputMode="decimal"
                placeholder="e.g. 80.5"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                autoFocus
                className="w-full border-2 border-gray-200 rounded-2xl px-5 py-4 text-2xl font-semibold text-gray-900 focus:border-blue-500 focus:outline-none"
              />
              <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-lg">kg</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { setShowWeight(false); setWeightInput(''); }}
                className="flex-1 border-2 border-gray-200 text-gray-600 font-semibold rounded-2xl py-4 active:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const w = parseFloat(weightInput);
                  if (w > 0) {
                    // Pass up to parent via onAddFood-like callback
                    // We reuse a special event here — parent handles it
                    onAddFood('__weight__', { date: today, weight: w });
                  }
                  setShowWeight(false);
                  setWeightInput('');
                }}
                disabled={!weightInput || parseFloat(weightInput) <= 0}
                className="flex-2 bg-blue-500 text-white font-bold rounded-2xl py-4 px-8 active:opacity-80 disabled:opacity-30"
                style={{ flex: 2 }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
