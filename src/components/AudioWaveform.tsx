import { useEffect, useRef } from 'react';

interface AudioWaveformProps {
  mode: 'idle' | 'listening' | 'speaking' | 'processing';
  analyserNode: AnalyserNode | null;
}

export function AudioWaveform({ mode, analyserNode }: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let phase = 0;
    const barCount = 36;
    const freqData = analyserNode ? new Uint8Array(analyserNode.frequencyBinCount) : null;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const centerY = height / 2;
      const barGap = 4;
      const totalGap = barGap * (barCount - 1);
      const barWidth = Math.max(3, (width - 24 - totalGap) / barCount);
      const startX = (width - (barWidth * barCount + totalGap)) / 2;

      if (mode === 'listening' && analyserNode && freqData) {
        analyserNode.getByteFrequencyData(freqData);
      }

      const strokeColor =
        mode === 'listening'
          ? '#15803d'
          : mode === 'speaking'
            ? '#1e3a8a'
            : mode === 'processing'
              ? '#b45309'
              : '#cbd5e1';

      ctx.fillStyle = strokeColor;

      for (let i = 0; i < barCount; i++) {
        const normPos = i / (barCount - 1);
        const envelope = Math.sin(normPos * Math.PI);
        let amplitude = 4;

        if (mode === 'listening') {
          if (analyserNode && freqData) {
            const binIndex = Math.min(freqData.length - 1, Math.floor((i / barCount) * 48) + 2);
            const level = freqData[binIndex] / 255;
            amplitude = Math.max(6, level * (height - 10) * (0.45 + 0.55 * envelope));
          } else {
            const synth =
              0.42 +
              0.35 * Math.sin(phase * 3.4 + i * 0.55) +
              0.23 * Math.cos(phase * 5.2 - i * 0.35);
            amplitude = Math.max(6, synth * (height - 12) * envelope);
          }
        } else if (mode === 'speaking') {
          const cadence =
            0.38 +
            0.34 * Math.sin(phase * 2.6 + i * 0.42) +
            0.22 * Math.sin(phase * 4.1 - i * 0.65);
          amplitude = Math.max(5, cadence * (height - 14) * envelope);
        } else if (mode === 'processing') {
          const wave = 0.25 + 0.22 * Math.sin(phase * 2.8 + i * 0.35);
          amplitude = Math.max(5, wave * (height - 16) * envelope);
        } else {
          amplitude = 4 + 2 * envelope;
        }

        if (prefersReducedMotion && mode !== 'idle') {
          amplitude = 10 + 18 * envelope;
        }

        const x = startX + i * (barWidth + barGap);
        const y = centerY - amplitude / 2;
        const radius = Math.min(barWidth / 2, amplitude / 2);

        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, amplitude, radius);
        ctx.fill();
      }

      ctx.restore();

      if (!prefersReducedMotion) {
        phase += 0.08;
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [mode, analyserNode]);

  const statusLabel =
    mode === 'listening'
      ? 'Listening to citizen voice'
      : mode === 'speaking'
        ? 'Helpline operator speaking'
        : mode === 'processing'
          ? 'Understanding & routing'
          : 'Line open — press Boliye to speak';

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
      <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5">
        <span>{statusLabel}</span>
        <span className="font-mono tabular-nums text-slate-500">
          {mode === 'listening' ? 'MIC ACTIVE' : mode === 'speaking' ? 'AUDIO OUT' : '16 kHz VOICE'}
        </span>
      </div>
      <canvas
        ref={canvasRef}
        aria-label={statusLabel}
        className="w-full h-14 block"
      />
    </div>
  );
}
