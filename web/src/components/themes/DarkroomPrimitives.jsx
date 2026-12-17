import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { androidBridge } from '../../engine/nutritionEngine';

/**
 * Polaroid SX-70 / Darkroom Safelight Atmospheric Backdrop
 * Overhead ruby safelight dome, subtle paper hanging string & ambient chemical mist.
 */
export const DarkroomBackdrop = () => (
  <div
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    style={{
      background: 'radial-gradient(ellipse at 50% 0%, #3d0910 0%, #15070a 46%, #090507 100%)'
    }}
  >
    {/* Darkroom Ruby Safelight Halo Pulse */}
    <motion.div
      animate={{ opacity: [0.35, 0.52, 0.35], scale: [1, 1.06, 1] }}
      transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[420px] rounded-full blur-[90px]"
      style={{ background: 'rgba(220, 38, 38, 0.36)' }}
    />
    {/* Subtle Hanging Negative Line & Clothesline Clips on Wider Screens */}
    <div className="hidden sm:block absolute top-3 inset-x-8 border-t border-red-900/50" />
    <div
      className="absolute inset-0 opacity-20"
      style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
        backgroundSize: '18px 18px'
      }}
    />
  </div>
);

/**
 * Open SX-70 Shutter Camera Deck + Live Ejecting Instant Film Print (POLAROID Hero)
 */
export const PolaroidCameraHero = ({
  remaining,
  consumed,
  burned,
  target,
  goal,
  ratio,
  isOver,
  impulseKey,
  AnimatedNumber
}) => {
  const [flashTrigger, setFlashTrigger] = useState(false);

  useEffect(() => {
    if (impulseKey > 0) {
      setFlashTrigger(true);
      const t = setTimeout(() => setFlashTrigger(false), 650);
      return () => clearTimeout(t);
    }
  }, [impulseKey]);

  const pct = Math.min(100, Math.round((ratio || 0) * 100));

  return (
    <div className="flex flex-col gap-2.5">
      {/* Upper Leatherette SX-70 Housing + Glass Lens + Copper Flashbar */}
      <div
        className="relative overflow-hidden rounded-[14px] p-3.5"
        style={{
          background: 'linear-gradient(165deg, #272225 0%, #151214 68%, #0e0b0d 100%)',
          border: '1.5px solid rgba(255,255,255,0.16)',
          boxShadow: '0 14px 32px rgba(0,0,0,0.68), inset 0 1px 0 rgba(255,255,255,0.22)'
        }}
      >
        {/* Chrome Top Shutter Trim & Safe Bulb */}
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <motion.span
              animate={{ opacity: flashTrigger ? [1, 0.2, 1] : [0.55, 1, 0.55] }}
              transition={{ duration: flashTrigger ? 0.3 : 2.2, repeat: Infinity }}
              className="h-2.5 w-2.5 rounded-full bg-[#dc2626]"
              style={{ boxShadow: '0 0 10px #ef4444' }}
            />
            <span className="font-mono-tech text-[10px] font-bold tracking-[0.16em] text-amber-200/90">
              SX-70 // DARKROOM
            </span>
          </div>
          <span
            className="rounded-sm px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase tracking-wider"
            style={{
              background: isOver ? 'rgba(220,38,38,0.28)' : 'rgba(245,158,11,0.18)',
              color: isOver ? '#fca5a5' : '#fcd34d',
              border: '1px solid rgba(245,158,11,0.35)'
            }}
          >
            {goal} · EXP {pct}%
          </span>
        </div>

        {/* Camera Face: Left Glass Aperture Lens + Right Exposure Readout */}
        <div className="flex items-center justify-between gap-3">
          {/* Interactive Tactile Multi-Coated Camera Lens */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={() => {
              androidBridge.haptic('confirm');
              setFlashTrigger(true);
              setTimeout(() => setFlashTrigger(false), 550);
            }}
            aria-label="Snap Exposure Lens"
            className="relative flex h-[106px] w-[106px] shrink-0 items-center justify-center rounded-full cursor-pointer select-none"
            style={{
              background: 'conic-gradient(from 40deg, #52525b, #18181b, #71717a, #09090b, #52525b)',
              border: '2px solid #a1a1aa',
              boxShadow: '0 8px 20px rgba(0,0,0,0.72), inset 0 2px 3px rgba(255,255,255,0.45)'
            }}
          >
            <div
              className="relative flex h-[78px] w-[78px] items-center justify-center rounded-full overflow-hidden"
              style={{
                background: 'radial-gradient(circle at 32% 28%, #1e3a8a, #09090b 65%, #3b0764 100%)',
                border: '1.5px solid #27272a',
                boxShadow: 'inset 0 0 14px rgba(56,189,248,0.38)'
              }}
            >
              {/* Animated Shutter Blades */}
              <motion.svg
                width="68"
                height="68"
                viewBox="0 0 60 60"
                animate={{ rotate: flashTrigger ? 48 : 0, scale: flashTrigger ? 0.72 : 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              >
                <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
                <path d="M 30 6 L 42 26 L 20 26 Z" fill="#18181b" fillOpacity="0.65" />
                <path d="M 54 30 L 34 42 L 34 20 Z" fill="#18181b" fillOpacity="0.65" />
                <path d="M 30 54 L 18 34 L 40 34 Z" fill="#18181b" fillOpacity="0.65" />
                <path d="M 6 30 L 26 18 L 26 40 Z" fill="#18181b" fillOpacity="0.65" />
                <circle cx="23" cy="21" r="4" fill="rgba(255,255,255,0.32)" />
              </motion.svg>
              <span className="absolute bottom-2 font-mono-tech text-[7px] font-bold tracking-widest text-amber-300/90">
                116MM f/8
              </span>
            </div>

            {/* White Flash Strobe Overlay */}
            <AnimatePresence>
              {flashTrigger && (
                <motion.div
                  initial={{ opacity: 0.95 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-amber-100"
                />
              )}
            </AnimatePresence>
          </motion.button>

          {/* Right Ejected Cream Instant Film Card Display */}
          <motion.div
            key={impulseKey}
            initial={{ y: impulseKey > 0 ? -14 : 0, opacity: impulseKey > 0 ? 0.55 : 1 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="min-w-0 flex-1 rounded-[4px] bg-[#f6f3ec] p-2.5 pb-2 text-[#18181b]"
            style={{
              border: '1px solid rgba(0,0,0,0.2)',
              boxShadow: '0 8px 18px rgba(0,0,0,0.55)'
            }}
          >
            {/* Dark Chemical Emulsion Print Window */}
            <div
              className="rounded-[2px] p-2.5 text-white relative overflow-hidden"
              style={{
                background: 'linear-gradient(155deg, #2b1818 0%, #170e10 60%, #1f1713 100%)',
                boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.65)'
              }}
            >
              <div className="text-[8px] font-mono-tech uppercase tracking-widest text-amber-300/85">
                {isOver ? 'OVEREXPOSED [!]' : 'UNEXPOSED KCAL'}
              </div>
              <div className="mt-0.5 flex items-baseline gap-1">
                <AnimatedNumber
                  value={Math.abs(remaining)}
                  className="text-[32px] font-extrabold leading-none tracking-[-0.03em] text-[#faf8f2]"
                />
                <span className="text-[11px] font-mono-tech font-bold" style={{ color: isOver ? '#f87171' : '#fbbf24' }}>
                  {isOver ? 'OVER' : 'kcal'}
                </span>
              </div>
              {/* Rainbow Polaroid Spectrum Strip */}
              <div className="mt-2 flex h-1 w-full overflow-hidden rounded-full">
                <span className="flex-1 bg-[#dc2626]" />
                <span className="flex-1 bg-[#f97316]" />
                <span className="flex-1 bg-[#facc15]" />
                <span className="flex-1 bg-[#16a34a]" />
                <span className="flex-1 bg-[#0284c7]" />
              </div>
            </div>

            {/* Cream Chin Margin Caption */}
            <div className="mt-1.5 flex items-center justify-between text-[9px] font-mono-tech font-bold text-[#3f3f46]">
              <span>+{consumed}</span>
              <span className="text-[#c2410c]">-{burned}</span>
              <span>/{target}</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

/**
 * 3 Vertical Graduated Darkroom Chemical Beakers with Spring Sloshing Liquid (POLAROID Macros)
 */
export const DarkroomBeakers = ({ macroCards, AnimatedNumber }) => {
  const [jostled, setJostled] = useState(null);

  return (
    <div className="liquid-glass rounded-[16px] p-3">
      <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5 text-[9px] font-mono-tech font-bold uppercase tracking-widest text-amber-200/80">
        <span>DEVELOPER BATH // C-41</span>
        <span>TAP TO AGITATE</span>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {macroCards.map((m, idx) => {
          const pct = m.goal > 0 ? Math.min(100, Math.round((m.grams / m.goal) * 100)) : 0;
          const fillH = Math.max(14, pct);
          const liquidColors = [
            'linear-gradient(180deg, rgba(239, 68, 68, 0.86), rgba(153, 27, 27, 0.96))',
            'linear-gradient(180deg, rgba(245, 158, 11, 0.86), rgba(180, 83, 9, 0.96))',
            'linear-gradient(180deg, rgba(16, 185, 129, 0.84), rgba(6, 95, 70, 0.96))'
          ];
          return (
            <motion.button
              key={m.label}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                androidBridge.haptic('tick');
                setJostled(idx);
                setTimeout(() => setJostled(null), 650);
              }}
              className="relative flex flex-col justify-between overflow-hidden rounded-[10px] p-2 text-left cursor-pointer"
              style={{
                height: '108px',
                background: 'rgba(12, 8, 10, 0.78)',
                border: '1.5px solid rgba(255,255,255,0.22)',
                boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.68)'
              }}
            >
              {/* Rising Chemical Fluid Meniscus */}
              <motion.div
                animate={{
                  height: `${fillH}%`,
                  rotate: jostled === idx ? [-3, 3, -1.5, 0] : 0
                }}
                transition={{ type: 'spring', stiffness: 160, damping: 14 }}
                className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden"
                style={{
                  background: liquidColors[idx],
                  borderTop: '2px solid rgba(255,255,255,0.52)'
                }}
              >
                <motion.span
                  animate={{ y: [6, -28], opacity: [0, 0.75, 0] }}
                  transition={{ duration: 2.2 + idx * 0.4, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute bottom-1 left-3 h-1.5 w-1.5 rounded-full bg-white/60"
                />
                <motion.span
                  animate={{ y: [4, -34], opacity: [0, 0.65, 0] }}
                  transition={{ duration: 2.6 + idx * 0.3, repeat: Infinity, ease: 'easeOut', delay: 0.8 }}
                  className="absolute bottom-1 right-4 h-1 w-1 rounded-full bg-white/50"
                />
              </motion.div>

              {/* Left Glass Graduated Calibration Ticks */}
              <div className="pointer-events-none absolute left-1 inset-y-4 flex flex-col justify-between opacity-35">
                <span className="h-[1px] w-2 bg-white" />
                <span className="h-[1px] w-3 bg-white" />
                <span className="h-[1px] w-2 bg-white" />
              </div>

              {/* Clean Pill-Framed Labels Never Intersected by Meniscus */}
              <div className="pointer-events-none relative z-10 flex items-center justify-between rounded-[4px] bg-black/45 px-1.5 py-0.5 backdrop-blur-[2px]">
                <span className="text-[9.5px] font-mono-tech font-bold uppercase text-white">
                  {m.label}
                </span>
                <span className="text-[9px] font-mono-tech font-bold text-amber-200">{pct}%</span>
              </div>

              <div className="pointer-events-none relative z-10 my-auto pl-1">
                <span className="inline-block rounded-[5px] bg-black/45 px-1.5 py-0.5 backdrop-blur-[2px]">
                  <AnimatedNumber
                    value={m.grams}
                    suffix="g"
                    className="text-xl font-extrabold leading-none text-white"
                  />
                </span>
              </div>

              <div className="pointer-events-none relative z-10 flex items-center justify-between rounded-[4px] bg-black/45 px-1.5 py-0.5 text-[8.5px] font-mono-tech font-bold text-white/90 backdrop-blur-[2px]">
                <span>/{m.goal}g</span>
                <span>ml</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/**
 * 35mm Sprocket Film Strip Navigation Bar (POLAROID Dock)
 */
export const PolaroidFilmStripNav = ({ tabs, activePage, onSelect }) => (
  <nav
    className="fixed left-1/2 z-30 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[360px] select-none"
    style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
  >
    <div
      className="relative rounded-[8px] bg-[#141012] px-2.5 py-2"
      style={{
        border: '1.5px solid rgba(255,255,255,0.22)',
        boxShadow: '0 14px 32px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.18)'
      }}
    >
      {/* Top 35mm Film Sprocket Holes */}
      <div className="mb-1.5 flex justify-between px-1">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className="h-1.5 w-3 rounded-[1px] bg-[#3f2e32]/90" />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {tabs.map((tab, i) => {
          const Icon = tab.icon;
          const active = activePage === tab.id;
          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                androidBridge.haptic('tick');
                onSelect(tab.id);
              }}
              className="flex h-9 items-center justify-center gap-1.5 rounded-[4px] font-mono-tech text-[11px] font-bold uppercase cursor-pointer"
              style={
                active
                  ? {
                      background: '#dc2626',
                      color: '#fff',
                      boxShadow: '0 0 14px rgba(220,38,38,0.55), inset 0 1px 0 rgba(255,255,255,0.4)'
                    }
                  : {
                      background: '#1f191b',
                      color: '#d6c4c6',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }
              }
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{`${i + 1}A ${tab.label}`}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom 35mm Film Sprocket Holes */}
      <div className="mt-1.5 flex justify-between px-1">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className="h-1.5 w-3 rounded-[1px] bg-[#3f2e32]/90" />
        ))}
      </div>
    </div>
  </nav>
);
