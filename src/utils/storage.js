/**
 * localStorage helpers — typed wrappers with safe JSON parsing.
 */

export function getItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function setItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('localStorage write failed:', e);
  }
}

export function removeItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

// ─── Namespaced keys ───────────────────────────────────────────────────────────

export const KEYS = {
  WORKOUT_CONFIG:    'wa_workout_config',
  WORKOUT_HISTORY:   'wa_workout_history',
  NUTRITION_TARGETS: 'wa_nutrition_targets',
  NUTRITION_LOG:     'wa_nutrition_log',
  BODYWEIGHT_LOG:    'wa_bodyweight_log',
};

// ─── Default values ────────────────────────────────────────────────────────────

export const DEFAULT_TRAINING_MAXES = {
  benchPress:       0,
  barbellRow:       0,
  overheadPress:    0,
  pullUps:          0,
  squat:            0,
  deadlift:         0,
  romanianDeadlift: 0,
  legPress:         0,
};

export const DEFAULT_WORKOUT_CONFIG = {
  trainingMaxes: DEFAULT_TRAINING_MAXES,
  currentWeek: 1,
  currentDay: 'upper',  // 'upper' | 'lower'
  setupComplete: false,
};

export const DEFAULT_NUTRITION_TARGETS = {
  protein:  180,
  carbs:    250,
  fat:       70,
  calories: 2400,
};
