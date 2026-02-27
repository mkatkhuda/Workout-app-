import { useState }          from 'react';
import { useLocalStorage }   from './hooks/useLocalStorage';
import {
  KEYS,
  DEFAULT_WORKOUT_CONFIG,
  DEFAULT_NUTRITION_TARGETS,
} from './utils/storage';
import { nextWeek }          from './utils/fiveThreeOne';

import TabBar                from './components/TabBar';
import SetupWizard           from './components/workout/SetupWizard';
import WorkoutDashboard      from './components/workout/WorkoutDashboard';
import WorkoutSession        from './components/workout/WorkoutSession';
import WorkoutSettings       from './components/workout/WorkoutSettings';
import NutritionDashboard    from './components/nutrition/NutritionDashboard';
import ProgressPage          from './components/progress/ProgressPage';
import WeeklySummary         from './components/progress/WeeklySummary';

// ─── App root ──────────────────────────────────────────────────────────────────
export default function App() {
  // ── Persistent state (all in localStorage) ──────────────────────
  const [workoutConfig,    setWorkoutConfig]    = useLocalStorage(KEYS.WORKOUT_CONFIG,    DEFAULT_WORKOUT_CONFIG);
  const [workoutHistory,   setWorkoutHistory]   = useLocalStorage(KEYS.WORKOUT_HISTORY,   []);
  const [nutritionTargets, setNutritionTargets] = useLocalStorage(KEYS.NUTRITION_TARGETS, DEFAULT_NUTRITION_TARGETS);
  const [nutritionLog,     setNutritionLog]     = useLocalStorage(KEYS.NUTRITION_LOG,     {});
  const [bodyWeightLog,    setBodyWeightLog]    = useLocalStorage(KEYS.BODYWEIGHT_LOG,    {});

  // ── Ephemeral UI state ───────────────────────────────────────────
  const [activeTab,    setActiveTab]    = useState('workout');
  const [isInSession,  setIsInSession]  = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // ─── Setup Wizard: fires once on first launch ─────────────────────────────
  if (!workoutConfig.setupComplete) {
    return (
      <SetupWizard
        onComplete={(trainingMaxes) => {
          setWorkoutConfig({
            trainingMaxes,
            currentWeek:   1,
            currentDay:    'upper',
            setupComplete: true,
          });
        }}
      />
    );
  }

  // ─── Active Workout Session ──────────────────────────────────────────────────
  if (isInSession) {
    return (
      <WorkoutSession
        config={workoutConfig}
        onFinish={(session) => {
          // Save session to history
          setWorkoutHistory((prev) => [...prev, session]);

          // Advance the program: flip upper/lower; advance week only after completing both days
          const nextDay = workoutConfig.currentDay === 'upper' ? 'lower' : 'upper';
          const nextWk  = nextDay === 'upper'
            ? nextWeek(workoutConfig.currentWeek)
            : workoutConfig.currentWeek;

          setWorkoutConfig((prev) => ({
            ...prev,
            currentDay:  nextDay,
            currentWeek: nextWk,
          }));

          setIsInSession(false);
        }}
        onCancel={() => setIsInSession(false)}
      />
    );
  }

  // ─── Nutrition helpers ────────────────────────────────────────────────────────
  function handleAddFood(dateOrSpecial, entry) {
    // Special case: bodyweight log (passed as __weight__)
    if (dateOrSpecial === '__weight__') {
      setBodyWeightLog((prev) => ({ ...prev, [entry.date]: entry.weight }));
      return;
    }
    // Normal food log
    setNutritionLog((prev) => ({
      ...prev,
      [dateOrSpecial]: [...(prev[dateOrSpecial] || []), entry],
    }));
  }

  function handleRemoveFood(date, foodId) {
    setNutritionLog((prev) => ({
      ...prev,
      [date]: (prev[date] || []).filter((f) => f.id !== foodId),
    }));
  }

  // ─── Main app shell ───────────────────────────────────────────────────────────
  return (
    <div className="relative">
      {activeTab === 'workout' && (
        <WorkoutDashboard
          config={workoutConfig}
          history={workoutHistory}
          onStartWorkout={() => setIsInSession(true)}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {activeTab === 'nutrition' && (
        <NutritionDashboard
          log={nutritionLog}
          targets={nutritionTargets}
          onAddFood={handleAddFood}
          onRemoveFood={handleRemoveFood}
          onUpdateTargets={setNutritionTargets}
        />
      )}

      {activeTab === 'progress' && (
        <ProgressPage
          workoutHistory={workoutHistory}
          bodyWeightLog={bodyWeightLog}
        />
      )}

      {activeTab === 'summary' && (
        <WeeklySummary
          workoutHistory={workoutHistory}
          nutritionLog={nutritionLog}
          bodyWeightLog={bodyWeightLog}
          targets={nutritionTargets}
        />
      )}

      {/* Workout Settings overlay */}
      {showSettings && (
        <WorkoutSettings
          config={workoutConfig}
          onSave={(updates) =>
            setWorkoutConfig((prev) => ({ ...prev, ...updates }))
          }
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Bottom Tab Bar — always visible */}
      <TabBar active={activeTab} onChange={setActiveTab} />
    </div>
  );
}
