/**
 * Pre-built exercise library for accessory work.
 * Organized by muscle group.
 */

export const EXERCISE_LIBRARY = {
  chest: [
    { id: 'incline_bench',    name: 'Incline Bench Press',   equipment: 'Barbell' },
    { id: 'db_fly',           name: 'Dumbbell Fly',          equipment: 'Dumbbells' },
    { id: 'cable_fly',        name: 'Cable Fly',             equipment: 'Cable' },
    { id: 'dips',             name: 'Dips',                  equipment: 'Bodyweight' },
    { id: 'pushups',          name: 'Push-ups',              equipment: 'Bodyweight' },
    { id: 'db_bench',         name: 'Dumbbell Bench Press',  equipment: 'Dumbbells' },
  ],
  back: [
    { id: 'lat_pulldown',     name: 'Lat Pulldown',          equipment: 'Cable' },
    { id: 'seated_row',       name: 'Seated Cable Row',      equipment: 'Cable' },
    { id: 'db_row',           name: 'Dumbbell Row',          equipment: 'Dumbbells' },
    { id: 'chest_supported',  name: 'Chest-Supported Row',   equipment: 'Dumbbells' },
    { id: 'face_pull',        name: 'Face Pull',             equipment: 'Cable' },
    { id: 'shrugs',           name: 'Barbell Shrugs',        equipment: 'Barbell' },
  ],
  shoulders: [
    { id: 'db_ohp',           name: 'Dumbbell OHP',          equipment: 'Dumbbells' },
    { id: 'lateral_raise',    name: 'Lateral Raise',         equipment: 'Dumbbells' },
    { id: 'front_raise',      name: 'Front Raise',           equipment: 'Dumbbells' },
    { id: 'arnold_press',     name: 'Arnold Press',          equipment: 'Dumbbells' },
    { id: 'rear_delt_fly',    name: 'Rear Delt Fly',         equipment: 'Dumbbells' },
  ],
  arms: [
    { id: 'barbell_curl',     name: 'Barbell Curl',          equipment: 'Barbell' },
    { id: 'db_curl',          name: 'Dumbbell Curl',         equipment: 'Dumbbells' },
    { id: 'hammer_curl',      name: 'Hammer Curl',           equipment: 'Dumbbells' },
    { id: 'skull_crusher',    name: 'Skull Crusher',         equipment: 'Barbell' },
    { id: 'tricep_pushdown',  name: 'Tricep Pushdown',       equipment: 'Cable' },
    { id: 'overhead_ext',     name: 'Overhead Tricep Ext',   equipment: 'Dumbbells' },
  ],
  legs: [
    { id: 'hack_squat',       name: 'Hack Squat',            equipment: 'Machine' },
    { id: 'lunges',           name: 'Walking Lunges',        equipment: 'Dumbbells' },
    { id: 'leg_curl',         name: 'Leg Curl',              equipment: 'Machine' },
    { id: 'leg_extension',    name: 'Leg Extension',         equipment: 'Machine' },
    { id: 'calf_raise',       name: 'Calf Raise',            equipment: 'Machine' },
    { id: 'hip_thrust',       name: 'Hip Thrust',            equipment: 'Barbell' },
    { id: 'good_morning',     name: 'Good Morning',          equipment: 'Barbell' },
    { id: 'goblet_squat',     name: 'Goblet Squat',          equipment: 'Dumbbell' },
  ],
  core: [
    { id: 'plank',            name: 'Plank',                 equipment: 'Bodyweight' },
    { id: 'cable_crunch',     name: 'Cable Crunch',          equipment: 'Cable' },
    { id: 'ab_wheel',         name: 'Ab Wheel Rollout',      equipment: 'Ab Wheel' },
    { id: 'hanging_leg_raise',name: 'Hanging Leg Raise',     equipment: 'Pull-up Bar' },
    { id: 'russian_twist',    name: 'Russian Twist',         equipment: 'Plate' },
  ],
};

export const ALL_EXERCISES = Object.entries(EXERCISE_LIBRARY).flatMap(
  ([group, exercises]) => exercises.map((e) => ({ ...e, group }))
);

export const MUSCLE_GROUP_LABELS = {
  chest:     'Chest',
  back:      'Back',
  shoulders: 'Shoulders',
  arms:      'Arms',
  legs:      'Legs',
  core:      'Core',
};
