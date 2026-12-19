import {
  AppSettings,
  CompletedWorkout,
  DayId,
  MeasurementEntry,
} from '../types/fitness';
import {DAY_BY_ID, getTodayDayId} from '../data/workouts';

const STORAGE_KEYS = {
  settings: 'mdf_settings_v1',
  completions: 'mdf_completions_v1',
  measurements: 'mdf_measurements_v1',
  lastDay: 'mdf_last_day_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  voiceEnabled: true,
  transitionSeconds: 5,
  sideTransitionSeconds: 1.5,
  restBetweenSetsSeconds: 20,
  secondsPerRep: 3,
  braceHoldSeconds: 5,
  saturdayWalkMinutes: 15,
  keepScreenAwake: true,
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** ISO week key (Monday start), e.g., "2026-W51" */
export function getLocalWeekKey(date: Date = new Date()): string {
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayNum = (target.getDay() + 6) % 7; // Mon = 0, Sun = 6
  target.setDate(target.getDate() - dayNum + 3);
  const firstThursday = new Date(target.getFullYear(), 0, 4);
  const firstDayNum = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() - firstDayNum + 3);
  const weekNo =
    1 +
    Math.round(
      (target.getTime() - firstThursday.getTime()) / (7 * 24 * 60 * 60 * 1000)
    );
  return `${target.getFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSettings(): AppSettings {
  try {
    const parsed = safeParse<Partial<AppSettings>>(
      localStorage.getItem(STORAGE_KEYS.settings),
      {}
    );
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      transitionSeconds: clampNum(parsed.transitionSeconds, 3, 15, 5),
      sideTransitionSeconds: clampNum(parsed.sideTransitionSeconds, 1, 2, 1.5),
      restBetweenSetsSeconds: clampNum(parsed.restBetweenSetsSeconds, 5, 90, 20),
      secondsPerRep: clampNum(parsed.secondsPerRep, 2, 6, 3),
      braceHoldSeconds: clampNum(parsed.braceHoldSeconds, 3, 5, 5),
      saturdayWalkMinutes: parsed.saturdayWalkMinutes === 20 ? 20 : 15,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  } catch {
    // Storage quota or restricted context
  }
}

export function loadCompletions(): CompletedWorkout[] {
  try {
    const items = safeParse<CompletedWorkout[]>(
      localStorage.getItem(STORAGE_KEYS.completions),
      []
    );
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function saveCompletions(items: CompletedWorkout[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.completions, JSON.stringify(items));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function loadMeasurements(): MeasurementEntry[] {
  try {
    const items = safeParse<MeasurementEntry[]>(
      localStorage.getItem(STORAGE_KEYS.measurements),
      []
    );
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function saveMeasurements(items: MeasurementEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.measurements, JSON.stringify(items));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function loadLastSelectedDay(): DayId {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.lastDay) as DayId | null;
    if (saved && saved in DAY_BY_ID) {
      return saved;
    }
  } catch {
    // Fallback below
  }
  return getTodayDayId();
}

export function saveLastSelectedDay(dayId: DayId): void {
  try {
    localStorage.setItem(STORAGE_KEYS.lastDay, dayId);
  } catch {
    // Ignore storage errors gracefully
  }
}

function clampNum(
  val: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatMinutesApprox(totalSeconds: number): string {
  const mins = Math.max(1, Math.round(totalSeconds / 60));
  return `~${mins} min`;
}
