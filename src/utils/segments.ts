import {
  AppSettings,
  ExerciseDefinition,
  SideLabel,
  WorkoutDay,
  WorkoutSegment,
} from '../types/fitness';

function getExerciseDurationSec(
  ex: ExerciseDefinition,
  settings: AppSettings
): number {
  if (ex.kind === 'time') {
    if (ex.id === 'sat-walking') {
      return settings.saturdayWalkMinutes * 60;
    }
    return ex.durationSec ?? 30;
  }
  const reps = ex.reps ?? 10;
  // Special comfortable pacing for Gentle Abdominal Bracing (hold 3-5 sec + exhale reset)
  if (ex.visualKey === 'abdominal_bracing') {
    return reps * (settings.braceHoldSeconds + 2);
  }
  return reps * settings.secondsPerRep;
}

function getSideText(side: SideLabel): string {
  switch (side) {
    case 'left':
      return 'Left side';
    case 'right':
      return 'Right side';
    case 'forward':
      return 'Forward circles';
    case 'backward':
      return 'Backward circles';
    default:
      return '';
  }
}

function getWorkTargetLabel(
  ex: ExerciseDefinition,
  side: SideLabel,
  settings: AppSettings
): string {
  if (ex.kind === 'reps') {
    const reps = ex.reps ?? 10;
    if (ex.visualKey === 'abdominal_bracing') {
      return `${reps} reps · hold ${settings.braceHoldSeconds}s & breathe`;
    }
    if (side === 'forward') return `${reps} forward circles`;
    if (side === 'backward') return `${reps} backward circles`;
    if (side === 'left') return `${reps} reps · left side`;
    if (side === 'right') return `${reps} reps · right side`;
    return `${reps} repetitions`;
  }
  const dur = getExerciseDurationSec(ex, settings);
  if (dur >= 60) {
    const mins = Math.round(dur / 60);
    return `${mins} ${mins === 1 ? 'minute' : 'minutes'}`;
  }
  if (side === 'left') return `${dur} seconds · left side`;
  if (side === 'right') return `${dur} seconds · right side`;
  return `${dur} seconds`;
}

/**
 * Flattens a WorkoutDay into a deterministic sequence of work segments,
 * 1-2 second side transitions (for bilateral moves), adjustable set rests,
 * and 5-second transitions between distinct exercises.
 */
export function buildWorkoutSegments(
  day: WorkoutDay,
  settings: AppSettings
): WorkoutSegment[] {
  if (day.isRestDay || day.exercises.length === 0) return [];

  const segments: WorkoutSegment[] = [];
  const totalExercises = day.exercises.length;

  day.exercises.forEach((exercise, exerciseIndex) => {
    const nextExercise =
      exerciseIndex < totalExercises - 1
        ? day.exercises[exerciseIndex + 1]
        : undefined;

    for (let setNumber = 1; setNumber <= exercise.sets; setNumber++) {
      const sides: SideLabel[] = exercise.bilateral
        ? exercise.bilateralMode === 'direction'
          ? ['forward', 'backward']
          : ['left', 'right']
        : ['single'];

      const durSec = getExerciseDurationSec(exercise, settings);

      sides.forEach((side, sideIdx) => {
        const sideLabel = getSideText(side);
        const setSpeech =
          exercise.sets > 1 ? `, set ${setNumber} of ${exercise.sets}` : '';
        const targetSpeech =
          exercise.kind === 'reps'
            ? exercise.visualKey === 'abdominal_bracing'
              ? `${exercise.reps} gentle holds, ${settings.braceHoldSeconds} seconds each while breathing normally.`
              : `${exercise.reps} repetitions.`
            : durSec >= 60
              ? `${Math.round(durSec / 60)} minutes.`
              : `${durSec} seconds.`;

        const workSpeech =
          sideIdx === 0
            ? `${exercise.name}${setSpeech}${sideLabel ? `, ${sideLabel}` : ''}. ${targetSpeech}`
            : `Now ${sideLabel}. ${targetSpeech}`;

        const nextAfterSide =
          sideIdx < sides.length - 1 ? sides[sideIdx + 1] : undefined;

        segments.push({
          id: `${exercise.id}-s${setNumber}-${side}`,
          kind: 'work',
          exerciseIndex,
          totalExercises,
          exercise,
          setNumber,
          totalSets: exercise.sets,
          side,
          durationSec: durSec,
          targetLabel: getWorkTargetLabel(exercise, side, settings),
          speechText: workSpeech,
          isRepBased: exercise.kind === 'reps',
          targetReps: exercise.reps,
          nextExercise: nextAfterSide
            ? exercise
            : setNumber < exercise.sets
              ? exercise
              : nextExercise,
          nextSide: nextAfterSide
            ? nextAfterSide
            : setNumber < exercise.sets
              ? sides[0]
              : nextExercise?.bilateral
                ? nextExercise.bilateralMode === 'direction'
                  ? 'forward'
                  : 'left'
                : 'single',
          nextSetNumber: nextAfterSide
            ? setNumber
            : setNumber < exercise.sets
              ? setNumber + 1
              : 1,
        });

        // Short 1-2 second side/direction transition (never the 5-second break!)
        if (nextAfterSide) {
          const switchLabel =
            exercise.bilateralMode === 'direction'
              ? 'Switch to backward circles'
              : 'Switch to right side';
          segments.push({
            id: `${exercise.id}-s${setNumber}-switch`,
            kind: 'side_transition',
            exerciseIndex,
            totalExercises,
            exercise,
            setNumber,
            totalSets: exercise.sets,
            side: nextAfterSide,
            durationSec: settings.sideTransitionSeconds,
            targetLabel: switchLabel,
            speechText:
              exercise.bilateralMode === 'direction'
                ? 'Switch to backward'
                : 'Switch sides',
            isRepBased: false,
            nextExercise: exercise,
            nextSide: nextAfterSide,
            nextSetNumber: setNumber,
          });
        }
      });

      // Recovery rest between sets of the same exercise
      if (setNumber < exercise.sets) {
        const nextFirstSide: SideLabel = exercise.bilateral
          ? exercise.bilateralMode === 'direction'
            ? 'forward'
            : 'left'
          : 'single';
        segments.push({
          id: `${exercise.id}-rest-${setNumber}`,
          kind: 'set_rest',
          exerciseIndex,
          totalExercises,
          exercise,
          setNumber,
          totalSets: exercise.sets,
          side: nextFirstSide,
          durationSec: settings.restBetweenSetsSeconds,
          targetLabel: `Rest before set ${setNumber + 1}`,
          speechText: `Rest for ${settings.restBetweenSetsSeconds} seconds. Next is set ${setNumber + 1} of ${exercise.name}.`,
          isRepBased: false,
          nextExercise: exercise,
          nextSide: nextFirstSide,
          nextSetNumber: setNumber + 1,
        });
      }
    }

    // Standard 5-second transition after every completed exercise
    if (nextExercise) {
      const nextFirstSide: SideLabel = nextExercise.bilateral
        ? nextExercise.bilateralMode === 'direction'
          ? 'forward'
          : 'left'
        : 'single';
      segments.push({
        id: `${exercise.id}-to-${nextExercise.id}`,
        kind: 'exercise_transition',
        exerciseIndex,
        totalExercises,
        exercise,
        setNumber: exercise.sets,
        totalSets: exercise.sets,
        side: nextFirstSide,
        durationSec: settings.transitionSeconds,
        targetLabel: `Up next: ${nextExercise.name}`,
        speechText: `Next up: ${nextExercise.name}.`,
        isRepBased: false,
        nextExercise,
        nextSide: nextFirstSide,
        nextSetNumber: 1,
      });
    }
  });

  return segments;
}

export function estimateDayDurationSec(
  day: WorkoutDay,
  settings: AppSettings
): number {
  const segments = buildWorkoutSegments(day, settings);
  return Math.round(segments.reduce((sum, seg) => sum + seg.durationSec, 0));
}
