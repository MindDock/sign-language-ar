import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';

// Ambient floating particles around the screen edges (AR decoration)
export function HandCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const showEffects = useStore((s) => s.showEffects);
  const mpReady = useStore((s) => s.mpReady);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      hue: number;
      life: number;
    }[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let time = 0;

    const animate = () => {
      const ctx = canvas.getContext('2d')!;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      time += 0.016;

      if (!showEffects) {
        animRef.current = requestAnimationFrame(animate);
        return;
      }

      // Spawn ambient particles along edges
      if (Math.random() < 0.15) {
        const side = Math.floor(Math.random() * 4);
        let x = 0, y = 0;
        switch (side) {
          case 0: x = Math.random() * w; y = 0; break;
          case 1: x = w; y = Math.random() * h; break;
          case 2: x = Math.random() * w; y = h; break;
          case 3: x = 0; y = Math.random() * h; break;
        }
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 20,
          vy: (Math.random() - 0.5) * 20,
          size: 1 + Math.random() * 2,
          hue: (time * 30 + Math.random() * 60) % 360,
          life: 1,
        });
      }

      // Limit particles
      while (particles.length > 80) particles.shift();

      // Update and draw
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * 0.016;
        p.y += p.vy * 0.016;
        p.life -= 0.004;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const alpha = p.life * 0.3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, ${alpha})`;
        ctx.fill();
      }

      // Draw scan line effect
      if (mpReady) {
        const scanY = ((time * 0.3) % 1) * h;
        const scanGrad = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
        scanGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
        scanGrad.addColorStop(0.5, 'rgba(0, 240, 255, 0.03)');
        scanGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY - 30, w, 60);
      }

      // Corner decorations
      drawCorner(ctx, 0, 0, 1, 1);
      drawCorner(ctx, w, 0, -1, 1);
      drawCorner(ctx, 0, h, 1, -1);
      drawCorner(ctx, w, h, -1, -1);

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [showEffects, mpReady]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 5 }}
    />
  );
}

function drawCorner(ctx: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number) {
  const len = 40;
  const offset = 15;
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + dx * offset, y + dy * (offset + len));
  ctx.lineTo(x + dx * offset, y + dy * offset);
  ctx.lineTo(x + dx * (offset + len), y + dy * offset);
  ctx.stroke();
}
