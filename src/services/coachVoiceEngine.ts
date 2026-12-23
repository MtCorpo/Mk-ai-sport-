// Male AI Coach Voice Engine (Server Gemini TTS 'Charon'/'Fenrir' + Deep Male Browser SpeechSynthesis fallback)

export interface SpeakCoachOptions {
  muted?: boolean;
  voice?: 'Charon' | 'Fenrir';
  preferServerTts?: boolean;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onAmplitude?: (amplitude: number) => void;
}

let activeAudioEl: HTMLAudioElement | null = null;
let activeBlobUrl: string | null = null;
let activeAbortController: AbortController | null = null;
let amplitudeTimerId: number | null = null;
let currentlySpeaking = false;

function clearAmplitudeTimer() {
  if (amplitudeTimerId !== null) {
    window.clearInterval(amplitudeTimerId);
    amplitudeTimerId = null;
  }
}

function startCadenceAmplitude(onAmplitude?: (amp: number) => void) {
  clearAmplitudeTimer();
  if (!onAmplitude) return;
  let tick = 0;
  amplitudeTimerId = window.setInterval(() => {
    tick += 1;
    // Natural speech-like modulation 0.25 .. 0.98
    const wave =
      0.52 +
      0.28 * Math.sin(tick * 0.95) +
      0.16 * Math.cos(tick * 1.73) +
      (tick % 7 === 0 ? -0.18 : 0.06);
    onAmplitude(Math.max(0.18, Math.min(1, wave)));
  }, 85);
}

export function stopCoachSpeech(): void {
  clearAmplitudeTimer();
  currentlySpeaking = false;

  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // ignore
    }
    activeAbortController = null;
  }

  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.src = '';
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }

  if (activeBlobUrl) {
    try {
      URL.revokeObjectURL(activeBlobUrl);
    } catch {
      // ignore
    }
    activeBlobUrl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function isCoachSpeaking(): boolean {
  return currentlySpeaking;
}

function pickMalePolishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;

  const maleRegex = /(adam|marek|krzysztof|pawe[łl]|piotr|tomasz|jacek|lukasz|łukasz|michal|michał|marcin|daniel|male|man|męski|meski)/i;
  const femaleRegex = /(paulina|zosia|agnieszka|ewa|kasia|maja|anna|female|woman|żeński|zenski)/i;

  const plVoices = voices.filter(v => v.lang.toLowerCase().startsWith('pl'));
  const explicitMalePl = plVoices.find(v => maleRegex.test(v.name) && !femaleRegex.test(v.name));
  if (explicitMalePl) return explicitMalePl;

  const nonFemalePl = plVoices.find(v => !femaleRegex.test(v.name));
  if (nonFemalePl) return nonFemalePl;

  if (plVoices.length > 0) return plVoices[0];

  const anyMale = voices.find(v => maleRegex.test(v.name) && !femaleRegex.test(v.name));
  return anyMale || null;
}

function speakWithBrowserMaleVoice(
  text: string,
  options: SpeakCoachOptions
): Promise<void> {
  return new Promise(resolve => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      options.onEnd?.();
      resolve();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'pl-PL';
      const chosen = pickMalePolishVoice();
      if (chosen) {
        utter.voice = chosen;
      }
      // Deep masculine pitch & confident pacing
      utter.pitch = 0.78;
      utter.rate = options.rate ?? 1.03;
      utter.volume = 1.0;

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearAmplitudeTimer();
        currentlySpeaking = false;
        options.onAmplitude?.(0);
        options.onEnd?.();
        resolve();
      };

      utter.onstart = () => {
        currentlySpeaking = true;
        options.onStart?.();
        startCadenceAmplitude(options.onAmplitude);
      };
      utter.onend = finish;
      utter.onerror = finish;

      window.speechSynthesis.speak(utter);

      // Safety watchdog in case browser hangs synthesis callback
      const maxDurationMs = Math.max(4000, Math.min(22000, text.length * 105));
      window.setTimeout(finish, maxDurationMs);
    } catch {
      currentlySpeaking = false;
      options.onAmplitude?.(0);
      options.onEnd?.();
      resolve();
    }
  });
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'audio/wav' });
}

export async function speakCoachMale(
  rawText: string,
  options: SpeakCoachOptions = {}
): Promise<void> {
  const text = (rawText || '').trim();
  if (!text || options.muted) {
    options.onEnd?.();
    return;
  }

  stopCoachSpeech();
  const controller = new AbortController();
  activeAbortController = controller;

  if (options.preferServerTts !== false) {
    try {
      const res = await fetch('/api/ai/coach-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice: options.voice || 'Charon'
        }),
        signal: controller.signal
      });

      if (controller.signal.aborted) return;

      if (res.ok) {
        const data = await res.json();
        if (data?.success && typeof data?.audioBase64 === 'string' && data.audioBase64.length > 0) {
          const blob = base64ToBlob(data.audioBase64, data.mimeType || 'audio/wav');
          const url = URL.createObjectURL(blob);
          activeBlobUrl = url;

          await new Promise<void>(resolve => {
            const audio = new Audio(url);
            activeAudioEl = audio;
            let done = false;

            const cleanup = () => {
              if (done) return;
              done = true;
              clearAmplitudeTimer();
              currentlySpeaking = false;
              options.onAmplitude?.(0);
              if (activeBlobUrl === url) {
                URL.revokeObjectURL(url);
                activeBlobUrl = null;
              }
              if (activeAudioEl === audio) {
                activeAudioEl = null;
              }
              options.onEnd?.();
              resolve();
            };

            audio.onplay = () => {
              currentlySpeaking = true;
              options.onStart?.();
              startCadenceAmplitude(options.onAmplitude);
            };
            audio.onended = cleanup;
            audio.onerror = cleanup;

            void audio.play().catch(async () => {
              // Autoplay blocked or codec fallback -> browser male voice
              cleanup();
              await speakWithBrowserMaleVoice(text, options);
              resolve();
            });
          });
          return;
        }
      }
    } catch {
      if (controller.signal.aborted) return;
      // Seamless fallback to deep male browser voice
    }
  }

  if (controller.signal.aborted) return;
  await speakWithBrowserMaleVoice(text, options);
}
