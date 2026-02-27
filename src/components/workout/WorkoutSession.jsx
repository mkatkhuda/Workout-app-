import { useState, useRef } from 'react';
import { X, Check, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import {
  LIFT_NAMES,
  getWeekLabel,
  getSetsForWeek,
  getLiftsForDay,
} from '../../utils/fiveThreeOne';
import { ALL_EXERCISES } from '../../data/exerciseLibrary';

/**
 * Active Workout Session screen.
 *
 * Shows each main lift with its prescribed sets.
 * The user logs actual reps and weight for every set.
 * Also supports adding accessory exercises.
 * A notes field is included at the bottom.
 */

function SetRow({ set, setIndex, onChange, isAmrap }) {
  return (
    <div
      className={`flex items-center gap-3 py-3 px-4 rounded-2xl mb-2 ${
        isAmrap ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'
      }`}
    >
      {/* Set number */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold ${
          isAmrap ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
        }`}
      >
        {setIndex + 1}
      </div>

      {/* Target */}
      <div className="flex-1">
        <p className={`text-xs font-medium ${isAmrap ? 'text-blue-700' : 'text-gray-500'}`}>
          Target: {set.weight} kg × {set.reps}{isAmrap ? '+' : ''} {isAmrap ? '(AMRAP)' : ''}
        </p>
      </div>

      {/* Actual weight */}
      <div className="flex flex-col items-center">
        <label className="text-xs text-gray-400 mb-1">kg</label>
        <input
          type="number"
          inputMode="decimal"
          value={set.actualWeight ?? set.weight}
          onChange={(e) => onChange({ actualWeight: e.target.value })}
          className="w-16 text-center border border-gray-200 rounded-xl py-2 text-sm font-semibold bg-white focus:border-blue-400 focus:outline-none"
        />
      </div>

      {/* Actual reps */}
      <div className="flex flex-col items-center">
        <label className="text-xs text-gray-400 mb-1">reps</label>
        <input
          type="number"
          inputMode="numeric"
          value={set.actualReps ?? set.reps}
          onChange={(e) => onChange({ actualReps: e.target.value })}
          className={`w-14 text-center border rounded-xl py-2 text-sm font-semibold bg-white focus:outline-none ${
            isAmrap ? 'border-blue-300 focus:border-blue-500' : 'border-gray-200 focus:border-blue-400'
          }`}
        />
      </div>

      {/* Done toggle */}
      <button
        onClick={() => onChange({ done: !set.done })}
        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
          set.done ? 'bg-green-500' : 'bg-gray-200'
        }`}
      >
        <Check size={16} className={set.done ? 'text-white' : 'text-gray-400'} />
      </button>
    </div>
  );
}

function LiftCard({ liftKey, sets, onSetChange, week }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="bg-white rounded-3xl shadow-sm mb-4 overflow-hidden">
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="w-full flex justify-between items-center px-5 py-4 active:bg-gray-50"
      >
        <div className="text-left">
          <p className="font-bold text-gray-900">{LIFT_NAMES[liftKey]}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            {sets.filter((s) => s.done).length}/{sets.length} sets done
          </p>
        </div>
        {collapsed
          ? <ChevronDown size={18} className="text-gray-400" />
          : <ChevronUp   size={18} className="text-gray-400" />
        }
      </button>

      {!collapsed && (
        <div className="px-4 pb-4">
          {sets.map((set, i) => (
            <SetRow
              key={i}
              set={set}
              setIndex={i}
              isAmrap={set.isAmrap}
              onChange={(updates) => onSetChange(liftKey, i, updates)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AccessoryCard({ exercise, sets, onSetChange, onRemove }) {
  return (
    <div className="bg-white rounded-3xl shadow-sm mb-4 overflow-hidden">
      <div className="px-5 py-4 flex justify-between items-center border-b border-gray-50">
        <div>
          <p className="font-bold text-gray-900 text-sm">{exercise.name}</p>
          <p className="text-xs text-gray-400">{exercise.equipment} · Accessory</p>
        </div>
        <button
          onClick={onRemove}
          className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center"
        >
          <Trash2 size={14} className="text-red-400" />
        </button>
      </div>
      <div className="px-4 py-4">
        {sets.map((set, i) => (
          <SetRow
            key={i}
            set={set}
            setIndex={i}
            isAmrap={false}
            onChange={(updates) => onSetChange(i, updates)}
          />
        ))}
        <button
          onClick={() => onSetChange(sets.length, { actualWeight: '', actualReps: '', done: false })}
          className="w-full mt-1 border-2 border-dashed border-gray-200 rounded-xl py-2.5 text-sm text-gray-400 flex items-center justify-center gap-1 active:bg-gray-50"
        >
          <Plus size={14} />
          Add set
        </button>
      </div>
    </div>
  );
}

export default function WorkoutSession({ config, onFinish, onCancel }) {
  const { currentWeek, currentDay, trainingMaxes } = config;
  const lifts = getLiftsForDay(currentDay);

  // Build initial sets state from the 5/3/1 scheme
  const initialSets = Object.fromEntries(
    lifts.map((key) => [
      key,
      getSetsForWeek(trainingMaxes[key] || 0, currentWeek).map((s) => ({
        ...s,
        actualWeight: s.weight,
        actualReps: s.reps,
        done: false,
      })),
    ])
  );

  const [sets,        setSets]        = useState(initialSets);
  const [accessories, setAccessories] = useState([]); // [{exercise, sets[]}]
  const [notes,       setNotes]       = useState('');
  const [showExPicker,setShowExPicker]= useState(false);
  const [exSearch,    setExSearch]    = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const weekLabel = getWeekLabel(currentWeek);

  function handleSetChange(liftKey, setIndex, updates) {
    setSets((prev) => ({
      ...prev,
      [liftKey]: prev[liftKey].map((s, i) => (i === setIndex ? { ...s, ...updates } : s)),
    }));
  }

  function handleAccessorySetChange(accIndex, setIndex, updates) {
    setAccessories((prev) =>
      prev.map((acc, i) => {
        if (i !== accIndex) return acc;
        const newSets = [...acc.sets];
        if (setIndex >= newSets.length) {
          newSets.push({ actualWeight: '', actualReps: '', done: false, ...updates });
        } else {
          newSets[setIndex] = { ...newSets[setIndex], ...updates };
        }
        return { ...acc, sets: newSets };
      })
    );
  }

  function addAccessory(exercise) {
    setAccessories((prev) => [
      ...prev,
      {
        exercise,
        sets: [
          { actualWeight: '', actualReps: '', done: false },
          { actualWeight: '', actualReps: '', done: false },
          { actualWeight: '', actualReps: '', done: false },
        ],
      },
    ]);
    setShowExPicker(false);
    setExSearch('');
  }

  function removeAccessory(index) {
    setAccessories((prev) => prev.filter((_, i) => i !== index));
  }

  function handleFinish() {
    const session = {
      id:    `session_${Date.now()}`,
      date:  new Date().toISOString().split('T')[0],
      type:  currentDay,
      week:  currentWeek,
      sets:  Object.entries(sets).flatMap(([liftKey, liftSets]) =>
        liftSets.map((s) => ({
          exercise:     liftKey,
          targetWeight: s.weight,
          targetReps:   s.reps,
          isAmrap:      s.isAmrap,
          actualWeight: parseFloat(s.actualWeight) || s.weight,
          actualReps:   parseInt(s.actualReps, 10) || s.reps,
          done:         s.done,
        }))
      ),
      accessories: accessories.map((acc) => ({
        exerciseId:   acc.exercise.id,
        exerciseName: acc.exercise.name,
        sets:         acc.sets,
      })),
      notes,
    };
    onFinish(session);
  }

  const filteredExercises = ALL_EXERCISES.filter((ex) =>
    !exSearch || ex.name.toLowerCase().includes(exSearch.toLowerCase())
  );

  const totalDone  = Object.values(sets).flat().filter((s) => s.done).length;
  const totalSets  = Object.values(sets).flat().length;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Sticky header */}
      <div className="bg-white px-5 pt-12 pb-4 shadow-sm sticky top-0 z-10">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-xs text-blue-500 font-semibold uppercase tracking-wide">{weekLabel}</p>
            <h1 className="text-xl font-bold text-gray-900">
              {currentDay === 'upper' ? 'Upper Body' : 'Lower Body'}
            </h1>
          </div>
          <button
            onClick={() => setShowConfirm(true)}
            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200"
          >
            <X size={18} className="text-gray-600" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Sets completed</span>
            <span>{totalDone} / {totalSets}</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all duration-300"
              style={{ width: totalSets > 0 ? `${(totalDone / totalSets) * 100}%` : '0%' }}
            />
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-5 pb-32">
        {/* Main lifts */}
        {lifts.map((liftKey) => (
          <LiftCard
            key={liftKey}
            liftKey={liftKey}
            sets={sets[liftKey]}
            week={currentWeek}
            onSetChange={handleSetChange}
          />
        ))}

        {/* Accessories */}
        {accessories.map((acc, i) => (
          <AccessoryCard
            key={i}
            exercise={acc.exercise}
            sets={acc.sets}
            onSetChange={(setIndex, updates) => handleAccessorySetChange(i, setIndex, updates)}
            onRemove={() => removeAccessory(i)}
          />
        ))}

        {/* Add accessory */}
        <button
          onClick={() => setShowExPicker(true)}
          className="w-full bg-white rounded-2xl border-2 border-dashed border-gray-200 py-4 flex items-center justify-center gap-2 text-gray-400 mb-4 active:bg-gray-50"
        >
          <Plus size={18} />
          <span className="text-sm font-medium">Add Accessory Exercise</span>
        </button>

        {/* Notes */}
        <div className="bg-white rounded-3xl shadow-sm p-5 mb-4">
          <label className="block text-sm font-bold text-gray-700 mb-2">Session Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How did it feel? Any PRs? Notes for next time…"
            rows={3}
            className="w-full text-sm text-gray-700 bg-gray-50 rounded-xl px-4 py-3 focus:outline-none focus:bg-gray-100 resize-none transition-colors"
          />
        </div>
      </div>

      {/* Finish button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-5 py-4 pb-safe">
        <button
          onClick={handleFinish}
          className="w-full bg-green-500 text-white font-bold rounded-2xl py-4 text-lg active:opacity-80 transition-opacity shadow-lg shadow-green-200"
        >
          Finish Workout ✓
        </button>
      </div>

      {/* Exercise Picker Sheet */}
      {showExPicker && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white animate-slide-up">
          <div className="px-5 pt-12 pb-3 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold text-gray-900 text-lg">Add Exercise</h2>
              <button
                onClick={() => { setShowExPicker(false); setExSearch(''); }}
                className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center"
              >
                <X size={18} className="text-gray-600" />
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Search exercises…"
                value={exSearch}
                onChange={(e) => setExSearch(e.target.value)}
                autoFocus
                className="w-full bg-gray-100 rounded-xl pl-4 pr-4 py-3 text-sm focus:outline-none"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4">
            {filteredExercises.map((ex) => (
              <button
                key={ex.id}
                onClick={() => addAccessory(ex)}
                className="w-full flex justify-between items-center py-3.5 border-b border-gray-50 last:border-0 active:bg-gray-50 text-left"
              >
                <span className="font-medium text-gray-800 text-sm">{ex.name}</span>
                <span className="text-xs text-gray-400">{ex.equipment}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Cancel confirmation */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end animate-fade-in">
          <div className="bg-white w-full rounded-t-3xl p-6 pb-10 animate-slide-up">
            <h3 className="font-bold text-gray-900 text-lg mb-2">End Workout?</h3>
            <p className="text-gray-500 text-sm mb-5">
              Your session data will not be saved if you cancel.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={onCancel}
                className="w-full bg-red-500 text-white font-bold rounded-2xl py-4 active:opacity-80"
              >
                Yes, Cancel Workout
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="w-full bg-gray-100 text-gray-700 font-semibold rounded-2xl py-4 active:bg-gray-200"
              >
                Keep Going
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
