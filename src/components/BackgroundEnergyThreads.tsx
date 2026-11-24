import React, { useEffect, useRef } from 'react';

interface Stream {
  x: number;
  y: number;
  speed: number;
  length: number;
  alpha: number;
  baseAlpha: number;
  width: number;
  color: string;
  glowColor: string;
  pulseTimer: number;
}

export const BackgroundEnergyThreads: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initStreams();
    };

    window.addEventListener('resize', handleResize);

    const colors = [
      { stroke: '#a855f7', glow: 'rgba(168, 85, 247, 0.7)' },
      { stroke: '#c084fc', glow: 'rgba(192, 132, 252, 0.6)' },
      { stroke: '#7e22ce', glow: 'rgba(126, 34, 206, 0.8)' },
      { stroke: '#9333ea', glow: 'rgba(147, 51, 234, 0.7)' },
    ];

    let streams: Stream[] = [];

    const initStreams = () => {
      streams = [];
      const count = Math.floor(width / 38); // Evenly distributed columns
      for (let i = 0; i < count; i++) {
        const colScheme = colors[Math.floor(Math.random() * colors.length)];
        streams.push({
          x: i * 38 + (Math.random() * 20 - 10),
          y: Math.random() * height,
          speed: 1.2 + Math.random() * 2.4,
          length: 60 + Math.random() * 140,
          alpha: 0.15 + Math.random() * 0.4,
          baseAlpha: 0.15 + Math.random() * 0.35,
          width: Math.random() > 0.8 ? 1.5 : 0.9,
          color: colScheme.stroke,
          glowColor: colScheme.glow,
          pulseTimer: Math.random() * Math.PI * 2,
        });
      }
    };

    initStreams();

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw faint baseline vertical threads
      for (const s of streams) {
        // Base wire
        ctx.beginPath();
        ctx.moveTo(s.x, 0);
        ctx.lineTo(s.x, height);
        ctx.strokeStyle = 'rgba(126, 34, 206, 0.05)';
        ctx.lineWidth = 0.5;
        ctx.stroke();

        // Pulsing light traveling down the thread
        s.pulseTimer += 0.03;
        const currentAlpha = s.baseAlpha * (0.6 + 0.4 * Math.sin(s.pulseTimer));

        // Create gradient for descending pulse
        const grad = ctx.createLinearGradient(s.x, s.y - s.length, s.x, s.y);
        grad.addColorStop(0, 'rgba(126, 34, 206, 0)');
        grad.addColorStop(0.7, s.color);
        grad.addColorStop(1, '#ffffff');

        // Draw glowing light pulse
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - s.length);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = s.width;
        ctx.globalAlpha = currentAlpha;
        ctx.shadowColor = s.glowColor;
        ctx.shadowBlur = 8;
        ctx.stroke();

        // Bright spark at head of descending pulse
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.width + 0.8, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#d8b4fe';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();

        // Advance pulse down
        s.y += s.speed;
        if (s.y - s.length > height) {
          s.y = -20;
          s.speed = 1.2 + Math.random() * 2.4;
          s.length = 60 + Math.random() * 140;
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Background radial technical dot pattern */}
      <div className="absolute inset-0 tech-grid-pattern opacity-60" />
      
      {/* Animated purple energy threads canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Subtle radial ambient vignettes for cyber tech depth */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-900/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-950/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-900/5 rounded-full blur-[120px] pointer-events-none" />
    </div>
  );
};
