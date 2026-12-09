"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Sparkles, Waves } from "lucide-react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
}

const COLORS = ["#c8f284", "#38bdf8", "#c084fc", "#fbbf24", "#6ee7b7"];

function createInitialParticles(cx: number, cy: number): Particle[] {
  return [
    { x: cx - 36, y: cy - 28, vx: 135, vy: -45, r: 9, color: COLORS[0] },
    { x: cx + 32, y: cy - 16, vx: -110, vy: 70, r: 8, color: COLORS[1] },
    { x: cx, y: cy + 28, vx: 80, vy: -125, r: 7, color: COLORS[2] },
  ];
}

/**
 * Lightweight live 2D elastic collision & containment sandbox Easter egg
 * inspired by the deterministic 2D physics simulation engine.
 * Strictly cancels requestAnimationFrame on unmount or tab blur.
 */
export function PhysicsLabWidget() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const bouncesRef = useRef(0);

  const [gravityOn, setGravityOn] = useState(true);
  const [trailsOn, setTrailsOn] = useState(true);
  const [bounces, setBounces] = useState(0);
  const [count, setCount] = useState(3);

  const gravityRef = useRef(gravityOn);
  const trailsRef = useRef(trailsOn);
  gravityRef.current = gravityOn;
  trailsRef.current = trailsOn;

  const resetSandbox = () => {
    const canvas = canvasRef.current;
    const width = canvas?.clientWidth || 440;
    const height = canvas?.clientHeight || 220;
    particlesRef.current = createInitialParticles(width / 2, height / 2);
    bouncesRef.current = 0;
    setBounces(0);
    setCount(particlesRef.current.length);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number | null = null;
    let lastTime = performance.now();
    let hudSyncAcc = 0;

    const setupSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particlesRef.current.length === 0) {
        particlesRef.current = createInitialParticles(rect.width / 2, rect.height / 2);
        setCount(particlesRef.current.length);
      }
    };

    setupSize();
    const ro = new ResizeObserver(setupSize);
    ro.observe(canvas);

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const cx = w / 2;
      const cy = h / 2;
      const ringRadius = Math.max(54, Math.min(w, h) * 0.43);

      // Background / trails
      if (trailsRef.current) {
        ctx.fillStyle = "rgba(13, 18, 13, 0.22)";
        ctx.fillRect(0, 0, w, h);
      } else {
        ctx.fillStyle = "#0d120d";
        ctx.fillRect(0, 0, w, h);
      }

      // Containment chamber ring
      ctx.strokeStyle = "rgba(192, 132, 252, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      const particles = particlesRef.current;
      const g = gravityRef.current ? 320 : 0;

      // Integrate & ring-wall collisions
      for (const p of particles) {
        p.vy += g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.hypot(dx, dy);
        const maxDist = ringRadius - p.r;

        if (dist > maxDist && dist > 0.001) {
          const nx = dx / dist;
          const ny = dy / dist;
          p.x = cx + nx * maxDist;
          p.y = cy + ny * maxDist;

          const vn = p.vx * nx + p.vy * ny;
          if (vn > 0) {
            const restitution = 0.99;
            p.vx -= (1 + restitution) * vn * nx;
            p.vy -= (1 + restitution) * vn * ny;
            bouncesRef.current += 1;
          }
        }
      }

      // Pairwise elastic collisions
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r;
          if (dist < minDist && dist > 0.001) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const dvx = b.vx - a.vx;
            const dvy = b.vy - a.vy;
            const relVel = dvx * nx + dvy * ny;
            if (relVel < 0) {
              const impulse = -relVel;
              a.vx -= impulse * nx;
              a.vy -= impulse * ny;
              b.vx += impulse * nx;
              b.vy += impulse * ny;
              bouncesRef.current += 1;
            }
          }
        }
      }

      // Render particles
      for (const p of particles) {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      hudSyncAcc += dt;
      if (hudSyncAcc > 0.12) {
        hudSyncAcc = 0;
        setBounces(bouncesRef.current);
      }

      if (!document.hidden) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const startLoop = () => {
      if (rafId !== null || document.hidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(step);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    startLoop();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stopLoop();
      ro.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const handleSpawn = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const list = particlesRef.current;
    const angle = (list.length * 2.39996) % (Math.PI * 2);
    const speed = 135;

    if (list.length >= 18) {
      list.shift();
    }
    list.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 6 + (list.length % 4),
      color: COLORS[list.length % COLORS.length],
    });
    setCount(list.length);
  };

  return (
    <div className="lab-widget">
      <div className="lab-widget-header">
        <div>
          <span className="lab-widget-eyebrow">
            <Sparkles size={12} aria-hidden="true" />
            INTERACTIVE 2D SIMULATION SANDBOX
          </span>
          <p className="lab-widget-sub">
            Click inside the chamber to spawn rigid bodies · Elastic conservation toy inspired by the 120 Hz simulation engine.
          </p>
        </div>
        <div className="lab-widget-stats">
          <span>Bodies: <strong>{count}</strong></span>
          <span>Collisions: <strong>{bounces}</strong></span>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="lab-widget-canvas"
        onClick={handleSpawn}
        aria-label="Interactive 2D physics chamber, click to spawn particles"
      />

      <div className="lab-widget-controls">
        <button
          type="button"
          className={`mini-toggle ${gravityOn ? "is-on" : ""}`}
          onClick={() => setGravityOn((v) => !v)}
        >
          Gravity: {gravityOn ? "ON" : "ZERO-G"}
        </button>
        <button
          type="button"
          className={`mini-toggle ${trailsOn ? "is-on" : ""}`}
          onClick={() => setTrailsOn((v) => !v)}
        >
          <Waves size={12} aria-hidden="true" />
          Trails: {trailsOn ? "ON" : "OFF"}
        </button>
        <button type="button" className="mini-toggle" onClick={resetSandbox}>
          <RotateCcw size={12} aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}
