import {
  GREETING_PROMPTS,
  processTurnDeterministic,
} from '../lib/normalizer.ts';
import type {
  CanonicalGrievanceState,
  DemoScenario,
  ExtendedPortalMeta,
  SupportedLanguage,
  TurnRequestPayload,
  TurnResponsePayload,
  VoiceCapabilities,
} from '../types/gramaVani.ts';

export const LANGUAGE_OPTIONS: { code: SupportedLanguage; label: string; nativeLabel: string }[] = [
  { code: 'hi-IN', label: 'Hindi', nativeLabel: 'हिन्दी (hi-IN)' },
  { code: 'kn-IN', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ (kn-IN)' },
  { code: 'mr-IN', label: 'Marathi', nativeLabel: 'मराठी (mr-IN)' },
];

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'scenario-a',
    shortTitle: 'Scenario A: Stalled Widow Pension',
    description: 'Hindi/Hinglish full flow — Sunita Devi (Rampur, Varanasi) -> GV-2026-8841',
    language: 'hi-IN',
    callId: 'CALL-9042',
    steps: [
      {
        label: 'Caller describes stalled widow pension',
        utterance:
          'Meri vidhwa pension pichhle chaar mahine se nahi aayi hai, block office ke chakkar laga kar thak gayi hoon.',
        confidence: 0.94,
        delayMs: 1400,
      },
      {
        label: 'Caller provides village & district',
        utterance: 'Gaon Rampur, zila Varanasi.',
        confidence: 0.96,
        delayMs: 1300,
      },
      {
        label: 'Caller provides name & mobile number',
        utterance: 'Mera naam Sunita Devi hai, mobile number 9876543210.',
        confidence: 0.95,
        delayMs: 1400,
      },
      {
        label: 'Caller confirms readback',
        utterance: 'Haan, bhej dijiye.',
        confidence: 0.97,
        delayMs: 1500,
      },
    ],
  },
  {
    id: 'scenario-b',
    shortTitle: 'Scenario B: Noisy Background + Correction',
    description: 'High noise retry + Broken Transformer phonetic drift + Village correction loop',
    language: 'hi-IN',
    callId: 'CALL-9184',
    steps: [
      {
        label: 'High background traffic noise (low ASR confidence)',
        utterance: '...khhrr... bijli... shor...',
        confidence: 0.38,
        delayMs: 1200,
      },
      {
        label: 'Caller speaks clearly with regional Hinglish phrasing',
        utterance: 'Hamaare gaon ka bijli khamba aur transformer paanch din se jal gaya hai, light bilkul nahi hai.',
        confidence: 0.91,
        delayMs: 1500,
      },
      {
        label: 'ASR initially captures wrong village name',
        utterance: 'Gaon Sitapur, zila Prayagraj.',
        confidence: 0.89,
        delayMs: 1300,
      },
      {
        label: 'Caller speaks mixed spoken phone digits',
        utterance: 'Mera naam Mohan Lal hai, mobile number nau aath saat chhah paanch chaar teen do ek shunya.',
        confidence: 0.92,
        delayMs: 1500,
      },
      {
        label: 'Caller catches error during readback',
        utterance: 'Nahi, galat hai.',
        confidence: 0.95,
        delayMs: 1400,
      },
      {
        label: 'Caller specifies village slot to fix',
        utterance: 'Gaon ka naam galat likha gaya hai.',
        confidence: 0.94,
        delayMs: 1300,
      },
      {
        label: 'Caller provides corrected village',
        utterance: 'Gaon Mirzapur, zila Prayagraj.',
        confidence: 0.96,
        delayMs: 1400,
      },
      {
        label: 'Caller confirms updated readback',
        utterance: 'Haan, ab bilkul sahi hai, bhej dijiye.',
        confidence: 0.97,
        delayMs: 1500,
      },
    ],
  },
  {
    id: 'scenario-c',
    shortTitle: 'Scenario C: RTI for PM-KISAN Installment',
    description: 'Right to Information (RTI Act 2005) filing for missing Rs. 2000 PM-KISAN kist',
    language: 'hi-IN',
    callId: 'CALL-9307',
    steps: [
      {
        label: 'Caller requests RTI for missing PM-KISAN installment',
        utterance:
          'Mujhe RTI jaankari chahiye, meri kisan samman 2000 rupaye wali kist teen mahine se khate mein nahi aayi hai.',
        confidence: 0.93,
        delayMs: 1500,
      },
      {
        label: 'Caller provides village & district',
        utterance: 'Gaon Sultanpur, zila Lucknow.',
        confidence: 0.95,
        delayMs: 1300,
      },
      {
        label: 'Caller provides name & spoken mobile digits',
        utterance: 'Mera naam Ramesh Yadav hai, mobile number ninety-eight seventy-six fifty-four thirty-two twenty-one.',
        confidence: 0.92,
        delayMs: 1500,
      },
      {
        label: 'Caller confirms RTI readback',
        utterance: 'Haan, jama kar dijiye.',
        confidence: 0.97,
        delayMs: 1500,
      },
    ],
  },
];

export function createInitialCanonicalState(
  language: SupportedLanguage = 'hi-IN',
  callId?: string
): CanonicalGrievanceState {
  const randomCallNum = Math.floor(1000 + Math.random() * 8999);
  return {
    callId: callId || `CALL-${randomCallNum}`,
    state: 'GREETING',
    language,
    grievanceType: 'CPGRAMS',
    department: null,
    applicantName: null,
    village: null,
    district: null,
    contactNumber: null,
    issueSummary: null,
    retryCount: 0,
    trackingId: null,
  };
}

export function createInitialPortalMeta(): ExtendedPortalMeta {
  return {
    departmentLocal: null,
    ministry: null,
    category: null,
    urgency: 'Standard',
    issueSummaryHindi: null,
    registrationNumber: null,
    rtiInformationSought: null,
    rtiInformationSoughtHindi: null,
    submittedAt: null,
    correctionTarget: null,
    dtmfRescueActive: false,
    normalizations: [],
    lastUpdatedFields: [],
    nluEngine: 'Local Deterministic',
  };
}

export function getGreetingPrompt(language: SupportedLanguage): string {
  return GREETING_PROMPTS[language];
}

export async function fetchVoiceCapabilities(): Promise<VoiceCapabilities> {
  try {
    const res = await fetch('/api/voice/capabilities');
    if (!res.ok) throw new Error('Failed to fetch capabilities');
    return (await res.json()) as VoiceCapabilities;
  } catch {
    return {
      geminiConfigured: false,
      sarvamConfigured: false,
      openaiConfigured: false,
    };
  }
}

/**
 * Modular turn processor: calls server-side /api/voice/process-turn (Gemini / OpenAI)
 * and transparently falls back to the local zero-config deterministic extractor if unavailable.
 */
export async function processVoiceTurn(
  payload: TurnRequestPayload
): Promise<TurnResponsePayload> {
  try {
    const res = await fetch('/api/voice/process-turn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as TurnResponsePayload;
  } catch {
    return processTurnDeterministic(
      payload.transcript,
      payload.confidence,
      payload.canonicalState,
      payload.meta,
      payload.dtmfChoice
    );
  }
}

/**
 * Plays authentic DTMF dual-tone keypad audio using Web Audio API.
 */
export function playDTMFTone(digit: 1 | 2 | 3): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    // Standard ITU-T DTMF frequencies for row 1 (697 Hz) and cols 1,2,3 (1209, 1336, 1477 Hz)
    const highFreqs: Record<1 | 2 | 3, number> = { 1: 1209, 2: 1336, 3: 1477 };
    osc1.frequency.value = 697;
    osc2.frequency.value = highFreqs[digit];

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.19);
    osc2.stop(ctx.currentTime + 0.19);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 300);
  } catch {
    // Ignore audio context restrictions
  }
}

let activeAudioEl: HTMLAudioElement | null = null;

export function stopSpeaking(): void {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Speaks agent prompt aloud: tries Sarvam AI bulbul:v3 endpoint first (when configured on server),
 * with automatic zero-config fallback to browser window.speechSynthesis Hindi/Kannada/Marathi/Indian-English voice.
 */
export async function speakAgentPrompt(
  text: string,
  language: SupportedLanguage,
  muted: boolean,
  onStart?: () => void,
  onEnd?: () => void
): Promise<void> {
  stopSpeaking();
  if (muted || !text.trim()) {
    onEnd?.();
    return;
  }

  // Attempt Sarvam AI server proxy if configured
  try {
    const res = await fetch('/api/voice/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language }),
    });
    if (res.ok) {
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string; fallback?: string };
      if (data.audioBase64) {
        return new Promise((resolve) => {
          const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
          activeAudioEl = audio;
          audio.onplay = () => onStart?.();
          audio.onended = () => {
            activeAudioEl = null;
            onEnd?.();
            resolve();
          };
          audio.onerror = () => {
            activeAudioEl = null;
            speakWithBrowserSynthesis(text, language, onStart, onEnd).then(resolve);
          };
          audio.play().catch(() => {
            activeAudioEl = null;
            speakWithBrowserSynthesis(text, language, onStart, onEnd).then(resolve);
          });
        });
      }
    }
  } catch {
    // Fall through cleanly to browser synthesis
  }

  return speakWithBrowserSynthesis(text, language, onStart, onEnd);
}

function speakWithBrowserSynthesis(
  text: string,
  language: SupportedLanguage,
  onStart?: () => void,
  onEnd?: () => void
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      resolve();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.96;
    utterance.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = language.split('-')[0].toLowerCase();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase() === language.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
      voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      onEnd?.();
      resolve();
    };

    utterance.onstart = () => onStart?.();
    utterance.onend = done;
    utterance.onerror = done;

    // Safety timeout in case a headless/muted browser never fires onend
    const estimatedMs = Math.max(1800, Math.min(9500, text.length * 75));
    const timer = window.setTimeout(done, estimatedMs);

    utterance.onend = () => {
      window.clearTimeout(timer);
      done();
    };
    utterance.onerror = () => {
      window.clearTimeout(timer);
      done();
    };

    window.speechSynthesis.speak(utterance);
  });
}

export interface SpeechRecognitionController {
  supported: boolean;
  start: () => void;
  stop: () => void;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: {
        transcript: string;
        confidence: number;
      };
    };
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

/**
 * Browser Web Speech API wrapper configured for Hindi (hi-IN), Kannada (kn-IN), or Marathi (mr-IN).
 */
export function createSpeechRecognizer(options: {
  language: SupportedLanguage;
  onInterim: (text: string) => void;
  onFinal: (transcript: string, confidence: number) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): SpeechRecognitionController {
  const win = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

  if (!RecognitionCtor) {
    return {
      supported: false,
      start: () => {
        options.onError('Browser speech recognition is unavailable here. Use the text input or Demo Scenarios below.');
        options.onEnd();
      },
      stop: () => {},
    };
  }

  const recognition = new RecognitionCtor();
  recognition.lang = options.language;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';
  let finalConfidence = 0.88;
  let emitted = false;

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      if (res.isFinal) {
        finalTranscript += res[0].transcript + ' ';
        if (typeof res[0].confidence === 'number' && res[0].confidence > 0) {
          finalConfidence = res[0].confidence;
        }
      } else {
        interim += res[0].transcript;
      }
    }
    if (interim) {
      options.onInterim(interim);
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'no-speech') {
      emitted = true;
      options.onFinal('', 0.25);
      return;
    }
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      options.onError('Microphone permission denied. You can still type utterances or run Demo Scenarios.');
      return;
    }
    options.onError(`Speech capture paused (${event.error}). Try speaking again or typing below.`);
  };

  recognition.onend = () => {
    if (!emitted && finalTranscript.trim()) {
      emitted = true;
      options.onFinal(finalTranscript.trim(), finalConfidence);
    }
    options.onEnd();
  };

  return {
    supported: true,
    start: () => {
      finalTranscript = '';
      emitted = false;
      try {
        recognition.start();
      } catch {
        options.onEnd();
      }
    },
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // Ignore already stopped
      }
    },
  };
}
