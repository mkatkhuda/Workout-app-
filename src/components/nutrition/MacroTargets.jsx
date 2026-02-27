import { useState } from 'react';
import { X, Save } from 'lucide-react';

/**
 * Sheet for setting daily macro targets.
 */
export default function MacroTargets({ targets, onSave, onClose }) {
  const [form, setForm] = useState({ ...targets });

  function set(key, val) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  function handleSave() {
    onSave({
      protein:  parseFloat(form.protein)  || 0,
      carbs:    parseFloat(form.carbs)    || 0,
      fat:      parseFloat(form.fat)      || 0,
      calories: parseFloat(form.calories) || 0,
    });
    onClose();
  }

  const fields = [
    { key: 'calories', label: 'Calories', unit: 'kcal', color: 'bg-orange-400' },
    { key: 'protein',  label: 'Protein',  unit: 'g',    color: 'bg-blue-500' },
    { key: 'carbs',    label: 'Carbs',    unit: 'g',    color: 'bg-yellow-400' },
    { key: 'fat',      label: 'Fat',      unit: 'g',    color: 'bg-red-400' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-slide-up">
      <div className="px-5 pt-12 pb-4 shadow-sm flex justify-between items-center">
        <h2 className="font-bold text-xl text-gray-900">Daily Targets</h2>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200"
        >
          <X size={18} className="text-gray-600" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-5">
        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
          Set your daily nutrition goals. These stay fixed until you change them.
        </p>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
          {fields.map((f, idx) => (
            <div
              key={f.key}
              className={`flex items-center px-4 py-4 ${idx < fields.length - 1 ? 'border-b border-gray-50' : ''}`}
            >
              <div className={`w-3 h-3 rounded-full ${f.color} mr-3 shrink-0`} />
              <label className="text-sm font-medium text-gray-700 flex-1">{f.label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  value={form[f.key]}
                  onChange={(e) => set(f.key, e.target.value)}
                  className="w-20 text-center border border-gray-200 rounded-xl py-2 text-sm font-semibold focus:border-blue-400 focus:outline-none"
                />
                <span className="text-xs text-gray-400 w-8">{f.unit}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-blue-50 rounded-2xl p-4">
          <p className="text-xs text-blue-700 leading-relaxed">
            <strong>Tip:</strong> A good starting point for muscle building is protein at
            1.6–2.2 g per kg of bodyweight, with the rest of your calories split between
            carbs and fat based on your preference.
          </p>
        </div>
      </div>

      <div className="px-5 py-4 bg-white border-t border-gray-100 pb-safe">
        <button
          onClick={handleSave}
          className="w-full bg-blue-500 text-white font-bold rounded-2xl py-4 flex items-center justify-center gap-2 active:opacity-80"
        >
          <Save size={18} />
          Save Targets
        </button>
      </div>
    </div>
  );
}
