/**
 * 5/3/1 Progressive Overload Wave Calculator
 *
 * The program runs a 3-week wave, cycling indefinitely.
 *
 * Week 1 (3x5):
 *   Set 1 → 65% × 5
 *   Set 2 → 75% × 5
 *   Set 3 → 85% × 5+  (AMRAP — do as many as possible)
 *
 * Week 2 (3x3):
 *   Set 1 → 70% × 3
 *   Set 2 → 80% × 3
 *   Set 3 → 90% × 3+  (AMRAP)
 *
 * Week 3 (5/3/1):
 *   Set 1 → 75% × 5
 *   Set 2 → 85% × 3
 *   Set 3 → 95% × 1+  (AMRAP)
 *
 * Weights are rounded to the nearest 2.5 lbs.
 */

/** Round a weight to nearest 2.5 lbs */
export function roundToNearest2_5(weight) {
  return Math.round(weight / 2.5) * 2.5;
}

/**
 * Returns the 3 prescribed sets for a given week and Training Max.
 * Each set: { percent, weight, reps, isAmrap }
 */
export function getSetsForWeek(trainingMax, week) {
  const schemes = {
    1: [
      { percent: 0.65, reps: 5,  isAmrap: false },
      { percent: 0.75, reps: 5,  isAmrap: false },
      { percent: 0.85, reps: 5,  isAmrap: true  },
    ],
    2: [
      { percent: 0.70, reps: 3,  isAmrap: false },
      { percent: 0.80, reps: 3,  isAmrap: false },
      { percent: 0.90, reps: 3,  isAmrap: true  },
    ],
    3: [
      { percent: 0.75, reps: 5,  isAmrap: false },
      { percent: 0.85, reps: 3,  isAmrap: false },
      { percent: 0.95, reps: 1,  isAmrap: true  },
    ],
  };

  return schemes[week].map((s) => ({
    ...s,
    weight: roundToNearest2_5(trainingMax * s.percent),
  }));
}

/**
 * Returns a human-readable label for the current week.
 */
export function getWeekLabel(week) {
  const labels = {
    1: 'Week 1 — 3×5',
    2: 'Week 2 — 3×3',
    3: 'Week 3 — 5/3/1',
  };
  return labels[week] || `Week ${week}`;
}

/**
 * Advances to the next week (cycles 1 → 2 → 3 → 1).
 */
export function nextWeek(currentWeek) {
  return currentWeek >= 3 ? 1 : currentWeek + 1;
}

/**
 * Returns the lift names for a given day type.
 */
export function getLiftsForDay(day) {
  const days = {
    upper: ['benchPress', 'barbellRow', 'overheadPress', 'pullUps'],
    lower: ['squat', 'deadlift', 'romanianDeadlift', 'legPress'],
  };
  return days[day] || [];
}

/**
 * Human-readable lift names.
 */
export const LIFT_NAMES = {
  benchPress:       'Bench Press',
  barbellRow:       'Barbell Row',
  overheadPress:    'Overhead Press',
  pullUps:          'Pull-ups (Weighted)',
  squat:            'Squat',
  deadlift:         'Deadlift',
  romanianDeadlift: 'Romanian Deadlift',
  legPress:         'Leg Press',
};

export const ALL_LIFTS = Object.keys(LIFT_NAMES);

export const UPPER_LIFTS = ['benchPress', 'barbellRow', 'overheadPress', 'pullUps'];
export const LOWER_LIFTS = ['squat', 'deadlift', 'romanianDeadlift', 'legPress'];
