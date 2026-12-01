import { useEffect, useRef, useState } from 'react';
import {
  Grid3X3,
  Mic,
  Phone,
  PhoneOff,
  Send,
  Square,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { DTMF_OPTIONS } from '../lib/normalizer.ts';
import type {
  CanonicalGrievanceState,
  ExtendedPortalMeta,
  TranscriptEntry,
} from '../types/gramaVani.ts';
import { AudioWaveform } from './AudioWaveform.tsx';

interface PhoneSimulatorPanelProps {
  callActive: boolean;
  callSeconds: number;
  canonicalState: CanonicalGrievanceState;
  meta: ExtendedPortalMeta;
  transcript: TranscriptEntry[];
  activeCaption: string;
  interimSpeech: string;
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  isDemoRunning: boolean;
  muted: boolean;
  micError: string | null;
  analyserNode: AnalyserNode | null;
  onStartCall: () => void;
  onEndCall: () => void;
  onStartListening: () => void;
  onStopListening: () => void;
  onToggleMute: () => void;
  onReplayCaption: () => void;
  onSubmitManualUtterance: (text: string, confidence?: number) => void;
  onSimulateNoise: () => void;
  onSelectDTMF: (digit: 1 | 2 | 3) => void;
}

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function PhoneSimulatorPanel({
  callActive,
  callSeconds,
  canonicalState,
  meta,
  transcript,
  activeCaption,
  interimSpeech,
  isListening,
  isSpeaking,
  isProcessing,
  isDemoRunning,
  muted,
  micError,
  analyserNode,
  onStartCall,
  onEndCall,
  onStartListening,
  onStopListening,
  onToggleMute,
  onReplayCaption,
  onSubmitManualUtterance,
  onSimulateNoise,
  onSelectDTMF,
}: PhoneSimulatorPanelProps) {
  const [typedInput, setTypedInput] = useState('');
  const [showManualKeypad, setShowManualKeypad] = useState(false);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, interimSpeech]);

  const showKeypad =
    meta.dtmfRescueActive || canonicalState.retryCount >= 3 || showManualKeypad;

  const waveformMode: 'idle' | 'listening' | 'speaking' | 'processing' = isListening
    ? 'listening'
    : isProcessing
      ? 'processing'
      : isSpeaking
        ? 'speaking'
        : 'idle';

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedInput.trim() || !callActive || isProcessing || canonicalState.state === 'SUBMITTED') {
      return;
    }
    onSubmitManualUtterance(typedInput.trim(), 0.94);
    setTypedInput('');
  };

  const isLocked = canonicalState.state === 'SUBMITTED';

  return (
    <section
      aria-label="Citizen Phone Call Simulator"
      className="no-print bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden lg:h-[calc(100vh-148px)] lg:min-h-[680px]"
    >
      {/* Phone Call Top Bar */}
      <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <span>Toll-Free Citizen Helpline</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{canonicalState.callId}</span>
          </div>
          <div className="flex items-baseline gap-3 mt-0.5">
            <h2 className="text-xl font-bold tracking-tight font-mono tabular-nums whitespace-nowrap">
              1800-11-VANI
            </h2>
            <span className="text-sm font-mono tabular-nums text-slate-300">
              {callActive ? formatTimer(callSeconds) : '00:00'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute voice prompts' : 'Mute voice prompts'}
            title={muted ? 'Unmute voice prompts' : 'Mute voice prompts'}
            className="h-10 w-10 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          {callActive ? (
            <button
              type="button"
              onClick={onEndCall}
              className="h-10 px-3.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <PhoneOff className="w-4 h-4" />
              <span>End Call</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartCall}
              className="h-10 px-4 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Phone className="w-4 h-4" />
              <span>Start Call</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Waveform + Large Active Caption */}
      <div className="px-5 pt-4 pb-3 border-b border-slate-200 space-y-3 bg-white">
        <AudioWaveform mode={waveformMode} analyserNode={analyserNode} />

        {/* Large 20px+ Accessible Active Prompt Caption */}
        <div className="bg-blue-950/[0.04] border border-blue-950/15 rounded-xl p-4">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-blue-950">
              Grama-Vani Helpline Operator · {canonicalState.language}
            </span>
            <button
              type="button"
              onClick={onReplayCaption}
              disabled={!activeCaption}
              className="text-xs font-semibold text-blue-900 hover:text-blue-950 disabled:opacity-40 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Replay Voice</span>
            </button>
          </div>
          <p className="text-[21px] sm:text-[22px] leading-snug font-semibold text-slate-950">
            {activeCaption || 'Press "Start Call" or select a demo scenario above to connect to 1800-11-VANI.'}
          </p>
        </div>

        {/* DTMF / Keypad Rescue UI (auto-activates on Retry 3 or manual toggle) */}
        {showKeypad && callActive && !isLocked && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-amber-950">
                  Keypad Rescue Mode (DTMF Fallback)
                </p>
                <p className="text-xs text-amber-900">
                  {canonicalState.retryCount >= 3
                    ? 'Background noise detected 3 times. Tap a large button below to choose your issue:'
                    : 'Tap any voice-labeled button if background noise makes speaking difficult:'}
                </p>
              </div>
              {canonicalState.retryCount < 3 && (
                <button
                  type="button"
                  onClick={() => setShowManualKeypad(false)}
                  className="text-xs font-semibold text-amber-900 underline whitespace-nowrap"
                >
                  Hide
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {DTMF_OPTIONS.map((opt) => (
                <button
                  key={opt.digit}
                  type="button"
                  onClick={() => onSelectDTMF(opt.digit)}
                  disabled={isProcessing}
                  className="w-full min-h-[56px] px-4 py-3 rounded-xl bg-white border-2 border-amber-700 hover:bg-amber-100 text-left flex items-center justify-between gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
                >
                  <span className="text-[20px] font-bold text-slate-950">
                    {opt.localLabel[canonicalState.language]}
                  </span>
                  <span className="font-mono text-sm font-semibold text-amber-900 shrink-0">
                    KEY {opt.digit}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Scrolling High-Contrast Transcript (>= 20px body text) */}
      <div
        aria-live="polite"
        className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-slate-50/70"
      >
        {transcript.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-[20px] font-semibold text-slate-700">
              Call transcript will appear here
            </p>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Start a voice call in Hindi, Kannada, or Marathi — or launch one of the simulated scenarios in the top bar.
            </p>
          </div>
        ) : (
          transcript.map((entry) => {
            const isCitizen = entry.speaker === 'citizen';
            const isSystem = entry.speaker === 'system';

            if (isSystem) {
              return (
                <div
                  key={entry.id}
                  className="text-xs font-medium text-slate-500 text-center py-1 border-y border-slate-200/80"
                >
                  {entry.text}
                </div>
              );
            }

            return (
              <div
                key={entry.id}
                className={`flex flex-col ${isCitizen ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1 px-1">
                  <span className="font-semibold text-slate-700">
                    {isCitizen ? 'Citizen Caller' : 'Grama-Vani'}
                  </span>
                  {typeof entry.confidence === 'number' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono tabular-nums ${
                          entry.confidence < 0.65 ? 'text-red-700 font-semibold' : 'text-slate-600'
                        }`}
                      >
                        {Math.round(entry.confidence * 100)}% ASR clarity
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{entry.timestamp}</span>
                </div>

                <div
                  className={`max-w-[92%] rounded-2xl px-4 py-3 border ${
                    isCitizen
                      ? entry.isNoiseRejection
                        ? 'bg-red-50 border-red-300 text-red-950'
                        : 'bg-green-50 border-green-200 text-slate-950'
                      : 'bg-white border-slate-200 text-slate-950'
                  }`}
                >
                  <p className="text-[20px] leading-relaxed font-medium break-words">
                    {entry.text}
                  </p>

                  {entry.normalizations && entry.normalizations.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-slate-200/80 text-xs text-slate-600 space-y-0.5">
                      {entry.normalizations.map((hit, idx) => (
                        <div key={`${entry.id}-norm-${idx}`} className="font-mono">
                          Normalized: &ldquo;{hit.rawPhrase}&rdquo; → {hit.normalizedValue}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {interimSpeech && (
          <div className="flex flex-col items-end">
            <div className="text-xs text-green-800 font-medium mb-1 px-1">
              Citizen Caller · Hearing live speech...
            </div>
            <div className="max-w-[92%] rounded-2xl px-4 py-3 border border-dashed border-green-500 bg-green-50/60 text-slate-900">
              <p className="text-[20px] leading-relaxed">{interimSpeech}</p>
            </div>
          </div>
        )}

        <div ref={transcriptEndRef} />
      </div>

      {/* High-Contrast Accessible Push-to-Talk & Utility Controls */}
      <div className="p-4 bg-white border-t border-slate-200 space-y-3">
        {micError && (
          <p className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {micError}
          </p>
        )}

        {/* Primary Big Accessible Boliye (Speak) & Rukiye (Stop) Controls */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onStartListening}
            disabled={!callActive || isListening || isProcessing || isDemoRunning || isLocked}
            className="min-h-[62px] px-4 py-3 rounded-xl bg-green-700 hover:bg-green-800 disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-lg inline-flex items-center justify-center gap-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800 whitespace-nowrap"
          >
            <Mic className="w-6 h-6 shrink-0" />
            <span>Boliye (Speak)</span>
          </button>

          <button
            type="button"
            onClick={onStopListening}
            disabled={!isListening}
            className="min-h-[62px] px-4 py-3 rounded-xl bg-red-700 hover:bg-red-800 disabled:bg-slate-100 disabled:text-slate-400 disabled:border disabled:border-slate-200 text-white font-bold text-lg inline-flex items-center justify-center gap-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 whitespace-nowrap"
          >
            <Square className="w-5 h-5 fill-current shrink-0" />
            <span>Rukiye (Stop)</span>
          </button>
        </div>

        {/* Keyboard Shortcut + Silent Room Text Input + Noise/Keypad Test Actions */}
        <form onSubmit={handleManualSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={typedInput}
            onChange={(e) => setTypedInput(e.target.value)}
            disabled={!callActive || isProcessing || isDemoRunning || isLocked}
            placeholder={
              isLocked
                ? 'Grievance submitted — click Reset Call for a new caller'
                : 'Type Hindi/Hinglish/Kannada/Marathi speech (or press Spacebar to speak)...'
            }
            aria-label="Type spoken citizen utterance"
            className="flex-1 min-w-0 h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-900 disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={!typedInput.trim() || !callActive || isProcessing || isDemoRunning || isLocked}
            aria-label="Send utterance"
            className="h-10 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Shortcut: Press Spacebar to start / stop Push-to-Talk</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSimulateNoise}
              disabled={!callActive || isProcessing || isDemoRunning || isLocked}
              className="font-semibold text-slate-700 hover:text-red-700 disabled:opacity-40 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Waves className="w-3.5 h-3.5" />
              <span>Test Noise ({canonicalState.retryCount}/3)</span>
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setShowManualKeypad((prev) => !prev)}
              disabled={!callActive || isLocked}
              className="font-semibold text-slate-700 hover:text-blue-900 disabled:opacity-40 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>{showKeypad ? 'Keypad Active' : 'Keypad Rescue'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
