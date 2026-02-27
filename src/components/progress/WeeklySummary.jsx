import { useState } from 'react';
import { ChevronLeft, ChevronRight, Dumbbell, Apple, Scale } from 'lucide-react';

/**
 * Weekly check-in summary.
 *
 * Shows for any selectable week:
 *  - Workouts completed
 *  - Average macros vs targets
 *  - Bodyweight change
 */

function getWeekRange(offset = 0) {
  const now   = new Date();
  const day   = now.getDay(); // 0=Sun
  const start = new Date(now);
  start.setDate(now.getDate() - ((day + 6) % 7) + offset * 7); // Monday
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function isoDate(d) {
  return d.toISOString().split('T')[0];
}

function datesInRange(start, end) {
  const dates = [];
  const cur = new Date(start);
  while (cur <= end) {
    dates.push(isoDate(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

function StatCard({ icon: Icon, iconColor, label, value, subValue, bg }) {
  return (
    <div className={`${bg} rounded-3xl p-5`}>
      <div className={`w-10 h-10 rounded-2xl ${iconColor} flex items-center justify-center mb-3`}>
        <Icon size={20} className="text-white" />
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {subValue && <p className="text-sm text-gray-500 mt-0.5">{subValue}</p>}
      <p className="text-xs text-gray-400 mt-1">{label}</p>
    </div>
  );
}

function MacroBar({ label, avg, target, color }) {
  const pct = target > 0 ? Math.min((avg / target) * 100, 100) : 0;
  const hit = avg >= target * 0.9 && avg <= target * 1.1;
  return (
    <div className="mb-3">
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-xs font-medium text-gray-600">{label}</span>
        <span className="text-xs text-gray-400">
          avg {Math.round(avg)} / {target}
          {hit && <span className="text-green-500 font-bold ml-1">✓</span>}
        </span>
      </div>
      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${hit ? 'bg-green-400' : color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function WeeklySummary({ workoutHistory, nutritionLog, bodyWeightLog, targets }) {
  const [weekOffset, setWeekOffset] = useState(0); // 0 = current week, -1 = last week, etc.

  const { start, end } = getWeekRange(weekOffset);
  const dates = datesInRange(start, end);

  const weekLabel = weekOffset === 0
    ? 'This Week'
    : weekOffset === -1
    ? 'Last Week'
    : start.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }) +
      ' – ' +
      end.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' });

  // ── Workouts ────────────────────────────────────────────────────
  const weekSessions = workoutHistory.filter((s) => s.date >= isoDate(start) && s.date <= isoDate(end));

  // ── Nutrition ────────────────────────────────────────────────────
  const daysWithLog = dates.filter((d) => nutritionLog[d] && nutritionLog[d].length > 0);

  const macroAvg = daysWithLog.length > 0
    ? daysWithLog.reduce(
        (acc, d) => {
          const day = nutritionLog[d] || [];
          const tot = day.reduce(
            (a, f) => ({
              calories: a.calories + f.calories,
              protein:  a.protein  + f.protein,
              carbs:    a.carbs    + f.carbs,
              fat:      a.fat      + f.fat,
            }),
            { calories: 0, protein: 0, carbs: 0, fat: 0 }
          );
          return {
            calories: acc.calories + tot.calories,
            protein:  acc.protein  + tot.protein,
            carbs:    acc.carbs    + tot.carbs,
            fat:      acc.fat      + tot.fat,
          };
        },
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      )
    : null;

  if (macroAvg) {
    macroAvg.calories /= daysWithLog.length;
    macroAvg.protein  /= daysWithLog.length;
    macroAvg.carbs    /= daysWithLog.length;
    macroAvg.fat      /= daysWithLog.length;
  }

  // ── Bodyweight ──────────────────────────────────────────────────
  const weekWeights = dates
    .filter((d) => bodyWeightLog[d] !== undefined)
    .map((d) => bodyWeightLog[d]);

  const weightStart = weekWeights.length > 0 ? weekWeights[0]                         : null;
  const weightEnd   = weekWeights.length > 1 ? weekWeights[weekWeights.length - 1]    : null;
  const weightDiff  = weightStart && weightEnd ? (weightEnd - weightStart).toFixed(1) : null;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-24 no-scrollbar overflow-y-auto">
      {/* Header */}
      <div className="bg-white px-5 pt-14 pb-5 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Weekly Summary</h1>

        {/* Week navigation */}
        <div className="flex items-center justify-between mt-4 bg-gray-50 rounded-2xl px-4 py-3">
          <button
            onClick={() => setWeekOffset((o) => o - 1)}
            className="w-9 h-9 flex items-center justify-center rounded-xl active:bg-gray-200"
          >
            <ChevronLeft size={20} className="text-gray-600" />
          </button>
          <div className="text-center">
            <p className="font-bold text-gray-900 text-sm">{weekLabel}</p>
            <p className="text-xs text-gray-400">
              {start.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })} –{' '}
              {end.toLocaleDateString(  'en-GB', { month: 'short', day: 'numeric' })}
            </p>
          </div>
          <button
            onClick={() => setWeekOffset((o) => Math.min(o + 1, 0))}
            disabled={weekOffset >= 0}
            className="w-9 h-9 flex items-center justify-center rounded-xl active:bg-gray-200 disabled:opacity-30"
          >
            <ChevronRight size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="px-5 mt-5 flex flex-col gap-5 animate-slide-up">
        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={Dumbbell}
            iconColor="bg-blue-500"
            bg="bg-white"
            label="Workouts completed"
            value={weekSessions.length}
            subValue={weekSessions.map((s) => s.type === 'upper' ? 'Upper' : 'Lower').join(', ') || 'None'}
          />
          <StatCard
            icon={Apple}
            iconColor="bg-green-500"
            bg="bg-white"
            label="Days tracked"
            value={daysWithLog.length}
            subValue={`out of ${dates.length}`}
          />
          <StatCard
            icon={Scale}
            iconColor="bg-purple-500"
            bg="bg-white"
            label="Weight change"
            value={weightDiff !== null ? `${weightDiff > 0 ? '+' : ''}${weightDiff} kg` : '—'}
            subValue={
              weightStart && weightEnd
                ? `${weightStart} → ${weightEnd} kg`
                : weekWeights.length === 1
                ? `${weekWeights[0]} kg`
                : 'No data'
            }
          />
          <div className="bg-white rounded-3xl p-5">
            <p className="text-2xl font-bold text-gray-900">
              {macroAvg ? `${Math.round((macroAvg.protein / targets.protein) * 100)}%` : '—'}
            </p>
            <p className="text-sm text-gray-500 mt-0.5">protein goal hit</p>
            <p className="text-xs text-gray-400 mt-1">Daily average</p>
          </div>
        </div>

        {/* Macro breakdown */}
        {macroAvg ? (
          <div className="bg-white rounded-3xl shadow-sm p-5">
            <h2 className="font-bold text-gray-900 mb-4">Avg Daily Macros</h2>
            <MacroBar label="Calories" avg={macroAvg.calories} target={targets.calories} color="bg-orange-400" />
            <MacroBar label="Protein"  avg={macroAvg.protein}  target={targets.protein}  color="bg-blue-500" />
            <MacroBar label="Carbs"    avg={macroAvg.carbs}    target={targets.carbs}    color="bg-yellow-400" />
            <MacroBar label="Fat"      avg={macroAvg.fat}      target={targets.fat}      color="bg-red-400" />
            <p className="text-xs text-gray-400 mt-3 text-center">
              ✓ means within 10% of target
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 text-center shadow-sm">
            <p className="text-2xl mb-2">🥗</p>
            <p className="font-semibold text-gray-700 text-sm">No nutrition data this week</p>
            <p className="text-xs text-gray-400 mt-1">Log food in the Nutrition tab to see weekly averages</p>
          </div>
        )}

        {/* Session list */}
        {weekSessions.length > 0 && (
          <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50">
              <h2 className="font-bold text-gray-900">Sessions This Week</h2>
            </div>
            {weekSessions.map((s) => (
              <div key={s.id} className="px-5 py-4 border-b border-gray-50 last:border-0">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">
                      {s.type === 'upper' ? '💪 Upper Body' : '🦵 Lower Body'}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(s.date + 'T00:00:00').toLocaleDateString('en-GB', {
                        weekday: 'short', month: 'short', day: 'numeric',
                      })}
                    </p>
                  </div>
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">
                    Week {s.week}
                  </span>
                </div>
                {s.notes && (
                  <p className="text-xs text-gray-500 mt-2 italic">"{s.notes}"</p>
                )}
              </div>
            ))}
          </div>
        )}

        {weekSessions.length === 0 && (
          <div className="bg-white rounded-3xl p-6 text-center shadow-sm">
            <p className="text-2xl mb-2">🏋️</p>
            <p className="font-semibold text-gray-700 text-sm">No workouts logged this week</p>
          </div>
        )}
      </div>
    </div>
  );
}
