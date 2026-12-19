import React from 'react';
import {
  ArrowLeft,
  Check,
  Play,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  RotateCcw,
} from 'lucide-react';
import {AppSettings, WorkoutDay} from '../types/fitness';
import {ExerciseVisual} from './ExerciseVisual';
import {formatMinutesApprox} from '../utils/storage';
import {
  buildWorkoutSegments,
  estimateDayDurationSec,
} from '../utils/segments';

interface DayDetailViewProps {
  day: WorkoutDay;
  settings: AppSettings;
  isCompletedThisWeek: boolean;
  isToday: boolean;
  onBack: () => void;
  onStartWorkout: () => void;
  onToggleRestComplete: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

export const DayDetailView: React.FC<DayDetailViewProps> = ({
  day,
  settings,
  isCompletedThisWeek,
  isToday,
  onBack,
  onStartWorkout,
  onToggleRestComplete,
  onUpdateSettings,
}) => {
  const totalSec = estimateDayDurationSec(day, settings);
  const segments = buildWorkoutSegments(day, settings);
  const totalWorkSegments = segments.filter((s) => s.kind === 'work').length;

  return (
    <div className="space-y-6 pb-24 md:pb-10">
      {/* Top return control */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 min-h-[44px] pr-3 text-sm font-medium text-[#435347] hover:text-[#1E2821] transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>All days</span>
      </button>

      {/* Hero summary split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className="lg:col-span-7 rounded-3xl p-6 sm:p-8 flex flex-col justify-between border border-[#E0E7DD]"
          style={{backgroundColor: day.surfaceTint}}
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#536357]">
              <span>{day.dayName}</span>
              {isToday && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#3C5B44]">Today</span>
                </>
              )}
              {isCompletedThisWeek && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#3C5B44]">
                    <Check className="w-3.5 h-3.5" />
                    Completed this week
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1E2821] text-balance">
              {day.title}
            </h1>
            <p className="mt-2 text-base text-[#4B5B4F]">{day.subtitle}</p>

            {!day.isRestDay && (
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#435347] tabular-nums">
                <span>{day.exercises.length} exercises</span>
                <span aria-hidden="true">·</span>
                <span>{formatMinutesApprox(totalSec)}</span>
                <span aria-hidden="true">·</span>
                <span>{totalWorkSegments} guided intervals</span>
              </div>
            )}
          </div>

          <div className="mt-8 space-y-4">
            {!day.isRestDay ? (
              <>
                {/* Saturday flexible walking choice */}
                {day.id === 'saturday' && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#D6E0D3]">
                    <span className="text-sm font-medium text-[#37463B]">
                      Walking duration
                    </span>
                    <div
                      className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/80 border border-[#D7E1D4]"
                      role="group"
                      aria-label="Saturday walking duration"
                    >
                      {([15, 20] as const).map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({saturdayWalkMinutes: mins})
                          }
                          className={`min-h-[38px] px-4 rounded-lg text-sm font-medium tabular-nums transition cursor-pointer ${
                            settings.saturdayWalkMinutes === mins
                              ? 'bg-[#4E6F57] text-white'
                              : 'text-[#435347] hover:bg-[#EAF0E8]'
                          }`}
                        >
                          {mins} min
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onStartWorkout}
                    className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-8 rounded-2xl bg-[#4E6F57] text-white text-base font-medium hover:bg-[#3F5C47] active:scale-[0.98] transition cursor-pointer"
                  >
                    {isCompletedThisWeek ? (
                      <>
                        <RotateCcw className="w-5 h-5" />
                        <span>Repeat session</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 fill-current" />
                        <span>Start workout</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({soundEnabled: !settings.soundEnabled})
                    }
                    className={`inline-flex items-center gap-2 min-h-[52px] px-4 rounded-2xl border text-sm font-medium transition cursor-pointer ${
                      settings.soundEnabled
                        ? 'bg-white/85 border-[#D2DDD0] text-[#28362B]'
                        : 'bg-white/50 border-[#D9E0D7] text-[#6B786E]'
                    }`}
                    aria-pressed={settings.soundEnabled}
                  >
                    {settings.soundEnabled ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                    <span>{settings.soundEnabled ? 'Sound on' : 'Muted'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({voiceEnabled: !settings.voiceEnabled})
                    }
                    className={`inline-flex items-center gap-2 min-h-[52px] px-4 rounded-2xl border text-sm font-medium transition cursor-pointer ${
                      settings.voiceEnabled
                        ? 'bg-white/85 border-[#D2DDD0] text-[#28362B]'
                        : 'bg-white/50 border-[#D9E0D7] text-[#6B786E]'
                    }`}
                    aria-pressed={settings.voiceEnabled}
                  >
                    {settings.voiceEnabled ? (
                      <Mic className="w-4 h-4" />
                    ) : (
                      <MicOff className="w-4 h-4" />
                    )}
                    <span>{settings.voiceEnabled ? 'Voice on' : 'Voice off'}</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <p className="text-sm sm:text-base leading-relaxed text-[#435347] max-w-xl">
                  Give your muscles and joints a peaceful day to recover. Light
                  daily movement, water, and unhurried sleep prepare you for the
                  week ahead.
                </p>
                <button
                  type="button"
                  onClick={onToggleRestComplete}
                  className={`inline-flex items-center justify-center gap-2 min-h-[50px] px-7 rounded-2xl text-sm font-medium transition cursor-pointer ${
                    isCompletedThisWeek
                      ? 'bg-white text-[#3F5C47] border border-[#C6D5C3]'
                      : 'bg-[#4E6F57] text-white hover:bg-[#3F5C47]'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isCompletedThisWeek
                      ? 'Rest day logged'
                      : 'Mark rest day complete'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Cover visual */}
        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#E0E7DD] bg-[#EAF0E8] min-h-[220px] flex items-center justify-center">
          {day.coverImage ? (
            <img
              src={day.coverImage}
              alt={`${day.dayName} — ${day.title}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="p-8 flex flex-col items-center justify-center text-center">
              <ExerciseVisual
                visualKey={
                  day.exercises[0]?.visualKey ?? 'abdominal_bracing'
                }
                size="md"
              />
              <p className="mt-4 text-sm text-[#536357]">
                Automatic hands-free session
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Exercise sequence list */}
      {!day.isRestDay && (
        <section className="rounded-3xl bg-white border border-[#E0E7DD] overflow-hidden">
          <div className="px-6 py-5 border-b border-[#EDF2EB] flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#1E2821]">
              Session sequence
            </h2>
            <p className="text-xs text-[#536357] tabular-nums">
              {settings.transitionSeconds}s between exercises ·{' '}
              {settings.sideTransitionSeconds}s side switch ·{' '}
              {settings.restBetweenSetsSeconds}s between sets
            </p>
          </div>

          <ul className="divide-y divide-[#EDF2EB]">
            {day.exercises.map((exercise, index) => {
              const targetLabel =
                exercise.id === 'sat-walking'
                  ? `${settings.saturdayWalkMinutes} minutes`
                  : exercise.targetText;

              return (
                <li
                  key={exercise.id}
                  className="px-5 sm:px-6 py-4 flex items-center gap-4"
                >
                  <ExerciseVisual
                    visualKey={exercise.visualKey}
                    size="sm"
                    isPlaying={false}
                    className="shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#5A6B5E] tabular-nums">
                      <span>0{index + 1}</span>
                      {exercise.bilateral && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {exercise.bilateralMode === 'direction'
                              ? 'Forward & backward'
                              : 'Both sides'}
                          </span>
                        </>
                      )}
                      {exercise.equipment && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{exercise.equipment}</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-0.5 font-display text-base sm:text-lg font-semibold text-[#1E2821]">
                      {exercise.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-[#4E6F57] tabular-nums">
                      {targetLabel}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
};
