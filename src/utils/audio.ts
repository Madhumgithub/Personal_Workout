let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext})
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function unlockAudio(): void {
  getAudioContext();
}

function playTone(
  frequency: number,
  durationSec: number,
  startOffsetSec = 0,
  volume = 0.14,
  type: OscillatorType = 'sine'
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.04);
  } catch {
    // Gracefully ignore audio errors on restricted devices
  }
}

/** Soft rising interval chime when an exercise starts */
export function playStartChime(): void {
  playTone(523.25, 0.28, 0, 0.13); // C5
  playTone(659.25, 0.36, 0.12, 0.13); // E5
}

/** Gentle countdown pulse for final 3-2-1 seconds */
export function playCountdownTick(): void {
  playTone(440, 0.11, 0, 0.08);
}

/** Distinct double chime for left/right side transition */
export function playSideSwitchChime(): void {
  playTone(587.33, 0.2, 0, 0.12); // D5
  playTone(783.99, 0.28, 0.13, 0.12); // G5
}

/** Calm descending interval tone when transitioning to break/rest */
export function playTransitionChime(): void {
  playTone(587.33, 0.24, 0, 0.11); // D5
  playTone(440, 0.36, 0.14, 0.11); // A4
}

/** Warm triad chord when workout finishes */
export function playCompleteChime(): void {
  playTone(523.25, 0.55, 0, 0.12); // C5
  playTone(659.25, 0.65, 0.14, 0.11); // E5
  playTone(783.99, 0.85, 0.28, 0.12); // G5
  playTone(1046.5, 0.95, 0.42, 0.1); // C6
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function cancelSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

export function speakText(text: string): void {
  if (!isSpeechSupported() || !text.trim()) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.96;
    utterance.pitch = 1.0;
    utterance.volume = 0.92;
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors
  }
}
