import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {AppSettings, WorkoutDay} from '../types/fitness';
import {buildWorkoutSegments} from '../utils/segments';
import {ExerciseVisual} from './ExerciseVisual';
import {
  cancelSpeech,
  playCompleteChime,
  playCountdownTick,
  playSideSwitchChime,
  playStartChime,
  playTransitionChime,
  speakText,
  unlockAudio,
} from '../utils/audio';
import {useWakeLock} from '../hooks/useWakeLock';
import {formatDuration} from '../utils/storage';

interface WorkoutPlayerProps {
  day: WorkoutDay;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onComplete: (durationSec: number, exercisesCompleted: number) => void;
  onExit: () => void;
}

type PlayerStatus = 'ready' | 'running' | 'paused' | 'completed';

export const WorkoutPlayer: React.FC<WorkoutPlayerProps> = ({
  day,
  settings,
  onUpdateSettings,
  onComplete,
  onExit,
}) => {
  const segments = useMemo(
    () => buildWorkoutSegments(day, settings),
    // Only rebuild sequence when day or timing durations change; mute toggles read from settingsRef
    [
      day,
      settings.transitionSeconds,
      settings.sideTransitionSeconds,
      settings.restBetweenSetsSeconds,
      settings.secondsPerRep,
      settings.braceHoldSeconds,
      settings.saturdayWalkMinutes,
    ]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<PlayerStatus>('ready');
  const [segmentDurationMs, setSegmentDurationMs] = useState(
    (segments[0]?.durationSec ?? 30) * 1000
  );
  const [remainingMs, setRemainingMs] = useState(
    (segments[0]?.durationSec ?? 30) * 1000
  );
  const [confirmExit, setConfirmExit] = useState(false);

  // Refs prevent duplicate timers, stale closures, and drift on background tabs
  const phaseEndTimeRef = useRef<number | null>(null);
  const remainingMsRef = useRef<number>(
    (segments[0]?.durationSec ?? 30) * 1000
  );
  const currentIndexRef = useRef<number>(0);
  const statusRef = useRef<PlayerStatus>('ready');
  const lastAnnouncedIndexRef = useRef<number>(-1);
  const lastTickSecRef = useRef<number | null>(null);
  const transitioningRef = useRef<boolean>(false);
  const sessionStartMsRef = useRef<number | null>(null);
  const elapsedBeforePauseMsRef = useRef<number>(0);
  const completionReportedRef = useRef<boolean>(false);
  const settingsRef = useRef<AppSettings>(settings);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useWakeLock(settings.keepScreenAwake && status === 'running');

  // Stop speech when leaving player
  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, []);

  const announceSegment = useCallback((idx: number) => {
    const seg = segments[idx];
    if (!seg) return;
    if (lastAnnouncedIndexRef.current === idx) return;
    lastAnnouncedIndexRef.current = idx;

    const s = settingsRef.current;
    if (s.soundEnabled) {
      if (seg.kind === 'work') playStartChime();
      else if (seg.kind === 'side_transition') playSideSwitchChime();
      else playTransitionChime();
    }
    if (s.voiceEnabled) {
      speakText(seg.speechText);
    }
  }, [segments]);

  const finishWorkout = useCallback(() => {
    if (completionReportedRef.current) return;
    completionReportedRef.current = true;
    phaseEndTimeRef.current = null;
    setStatus('completed');
    statusRef.current = 'completed';

    const runningElapsed = sessionStartMsRef.current
      ? Date.now() - sessionStartMsRef.current
      : 0;
    const totalSec = Math.max(
      1,
      Math.round((elapsedBeforePauseMsRef.current + runningElapsed) / 1000)
    );
    sessionStartMsRef.current = null;

    if (settingsRef.current.soundEnabled) {
      playCompleteChime();
    }
    if (settingsRef.current.voiceEnabled) {
      speakText(`${day.title} workout complete. Wonderful job today.`);
    }

    onComplete(totalSec, day.exercises.length);
  }, [day.exercises.length, day.title, onComplete]);

  const goToSegment = useCallback(
    (nextIdx: number, autoRun: boolean) => {
      if (nextIdx >= segments.length) {
        finishWorkout();
        return;
      }
      const clampedIdx = Math.max(0, nextIdx);
      const nextSeg = segments[clampedIdx];
      const nextDurMs = Math.max(500, Math.round(nextSeg.durationSec * 1000));

      currentIndexRef.current = clampedIdx;
      lastTickSecRef.current = null;
      remainingMsRef.current = nextDurMs;

      setCurrentIndex(clampedIdx);
      setSegmentDurationMs(nextDurMs);
      setRemainingMs(nextDurMs);

      if (autoRun) {
        phaseEndTimeRef.current = Date.now() + nextDurMs;
        setStatus('running');
        statusRef.current = 'running';
        announceSegment(clampedIdx);
      } else {
        phaseEndTimeRef.current = null;
        lastAnnouncedIndexRef.current = -1;
      }
    },
    [announceSegment, finishWorkout, segments]
  );

  // Single drift-free wall-clock countdown loop
  useEffect(() => {
    if (status !== 'running') return;

    const tick = () => {
      if (statusRef.current !== 'running' || transitioningRef.current) return;
      if (phaseEndTimeRef.current === null) return;

      const msLeft = Math.max(0, phaseEndTimeRef.current - Date.now());
      remainingMsRef.current = msLeft;
      setRemainingMs(msLeft);

      const seg = segments[currentIndexRef.current];
      const secsLeft = Math.ceil(msLeft / 1000);

      // Gentle 3-2-1 countdown cues
      if (
        seg &&
        seg.kind !== 'side_transition' &&
        secsLeft >= 1 &&
        secsLeft <= 3 &&
        secsLeft !== lastTickSecRef.current &&
        msLeft > 150
      ) {
        lastTickSecRef.current = secsLeft;
        if (settingsRef.current.soundEnabled) {
          playCountdownTick();
        }
      }

      if (msLeft <= 0) {
        transitioningRef.current = true;
        try {
          goToSegment(currentIndexRef.current + 1, true);
        } finally {
          transitioningRef.current = false;
        }
      }
    };

    const intervalId = window.setInterval(tick, 100);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [goToSegment, segments, status]);

  const handleStart = () => {
    unlockAudio();
    const initialMs =
      remainingMsRef.current > 0
        ? remainingMsRef.current
        : (segments[currentIndexRef.current]?.durationSec ?? 30) * 1000;
    phaseEndTimeRef.current = Date.now() + initialMs;
    if (!sessionStartMsRef.current) {
      sessionStartMsRef.current = Date.now();
    }
    setStatus('running');
    statusRef.current = 'running';
    announceSegment(currentIndexRef.current);
  };

  const handlePause = () => {
    if (statusRef.current !== 'running') return;
    if (phaseEndTimeRef.current !== null) {
      const left = Math.max(0, phaseEndTimeRef.current - Date.now());
      remainingMsRef.current = left;
      setRemainingMs(left);
    }
    if (sessionStartMsRef.current) {
      elapsedBeforePauseMsRef.current +=
        Date.now() - sessionStartMsRef.current;
      sessionStartMsRef.current = null;
    }
    phaseEndTimeRef.current = null;
    cancelSpeech();
    setStatus('paused');
    statusRef.current = 'paused';
  };

  const handleResume = () => {
    unlockAudio();
    phaseEndTimeRef.current = Date.now() + remainingMsRef.current;
    sessionStartMsRef.current = Date.now();
    setStatus('running');
    statusRef.current = 'running';
  };

  const handleSkipNext = () => {
    unlockAudio();
    lastAnnouncedIndexRef.current = -1;
    const shouldRun = statusRef.current === 'running';
    goToSegment(currentIndexRef.current + 1, shouldRun);
  };

  const handlePrev = () => {
    unlockAudio();
    // Jump back to previous work segment
    let target = currentIndexRef.current - 1;
    while (target > 0 && segments[target].kind !== 'work') {
      target--;
    }
    lastAnnouncedIndexRef.current = -1;
    const shouldRun = statusRef.current === 'running';
    goToSegment(Math.max(0, target), shouldRun);
  };

  const handleRestart = () => {
    unlockAudio();
    cancelSpeech();
    completionReportedRef.current = false;
    lastAnnouncedIndexRef.current = -1;
    elapsedBeforePauseMsRef.current = 0;
    sessionStartMsRef.current = Date.now();
    goToSegment(0, true);
  };

  const handleExtend = (extraSeconds: number) => {
    const extraMs = extraSeconds * 1000;
    setSegmentDurationMs((d) => d + extraMs);
    remainingMsRef.current += extraMs;
    setRemainingMs(remainingMsRef.current);
    if (statusRef.current === 'running' && phaseEndTimeRef.current !== null) {
      phaseEndTimeRef.current += extraMs;
    }
  };

  const currentSegment = segments[currentIndex];
  if (!currentSegment) {
    return null;
  }

  // Overall progress across all segments
  const progressFraction =
    segments.length > 0
      ? Math.min(
          1,
          (currentIndex +
            (segmentDurationMs > 0
              ? 1 - remainingMs / segmentDurationMs
              : 0)) /
            segments.length
        )
      : 0;

  const isTransition =
    currentSegment.kind === 'exercise_transition' ||
    currentSegment.kind === 'side_transition' ||
    currentSegment.kind === 'set_rest';

  const displayExercise =
    currentSegment.kind === 'exercise_transition' ||
    currentSegment.kind === 'set_rest'
      ? currentSegment.nextExercise ?? currentSegment.exercise
      : currentSegment.exercise;

  const displaySide =
    currentSegment.kind === 'exercise_transition' ||
    currentSegment.kind === 'set_rest'
      ? currentSegment.nextSide ?? 'single'
      : currentSegment.side;

  const secsDisplay =
    currentSegment.kind === 'side_transition'
      ? (remainingMs / 1000).toFixed(1)
      : formatDuration(remainingMs / 1000);

  const countdownInt = Math.max(1, Math.ceil(remainingMs / 1000));

  // Ring stroke calculation
  const ringRadius = 74;
  const ringCirc = 2 * Math.PI * ringRadius;
  const segProgress =
    segmentDurationMs > 0
      ? Math.max(0, Math.min(1, remainingMs / segmentDurationMs))
      : 0;
  const dashOffset = ringCirc * (1 - segProgress);

  // Comfortable estimated rep counter during rep-based work segments
  const currentRep =
    currentSegment.kind === 'work' &&
    currentSegment.isRepBased &&
    currentSegment.targetReps
      ? Math.min(
          currentSegment.targetReps,
          Math.max(
            1,
            Math.floor(
              ((segmentDurationMs - remainingMs) / Math.max(1, segmentDurationMs)) *
                currentSegment.targetReps
            ) + 1
          )
        )
      : null;

  // Completed celebration screen
  if (status === 'completed') {
    const totalMins = Math.max(
      1,
      Math.round(elapsedBeforePauseMsRef.current / 60000)
    );
    return (
      <div className="min-h-screen bg-[#F6F8F5] flex items-center justify-center p-5">
        <div className="w-full max-w-lg rounded-3xl bg-white border border-[#E0E7DD] p-8 sm:p-10 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-[#E6EFE4] flex items-center justify-center text-[#3F5C47]">
            <Check className="w-8 h-8" strokeWidth={2.4} />
          </div>
          <p className="mt-5 text-xs font-medium text-[#536357]">
            {day.dayName} · {day.title}
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#1E2821] tracking-tight">
            Workout complete
          </h1>
          <p className="mt-3 text-base text-[#4D5D51] leading-relaxed">
            Your progress has been saved on this device. Take a slow breath and
            enjoy a glass of water.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-4 py-5 border-y border-[#EDF2EB] tabular-nums">
            <div>
              <p className="font-display text-2xl font-semibold text-[#1E2821]">
                {day.exercises.length}
              </p>
              <p className="mt-0.5 text-xs text-[#536357]">Exercises done</p>
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-[#1E2821]">
                ~{totalMins} min
              </p>
              <p className="mt-0.5 text-xs text-[#536357]">Session time</p>
            </div>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onExit}
              className="flex-1 min-h-[50px] rounded-2xl bg-[#4E6F57] text-white text-sm font-medium hover:bg-[#3F5C47] transition cursor-pointer"
            >
              Back to dashboard
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 rounded-2xl border border-[#D4DDD1] text-[#2F3F33] text-sm font-medium hover:bg-[#F0F5EE] transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Repeat</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const sideReadable =
    displaySide === 'left'
      ? 'Left side'
      : displaySide === 'right'
        ? 'Right side'
        : displaySide === 'forward'
          ? 'Forward'
          : displaySide === 'backward'
            ? 'Backward'
            : null;

  return (
    <div className="min-h-screen bg-[#F6F8F5] flex flex-col">
      {/* Compact Player Header */}
      <header className="sticky top-0 z-30 bg-[#F6F8F5]/95 backdrop-blur-md border-b border-[#E3EAE0] pt-safe">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (status === 'ready') {
                onExit();
              } else {
                handlePause();
                setConfirmExit(true);
              }
            }}
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-[#3D4E42] hover:bg-[#E7EFE5] transition cursor-pointer"
            aria-label="Exit workout"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0">
            <p className="font-display text-sm font-semibold text-[#1E2821] truncate">
              {day.dayName} · {day.title}
            </p>
            <p className="text-xs text-[#536357] tabular-nums">
              Exercise {currentSegment.exerciseIndex + 1} of{' '}
              {currentSegment.totalExercises}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({soundEnabled: !settings.soundEnabled})
              }
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#3D4E42] hover:bg-[#E7EFE5] transition cursor-pointer"
              aria-label={settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5 text-[#7F8B82]" />
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({voiceEnabled: !settings.voiceEnabled})
              }
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#3D4E42] hover:bg-[#E7EFE5] transition cursor-pointer"
              aria-label={settings.voiceEnabled ? 'Mute voice' : 'Unmute voice'}
            >
              {settings.voiceEnabled ? (
                <Mic className="w-5 h-5" />
              ) : (
                <MicOff className="w-5 h-5 text-[#7F8B82]" />
              )}
            </button>
          </div>
        </div>

        {/* Full-width slim progress bar */}
        <div className="w-full h-1.5 bg-[#E3EAE0]">
          <div
            className="h-full bg-[#4E6F57] transition-all duration-300 ease-out"
            style={{width: `${Math.round(progressFraction * 100)}%`}}
          />
        </div>
      </header>

      {/* Main Active Exercise Stage */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 flex flex-col justify-between gap-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Left column: Visual animation */}
          <div className="md:col-span-6 flex flex-col items-center">
            <ExerciseVisual
              visualKey={displayExercise.visualKey}
              isPlaying={status === 'running' && !isTransition}
              side={displaySide}
              size="lg"
              className="border border-[#DDE6DA]"
            />
          </div>

          {/* Right column: Exercise name, status, big timer ring */}
          <div className="md:col-span-6 flex flex-col items-center md:items-start text-center md:text-left">
            {/* Phase descriptor (clean unboxed text) */}
            <p className="text-xs font-medium text-[#4E6F57]">
              {currentSegment.kind === 'exercise_transition'
                ? 'Up next · Get ready'
                : currentSegment.kind === 'side_transition'
                  ? displaySide === 'backward'
                    ? 'Switch direction'
                    : 'Switch sides'
                  : currentSegment.kind === 'set_rest'
                    ? `Recovery rest · Next is set ${currentSegment.nextSetNumber} of ${currentSegment.totalSets}`
                    : [
                        currentSegment.totalSets > 1
                          ? `Set ${currentSegment.setNumber} of ${currentSegment.totalSets}`
                          : null,
                        sideReadable,
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Active exercise'}
            </p>

            {/* Large readable exercise name */}
            <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#1E2821] tracking-tight text-balance">
              {displayExercise.name}
            </h1>

            {/* Target info */}
            <p className="mt-1.5 text-base font-medium text-[#4B5C50] tabular-nums">
              {currentSegment.kind === 'work'
                ? currentSegment.targetLabel
                : currentSegment.kind === 'exercise_transition'
                  ? displayExercise.targetText
                  : currentSegment.targetLabel}
            </p>

            {/* Prominent circular countdown timer */}
            <div className="mt-5 flex items-center gap-5">
              <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 172 172">
                  <circle
                    cx="86"
                    cy="86"
                    r={ringRadius}
                    fill="#FFFFFF"
                    stroke="#E2EAE0"
                    strokeWidth="9"
                  />
                  <circle
                    cx="86"
                    cy="86"
                    r={ringRadius}
                    fill="none"
                    stroke={
                      currentSegment.kind === 'work' ? '#4E6F57' : '#8BA489'
                    }
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={dashOffset}
                    style={{transition: 'stroke-dashoffset 0.1s linear'}}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-4xl font-semibold text-[#1E2821] tabular-nums">
                    {currentSegment.kind === 'exercise_transition'
                      ? countdownInt
                      : secsDisplay}
                  </span>
                  <span className="mt-0.5 text-xs text-[#5A6B5E] tabular-nums">
                    {currentSegment.kind === 'exercise_transition'
                      ? 'seconds'
                      : currentSegment.kind === 'side_transition'
                        ? 'switch'
                        : currentSegment.kind === 'set_rest'
                          ? 'rest'
                          : currentRep !== null
                            ? `rep ${currentRep} of ${currentSegment.targetReps}`
                            : 'remaining'}
                  </span>
                </div>
              </div>

              {/* Extend time helper so user is never rushed */}
              {(currentSegment.kind === 'work' ||
                currentSegment.kind === 'set_rest') && (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleExtend(15)}
                    className="inline-flex items-center justify-center gap-1 min-h-[44px] px-4 rounded-xl bg-white border border-[#D7E1D4] text-sm font-medium text-[#2E3F33] hover:bg-[#ECF2EA] active:scale-[0.98] transition tabular-nums cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>15s</span>
                  </button>
                  {currentSegment.kind === 'work' &&
                    currentSegment.durationSec >= 60 && (
                      <button
                        type="button"
                        onClick={() => handleExtend(60)}
                        className="inline-flex items-center justify-center gap-1 min-h-[44px] px-4 rounded-xl bg-white border border-[#D7E1D4] text-sm font-medium text-[#2E3F33] hover:bg-[#ECF2EA] active:scale-[0.98] transition tabular-nums cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>1 min</span>
                      </button>
                    )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Step-by-step instructions & breathing cue */}
        <section className="rounded-3xl bg-white border border-[#E0E7DD] p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-[#1E2821]">
              {currentSegment.kind === 'exercise_transition'
                ? 'Prepare for next movement'
                : currentSegment.kind === 'set_rest'
                  ? 'Gentle recovery'
                  : 'How to move'}
            </h2>
            <p className="text-xs text-[#4E6F57]">
              {displayExercise.breathingTip}
            </p>
          </div>
          <ol className="mt-3 space-y-2 text-sm sm:text-base text-[#39483D] leading-relaxed">
            {displayExercise.steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="font-medium text-[#6B7E6F] tabular-nums shrink-0">
                  {i + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Next Exercise Preview strip */}
        {currentSegment.nextExercise &&
          currentSegment.kind !== 'exercise_transition' && (
            <div className="flex items-center gap-4 px-5 py-3.5 rounded-2xl bg-[#ECF2EA] border border-[#DCE6D8]">
              <ExerciseVisual
                visualKey={currentSegment.nextExercise.visualKey}
                size="sm"
                isPlaying={false}
                className="shrink-0 bg-white/80"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#536357]">Up next</p>
                <p className="font-display text-base font-semibold text-[#1E2821] truncate">
                  {currentSegment.nextExercise.name}
                </p>
                <p className="text-xs text-[#4E6F57] tabular-nums">
                  {currentSegment.nextExercise.id === 'sat-walking'
                    ? `${settings.saturdayWalkMinutes} minutes`
                    : currentSegment.nextExercise.targetText}
                </p>
              </div>
            </div>
          )}

        {/* Primary Thumb-Zone Controls */}
        <footer className="pt-2 pb-safe">
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="min-h-[52px] min-w-[52px] rounded-2xl bg-white border border-[#D8E2D5] flex items-center justify-center text-[#2E3F33] hover:bg-[#ECF2EA] disabled:opacity-40 transition cursor-pointer"
              aria-label="Previous exercise"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="min-h-[52px] min-w-[52px] rounded-2xl bg-white border border-[#D8E2D5] flex items-center justify-center text-[#2E3F33] hover:bg-[#ECF2EA] transition cursor-pointer"
              aria-label="Restart workout"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            {status === 'ready' ? (
              <button
                type="button"
                onClick={handleStart}
                className="flex-1 max-w-[220px] min-h-[56px] px-7 rounded-2xl bg-[#4E6F57] text-white text-base font-medium inline-flex items-center justify-center gap-2.5 hover:bg-[#3F5C47] active:scale-[0.98] transition cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start</span>
              </button>
            ) : status === 'running' ? (
              <button
                type="button"
                onClick={handlePause}
                className="flex-1 max-w-[220px] min-h-[56px] px-7 rounded-2xl bg-[#4E6F57] text-white text-base font-medium inline-flex items-center justify-center gap-2.5 hover:bg-[#3F5C47] active:scale-[0.98] transition cursor-pointer"
              >
                <Pause className="w-5 h-5 fill-current" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResume}
                className="flex-1 max-w-[220px] min-h-[56px] px-7 rounded-2xl bg-[#4E6F57] text-white text-base font-medium inline-flex items-center justify-center gap-2.5 hover:bg-[#3F5C47] active:scale-[0.98] transition cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Resume</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSkipNext}
              className="min-h-[52px] min-w-[52px] rounded-2xl bg-white border border-[#D8E2D5] flex items-center justify-center text-[#2E3F33] hover:bg-[#ECF2EA] transition cursor-pointer"
              aria-label="Skip forward"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </footer>
      </main>

      {/* Exit confirmation sheet */}
      {confirmExit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 border border-[#E0E7DD] shadow-xl">
            <h3 className="font-display text-lg font-semibold text-[#1E2821]">
              End this session?
            </h3>
            <p className="mt-2 text-sm text-[#4D5D51] leading-relaxed">
              Your timer is paused. You can resume right where you left off or
              return to the dashboard.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmExit(false);
                  handleResume();
                }}
                className="flex-1 min-h-[46px] rounded-xl bg-[#4E6F57] text-white text-sm font-medium hover:bg-[#3F5C47] transition cursor-pointer"
              >
                Keep going
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelSpeech();
                  onExit();
                }}
                className="flex-1 min-h-[46px] rounded-xl border border-[#D4DDD1] text-[#2F3F33] text-sm font-medium hover:bg-[#F0F5EE] transition cursor-pointer"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
