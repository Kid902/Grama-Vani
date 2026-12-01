import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Square } from 'lucide-react';
import { GovernmentPortalPanel } from './components/GovernmentPortalPanel.tsx';
import { PhoneSimulatorPanel } from './components/PhoneSimulatorPanel.tsx';
import { DTMF_OPTIONS } from './lib/normalizer.ts';
import {
  createInitialCanonicalState,
  createInitialPortalMeta,
  createSpeechRecognizer,
  DEMO_SCENARIOS,
  fetchVoiceCapabilities,
  getGreetingPrompt,
  LANGUAGE_OPTIONS,
  playDTMFTone,
  processVoiceTurn,
  speakAgentPrompt,
  stopSpeaking,
  type SpeechRecognitionController,
} from './services/voicePipeline.ts';
import type {
  CanonicalGrievanceState,
  DemoScenario,
  ExtendedPortalMeta,
  SupportedLanguage,
  TranscriptEntry,
} from './types/gramaVani.ts';

function formatClockNow(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [language, setLanguage] = useState<SupportedLanguage>('hi-IN');
  const [canonicalState, setCanonicalState] = useState<CanonicalGrievanceState>(() =>
    createInitialCanonicalState('hi-IN', 'CALL-9042')
  );
  const [portalMeta, setPortalMeta] = useState<ExtendedPortalMeta>(() =>
    createInitialPortalMeta()
  );

  const [callActive, setCallActive] = useState(true);
  const [callSeconds, setCallSeconds] = useState(0);
  const [activeCaption, setActiveCaption] = useState<string>(() =>
    getGreetingPrompt('hi-IN')
  );
  const [transcript, setTranscript] = useState<TranscriptEntry[]>(() => [
    {
      id: makeId('agent'),
      speaker: 'agent',
      text: getGreetingPrompt('hi-IN'),
      timestamp: formatClockNow(),
      stateAtTurn: 'GREETING',
    },
  ]);

  const [interimSpeech, setInterimSpeech] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [muted, setMuted] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [activeDemoId, setActiveDemoId] = useState<DemoScenario['id'] | null>(null);
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);

  // Refs for clean async turn orchestration & demo cancellation
  const canonicalRef = useRef(canonicalState);
  const metaRef = useRef(portalMeta);
  const mutedRef = useRef(muted);
  const demoRunIdRef = useRef(0);
  const recognizerRef = useRef<SpeechRecognitionController | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    canonicalRef.current = canonicalState;
  }, [canonicalState]);

  useEffect(() => {
    metaRef.current = portalMeta;
  }, [portalMeta]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Check backend capabilities on mount (Gemini / Sarvam / Local Deterministic)
  useEffect(() => {
    fetchVoiceCapabilities().then((caps) => {
      if (caps.geminiConfigured) {
        setPortalMeta((prev) => ({ ...prev, nluEngine: 'Gemini AI' }));
      }
    });
  }, []);

  // Active call duration timer
  useEffect(() => {
    if (!callActive || canonicalState.state === 'SUBMITTED') return;
    const interval = window.setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [callActive, canonicalState.state]);

  // Cleanup mic stream & TTS on unmount
  const teardownAudioStream = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAnalyserNode(null);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognizerRef.current?.stop();
      teardownAudioStream();
    };
  }, [teardownAudioStream]);

  const speakPrompt = useCallback(
    async (text: string, lang: SupportedLanguage) => {
      setActiveCaption(text);
      await speakAgentPrompt(
        text,
        lang,
        mutedRef.current,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
    },
    []
  );

  const handleTurn = useCallback(
    async (
      utterance: string,
      confidence: number,
      dtmfChoice?: 1 | 2 | 3,
      overrideState?: { canonical: CanonicalGrievanceState; meta: ExtendedPortalMeta }
    ): Promise<{ canonical: CanonicalGrievanceState; meta: ExtendedPortalMeta } | null> => {
      const currentCanonical = overrideState?.canonical ?? canonicalRef.current;
      const currentMeta = overrideState?.meta ?? metaRef.current;

      setIsProcessing(true);
      setMicError(null);

      const citizenText =
        dtmfChoice
          ? DTMF_OPTIONS.find((o) => o.digit === dtmfChoice)?.spokenUtterance[
              currentCanonical.language
            ] || `Keypad ${dtmfChoice}`
          : utterance.trim() || '(Inaudible / High Background Noise)';

      const citizenEntryId = makeId('citizen');
      setTranscript((prev) => [
        ...prev,
        {
          id: citizenEntryId,
          speaker: 'citizen',
          text: citizenText,
          timestamp: formatClockNow(),
          confidence,
          stateAtTurn: currentCanonical.state,
          isNoiseRejection: !dtmfChoice && (confidence < 0.65 || !utterance.trim()),
        },
      ]);

      try {
        const result = await processVoiceTurn({
          transcript: utterance,
          confidence,
          canonicalState: currentCanonical,
          meta: currentMeta,
          dtmfChoice,
        });

        // Attach normalization audit hits to the citizen's transcript turn
        if (result.normalizedHits.length > 0) {
          setTranscript((prev) =>
            prev.map((item) =>
              item.id === citizenEntryId
                ? { ...item, normalizations: result.normalizedHits }
                : item
            )
          );
        }

        canonicalRef.current = result.canonicalState;
        metaRef.current = result.meta;
        setCanonicalState(result.canonicalState);
        setPortalMeta(result.meta);

        setTranscript((prev) => [
          ...prev,
          {
            id: makeId('agent'),
            speaker: 'agent',
            text: result.agentReply,
            timestamp: formatClockNow(),
            stateAtTurn: result.canonicalState.state,
          },
        ]);

        setIsProcessing(false);
        await speakPrompt(result.agentReply, result.canonicalState.language);

        return { canonical: result.canonicalState, meta: result.meta };
      } catch {
        setIsProcessing(false);
        setMicError('Could not process that voice turn. Please try speaking again.');
        return null;
      }
    },
    [speakPrompt]
  );

  const stopListening = useCallback(() => {
    recognizerRef.current?.stop();
    recognizerRef.current = null;
    teardownAudioStream();
    setIsListening(false);
    setInterimSpeech('');
  }, [teardownAudioStream]);

  const startListening = useCallback(async () => {
    if (!callActive || isListening || isProcessing || activeDemoId !== null) return;
    if (canonicalRef.current.state === 'SUBMITTED') return;

    stopSpeaking();
    setIsSpeaking(false);
    setMicError(null);
    setInterimSpeech('');

    // Start live Web Audio analyser for real-time mic waveform if available
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;
          source.connect(analyser);
          audioContextRef.current = ctx;
          setAnalyserNode(analyser);
        }
      }
    } catch {
      // Waveform gracefully falls back to synthetic live listening animation
    }

    const controller = createSpeechRecognizer({
      language: canonicalRef.current.language,
      onInterim: (text) => setInterimSpeech(text),
      onFinal: (finalText, conf) => {
        setInterimSpeech('');
        teardownAudioStream();
        setIsListening(false);
        handleTurn(finalText, conf);
      },
      onError: (msg) => {
        setMicError(msg);
        teardownAudioStream();
        setIsListening(false);
        setInterimSpeech('');
      },
      onEnd: () => {
        teardownAudioStream();
        setIsListening(false);
        setInterimSpeech('');
      },
    });

    recognizerRef.current = controller;
    if (controller.supported) {
      setIsListening(true);
      controller.start();
    } else {
      teardownAudioStream();
      controller.start();
    }
  }, [activeDemoId, callActive, handleTurn, isListening, isProcessing, teardownAudioStream]);

  // Spacebar Push-to-Talk accessibility shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'BUTTON' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      if (isListening) {
        stopListening();
      } else {
        startListening();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isListening, startListening, stopListening]);

  const resetCall = useCallback(
    (targetLang: SupportedLanguage = language, speakGreetingNow = false, customCallId?: string) => {
      demoRunIdRef.current += 1;
      setActiveDemoId(null);
      stopListening();
      stopSpeaking();
      setIsSpeaking(false);
      setIsProcessing(false);
      setMicError(null);

      const freshCanonical = createInitialCanonicalState(targetLang, customCallId);
      const freshMeta = createInitialPortalMeta();
      const greeting = getGreetingPrompt(targetLang);

      canonicalRef.current = freshCanonical;
      metaRef.current = freshMeta;
      setCanonicalState(freshCanonical);
      setPortalMeta(freshMeta);
      setCallActive(true);
      setCallSeconds(0);
      setActiveCaption(greeting);
      setTranscript([
        {
          id: makeId('agent'),
          speaker: 'agent',
          text: greeting,
          timestamp: formatClockNow(),
          stateAtTurn: 'GREETING',
        },
      ]);

      if (speakGreetingNow) {
        speakPrompt(greeting, targetLang);
      }

      return { canonical: freshCanonical, meta: freshMeta, greeting };
    },
    [language, speakPrompt, stopListening]
  );

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    resetCall(nextLang, false);
  };

  const handleStartCall = () => {
    resetCall(language, true);
  };

  const handleEndCall = () => {
    demoRunIdRef.current += 1;
    setActiveDemoId(null);
    stopListening();
    stopSpeaking();
    setIsSpeaking(false);
    setCallActive(false);
    setTranscript((prev) => [
      ...prev,
      {
        id: makeId('sys'),
        speaker: 'system',
        text: `Call disconnected at ${formatClockNow()}`,
        timestamp: formatClockNow(),
        stateAtTurn: canonicalRef.current.state,
      },
    ]);
  };

  const handleSimulateNoise = () => {
    if (!callActive || isProcessing || activeDemoId !== null) return;
    handleTurn('...background tractor & traffic noise...', 0.34);
  };

  const handleSelectDTMF = (digit: 1 | 2 | 3) => {
    if (!callActive || isProcessing) return;
    playDTMFTone(digit);
    handleTurn('', 1.0, digit);
  };

  const stopDemoPlayback = () => {
    demoRunIdRef.current += 1;
    setActiveDemoId(null);
    stopSpeaking();
    setIsSpeaking(false);
  };

  const runDemoScenario = async (scenario: DemoScenario) => {
    const runId = demoRunIdRef.current + 1;
    demoRunIdRef.current = runId;

    setLanguage(scenario.language);
    stopListening();
    stopSpeaking();
    setIsSpeaking(false);
    setIsProcessing(false);
    setMicError(null);
    setActiveDemoId(scenario.id);

    const freshCanonical = createInitialCanonicalState(scenario.language, scenario.callId);
    const freshMeta = createInitialPortalMeta();
    const greeting = getGreetingPrompt(scenario.language);

    canonicalRef.current = freshCanonical;
    metaRef.current = freshMeta;
    setCanonicalState(freshCanonical);
    setPortalMeta(freshMeta);
    setCallActive(true);
    setCallSeconds(0);
    setActiveCaption(greeting);
    setTranscript([
      {
        id: makeId('sys'),
        speaker: 'system',
        text: `Simulating ${scenario.shortTitle}`,
        timestamp: formatClockNow(),
        stateAtTurn: 'GREETING',
      },
      {
        id: makeId('agent'),
        speaker: 'agent',
        text: greeting,
        timestamp: formatClockNow(),
        stateAtTurn: 'GREETING',
      },
    ]);

    await speakPrompt(greeting, scenario.language);
    if (demoRunIdRef.current !== runId) return;

    let runningState = { canonical: freshCanonical, meta: freshMeta };

    for (const step of scenario.steps) {
      await new Promise((resolve) => window.setTimeout(resolve, step.delayMs ?? 1200));
      if (demoRunIdRef.current !== runId) return;

      const updated = await handleTurn(step.utterance, step.confidence, undefined, runningState);
      if (!updated || demoRunIdRef.current !== runId) return;
      runningState = updated;
    }

    if (demoRunIdRef.current === runId) {
      setActiveDemoId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Subtle Tricolor Top Hairline */}
      <div className="no-print h-1 w-full bg-gradient-to-r from-orange-600 via-slate-100 to-green-700" />

      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="text-xl font-extrabold tracking-tight text-blue-950 font-display whitespace-nowrap shrink-0">
          Grama-Vani
        </div>

        {/* Zone 2: Language Selector (Hindi default, Kannada, Marathi) */}
        <nav
          aria-label="Language selection"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
        >
          {LANGUAGE_OPTIONS.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleLanguageChange(lang.code)}
              aria-pressed={language === lang.code}
              className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                language === lang.code
                  ? 'bg-white text-blue-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lang.nativeLabel}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Header Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => resetCall(language, false)}
            className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Call</span>
          </button>
        </div>
      </header>

      {/* Subtle Judge / Demo Voice Scenario Simulator Bar */}
      <div className="no-print bg-slate-100/80 border-b border-slate-200 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 whitespace-nowrap mr-1">
            Simulate Voice Scenarios:
          </span>

          {DEMO_SCENARIOS.map((scenario) => {
            const isRunningThis = activeDemoId === scenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => runDemoScenario(scenario)}
                title={scenario.description}
                className={`h-8 px-3 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 ${
                  isRunningThis
                    ? 'bg-blue-900 border-blue-900 text-white'
                    : 'bg-white border-slate-300 text-slate-800 hover:border-blue-900 hover:text-blue-950'
                }`}
              >
                <Play className="w-3 h-3 fill-current shrink-0" />
                <span>{scenario.shortTitle}</span>
              </button>
            );
          })}
        </div>

        {activeDemoId && (
          <button
            type="button"
            onClick={stopDemoPlayback}
            className="h-8 px-3 rounded-md bg-red-700 hover:bg-red-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Square className="w-3 h-3 fill-current" />
            <span>Stop Demo</span>
          </button>
        )}
      </div>

      {/* Main Two-Column Split-Screen Workspace */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Panel: Citizen Phone Call Simulator (1800-11-VANI) */}
          <div className="lg:col-span-5">
            <PhoneSimulatorPanel
              callActive={callActive}
              callSeconds={callSeconds}
              canonicalState={canonicalState}
              meta={portalMeta}
              transcript={transcript}
              activeCaption={activeCaption}
              interimSpeech={interimSpeech}
              isListening={isListening}
              isSpeaking={isSpeaking}
              isProcessing={isProcessing}
              isDemoRunning={activeDemoId !== null}
              muted={muted}
              micError={micError}
              analyserNode={analyserNode}
              onStartCall={handleStartCall}
              onEndCall={handleEndCall}
              onStartListening={startListening}
              onStopListening={stopListening}
              onToggleMute={() => {
                setMuted((prev) => {
                  const next = !prev;
                  if (next) {
                    stopSpeaking();
                    setIsSpeaking(false);
                  }
                  return next;
                });
              }}
              onReplayCaption={() => speakPrompt(activeCaption, canonicalState.language)}
              onSubmitManualUtterance={(text, conf) => handleTurn(text, conf ?? 0.94)}
              onSimulateNoise={handleSimulateNoise}
              onSelectDTMF={handleSelectDTMF}
            />
          </div>

          {/* Right Panel: Live Government Portal & Audit Inspector */}
          <div className="lg:col-span-7">
            <GovernmentPortalPanel
              canonicalState={canonicalState}
              meta={portalMeta}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
