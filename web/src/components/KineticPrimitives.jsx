import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useSpring,
  useTransform,
  useMotionValue,
  animate,
  AnimatePresence
} from 'motion/react';
import { Flame, ArrowRight, ArrowLeft } from 'lucide-react';
import { androidBridge } from '../engine/nutritionEngine';

export const EditorialGrainOverlay = () => (
  <svg className="pointer-events-none fixed inset-0 z-40 h-full w-full opacity-[0.035]" aria-hidden="true">
    <filter id="editorial-grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
    </filter>
    <rect width="100%" height="100%" filter="url(#editorial-grain)" />
  </svg>
);

export const AnimatedNumber = ({ value, className = '', suffix = '' }) => {
  const spring = useSpring(Number(value) || 0, {
    stiffness: 160,
    damping: 24,
    mass: 0.65
  });
  const display = useTransform(spring, (v) => Math.round(v).toLocaleString());

  useEffect(() => {
    spring.set(Number(value) || 0);
  }, [value, spring]);

  return (
    <span className={`tabular ${className}`}>
      <motion.span>{display}</motion.span>
      {suffix}
    </span>
  );
};

// Shallow-water physics wave canvas (tilts and ripples with pointer velocity)
const LiquidHorizonCanvas = ({ ratio, isOver, pointerTilt }) => {
  const canvasRef = useRef(null);
  const tiltRef = useRef(0);

  useEffect(() => {
    tiltRef.current = pointerTilt;
  }, [pointerTilt]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    let rafId;
    let phase = 0;
    let smoothTilt = 0;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const style = getComputedStyle(document.documentElement);
      const accent = style.getPropertyValue('--accent').trim() || '#c9ff00';
      const alert = style.getPropertyValue('--alert').trim() || '#d92d20';
      const secondary = style.getPropertyValue('--secondary').trim() || '#3f4726';

      smoothTilt += (tiltRef.current - smoothTilt) * 0.1;
      const fillFrac = Math.min(0.88, Math.max(0.16, ratio * 0.72 + 0.16));
      const baseLevel = H * (1 - fillFrac);

      // Back harmonic wave layer
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) {
        const norm = x / W - 0.5;
        const y =
          baseLevel -
          6 +
          norm * smoothTilt * 16 +
          Math.sin(x * 0.025 - phase * 0.7) * 6;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = secondary;
      ctx.globalAlpha = 0.22;
      ctx.fill();

      // Main sloshing liquid body
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 3) {
        const norm = x / W - 0.5;
        const y =
          baseLevel +
          norm * smoothTilt * 28 +
          Math.sin(x * 0.032 + phase) * 8 +
          Math.cos(x * 0.018 - phase * 1.4) * 3.5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = isOver ? alert : accent;
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        phase += 0.045;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [ratio, isOver]);

  return <canvas ref={canvasRef} width={440} height={270} className="pointer-events-none absolute inset-0 h-full w-full" />;
};

// Horizontal Swipeable 3-Card Lookbook Stack (NO RINGS!)
export const LookbookHeroDeck = ({
  consumed,
  burned,
  target,
  goal,
  macros,
  macroGoals,
  intakeUnits
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [pointerTilt, setPointerTilt] = useState(0);
  const dragX = useMotionValue(0);
  const rotate = useTransform(dragX, [-220, 0, 220], [-8, 0, 8]);

  const net = Math.max(0, consumed - burned);
  const ratio = target > 0 ? net / target : 0;
  const isOver = net > target;
  const remaining = target - net;

  const slides = [
    { id: 0, code: '01', label: 'LIQUID HORIZON' },
    { id: 1, code: '02', label: 'MACRO MATRIX' },
    { id: 2, code: '03', label: 'CIRCADIAN FLOW' }
  ];

  const cycleSlide = (dir) => {
    androidBridge.haptic('tick');
    setActiveSlide((s) => (s + dir + slides.length) % slides.length);
  };

  // Segmented Barcode Bars for Macro Matrix (Slide 2)
  const macroBars = [
    { name: 'PROTEIN', tag: 'SYNTHESIS', grams: macros.p, goal: macroGoals.p, color: 'var(--accent)' },
    { name: 'CARBS', tag: 'GLYCOGEN', grams: macros.c, goal: macroGoals.c, color: 'var(--secondary)' },
    { name: 'FATS', tag: 'ENDOCRINE', grams: macros.f, goal: macroGoals.f, color: 'var(--warm)' }
  ];

  // Circadian spline points (Slide 3)
  const circadianPts = [
    { label: '06H', val: 0 },
    { label: '10H', val: Math.round(consumed * 0.25) },
    { label: '14H', val: Math.round(consumed * 0.62) },
    { label: '18H', val: Math.round(consumed * 0.85) },
    { label: '22H', val: net }
  ];
  const maxC = Math.max(target, net, 1200);

  return (
    <section className="flex flex-col gap-3">
      {/* Editorial Deck Controls */}
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-1.5">
          {slides.map((s) => {
            const active = activeSlide === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  androidBridge.haptic('tick');
                  setActiveSlide(s.id);
                }}
                className="relative px-2.5 py-1 text-[10px] font-mono-tech font-bold tracking-wider uppercase"
                style={{
                  color: active ? 'var(--accent-ink)' : 'var(--ink-muted)'
                }}
              >
                {active && (
                  <motion.div
                    layoutId="hero-tab-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-[4px]"
                    style={{ background: 'var(--accent)', border: '1px solid var(--border-hard)' }}
                  />
                )}
                <span className="relative z-10">{s.code} {s.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => cycleSlide(-1)}
            aria-label="Previous view"
            className="print-block-soft flex h-7 w-7 items-center justify-center rounded-[4px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => cycleSlide(1)}
            aria-label="Next view"
            className="print-block-soft flex h-7 w-7 items-center justify-center rounded-[4px]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Stacked Physical Deck Stage */}
      <div className="relative h-[276px] w-full">
        {/* Background stacked lookbook shadow cards for tactile depth */}
        <div
          className="print-block-soft pointer-events-none absolute inset-x-3 top-2.5 bottom-0 rounded-[14px] opacity-50"
          style={{ transform: 'translateY(6px)' }}
        />

        <AnimatePresence mode="popLayout">
          <motion.div
            key={activeSlide}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.45}
            style={{ x: dragX, rotate, touchAction: 'pan-y' }}
            initial={{ scale: 0.94, opacity: 0, x: 36 }}
            animate={{ scale: 1, opacity: 1, x: 0 }}
            exit={{ scale: 0.92, opacity: 0, x: -160 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70 || info.velocity.x < -380) {
                cycleSlide(1);
              } else if (info.offset.x > 70 || info.velocity.x > 380) {
                cycleSlide(-1);
              } else {
                animate(dragX, 0, { type: 'spring', stiffness: 400, damping: 28 });
              }
            }}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setPointerTilt(((e.clientX - rect.left) / rect.width - 0.5) * 2);
            }}
            onPointerLeave={() => setPointerTilt(0)}
            className="print-block relative h-full w-full overflow-hidden rounded-[14px] p-5 flex flex-col justify-between cursor-grab active:cursor-grabbing"
          >
            {activeSlide === 0 && (
              <>
                <LiquidHorizonCanvas ratio={ratio} isOver={isOver} pointerTilt={pointerTilt} />

                <div className="relative z-10 flex items-center justify-between">
                  <span className="print-stamp rounded-[3px] px-2 py-0.5 text-[10px] font-mono-tech font-bold uppercase tracking-widest">
                    VOL.04 // {goal}
                  </span>
                  <span className="font-mono-tech text-[11px] font-extrabold uppercase">
                    {Math.round(ratio * 100)}% FILLED
                  </span>
                </div>

                <div className="relative z-10 my-auto">
                  <div className="flex items-baseline gap-2.5">
                    <AnimatedNumber
                      value={Math.abs(remaining)}
                      className="font-display text-[66px] sm:text-[74px] font-extrabold leading-[0.88] tracking-[-0.04em]"
                    />
                    <span className="font-serif-editorial italic text-2xl">
                      {isOver ? 'surplus' : 'remaining'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold opacity-80">
                    {isOver
                      ? `Exceeded daily budget by ${Math.abs(remaining)} kcal.`
                      : `${consumed.toLocaleString()} kcal absorbed · ${target.toLocaleString()} kcal daily cap.`}
                  </p>
                </div>

                <div
                  className="relative z-10 grid grid-cols-3 border-t pt-2.5 font-mono-tech text-xs"
                  style={{ borderColor: 'var(--border-hard)' }}
                >
                  <div>
                    <span className="block text-[9px] uppercase opacity-70">INTAKE</span>
                    <strong className="font-extrabold">{consumed}</strong>
                  </div>
                  <div className="text-center">
                    <span className="inline-flex items-center gap-0.5 text-[9px] uppercase opacity-70">
                      <Flame className="h-2.5 w-2.5" />
                      BURN
                    </span>
                    <strong className="block font-extrabold">-{burned}</strong>
                  </div>
                  <div className="text-right">
                    <span className="block text-[9px] uppercase opacity-70">NET</span>
                    <strong className="font-extrabold">{net}</strong>
                  </div>
                </div>
              </>
            )}

            {activeSlide === 1 && (
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-serif-editorial italic text-2xl leading-none">
                    Macro Architecture
                  </span>
                  <span className="print-stamp rounded-[3px] px-2 py-0.5 text-[10px] font-mono-tech font-bold">
                    NO-RING MATRIX
                  </span>
                </div>

                <div className="flex flex-col gap-3.5 my-auto">
                  {macroBars.map((m) => {
                    const pct = m.goal > 0 ? Math.min(100, Math.round((m.grams / m.goal) * 100)) : 0;
                    const blocks = 16;
                    const lit = Math.round((pct / 100) * blocks);
                    return (
                      <div key={m.name} className="flex flex-col gap-1">
                        <div className="flex items-baseline justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tech text-xs font-extrabold">{m.name}</span>
                            <span className="print-stamp rounded-[2px] px-1.5 py-0.2 text-[8px] font-mono-tech font-bold">
                              {m.tag}
                            </span>
                          </div>
                          <div className="font-mono-tech text-xs font-extrabold">
                            {Math.round(m.grams)}g <span className="font-normal opacity-60">/ {m.goal}g ({pct}%)</span>
                          </div>
                        </div>
                        <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${blocks}, minmax(0, 1fr))` }}>
                          {Array.from({ length: blocks }).map((_, idx) => (
                            <div
                              key={idx}
                              className="h-3 rounded-[2px]"
                              style={{
                                background: idx < lit ? m.color : 'var(--paper-alt)',
                                border: '1px solid var(--border-hard)'
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between border-t pt-2 text-[10px] font-mono-tech" style={{ borderColor: 'var(--border)' }}>
                  <span>ITEMS LOGGED: {intakeUnits.length}</span>
                  <span>FLICK CARD TO CYCLE →</span>
                </div>
              </div>
            )}

            {activeSlide === 2 && (
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-serif-editorial italic text-2xl leading-none">
                    Circadian Energy Arc
                  </span>
                  <span className="print-stamp rounded-[3px] px-2 py-0.5 text-[10px] font-mono-tech font-bold">
                    06:00 — 22:00
                  </span>
                </div>

                <div className="my-auto">
                  <svg viewBox="0 0 320 110" className="w-full h-28 overflow-visible">
                    <line x1="0" y1={100 - (target / maxC) * 85} x2="320" y2={100 - (target / maxC) * 85} stroke="var(--ink)" strokeDasharray="3 3" strokeWidth="1" opacity="0.5" />
                    <path
                      d={(() => {
                        const pts = circadianPts.map((pt, i) => ({
                          x: (i / (circadianPts.length - 1)) * 300 + 10,
                          y: 100 - (pt.val / maxC) * 85
                        }));
                        let d = `M ${pts[0].x} ${pts[0].y}`;
                        for (let i = 0; i < pts.length - 1; i++) {
                          const cx = (pts[i].x + pts[i + 1].x) / 2;
                          d += ` C ${cx} ${pts[i].y}, ${cx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
                        }
                        return d;
                      })()}
                      fill="none"
                      stroke="var(--border-hard)"
                      strokeWidth="3"
                    />
                    {circadianPts.map((pt, i) => {
                      const x = (i / (circadianPts.length - 1)) * 300 + 10;
                      const y = 100 - (pt.val / maxC) * 85;
                      return (
                        <g key={pt.label}>
                          <circle cx={x} cy={y} r="4.5" fill="var(--accent)" stroke="var(--border-hard)" strokeWidth="1.5" />
                          <text x={x} y="114" textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono" fill="currentColor" opacity="0.65">
                            {pt.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="border-t pt-2 text-xs font-medium" style={{ borderColor: 'var(--border)' }}>
                  {isOver ? (
                    <span>Surplus state active (+{Math.abs(remaining)} kcal above cap).</span>
                  ) : (
                    <span>Clean deficit active — <strong>{remaining} kcal</strong> remaining before cap.</span>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

// 1:1 Finger-Tracking Editorial Drawer
export const FluidSheet = ({ open, onClose, title, subtitle, children }) => {
  const y = useMotionValue(0);
  const backdropOpacity = useTransform(y, [0, 260], [1, 0]);

  useEffect(() => {
    if (open) y.set(0);
  }, [open, y]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ opacity: backdropOpacity }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            drag="y"
            dragConstraints={{ top: 0 }}
            dragElastic={0.18}
            dragMomentum={false}
            style={{ y, touchAction: 'none', background: 'var(--paper)', border: '2px solid var(--border-hard)' }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 105 || info.velocity.y > 480) {
                androidBridge.haptic('tick');
                onClose();
              } else {
                animate(y, 0, { type: 'spring', duration: 0.4, bounce: 0.15, velocity: info.velocity.y });
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-md rounded-t-[20px] sm:rounded-[18px] p-6 pb-8 max-h-[82vh] overflow-y-auto"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full opacity-35" style={{ background: 'var(--ink)' }} />
            {(title || subtitle) && (
              <div className="mb-4 flex items-baseline justify-between border-b pb-2.5" style={{ borderColor: 'var(--border)' }}>
                <div className="font-serif-editorial italic text-2xl">{title}</div>
                {subtitle && (
                  <span className="print-stamp rounded-[3px] px-2 py-0.5 text-[10px] font-mono-tech font-bold uppercase">
                    {subtitle}
                  </span>
                )}
              </div>
            )}
            <div data-swipe-ignore="true">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
