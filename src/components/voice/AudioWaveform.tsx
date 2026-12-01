import { useEffect, useRef } from 'react';

interface AudioWaveformProps {
  active: boolean;
  analyser?: AnalyserNode | null;
  levelFallback?: number;
  reducedMotion?: boolean;
  label?: string;
}

export function AudioWaveform({
  active,
  analyser = null,
  levelFallback = 0,
  reducedMotion = false,
  label = 'Audio waveform activity',
}: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const barCount = 28;
    const freqData = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--accent-primary')
          .trim() || '#059669';
      const muted =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--border-hairline')
          .trim() || '#CBD5E1';

      if (analyser && freqData && active && !reducedMotion) {
        analyser.getByteFrequencyData(freqData);
      }

      const gap = 4;
      const barWidth = Math.max(3, Math.floor((width - gap * (barCount - 1)) / barCount));
      const totalWidth = barCount * barWidth + (barCount - 1) * gap;
      const startX = Math.max(0, Math.floor((width - totalWidth) / 2));

      for (let i = 0; i < barCount; i++) {
        let ratio = 0.14;
        if (active) {
          if (reducedMotion) {
            ratio = i % 2 === 0 ? 0.45 : 0.28;
          } else if (analyser && freqData && freqData.length > 0) {
            const idx = Math.min(
              freqData.length - 1,
              Math.floor((i / barCount) * Math.min(freqData.length, 48))
            );
            ratio = Math.max(0.14, freqData[idx] / 255);
          } else {
            const centerBias = 1 - Math.abs(i - barCount / 2) / (barCount / 2);
            const wave = 0.5 + 0.5 * Math.sin(Date.now() / 130 + i * 0.55);
            ratio = Math.max(0.16, Math.min(0.95, 0.18 + levelFallback * centerBias * (0.45 + wave * 0.55)));
          }
        }

        const barHeight = Math.max(4, Math.round(height * ratio));
        const x = startX + i * (barWidth + gap);
        const y = Math.floor((height - barHeight) / 2);

        ctx.fillStyle = active ? accent : muted;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      if (active && !reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [active, analyser, levelFallback, reducedMotion]);

  return (
    <div className="flex items-center justify-center w-full" aria-label={label}>
      <canvas
        ref={canvasRef}
        width={308}
        height={40}
        className="w-full max-w-[308px] h-10"
      />
    </div>
  );
}
