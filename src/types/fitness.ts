export type DayId =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export type ExerciseVisualKey =
  | 'chair_squats'
  | 'side_leg_raises'
  | 'glute_kickbacks'
  | 'calf_raises'
  | 'indoor_walking'
  | 'wall_pushups'
  | 'arm_circles'
  | 'wall_angels'
  | 'shoulder_blade_squeezes'
  | 'standing_punches'
  | 'hamstring_stretch'
  | 'side_stretch'
  | 'quad_stretch'
  | 'shoulder_stretch'
  | 'knee_raises'
  | 'standing_marches'
  | 'side_bends'
  | 'abdominal_bracing'
  | 'mountain_pose'
  | 'tree_pose'
  | 'shoulder_mobility'
  | 'rest_day';

export type SideLabel = 'single' | 'left' | 'right' | 'forward' | 'backward';

export interface ExerciseDefinition {
  id: string;
  name: string;
  visualKey: ExerciseVisualKey;
  targetText: string;
  sets: number;
  kind: 'reps' | 'time';
  /** For rep exercises: reps per set (or per side if bilateral). */
  reps?: number;
  /** Optional custom seconds per rep (e.g. Gentle abdominal bracing). */
  defaultSecondsPerRep?: number;
  /** For timed exercises: seconds per set (or per side if bilateral). */
  durationSec?: number;
  /** Optional second duration choice (Saturday walking 15-20 min). */
  altDurationSec?: number;
  /** True when the exercise switches Left -> Right or Forward -> Backward with a short 1-2s transition. */
  bilateral?: boolean;
  bilateralMode?: 'side' | 'direction';
  steps: string[];
  breathingTip: string;
  equipment?: string;
}

export interface WorkoutDay {
  id: DayId;
  shortLabel: string;
  dayName: string;
  title: string;
  subtitle: string;
  isRestDay?: boolean;
  coverImage?: string;
  surfaceTint: string;
  accentTint: string;
  exercises: ExerciseDefinition[];
}

export type SegmentKind =
  | 'work'
  | 'side_transition'
  | 'set_rest'
  | 'exercise_transition';

export interface WorkoutSegment {
  id: string;
  kind: SegmentKind;
  exerciseIndex: number;
  totalExercises: number;
  exercise: ExerciseDefinition;
  setNumber: number;
  totalSets: number;
  side: SideLabel;
  durationSec: number;
  targetLabel: string;
  speechText: string;
  isRepBased: boolean;
  targetReps?: number;
  /** Shown during transitions and bottom preview */
  nextExercise?: ExerciseDefinition;
  nextSide?: SideLabel;
  nextSetNumber?: number;
}

export interface AppSettings {
  soundEnabled: boolean;
  voiceEnabled: boolean;
  transitionSeconds: number; // default 5s between exercises
  sideTransitionSeconds: number; // default 1.5s between L/R sides
  restBetweenSetsSeconds: number; // default 20s between sets
  secondsPerRep: number; // default 3s per rep
  braceHoldSeconds: number; // default 5s for gentle abdominal bracing (3-5s hold)
  saturdayWalkMinutes: 15 | 20; // default 15
  keepScreenAwake: boolean;
}

export interface CompletedWorkout {
  id: string;
  dayId: DayId;
  dayName: string;
  title: string;
  completedAt: string; // ISO date string
  dateKey: string; // YYYY-MM-DD local
  weekKey: string; // YYYY-Wxx local
  durationSec: number;
  exercisesCompleted: number;
}

export interface MeasurementEntry {
  id: string;
  dateKey: string; // YYYY-MM-DD
  recordedAt: string; // ISO string
  unit: 'cm' | 'in';
  waist?: number;
  abdomen?: number;
  hips?: number;
  thighs?: number;
  arms?: number;
}

export type AppTab = 'today' | 'schedule' | 'progress' | 'settings';
