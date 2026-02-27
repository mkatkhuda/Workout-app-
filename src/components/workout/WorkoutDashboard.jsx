import { useState } from 'react';
import { Play, Calendar, Settings, ChevronRight, Dumbbell, Trophy } from 'lucide-react';
import {
  LIFT_NAMES,
  getWeekLabel,
  getSetsForWeek,
  getLiftsForDay,
} from '../../utils/fiveThreeOne';
import ExerciseLibrary from './ExerciseLibrary';

/**
 * Workout Dashboard — shown between sessions.
 * Displays: current week, next day, lift preview, and history.
 */
export default function WorkoutDashboard({
  config,
  history,
  onStartWorkout,
  onOpenSettings,
}) {
  const [showLibrary, setShowLibrary] = useState(false);

  const { currentWeek, currentDay, trainingMaxes } = config;
  const nextDay   = currentDay === 'upper' ? 'lower' : 'upper';
  const lifts     = getLiftsForDay(currentDay);
  const weekLabel = getWeekLabel(currentWeek);

  // Last 5 sessions for "Recent" list
  const recentSessions = [...history].reverse().slice(0, 5);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-24 no-scrollbar overflow-y-auto">
      {/* Header */}
      <div className="bg-white px-5 pt-14 pb-5 shadow-sm">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm text-blue-500 font-semibold uppercase tracking-wide">
              {weekLabel}
            </p>
            <h1 className="text-2xl font-bold text-gray-900 mt-0.5">
              {currentDay === 'upper' ? 'Upper Body Day' : 'Lower Body Day'}
            </h1>
          </div>
          <button
            onClick={onOpenSettings}
            className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200 transition-colors"
          >
            <Settings size={18} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="px-5 mt-5 flex flex-col gap-5 animate-slide-up">
        {/* Start workout button */}
        <button
          onClick={onStartWorkout}
          className="w-full bg-blue-500 rounded-3xl p-5 flex items-center gap-4 active:opacity-80 transition-all shadow-lg shadow-blue-200"
        >
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
            <Play size={28} className="text-white translate-x-0.5" fill="white" />
          </div>
          <div className="text-left">
            <p className="text-white font-bold text-xl">Start Workout</p>
            <p className="text-blue-100 text-sm mt-0.5">
              {currentDay === 'upper' ? 'Bench · Row · OHP · Pull-ups' : 'Squat · Deadlift · RDL · Leg Press'}
            </p>
          </div>
        </button>

        {/* Today's lifts preview */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-gray-50">
            <h2 className="font-bold text-gray-900">Today's Lifts</h2>
            <p className="text-xs text-gray-400 mt-0.5">{weekLabel} weights</p>
          </div>
          {lifts.map((liftKey) => {
            const tm   = trainingMaxes[liftKey] || 0;
            const sets = getSetsForWeek(tm, currentWeek);
            const topSet = sets[2]; // The AMRAP set

            return (
              <div key={liftKey} className="px-5 py-4 border-b border-gray-50 last:border-0">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{LIFT_NAMES[liftKey]}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      TM: {tm} kg
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex gap-1.5 justify-end">
                      {sets.map((set, i) => (
                        <div
                          key={i}
                          className={`px-2 py-1 rounded-lg text-xs font-bold ${
                            set.isAmrap
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {set.weight}×{set.isAmrap ? `${set.reps}+` : set.reps}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Top set: {topSet.weight} kg</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick actions row */}
        <div className="flex gap-3">
          <button
            onClick={() => setShowLibrary(true)}
            className="flex-1 bg-white rounded-2xl px-4 py-4 flex flex-col items-center gap-2 shadow-sm active:bg-gray-50 transition-colors"
          >
            <Dumbbell size={22} className="text-purple-500" />
            <span className="text-xs font-semibold text-gray-700">Exercise Library</span>
          </button>
          <div className="flex-1 bg-white rounded-2xl px-4 py-4 flex flex-col items-center gap-2 shadow-sm">
            <Calendar size={22} className="text-green-500" />
            <span className="text-xs font-semibold text-gray-700">
              Next: {nextDay === 'upper' ? 'Upper' : 'Lower'}
            </span>
          </div>
          <div className="flex-1 bg-white rounded-2xl px-4 py-4 flex flex-col items-center gap-2 shadow-sm">
            <Trophy size={22} className="text-yellow-500" />
            <span className="text-xs font-semibold text-gray-700">
              {history.length} Sessions
            </span>
          </div>
        </div>

        {/* Recent sessions */}
        {recentSessions.length > 0 && (
          <div className="bg-white rounded-3xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-gray-50">
              <h2 className="font-bold text-gray-900">Recent Sessions</h2>
            </div>
            {recentSessions.map((session) => {
              const date = new Date(session.date);
              const dateStr = date.toLocaleDateString('en-GB', {
                weekday: 'short', month: 'short', day: 'numeric',
              });
              return (
                <div key={session.id} className="px-5 py-4 border-b border-gray-50 last:border-0">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-800 text-sm capitalize">
                        {session.type === 'upper' ? 'Upper Body' : 'Lower Body'}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {dateStr} · {getWeekLabel(session.week)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-gray-300">
                      <ChevronRight size={16} />
                    </div>
                  </div>
                  {session.notes && (
                    <p className="text-xs text-gray-500 mt-2 bg-gray-50 rounded-lg px-3 py-2 italic">
                      "{session.notes}"
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Empty state */}
        {history.length === 0 && (
          <div className="bg-white rounded-3xl p-8 text-center shadow-sm">
            <p className="text-4xl mb-3">💪</p>
            <p className="font-semibold text-gray-700">No sessions yet</p>
            <p className="text-sm text-gray-400 mt-1">Hit Start Workout to begin your first session!</p>
          </div>
        )}
      </div>

      {/* Exercise library modal */}
      {showLibrary && (
        <ExerciseLibrary onClose={() => setShowLibrary(false)} />
      )}
    </div>
  );
}
