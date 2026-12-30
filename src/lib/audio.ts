// Vietnamese & English Web Speech API + gentle Web Audio API sound effects

let audioCtx: AudioContext | null = null;
const SOUND_PREF_KEY = 'be_hoc_vui_sound_enabled';

export function getSoundEnabled(): boolean {
  try {
    const val = localStorage.getItem(SOUND_PREF_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_PREF_KEY, String(enabled));
  } catch {
    // ignore
  }
  if (!enabled) {
    stopSpeech();
  }
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function getVoiceForLang(targetLang: 'vi-VN' | 'en-US'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const prefix = targetLang.slice(0, 2).toLowerCase();
  const exact = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
  if (exact) return exact;

  return voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ?? null;
}

export function speakText(
  text: string,
  options?: { lang?: 'vi-VN' | 'en-US'; rate?: number; pitch?: number; force?: boolean }
): void {
  if (!options?.force && !getSoundEnabled()) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (!text.trim()) return;

  const lang = options?.lang ?? 'vi-VN';

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = options?.rate ?? (lang === 'en-US' ? 0.9 : 0.92);
    utterance.pitch = options?.pitch ?? 1.04;

    const voice = getVoiceForLang(lang);
    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Web Speech API unavailable in this environment
  }
}

export function speakVietnamese(
  text: string,
  options?: { rate?: number; pitch?: number; force?: boolean }
): void {
  speakText(text, { ...options, lang: 'vi-VN' });
}

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.14,
  type: OscillatorType = 'triangle'
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startOffset + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playTapSound(): void {
  if (!getSoundEnabled()) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  playTone(ctx, 520, 0, 0.07, 0.06, 'sine');
}

export function playCorrectSound(): void {
  if (!getSoundEnabled()) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.18, 0.13, 'triangle'); // C5
  playTone(ctx, 659.25, 0.1, 0.18, 0.13, 'triangle'); // E5
  playTone(ctx, 783.99, 0.2, 0.3, 0.15, 'triangle'); // G5
}

export function playWrongSound(): void {
  if (!getSoundEnabled()) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  playTone(ctx, 330, 0, 0.16, 0.1, 'sine'); // E4
  playTone(ctx, 277.18, 0.12, 0.24, 0.1, 'sine'); // C#4
}

export function playFanfareSound(): void {
  if (!getSoundEnabled()) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.16, 0.13, 'triangle'); // C5
  playTone(ctx, 659.25, 0.12, 0.16, 0.13, 'triangle'); // E5
  playTone(ctx, 783.99, 0.24, 0.16, 0.13, 'triangle'); // G5
  playTone(ctx, 1046.5, 0.38, 0.48, 0.16, 'triangle'); // C6
}

export function playUnlockSound(): void {
  if (!getSoundEnabled()) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  playTone(ctx, 587.33, 0, 0.14, 0.12, 'triangle');
  playTone(ctx, 880, 0.1, 0.18, 0.12, 'triangle');
  playTone(ctx, 1174.66, 0.2, 0.35, 0.14, 'triangle');
}
