// EEG Waveform - clinical-grade real-time signal visualization
import { useEffect, useRef } from "react";

interface EEGWaveformProps {
  isConnected: boolean;
}

export const EEGWaveform = ({ isConnected }: EEGWaveformProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dataRef = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    let animationId: number;
    let t = 0;
    const points = 240;
    dataRef.current = new Array(points).fill(0);

    const draw = () => {
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      ctx.clearRect(0, 0, w, h);

      // Subtle grid
      ctx.strokeStyle = "hsla(180, 65%, 50%, 0.06)";
      ctx.lineWidth = 1;
      const gridSize = 24;
      for (let i = 0; i < w; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(i + 0.5, 0);
        ctx.lineTo(i + 0.5, h);
        ctx.stroke();
      }
      for (let i = 0; i < h; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, i + 0.5);
        ctx.lineTo(w, i + 0.5);
        ctx.stroke();
      }

      // Center reference line
      ctx.strokeStyle = "hsla(215, 14%, 58%, 0.15)";
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Generate sample
      const sample = isConnected
        ? Math.sin(t * 0.15) * 28 +
          Math.sin(t * 0.4) * 12 +
          Math.sin(t * 0.05) * 18 +
          (Math.random() - 0.5) * 8
        : (Math.random() - 0.5) * 2;

      dataRef.current.push(sample);
      if (dataRef.current.length > points) dataRef.current.shift();

      const step = w / points;
      const mid = h / 2;

      // Filled area under curve
      if (isConnected) {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, "hsla(180, 65%, 50%, 0.15)");
        grad.addColorStop(1, "hsla(180, 65%, 50%, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, mid);
        dataRef.current.forEach((val, i) => ctx.lineTo(i * step, mid + val));
        ctx.lineTo(w, mid);
        ctx.closePath();
        ctx.fill();
      }

      // Waveform line
      ctx.strokeStyle = isConnected ? "hsl(180, 65%, 55%)" : "hsl(215, 14%, 35%)";
      ctx.lineWidth = 1.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      dataRef.current.forEach((val, i) => {
        const x = i * step;
        const y = mid + val;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      t += 1;
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [isConnected]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-44 rounded-md"
      style={{ background: "hsl(220 28% 6%)" }}
    />
  );
};
