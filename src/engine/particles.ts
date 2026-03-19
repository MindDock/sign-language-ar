export type RGB = [number, number, number];

export const FINGER_COLORS: Record<string, RGB> = {
  thumb: [255, 215, 0],
  index: [0, 200, 255],
  middle: [255, 20, 147],
  ring: [0, 255, 127],
  pinky: [170, 85, 255],
  palm: [255, 255, 255],
};

export function getLandmarkColor(idx: number): RGB {
  if (idx >= 1 && idx <= 4) return FINGER_COLORS.thumb;
  if (idx >= 5 && idx <= 8) return FINGER_COLORS.index;
  if (idx >= 9 && idx <= 12) return FINGER_COLORS.middle;
  if (idx >= 13 && idx <= 16) return FINGER_COLORS.ring;
  if (idx >= 17 && idx <= 20) return FINGER_COLORS.pinky;
  return FINGER_COLORS.palm;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
  size: number;
}

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

const MAX_TRAIL_LENGTH = 18;
const MAX_PARTICLES = 600;

export class ParticleSystem {
  private particles: Particle[] = [];
  private trails: Map<string, TrailPoint[]> = new Map();
  private time = 0;

  updateTrail(id: string, x: number, y: number) {
    let trail = this.trails.get(id);
    if (!trail) {
      trail = [];
      this.trails.set(id, trail);
    }
    trail.push({ x, y, t: this.time });
    if (trail.length > MAX_TRAIL_LENGTH) trail.shift();
  }

  emit(x: number, y: number, color: RGB, count: number) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 80;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 0.4 + Math.random() * 0.6,
        r: color[0],
        g: color[1],
        b: color[2],
        size: 1.5 + Math.random() * 3,
      });
    }
  }

  burst(x: number, y: number, count: number = 30) {
    const hueStep = 360 / count;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) break;
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = 80 + Math.random() * 150;
      const hue = i * hueStep;
      const [r, g, b] = hslToRgb(hue / 360, 1, 0.6);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 0.6 + Math.random() * 0.8,
        r, g, b,
        size: 2 + Math.random() * 4,
      });
    }
  }

  update(dt: number) {
    this.time += dt;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt / p.maxLife;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, w: number, h: number) {
    // Draw trails
    for (const [, trail] of this.trails) {
      if (trail.length < 2) continue;
      const color = this.getTrailColor(trail);
      for (let i = 1; i < trail.length; i++) {
        const t = i / trail.length;
        const alpha = t * 0.7;
        const size = 2 + t * 6;
        const px = trail[i].x * w;
        const py = trail[i].y * h;

        ctx.beginPath();
        const grad = ctx.createRadialGradient(px, py, 0, px, py, size);
        grad.addColorStop(0, `rgba(${color[0]},${color[1]},${color[2]},${alpha})`);
        grad.addColorStop(1, `rgba(${color[0]},${color[1]},${color[2]},0)`);
        ctx.fillStyle = grad;
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw particles
    for (const p of this.particles) {
      const alpha = p.life * 0.8;
      const size = p.size * p.life;
      ctx.beginPath();
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size);
      grad.addColorStop(0, `rgba(${p.r},${p.g},${p.b},${alpha})`);
      grad.addColorStop(0.5, `rgba(${p.r},${p.g},${p.b},${alpha * 0.5})`);
      grad.addColorStop(1, `rgba(${p.r},${p.g},${p.b},0)`);
      ctx.fillStyle = grad;
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawLandmarks(
    ctx: CanvasRenderingContext2D,
    landmarks: { x: number; y: number }[],
    connections: [number, number][],
    w: number,
    h: number,
    handIdx: number,
  ) {
    const pulse = Math.sin(this.time * 4) * 0.3 + 0.7;

    // Draw connection bones
    for (const [a, b] of connections) {
      const la = landmarks[a];
      const lb = landmarks[b];
      const ax = la.x * w, ay = la.y * h;
      const bx = lb.x * w, by = lb.y * h;
      const colorA = getLandmarkColor(a);
      const colorB = getLandmarkColor(b);

      // Glow line
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.lineWidth = 3 * pulse;
      ctx.strokeStyle = `rgba(${colorA[0]},${colorA[1]},${colorA[2]},0.15)`;
      ctx.shadowColor = `rgba(${colorA[0]},${colorA[1]},${colorA[2]},0.4)`;
      ctx.shadowBlur = 12;
      ctx.stroke();

      // Core line
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      const grad = ctx.createLinearGradient(ax, ay, bx, by);
      grad.addColorStop(0, `rgba(${colorA[0]},${colorA[1]},${colorA[2]},0.7)`);
      grad.addColorStop(1, `rgba(${colorB[0]},${colorB[1]},${colorB[2]},0.7)`);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = grad;
      ctx.shadowBlur = 0;
      ctx.stroke();
    }

    // Draw landmark nodes
    for (let i = 0; i < landmarks.length; i++) {
      const lm = landmarks[i];
      const x = lm.x * w;
      const y = lm.y * h;
      const color = getLandmarkColor(i);
      const id = `h${handIdx}_l${i}`;

      // Update trail
      this.updateTrail(id, lm.x, lm.y);

      // Emit particles on movement
      const trail = this.trails.get(id);
      if (trail && trail.length >= 2) {
        const prev = trail[trail.length - 2];
        const dx = (lm.x - prev.x) * w;
        const dy = (lm.y - prev.y) * h;
        const speed = Math.sqrt(dx * dx + dy * dy);
        if (speed > 3) {
          this.emit(x, y, color, Math.min(3, Math.floor(speed / 5)));
        }
      }

      // Outer glow
      const glowSize = (i === 0 ? 18 : i % 4 === 0 ? 14 : 10) * pulse;
      const outerGrad = ctx.createRadialGradient(x, y, 0, x, y, glowSize);
      outerGrad.addColorStop(0, `rgba(${color[0]},${color[1]},${color[2]},0.5)`);
      outerGrad.addColorStop(0.5, `rgba(${color[0]},${color[1]},${color[2]},0.15)`);
      outerGrad.addColorStop(1, `rgba(${color[0]},${color[1]},${color[2]},0)`);
      ctx.beginPath();
      ctx.fillStyle = outerGrad;
      ctx.arc(x, y, glowSize, 0, Math.PI * 2);
      ctx.fill();

      // Inner dot
      const dotSize = i === 0 ? 5 : i % 4 === 0 ? 4 : 3;
      ctx.beginPath();
      ctx.arc(x, y, dotSize, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},0.95)`;
      ctx.shadowColor = `rgb(${color[0]},${color[1]},${color[2]})`;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;

      // White core
      ctx.beginPath();
      ctx.arc(x, y, dotSize * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,0.8)`;
      ctx.fill();
    }
  }

  clearTrails() {
    this.trails.clear();
  }

  private getTrailColor(trail: TrailPoint[]): RGB {
    // Use hue cycling for rainbow trails
    const hue = (this.time * 60) % 360;
    return hslToRgb(hue / 360, 1, 0.6);
  }
}

function hslToRgb(h: number, s: number, l: number): RGB {
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}
