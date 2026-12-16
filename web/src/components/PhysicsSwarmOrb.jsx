import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'motion/react';
import { Flame, Sparkles } from 'lucide-react';
import { AnimatedNumber } from './KineticPrimitives';
import { androidBridge } from '../engine/nutritionEngine';

export const PhysicsSwarmOrb = ({
  consumed,
  burned,
  target,
  goal,
  macros,
  macroGoals,
  impulseKey,
  theme
}) => {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const particlesRef = useRef([]);
  const [rippleCount, setRippleCount] = useState(0);

  const net = Math.max(0, consumed - burned);
  const ratio = target > 0 ? net / target : 0;
  const clamped = Math.min(1, Math.max(0, ratio));
  const isOver = net > target;
  const remaining = target - net;

  // 3D Spatial Parallax Tilt
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 160, damping: 22 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 160, damping: 22 });

  // Spawn initial orbital particle swarm + react to meal impulse
  useEffect(() => {
    const W = 380;
    const H = 310;
    const cx = W / 2;
    const cy = H / 2;

    if (particlesRef.current.length === 0) {
      const init = [];
      for (let i = 0; i < 95; i++) {
        const angle = (i / 95) * Math.PI * 2 + Math.random() * 0.4;
        const radius = 64 + Math.random() * 68;
        init.push({
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
          vx: -Math.sin(angle) * (0.6 + Math.random() * 0.7),
          vy: Math.cos(angle) * (0.6 + Math.random() * 0.7),
          targetR: radius,
          size: 1.4 + Math.random() * 2.4,
          kind: i % 3
        });
      }
      particlesRef.current = init;
    }
  }, []);

  // Inject burst of upward-streaming particles when a meal is logged
  useEffect(() => {
    if (impulseKey <= 0) return;
    const W = 380;
    const H = 310;
    for (let i = 0; i < 22; i++) {
      particlesRef.current.push({
        x: W / 2 + (Math.random() - 0.5) * 140,
        y: H + 10 + Math.random() * 30,
        vx: (Math.random() - 0.5) * 2.4,
        vy: -3.8 - Math.random() * 2.5,
        targetR: 68 + Math.random() * 48,
        size: 2.2 + Math.random() * 2.6,
        kind: i % 3,
        temp: true,
        life: 1.0
      });
    }
    if (particlesRef.current.length > 160) {
      particlesRef.current = particlesRef.current.slice(-140);
    }
  }, [impulseKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    let rafId;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      const style = getComputedStyle(document.documentElement);
      const cPrimary = style.getPropertyValue('--primary').trim() || '#00f5a0';
      const cSecondary = style.getPropertyValue('--secondary').trim() || '#00d9f5';
      const cAccent = style.getPropertyValue('--accent').trim() || '#ff6b4a';
      const cAlert = style.getPropertyValue('--alert').trim() || '#ff3366';

      const colors = [isOver ? cAlert : cPrimary, cSecondary, cAccent];
      const ptr = pointerRef.current;
      const list = particlesRef.current;

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = dx / dist;
        const ny = dy / dist;

        // Radial spring restoring particle to its orbital shell
        const radialForce = (p.targetR - dist) * 0.008;
        p.vx += nx * radialForce;
        p.vy += ny * radialForce;

        // Tangential orbital swirl accelerated by metabolic ratio
        const swirl = 0.045 + ratio * 0.035;
        p.vx += -ny * swirl;
        p.vy += nx * swirl;

        // Pointer repulsion field (physics force)
        if (ptr.active) {
          const pdx = p.x - ptr.x;
          const pdy = p.y - ptr.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist < 85 && pdist > 1) {
            const push = ((85 - pdist) / 85) * 0.95;
            p.vx += (pdx / pdist) * push;
            p.vy += (pdy / pdist) * push;
          }
        }

        // Viscous fluid damping
        p.vx *= 0.955;
        p.vy *= 0.955;
        p.x += p.vx;
        p.y += p.vy;

        if (p.temp) {
          p.life -= 0.007;
          if (p.life <= 0) {
            list.splice(i, 1);
            continue;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = colors[p.kind];
        ctx.globalAlpha = p.temp ? p.life * 0.95 : 0.65;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    tick();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [ratio, isOver, theme]);

  const handlePointerMove = (e) => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const rect = stage.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    tiltX.set(-py * 9);
    tiltY.set(px * 11);

    const cRect = canvas.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - cRect.left) / cRect.width) * canvas.width,
      y: ((e.clientY - cRect.top) / cRect.height) * canvas.height,
      active: true
    };
  };

  const handlePointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
    pointerRef.current.active = false;
  };

  const ringR = 88;
  const ringC = 2 * Math.PI * ringR;
  const pRatio = macroGoals.p > 0 ? Math.min(1, macros.p / macroGoals.p) : 0;

  return (
    <motion.div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={() => {
        androidBridge.haptic('tick');
        setRippleCount((c) => c + 1);
      }}
      style={{
        rotateX: smoothTiltX,
        rotateY: smoothTiltY,
        transformPerspective: 1000
      }}
      className="relative flex flex-col items-center justify-center py-2 select-none cursor-pointer"
    >
      {/* Top Floating Telemetry Horizon (Borderless Typography) */}
      <div className="flex w-full items-center justify-between px-1 text-xs">
        <div className="flex items-center gap-2">
          <motion.span
            animate={{ scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            className="h-2 w-2 rounded-full"
            style={{ background: isOver ? 'var(--alert)' : 'var(--primary)' }}
          />
          <span className="font-semibold tracking-wide" style={{ color: 'var(--text-muted)' }}>
            {goal} EQUILIBRIUM
          </span>
        </div>

        <div className="font-display font-bold tabular" style={{ color: 'var(--secondary)' }}>
          {Math.round(ratio * 100)}% LOAD
        </div>
      </div>

      {/* Physics Particle Canvas + Optical Refraction Stage */}
      <div className="relative flex h-[300px] w-full items-center justify-center">
        <canvas
          ref={canvasRef}
          width={380}
          height={310}
          className="pointer-events-none absolute inset-0 m-auto h-[300px] w-[370px]"
        />

        {/* Custom SVG Optical Refraction Lens & Vector Progress */}
        <svg viewBox="0 0 240 240" className="relative z-10 h-60 w-60 overflow-visible">
          <defs>
            <filter id="optical-refract" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <linearGradient id="plasmaArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isOver ? 'var(--alert)' : 'var(--primary)'} />
              <stop offset="55%" stopColor="var(--secondary)" />
              <stop offset="100%" stopColor="var(--violet)" />
            </linearGradient>
          </defs>

          {/* Subtle optical caustic halo */}
          <circle
            cx="120"
            cy="120"
            r="96"
            fill="none"
            stroke="url(#plasmaArcGrad)"
            strokeWidth="1.5"
            opacity="0.32"
            filter="url(#optical-refract)"
          />

          {/* Main Energy Track */}
          <circle
            cx="120"
            cy="120"
            r={ringR}
            fill="none"
            stroke="var(--hairline)"
            strokeWidth="8"
          />

          {/* Main Energy Arc */}
          <motion.circle
            cx="120"
            cy="120"
            r={ringR}
            fill="none"
            stroke="url(#plasmaArcGrad)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={ringC}
            initial={{ strokeDashoffset: ringC }}
            animate={{ strokeDashoffset: ringC * (1 - clamped) }}
            transition={{ type: 'spring', stiffness: 85, damping: 17 }}
            transform="rotate(-90 120 120)"
          />

          {/* Inner Protein Synthesis Whisper Arc */}
          <motion.circle
            cx="120"
            cy="120"
            r="74"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 74}
            animate={{ strokeDashoffset: 2 * Math.PI * 74 * (1 - pRatio) }}
            transition={{ type: 'spring', stiffness: 90, damping: 18 }}
            transform="rotate(-90 120 120)"
            opacity="0.55"
          />
        </svg>

        {/* Shockwave Pulse on Tap or Meal Capture */}
        <AnimatePresence>
          {(impulseKey > 0 || rippleCount > 0) && (
            <motion.div
              key={`${impulseKey}-${rippleCount}`}
              initial={{ scale: 0.45, opacity: 0.7 }}
              animate={{ scale: 1.55, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute h-44 w-44 rounded-full border"
              style={{ borderColor: isOver ? 'var(--alert)' : 'var(--primary)' }}
            />
          )}
        </AnimatePresence>

        {/* Borderless Monumental Typography Core */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-medium tracking-wide" style={{ color: 'var(--text-muted)' }}>
            {isOver ? 'Surplus Energy' : 'Available Fuel'}
          </span>
          <AnimatedNumber
            value={Math.abs(remaining)}
            className="font-display text-[54px] font-black leading-[0.95] tracking-[-0.04em] mt-1"
          />
          <span className="mt-1.5 text-xs font-bold tracking-wide" style={{ color: isOver ? 'var(--alert)' : 'var(--primary)' }}>
            {isOver ? 'kcal over target' : `of ${target.toLocaleString()} kcal`}
          </span>
        </div>
      </div>

      {/* Borderless Spatial Telemetry Trio */}
      <div className="grid w-full grid-cols-3 border-y py-3 text-center" style={{ borderColor: 'var(--hairline)' }}>
        <div>
          <div className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>Consumed</div>
          <div className="font-display text-lg font-extrabold tabular mt-0.5">
            <AnimatedNumber value={consumed} />
          </div>
        </div>
        <div className="border-x" style={{ borderColor: 'var(--hairline)' }}>
          <div className="flex items-center justify-center gap-1 text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
            <Flame className="h-3 w-3" style={{ color: 'var(--accent)' }} />
            Burned
          </div>
          <div className="font-display text-lg font-extrabold tabular mt-0.5" style={{ color: 'var(--accent)' }}>
            -<AnimatedNumber value={burned} />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-center gap-1 text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
            <Sparkles className="h-3 w-3" style={{ color: 'var(--primary)' }} />
            Net Load
          </div>
          <div className="font-display text-lg font-extrabold tabular mt-0.5" style={{ color: 'var(--primary)' }}>
            <AnimatedNumber value={net} />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
