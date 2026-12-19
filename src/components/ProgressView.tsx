import React, {useMemo, useState} from 'react';
import {Check, Trash2} from 'lucide-react';
import {
  CompletedWorkout,
  DayId,
  MeasurementEntry,
} from '../types/fitness';
import {WORKOUT_DAYS} from '../data/workouts';
import {getLocalDateKey, getLocalWeekKey} from '../utils/storage';

interface ProgressViewProps {
  completions: CompletedWorkout[];
  measurements: MeasurementEntry[];
  onAddMeasurement: (entry: MeasurementEntry) => void;
  onDeleteMeasurement: (id: string) => void;
  onSelectDay: (dayId: DayId) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  completions,
  measurements,
  onAddMeasurement,
  onDeleteMeasurement,
  onSelectDay,
}) => {
  const currentWeekKey = getLocalWeekKey();
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [waist, setWaist] = useState('');
  const [abdomen, setAbdomen] = useState('');
  const [hips, setHips] = useState('');
  const [thighs, setThighs] = useState('');
  const [arms, setArms] = useState('');
  const [formMessage, setFormMessage] = useState<string | null>(null);

  const thisWeekCompletions = useMemo(
    () => completions.filter((c) => c.weekKey === currentWeekKey),
    [completions, currentWeekKey]
  );

  const completedDayIds = useMemo(
    () => new Set(thisWeekCompletions.map((c) => c.dayId)),
    [thisWeekCompletions]
  );

  const totalMinutesThisWeek = useMemo(
    () =>
      Math.round(
        thisWeekCompletions.reduce((sum, c) => sum + c.durationSec, 0) / 60
      ),
    [thisWeekCompletions]
  );

  const recentHistory = useMemo(
    () =>
      [...completions]
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
        .slice(0, 10),
    [completions]
  );

  const sortedMeasurements = useMemo(
    () =>
      [...measurements].sort((a, b) =>
        b.recordedAt.localeCompare(a.recordedAt)
      ),
    [measurements]
  );

  const parseField = (raw: string): number | undefined => {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num <= 0 || num > 300) return undefined;
    return Math.round(num * 10) / 10;
  };

  const handleSaveMeasurements = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseField(waist);
    const ab = parseField(abdomen);
    const h = parseField(hips);
    const th = parseField(thighs);
    const ar = parseField(arms);

    if (
      w === undefined &&
      ab === undefined &&
      h === undefined &&
      th === undefined &&
      ar === undefined
    ) {
      setFormMessage('Enter at least one measurement to save.');
      return;
    }

    onAddMeasurement({
      id: `m-${Date.now()}`,
      dateKey: getLocalDateKey(),
      recordedAt: new Date().toISOString(),
      unit,
      waist: w,
      abdomen: ab,
      hips: h,
      thighs: th,
      arms: ar,
    });

    setWaist('');
    setAbdomen('');
    setHips('');
    setThighs('');
    setArms('');
    setFormMessage('Measurements saved locally.');
    window.setTimeout(() => setFormMessage(null), 3000);
  };

  const latest = sortedMeasurements[0];
  const previous = sortedMeasurements[1];

  const getDelta = (
    key: 'waist' | 'abdomen' | 'hips' | 'thighs' | 'arms'
  ): string | null => {
    if (!latest || !previous || latest.unit !== previous.unit) return null;
    const a = latest[key];
    const b = previous[key];
    if (a === undefined || b === undefined) return null;
    const diff = Math.round((a - b) * 10) / 10;
    if (diff === 0) return 'no change';
    return `${diff > 0 ? '+' : ''}${diff} ${latest.unit}`;
  };

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      <section>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1E2821]">
          Weekly progress
        </h1>
        <p className="mt-1.5 text-base text-[#536357]">
          Consistent evening movement tracked privately on this device.
        </p>

        {/* Summary KPI row */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-[#E0E7DD] p-5">
            <p className="text-xs font-medium text-[#536357]">This week</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[#1E2821] tabular-nums">
              {completedDayIds.size}
              <span className="text-lg font-normal text-[#6F7F73]"> / 7</span>
            </p>
            <p className="mt-1 text-xs text-[#5A6B5E]">days completed</p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E0E7DD] p-5">
            <p className="text-xs font-medium text-[#536357]">Active time</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[#1E2821] tabular-nums">
              {totalMinutesThisWeek}
              <span className="text-lg font-normal text-[#6F7F73]"> min</span>
            </p>
            <p className="mt-1 text-xs text-[#5A6B5E]">this week</p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E0E7DD] p-5">
            <p className="text-xs font-medium text-[#536357]">Total sessions</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[#1E2821] tabular-nums">
              {completions.length}
            </p>
            <p className="mt-1 text-xs text-[#5A6B5E]">saved locally</p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E0E7DD] p-5">
            <p className="text-xs font-medium text-[#536357]">Body check-ins</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[#1E2821] tabular-nums">
              {measurements.length}
            </p>
            <p className="mt-1 text-xs text-[#5A6B5E]">measurement logs</p>
          </div>
        </div>
      </section>

      {/* Weekly checklist */}
      <section className="rounded-3xl bg-white border border-[#E0E7DD] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#EDF2EB]">
          <h2 className="font-display text-lg font-semibold text-[#1E2821]">
            This week’s routine
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 divide-y sm:divide-y-0 sm:divide-x divide-[#EDF2EB]">
          {WORKOUT_DAYS.map((day) => {
            const done = completedDayIds.has(day.id);
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => onSelectDay(day.id)}
                className="p-4 flex flex-col items-center text-center hover:bg-[#F3F7F2] transition cursor-pointer"
              >
                <span className="text-xs font-medium text-[#536357]">
                  {day.shortLabel}
                </span>
                <span
                  className={`mt-2.5 w-10 h-10 rounded-full flex items-center justify-center transition ${
                    done
                      ? 'bg-[#4E6F57] text-white'
                      : 'bg-[#EEF3EC] text-[#6B7A6F]'
                  }`}
                >
                  {done ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span className="text-xs font-medium">—</span>
                  )}
                </span>
                <span className="mt-2.5 text-xs font-medium text-[#1E2821] leading-snug">
                  {day.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Body measurements tracker */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveMeasurements}
          className="lg:col-span-5 rounded-3xl bg-white border border-[#E0E7DD] p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1E2821]">
                Log measurements
              </h2>
              <p className="text-xs text-[#536357] mt-0.5">
                Track any fields you like.
              </p>
            </div>
            <div
              className="inline-flex p-1 rounded-xl bg-[#EEF3EC]"
              role="group"
              aria-label="Measurement unit"
            >
              {(['cm', 'in'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition cursor-pointer ${
                    unit === u
                      ? 'bg-white text-[#1E2821] shadow-xs'
                      : 'text-[#536357]'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <MeasurementField label="Waist" value={waist} onChange={setWaist} unit={unit} />
            <MeasurementField label="Abdomen" value={abdomen} onChange={setAbdomen} unit={unit} />
            <MeasurementField label="Hips" value={hips} onChange={setHips} unit={unit} />
            <MeasurementField label="Thighs" value={thighs} onChange={setThighs} unit={unit} />
            <MeasurementField label="Arms" value={arms} onChange={setArms} unit={unit} className="col-span-2 sm:col-span-1" />
          </div>

          {formMessage && (
            <p className="text-xs font-medium text-[#3F5C47]">{formMessage}</p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-2xl bg-[#4E6F57] text-white text-sm font-medium hover:bg-[#3F5C47] active:scale-[0.98] transition cursor-pointer"
          >
            Save measurements
          </button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          {/* Latest snapshot */}
          {latest && (
            <div className="rounded-3xl bg-[#EBF2E9] border border-[#DCE6D8] p-6">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-[#1E2821]">
                  Latest check-in
                </h2>
                <span className="text-xs text-[#536357] tabular-nums">
                  {latest.dateKey}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-4 tabular-nums">
                {(['waist', 'abdomen', 'hips', 'thighs', 'arms'] as const).map(
                  (key) => {
                    const delta = getDelta(key);
                    return (
                      <div key={key}>
                        <p className="text-xs text-[#536357] capitalize">
                          {key}
                        </p>
                        <p className="mt-1 font-display text-xl font-semibold text-[#1E2821]">
                          {latest[key] !== undefined
                            ? `${latest[key]}`
                            : '—'}
                          {latest[key] !== undefined && (
                            <span className="text-xs font-normal text-[#536357] ml-0.5">
                              {latest.unit}
                            </span>
                          )}
                        </p>
                        {delta && (
                          <p className="text-[11px] text-[#4E6F57] mt-0.5">
                            {delta}
                          </p>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* Measurement log history */}
          <div className="rounded-3xl bg-white border border-[#E0E7DD] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EDF2EB]">
              <h2 className="font-display text-base font-semibold text-[#1E2821]">
                Measurement history
              </h2>
            </div>
            {sortedMeasurements.length === 0 ? (
              <p className="px-6 py-8 text-sm text-[#5A6B5E]">
                No measurements logged yet. Record your first check-in to track
                gradual progress over time.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-[#5A6B5E] border-b border-[#EDF2EB]">
                    <tr>
                      <th className="py-3 pl-6 pr-3 font-medium">Date</th>
                      <th className="py-3 px-2 font-medium">Waist</th>
                      <th className="py-3 px-2 font-medium">Abd.</th>
                      <th className="py-3 px-2 font-medium">Hips</th>
                      <th className="py-3 px-2 font-medium">Thighs</th>
                      <th className="py-3 px-2 font-medium">Arms</th>
                      <th className="py-3 pr-4 pl-2 font-medium" aria-label="Remove"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF2EB] tabular-nums">
                    {sortedMeasurements.map((m) => (
                      <tr key={m.id} className="text-[#2C3A30]">
                        <td className="py-3 pl-6 pr-3 whitespace-nowrap text-xs text-[#536357]">
                          {m.dateKey}
                        </td>
                        <td className="py-3 px-2">{m.waist ?? '—'}</td>
                        <td className="py-3 px-2">{m.abdomen ?? '—'}</td>
                        <td className="py-3 px-2">{m.hips ?? '—'}</td>
                        <td className="py-3 px-2">{m.thighs ?? '—'}</td>
                        <td className="py-3 px-2">
                          {m.arms !== undefined ? `${m.arms} ${m.unit}` : '—'}
                        </td>
                        <td className="py-2 pr-4 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteMeasurement(m.id)}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#748277] hover:bg-[#F3ECEA] hover:text-[#7E433B] transition cursor-pointer"
                            aria-label="Delete measurement entry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent completed workouts */}
          <div className="rounded-3xl bg-white border border-[#E0E7DD] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EDF2EB]">
              <h2 className="font-display text-base font-semibold text-[#1E2821]">
                Recent sessions
              </h2>
            </div>
            {recentHistory.length === 0 ? (
              <p className="px-6 py-8 text-sm text-[#5A6B5E]">
                Completed workouts will appear here automatically after each
                session.
              </p>
            ) : (
              <ul className="divide-y divide-[#EDF2EB]">
                {recentHistory.map((item) => (
                  <li
                    key={item.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1E2821] truncate">
                        {item.dayName} · {item.title}
                      </p>
                      <p className="text-xs text-[#5A6B5E] tabular-nums">
                        {item.dateKey}
                        {item.exercisesCompleted > 0
                          ? ` · ${item.exercisesCompleted} exercises`
                          : ' · Recovery logged'}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#4E6F57] tabular-nums whitespace-nowrap">
                      {item.durationSec > 0
                        ? `~${Math.max(1, Math.round(item.durationSec / 60))} min`
                        : 'Done'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

interface MeasurementFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit: 'cm' | 'in';
  className?: string;
}

const MeasurementField: React.FC<MeasurementFieldProps> = ({
  label,
  value,
  onChange,
  unit,
  className = '',
}) => (
  <label className={`block ${className}`}>
    <span className="block text-xs font-medium text-[#4A594E] mb-1.5">
      {label} ({unit})
    </span>
    <input
      type="number"
      step="0.1"
      min="0"
      max="300"
      inputMode="decimal"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="0.0"
      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F8F5] border border-[#DCE5D9] text-sm text-[#1E2821] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#4E6F57]/35 focus:border-[#4E6F57]"
    />
  </label>
);
