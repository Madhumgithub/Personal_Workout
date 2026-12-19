import React, {useState} from 'react';
import {Mic, Volume2, Smartphone, Trash2} from 'lucide-react';
import {AppSettings} from '../types/fitness';
import {
  isSpeechSupported,
  playStartChime,
  speakText,
  unlockAudio,
} from '../utils/audio';
import {PWAInstallButton} from './PWAInstallButton';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetAllData,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const speechOk = isSpeechSupported();

  const handleTestSound = () => {
    unlockAudio();
    playStartChime();
  };

  const handleTestVoice = () => {
    speakText('Chair squats, 12 repetitions. Move at your own calm pace.');
  };

  return (
    <div className="max-w-3xl space-y-6 pb-24 md:pb-12">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1E2821]">
          Settings
        </h1>
        <p className="mt-1.5 text-base text-[#536357]">
          Tune sounds, voice cues, and comfortable pacing for your evening
          routine.
        </p>
      </div>

      {/* Audio & Voice */}
      <section className="rounded-3xl bg-white border border-[#E0E7DD] divide-y divide-[#EDF2EB]">
        <div className="px-6 py-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-[#1E2821]">
              Sound chimes
            </h2>
            <p className="text-sm text-[#536357] mt-0.5">
              Gentle start, countdown, side-switch, and finish tones.
            </p>
          </div>
          <ToggleSwitch
            checked={settings.soundEnabled}
            onChange={(checked) => onUpdateSettings({soundEnabled: checked})}
            label="Toggle sound chimes"
          />
        </div>

        <div className="px-6 py-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-[#1E2821]">
              Voice announcements
            </h2>
            <p className="text-sm text-[#536357] mt-0.5">
              {speechOk
                ? 'Spoken exercise names, side switches, and transitions.'
                : 'Voice synthesis is not available on this browser.'}
            </p>
          </div>
          <ToggleSwitch
            checked={settings.voiceEnabled}
            onChange={(checked) => onUpdateSettings({voiceEnabled: checked})}
            label="Toggle voice announcements"
          />
        </div>

        <div className="px-6 py-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleTestSound}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#EEF3EC] text-[#28362B] text-sm font-medium hover:bg-[#E1EAE0] transition cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Test sound</span>
          </button>
          <button
            type="button"
            onClick={handleTestVoice}
            disabled={!speechOk}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#EEF3EC] text-[#28362B] text-sm font-medium hover:bg-[#E1EAE0] disabled:opacity-45 transition cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            <span>Test voice</span>
          </button>
        </div>
      </section>

      {/* Timer & Pacing */}
      <section className="rounded-3xl bg-white border border-[#E0E7DD] divide-y divide-[#EDF2EB]">
        <StepperRow
          title="Transition between exercises"
          description="Countdown showing the next exercise before it starts."
          valueLabel={`${settings.transitionSeconds}s`}
          onDec={() =>
            onUpdateSettings({
              transitionSeconds: Math.max(3, settings.transitionSeconds - 1),
            })
          }
          onInc={() =>
            onUpdateSettings({
              transitionSeconds: Math.min(15, settings.transitionSeconds + 1),
            })
          }
        />

        <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1E2821]">
              Side-switch transition
            </h2>
            <p className="text-sm text-[#536357] mt-0.5">
              Brief pause between left and right sides.
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[#EEF3EC]">
            {([1, 1.5, 2] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onUpdateSettings({sideTransitionSeconds: sec})}
                className={`min-h-[38px] px-3.5 rounded-lg text-sm font-medium tabular-nums transition cursor-pointer ${
                  settings.sideTransitionSeconds === sec
                    ? 'bg-white text-[#1E2821] shadow-xs'
                    : 'text-[#536357]'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        <StepperRow
          title="Rest between sets"
          description="Recovery time when an exercise has 2 sets."
          valueLabel={`${settings.restBetweenSetsSeconds}s`}
          onDec={() =>
            onUpdateSettings({
              restBetweenSetsSeconds: Math.max(
                5,
                settings.restBetweenSetsSeconds - 5
              ),
            })
          }
          onInc={() =>
            onUpdateSettings({
              restBetweenSetsSeconds: Math.min(
                90,
                settings.restBetweenSetsSeconds + 5
              ),
            })
          }
        />

        <StepperRow
          title="Comfortable rep pace"
          description="Interval time allocated per repetition."
          valueLabel={`${settings.secondsPerRep}s / rep`}
          onDec={() =>
            onUpdateSettings({
              secondsPerRep: Math.max(2, settings.secondsPerRep - 0.5),
            })
          }
          onInc={() =>
            onUpdateSettings({
              secondsPerRep: Math.min(6, settings.secondsPerRep + 0.5),
            })
          }
        />

        <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1E2821]">
              Abdominal bracing hold
            </h2>
            <p className="text-sm text-[#536357] mt-0.5">
              Hold duration on Friday (3–5 seconds recommended).
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[#EEF3EC]">
            {[3, 4, 5].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onUpdateSettings({braceHoldSeconds: sec})}
                className={`min-h-[38px] px-3.5 rounded-lg text-sm font-medium tabular-nums transition cursor-pointer ${
                  settings.braceHoldSeconds === sec
                    ? 'bg-white text-[#1E2821] shadow-xs'
                    : 'text-[#536357]'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1E2821]">
              Saturday walking duration
            </h2>
            <p className="text-sm text-[#536357] mt-0.5">
              Choose 15 or 20 minutes for your weekend walk.
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[#EEF3EC]">
            {([15, 20] as const).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onUpdateSettings({saturdayWalkMinutes: mins})}
                className={`min-h-[38px] px-3.5 rounded-lg text-sm font-medium tabular-nums transition cursor-pointer ${
                  settings.saturdayWalkMinutes === mins
                    ? 'bg-white text-[#1E2821] shadow-xs'
                    : 'text-[#536357]'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Screen Wake & Install */}
      <section className="rounded-3xl bg-white border border-[#E0E7DD] divide-y divide-[#EDF2EB]">
        <div className="px-6 py-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-[#1E2821]">
              Keep screen awake
            </h2>
            <p className="text-sm text-[#536357] mt-0.5">
              Prevents your phone display from sleeping during active timers
              where supported.
            </p>
          </div>
          <ToggleSwitch
            checked={settings.keepScreenAwake}
            onChange={(checked) =>
              onUpdateSettings({keepScreenAwake: checked})
            }
            label="Keep screen awake during workouts"
          />
        </div>

        <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Smartphone className="w-5 h-5 text-[#4E6F57] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-display text-base font-semibold text-[#1E2821]">
                Install for offline use
              </h2>
              <p className="text-sm text-[#536357] mt-0.5">
                Add My Daily Fitness to your home screen. All timers, voice
                cues, and saved progress work offline.
              </p>
            </div>
          </div>
          <PWAInstallButton variant="card" />
        </div>
      </section>

      {/* Local Data Reset */}
      <section className="rounded-3xl bg-white border border-[#E0E7DD] px-6 py-5">
        {!confirmReset ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#1E2821]">
                Clear local data
              </h2>
              <p className="text-sm text-[#536357] mt-0.5">
                Remove saved workout completions and body measurements from this
                browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#DFC9C6] text-[#7A3F38] text-sm font-medium hover:bg-[#F9EFEF] transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset data</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#7A3F38] font-medium">
              Delete all saved workout history and measurements?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="min-h-[42px] px-4 rounded-xl bg-[#8F4A42] text-white text-sm font-medium hover:bg-[#7A3F38] transition cursor-pointer"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] px-4 rounded-xl border border-[#D4DDD1] text-[#2F3F33] text-sm font-medium hover:bg-[#F0F5EE] transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
      checked ? 'bg-[#4E6F57]' : 'bg-[#D2DCD0]'
    }`}
  >
    <span
      className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

interface StepperRowProps {
  title: string;
  description: string;
  valueLabel: string;
  onDec: () => void;
  onInc: () => void;
}

const StepperRow: React.FC<StepperRowProps> = ({
  title,
  description,
  valueLabel,
  onDec,
  onInc,
}) => (
  <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-4">
    <div className="min-w-0">
      <h2 className="font-display text-base font-semibold text-[#1E2821]">
        {title}
      </h2>
      <p className="text-sm text-[#536357] mt-0.5">{description}</p>
    </div>
    <div className="inline-flex items-center gap-2 shrink-0">
      <button
        type="button"
        onClick={onDec}
        className="w-10 h-10 rounded-xl bg-[#EEF3EC] text-[#1E2821] text-lg font-medium hover:bg-[#DFE8DD] transition cursor-pointer"
        aria-label={`Decrease ${title}`}
      >
        −
      </button>
      <span className="min-w-[68px] text-center text-sm font-medium text-[#1E2821] tabular-nums">
        {valueLabel}
      </span>
      <button
        type="button"
        onClick={onInc}
        className="w-10 h-10 rounded-xl bg-[#EEF3EC] text-[#1E2821] text-lg font-medium hover:bg-[#DFE8DD] transition cursor-pointer"
        aria-label={`Increase ${title}`}
      >
        +
      </button>
    </div>
  </div>
);
