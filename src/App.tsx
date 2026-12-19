import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  CalendarDays,
  Check,
  Home,
  LineChart,
  Play,
  SlidersHorizontal,
  ArrowRight,
} from 'lucide-react';
import {
  AppSettings,
  AppTab,
  CompletedWorkout,
  DayId,
  MeasurementEntry,
} from './types/fitness';
import {
  DAY_BY_ID,
  HERO_FITNESS_IMAGE,
  WORKOUT_DAYS,
  getTodayDayId,
} from './data/workouts';
import {
  DEFAULT_SETTINGS,
  formatMinutesApprox,
  getLocalDateKey,
  getLocalWeekKey,
  loadCompletions,
  loadLastSelectedDay,
  loadMeasurements,
  loadSettings,
  saveCompletions,
  saveLastSelectedDay,
  saveMeasurements,
  saveSettings,
} from './utils/storage';
import {estimateDayDurationSec as calcDayDuration} from './utils/segments';
import {DayDetailView} from './components/DayOverviewModal';
import {WorkoutPlayer} from './components/WorkoutPlayer';
import {ProgressView} from './components/ProgressView';
import {SettingsView} from './components/SettingsView';
import {PWAInstallButton} from './components/PWAInstallButton';
import {OfflineIndicator} from './components/OfflineIndicator';
import {ExerciseVisual} from './components/ExerciseVisual';

class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  {hasError: boolean}
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false};
  }

  static getDerivedStateFromError(): {hasError: boolean} {
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F8F5] flex items-center justify-center p-6">
          <div className="max-w-sm rounded-3xl bg-white border border-[#E0E7DD] p-6 text-center">
            <h1 className="font-display text-xl font-semibold text-[#1E2821]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#536357]">
              Please reload My Daily Fitness. Your saved progress remains safely
              stored in this browser.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 min-h-[44px] px-6 rounded-xl bg-[#4E6F57] text-white text-sm font-medium hover:bg-[#3F5C47]"
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function FitnessApp() {
  const todayId = useMemo(() => getTodayDayId(), []);
  const currentWeekKey = useMemo(() => getLocalWeekKey(), []);

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [completions, setCompletions] = useState<CompletedWorkout[]>(() =>
    loadCompletions()
  );
  const [measurements, setMeasurements] = useState<MeasurementEntry[]>(() =>
    loadMeasurements()
  );
  const [selectedDayId, setSelectedDayId] = useState<DayId>(() =>
    loadLastSelectedDay()
  );
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [viewingDayDetail, setViewingDayDetail] = useState<boolean>(false);
  const [isPlayerOpen, setIsPlayerOpen] = useState<boolean>(false);

  // Persist updates automatically
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveCompletions(completions);
  }, [completions]);

  useEffect(() => {
    saveMeasurements(measurements);
  }, [measurements]);

  useEffect(() => {
    saveLastSelectedDay(selectedDayId);
  }, [selectedDayId]);

  const completedDayIdsThisWeek = useMemo(() => {
    return new Set(
      completions
        .filter((c) => c.weekKey === currentWeekKey)
        .map((c) => c.dayId)
    );
  }, [completions, currentWeekKey]);

  const selectedDay = DAY_BY_ID[selectedDayId];

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({...prev, ...patch}));
  }, []);

  const handleOpenDay = (dayId: DayId) => {
    setSelectedDayId(dayId);
    setViewingDayDetail(true);
    setActiveTab('schedule');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleStartDay = (dayId: DayId) => {
    setSelectedDayId(dayId);
    const day = DAY_BY_ID[dayId];
    if (day.isRestDay) {
      setViewingDayDetail(true);
      setActiveTab('schedule');
      return;
    }
    setIsPlayerOpen(true);
  };

  const handleCompleteWorkout = useCallback(
    (durationSec: number, exercisesCompleted: number) => {
      const day = DAY_BY_ID[selectedDayId];
      const entry: CompletedWorkout = {
        id: `w-${Date.now()}`,
        dayId: day.id,
        dayName: day.dayName,
        title: day.title,
        completedAt: new Date().toISOString(),
        dateKey: getLocalDateKey(),
        weekKey: getLocalWeekKey(),
        durationSec,
        exercisesCompleted,
      };
      setCompletions((prev) => [entry, ...prev]);
    },
    [selectedDayId]
  );

  const handleToggleRestDay = (dayId: DayId) => {
    const day = DAY_BY_ID[dayId];
    if (completedDayIdsThisWeek.has(dayId)) {
      setCompletions((prev) =>
        prev.filter(
          (c) => !(c.weekKey === currentWeekKey && c.dayId === dayId)
        )
      );
      return;
    }
    const entry: CompletedWorkout = {
      id: `w-${Date.now()}`,
      dayId: day.id,
      dayName: day.dayName,
      title: day.title,
      completedAt: new Date().toISOString(),
      dateKey: getLocalDateKey(),
      weekKey: currentWeekKey,
      durationSec: 0,
      exercisesCompleted: 0,
    };
    setCompletions((prev) => [entry, ...prev]);
  };

  const handleAddMeasurement = (entry: MeasurementEntry) => {
    setMeasurements((prev) => [entry, ...prev]);
  };

  const handleDeleteMeasurement = (id: string) => {
    setMeasurements((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetAllData = () => {
    setCompletions([]);
    setMeasurements([]);
    setSettings(DEFAULT_SETTINGS);
    setSelectedDayId(todayId);
  };

  const handleNavClick = (tab: AppTab) => {
    setActiveTab(tab);
    setViewingDayDetail(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  // Full-screen hands-free workout player
  if (isPlayerOpen) {
    return (
      <WorkoutPlayer
        day={selectedDay}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onComplete={handleCompleteWorkout}
        onExit={() => setIsPlayerOpen(false)}
      />
    );
  }

  const weekProgressCount = completedDayIdsThisWeek.size;
  const selectedDayDuration = calcDayDuration(selectedDay, settings);

  return (
    <div className="min-h-screen bg-[#F6F8F5] text-[#1E2821] flex flex-col">
      {/* Top Bar Contract (single row, 3 clean zones on desktop) */}
      <header className="sticky top-0 z-30 bg-[#F6F8F5]/92 backdrop-blur-md border-b border-[#E3EAE0] pt-safe">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNavClick('today')}
            className="font-display text-lg font-semibold tracking-tight text-[#1E2821] whitespace-nowrap shrink-0 cursor-pointer"
          >
            My Daily Fitness
          </button>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium"
            aria-label="Primary navigation"
          >
            {(
              [
                ['today', 'Today'],
                ['schedule', 'Schedule'],
                ['progress', 'Progress'],
                ['settings', 'Settings'],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleNavClick(tab)}
                className={`py-1 whitespace-nowrap shrink-0 transition border-b-2 cursor-pointer ${
                  activeTab === tab
                    ? 'text-[#1E2821] border-[#4E6F57]'
                    : 'text-[#5A6A5E] border-transparent hover:text-[#1E2821]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <PWAInstallButton variant="header" />
            <button
              type="button"
              onClick={() => handleStartDay(selectedDayId)}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#4E6F57] text-white text-xs font-medium hover:bg-[#3F5C47] active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>
                {selectedDay.isRestDay ? 'View rest day' : 'Start session'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {viewingDayDetail ? (
          <DayDetailView
            day={selectedDay}
            settings={settings}
            isCompletedThisWeek={completedDayIdsThisWeek.has(selectedDay.id)}
            isToday={selectedDay.id === todayId}
            onBack={() => setViewingDayDetail(false)}
            onStartWorkout={() => setIsPlayerOpen(true)}
            onToggleRestComplete={() => handleToggleRestDay(selectedDay.id)}
            onUpdateSettings={handleUpdateSettings}
          />
        ) : activeTab === 'progress' ? (
          <ProgressView
            completions={completions}
            measurements={measurements}
            onAddMeasurement={handleAddMeasurement}
            onDeleteMeasurement={handleDeleteMeasurement}
            onSelectDay={handleOpenDay}
          />
        ) : activeTab === 'settings' ? (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetAllData={handleResetAllData}
          />
        ) : activeTab === 'schedule' ? (
          <div className="space-y-6 pb-24 md:pb-12">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1E2821]">
                Weekly workout plan
              </h1>
              <p className="mt-1.5 text-base text-[#536357]">
                Select any day to preview its movements or begin an automatic
                hands-free session.
              </p>
            </div>
            <WorkoutGrid
              selectedDayId={selectedDayId}
              todayId={todayId}
              settings={settings}
              completedDayIds={completedDayIdsThisWeek}
              onOpenDay={handleOpenDay}
              onStartDay={handleStartDay}
            />
          </div>
        ) : (
          /* Today / Home Dashboard */
          <div className="space-y-8 pb-24 md:pb-12">
            {/* Hero Spotlight */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E0E7DD] p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#536357]">
                    <span>{selectedDay.dayName}</span>
                    {selectedDay.id === todayId && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#3D5E46]">Today</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {weekProgressCount} of 7 days complete this week
                    </span>
                  </div>

                  <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.12] font-semibold tracking-tight text-[#1E2821] text-balance">
                    {selectedDay.title}
                  </h1>
                  <p className="mt-2.5 text-base text-[#4B5B4F] max-w-xl leading-relaxed">
                    {selectedDay.isRestDay
                      ? 'Today is dedicated to recovery, calm breathing, and letting your body restore.'
                      : `${selectedDay.subtitle}. Fully guided with automatic transitions, gentle chimes, and optional voice coaching.`}
                  </p>

                  {!selectedDay.isRestDay && (
                    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#435347] tabular-nums">
                      <span>{selectedDay.exercises.length} exercises</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatMinutesApprox(selectedDayDuration)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{settings.transitionSeconds}s transitions</span>
                    </div>
                  )}
                </div>

                <div className="mt-7 space-y-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleStartDay(selectedDay.id)}
                      className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 rounded-2xl bg-[#4E6F57] text-white text-base font-medium hover:bg-[#3F5C47] active:scale-[0.98] transition cursor-pointer"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>
                        {selectedDay.isRestDay
                          ? 'Open rest day'
                          : 'Start workout'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenDay(selectedDay.id)}
                      className="inline-flex items-center justify-center gap-2 min-h-[52px] px-5 rounded-2xl bg-[#EEF3EC] text-[#28362B] text-sm font-medium hover:bg-[#E2EBE0] transition cursor-pointer"
                    >
                      <span>View exercises</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Quick single-row day switcher */}
                  <div
                    className="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-[#EDF2EB]"
                    role="tablist"
                    aria-label="Select workout day"
                  >
                    {WORKOUT_DAYS.map((day) => {
                      const active = day.id === selectedDayId;
                      const done = completedDayIdsThisWeek.has(day.id);
                      return (
                        <button
                          key={day.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedDayId(day.id)}
                          className={`min-h-[44px] px-3.5 rounded-xl text-xs font-medium flex flex-col items-center justify-center shrink-0 transition cursor-pointer ${
                            active
                              ? 'bg-[#4E6F57] text-white'
                              : 'text-[#495A4E] hover:bg-[#EEF3EC]'
                          }`}
                        >
                          <span>{day.shortLabel}</span>
                          {done && (
                            <span
                              className={`mt-0.5 text-[10px] ${
                                active ? 'text-[#E3EFE0]' : 'text-[#4E6F57]'
                              }`}
                            >
                              Done
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Hero Image Panel */}
              <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#E0E7DD] bg-[#E8EFE6] min-h-[240px]">
                <img
                  src={selectedDay.coverImage ?? HERO_FITNESS_IMAGE}
                  alt="Calm sunlit home fitness mat and wooden chair"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </section>

            {/* Weekly Dashboard Cards */}
            <section className="space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1E2821]">
                  Your week
                </h2>
                <button
                  type="button"
                  onClick={() => handleNavClick('progress')}
                  className="text-sm font-medium text-[#4E6F57] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Weekly progress
                </button>
              </div>

              <WorkoutGrid
                selectedDayId={selectedDayId}
                todayId={todayId}
                settings={settings}
                completedDayIds={completedDayIdsThisWeek}
                onOpenDay={handleOpenDay}
                onStartDay={handleStartDay}
              />
            </section>
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation (compact 60px, respects 15% sticky cap) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E0E7DD] pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 h-[60px]">
          {(
            [
              {tab: 'today', label: 'Today', Icon: Home},
              {tab: 'schedule', label: 'Week', Icon: CalendarDays},
              {tab: 'progress', label: 'Progress', Icon: LineChart},
              {tab: 'settings', label: 'Settings', Icon: SlidersHorizontal},
            ] as const
          ).map(({tab, label, Icon}) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => handleNavClick(tab)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition cursor-pointer ${
                  isActive ? 'text-[#3E5E47]' : 'text-[#6A796E]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.8} />
                <span className="text-[11px] font-medium leading-none">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}

interface WorkoutGridProps {
  selectedDayId: DayId;
  todayId: DayId;
  settings: AppSettings;
  completedDayIds: Set<DayId>;
  onOpenDay: (dayId: DayId) => void;
  onStartDay: (dayId: DayId) => void;
}

const WorkoutGrid: React.FC<WorkoutGridProps> = ({
  selectedDayId,
  todayId,
  settings,
  completedDayIds,
  onOpenDay,
  onStartDay,
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
    {WORKOUT_DAYS.map((day) => {
      const done = completedDayIds.has(day.id);
      const isToday = day.id === todayId;
      const isSelected = day.id === selectedDayId;
      const estSec = calcDayDuration(day, settings);

      return (
        <article
          key={day.id}
          className={`group rounded-3xl overflow-hidden bg-white border flex flex-col transition ${
            isSelected
              ? 'border-[#89A587]'
              : 'border-[#E0E7DD] hover:border-[#BFD0BC]'
          }`}
        >
          {/* Card Visual */}
          <button
            type="button"
            onClick={() => onOpenDay(day.id)}
            className="relative aspect-[16/10] w-full overflow-hidden text-left cursor-pointer"
            style={{backgroundColor: day.surfaceTint}}
          >
            {day.coverImage ? (
              <img
                src={day.coverImage}
                alt={`${day.dayName} — ${day.title}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-4">
                <ExerciseVisual
                  visualKey={day.exercises[0]?.visualKey ?? 'abdominal_bracing'}
                  size="md"
                  isPlaying={false}
                  className="bg-transparent"
                />
              </div>
            )}
          </button>

          {/* Card Body */}
          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#536357]">
                <span>
                  {day.dayName}
                  {isToday ? ' · Today' : ''}
                </span>
                {done && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#3F5C47]">
                    <Check className="w-3.5 h-3.5" />
                    Done
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOpenDay(day.id)}
                className="mt-1.5 text-left block w-full cursor-pointer"
              >
                <h3 className="font-display text-xl font-semibold text-[#1E2821] group-hover:text-[#3F5C47] transition">
                  {day.title}
                </h3>
                <p className="mt-0.5 text-sm text-[#536357]">{day.subtitle}</p>
              </button>

              {!day.isRestDay ? (
                <p className="mt-2.5 text-xs text-[#5D6E61] tabular-nums">
                  {day.exercises.length} exercises ·{' '}
                  {formatMinutesApprox(estSec)}
                </p>
              ) : (
                <p className="mt-2.5 text-xs text-[#5D6E61]">
                  Gentle recovery & hydration
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#EFF3ED]">
              <button
                type="button"
                onClick={() => onOpenDay(day.id)}
                className="flex-1 min-h-[44px] px-3 rounded-xl text-sm font-medium text-[#314135] hover:bg-[#F0F5EE] transition cursor-pointer"
              >
                {day.isRestDay ? 'Open rest day' : 'Preview'}
              </button>
              {!day.isRestDay && (
                <button
                  type="button"
                  onClick={() => onStartDay(day.id)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#4E6F57] text-white text-sm font-medium hover:bg-[#3F5C47] active:scale-[0.98] transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start</span>
                </button>
              )}
            </div>
          </div>
        </article>
      );
    })}
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <FitnessApp />
    </ErrorBoundary>
  );
}
