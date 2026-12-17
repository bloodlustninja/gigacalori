import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Flame, Compass, LineChart, Camera, Aperture } from 'lucide-react';
import sx70CameraImg from '../../assets/themes/polaroid/sx70_camera.webp';
import darkroomBenchImg from '../../assets/themes/polaroid/darkroom_bench.webp';

/**
 * 1. DarkroomBackdrop — Crimson ruby safelight atmosphere + glistening tray edge
 */
export function DarkroomBackdrop() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0">
      {/* Base obsidian darkroom cavity with deep crimson center vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 18%, rgba(127, 29, 29, 0.34) 0%, rgba(28, 7, 10, 0.94) 56%, #070203 100%)',
        }}
      />

      {/* Overhead Safelight Cone */}
      <motion.div
        animate={{ opacity: [0.38, 0.56, 0.38], scale: [1, 1.05, 1] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[360px] rounded-full blur-[56px]"
        style={{
          background:
            'radial-gradient(circle, rgba(239, 68, 68, 0.36) 0%, rgba(185, 28, 28, 0.14) 52%, transparent 78%)',
        }}
      />

      {/* Subtle Darkroom Developer Tray Liquid Texture anchored low */}
      <img
        src={darkroomBenchImg}
        alt=""
        loading="eager"
        decoding="sync"
        className="absolute inset-x-0 bottom-0 w-full h-[38vh] object-cover opacity-[0.22] mix-blend-screen"
        style={{
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)',
        }}
      />

      {/* Precision 35mm Ilford / Kodak sprocket edge perforation rails */}
      <div
        className="absolute inset-y-0 left-1 w-3 opacity-[0.14]"
        style={{
          backgroundImage: 'repeating-linear-gradient(180deg, transparent 0px, transparent 10px, #ef4444 10px, #ef4444 18px)',
        }}
      />
      <div
        className="absolute inset-y-0 right-1 w-3 opacity-[0.14]"
        style={{
          backgroundImage: 'repeating-linear-gradient(180deg, transparent 0px, transparent 10px, #ef4444 10px, #ef4444 18px)',
        }}
      />
    </div>
  );
}

/**
 * 2. PolaroidCameraHero — Photorealistic 1972 SX-70 Camera Ejecting Developing Instant Print
 */
export function PolaroidCameraHero({
  remaining,
  consumed,
  burned,
  target,
  goal,
  ratio,
  isOver,
  impulseKey,
  AnimatedNumber,
}) {
  const clamped = Math.min(1, Math.max(0.06, ratio));
  const NumComp = AnimatedNumber || (({ value }) => <span>{Math.round(value)}</span>);
  const expCount = Math.max(1, Math.min(36, Math.round(clamped * 36)));

  return (
    <div className="relative mx-auto w-full max-w-[404px] pt-1 pb-2 select-none">
      {/* Studio SX-70 Darkroom Booth */}
      <motion.div
        key={impulseKey}
        initial={{ y: -4 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        className="relative flex flex-col items-center"
      >
        {/* Soft crimson backlight halo behind folding chrome wedges */}
        <div
          className="relative z-10 w-full flex flex-col items-center"
          style={{ filter: 'drop-shadow(0 18px 28px rgba(0, 0, 0, 0.85))' }}
        >
          <div className="relative w-[228px] sm:w-[244px] aspect-[642/597] flex items-center justify-center">
            {/* Ruby safelight optical glow behind camera body */}
            <div
              className="absolute inset-4 rounded-full blur-2xl pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(239, 68, 68, 0.42) 0%, rgba(127, 29, 29, 0.16) 65%, transparent 100%)',
              }}
            />

            {/* Authentic Studio SX-70 Folding Camera */}
            <motion.img
              src={sx70CameraImg}
              alt="1972 Polaroid SX-70 Camera"
              loading="eager"
              decoding="sync"
              animate={{ scale: [1, 1.008, 1] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 w-full h-full object-contain pointer-events-none"
            />

            {/* Blinking Ruby Shutter / Exposure LED overlay near SX-70 red trigger button */}
            <motion.div
              animate={{ opacity: [0.35, 1, 0.35], scale: [0.92, 1.15, 0.92] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute z-20 left-[38%] top-[53%] w-3 h-3 rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(circle, #fca5a5 0%, #ef4444 55%, transparent 100%)',
                boxShadow: '0 0 14px #ef4444, 0 0 24px rgba(239,68,68,0.8)',
              }}
            />

            {/* Floating Optical Lens Calibration Badge */}
            <div
              className="absolute -right-5 top-2 z-20 rounded-md px-2 py-1 border text-[9px] font-mono-tech uppercase tracking-[0.14em]"
              style={{
                background: 'rgba(18, 6, 8, 0.92)',
                borderColor: 'rgba(239, 68, 68, 0.45)',
                color: '#fca5a5',
                boxShadow: '0 6px 16px rgba(0,0,0,0.7)',
              }}
            >
              <div className="flex items-center gap-1">
                <Aperture className="w-2.5 h-2.5 text-red-400" />
                <span>f/8 · 116mm</span>
              </div>
              <div className="text-[8px] text-zinc-400 mt-0.5">EXP {expCount}/36</div>
            </div>
          </div>

          {/* Dark metallic film ejection roller lip overlapping camera base */}
          <div
            className="relative z-20 -mt-5 w-[314px] h-[11px] rounded-full border-t border-white/15"
            style={{
              background: 'linear-gradient(180deg, #1b191b 0%, #050405 100%)',
              boxShadow: '0 8px 16px rgba(0,0,0,0.9)',
            }}
          />
        </div>

        {/* Ejected SX-70 Instant Film Print */}
        <motion.div
          key={`print-${impulseKey}`}
          initial={{ y: -16, opacity: 0.92 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="relative z-10 -mt-[4px] w-[306px] rounded-[4px] p-[13px] pb-[18px]"
          style={{
            background: 'linear-gradient(165deg, #fbf8f1 0%, #f1ecdf 100%)',
            boxShadow:
              '0 22px 44px -10px rgba(0, 0, 0, 0.92), 0 0 0 1px rgba(255,255,255,0.5) inset',
          }}
        >
          {/* Glossy Silver-Halide Developing Image Well */}
          <div
            className="relative overflow-hidden rounded-[2px] border border-black/40 px-4 pt-3.5 pb-4 text-center"
            style={{
              background:
                'radial-gradient(ellipse 100% 90% at 50% 25%, rgba(153, 27, 27, 0.72) 0%, rgba(29, 9, 12, 0.96) 65%, #0b0406 100%)',
              boxShadow: 'inset 0 2px 14px rgba(0,0,0,0.95)',
            }}
          >
            {/* Dynamic chemical wash emulsion sheen */}
            <motion.div
              animate={{ opacity: [0.16, 0.34, 0.16] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `linear-gradient(180deg, rgba(239,68,68,${0.12 + clamped * 0.25}) 0%, rgba(245,158,11,0.12) 100%)`,
              }}
            />

            {/* Top viewfinder reticle corners */}
            <div className="relative z-10 flex items-center justify-between text-[9px] font-mono-tech tracking-[0.2em] uppercase text-red-200/80 mb-2">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                {goal} CUT/LAB
              </span>
              <span>{Math.round(ratio * 100)}% DEV</span>
            </div>

            {/* Big remaining metric inside emulsion frame */}
            <div className="relative z-10 my-1">
              <div
                className="text-[46px] leading-none font-black font-mono-tech tracking-tight"
                style={{
                  color: isOver ? '#fca5a5' : '#fff5f2',
                  textShadow: '0 0 22px rgba(239, 68, 68, 0.55)',
                }}
              >
                <NumComp value={Math.abs(remaining)} />
              </div>
              <div className="mt-1 text-[10px] font-mono-tech uppercase tracking-[0.22em] text-red-200/75">
                {isOver ? 'KCAL OVEREXPOSED' : 'KCAL REMAINING'}
              </div>
            </div>

            {/* Exposure chemical fill progress hairline */}
            <div className="relative z-10 mt-3 h-1.5 w-full rounded-full bg-black/70 overflow-hidden border border-red-900/50">
              <motion.div
                className="h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, Math.round(ratio * 100))}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                style={{
                  background: isOver
                    ? 'linear-gradient(90deg, #ef4444, #f87171)'
                    : 'linear-gradient(90deg, #991b1b 0%, #ef4444 65%, #fca5a5 100%)',
                }}
              />
            </div>

            {/* Bottom exposure strip telemetry */}
            <div className="relative z-10 mt-3 pt-2.5 border-t border-red-300/20 grid grid-cols-3 text-center">
              <div>
                <div className="text-[8px] font-mono-tech tracking-[0.16em] text-red-200/60">TARGET</div>
                <div className="text-[12px] font-bold font-mono-tech text-zinc-100">{target}</div>
              </div>
              <div>
                <div className="text-[8px] font-mono-tech tracking-[0.16em] text-red-200/60">EXPOSED</div>
                <div className="text-[12px] font-bold font-mono-tech text-red-300">{consumed}</div>
              </div>
              <div>
                <div className="text-[8px] font-mono-tech tracking-[0.16em] text-red-200/60">BURN</div>
                <div className="text-[12px] font-bold font-mono-tech text-amber-300">{burned}</div>
              </div>
            </div>
          </div>

          {/* Authentic Classic Polaroid White Chin Caption */}
          <div className="mt-2.5 px-1 flex items-center justify-between text-[#272022]">
            <span
              className="text-[14px] leading-none"
              style={{ fontFamily: "'Patrick Hand', cursive" }}
            >
              SX-70 Instant · Darkroom Bath #{expCount}
            </span>
            <span className="text-[9px] font-mono-tech uppercase tracking-[0.14em] text-zinc-500 flex items-center gap-1">
              <Camera className="w-3 h-3 text-red-700" />
              POLAPULSE
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * 3. DarkroomBeakers — Graduated Chemical Reagent Baths (Developer / Stop / Fixer)
 */
export function DarkroomBeakers({ macroCards, AnimatedNumber }) {
  const NumComp = AnimatedNumber || (({ value }) => <span>{Math.round(value)}</span>);
  const liquidStyles = useMemo(
    () => [
      { reagent: 'DEV D-76', grad: 'linear-gradient(180deg, rgba(248,113,113,0.75) 0%, rgba(185,28,28,0.92) 100%)', rim: '#fca5a5' },
      { reagent: 'STOP BATH', grad: 'linear-gradient(180deg, rgba(251,191,36,0.72) 0%, rgba(180,83,9,0.92) 100%)', rim: '#fde68a' },
      { reagent: 'FIXER F-5', grad: 'linear-gradient(180deg, rgba(244,114,182,0.72) 0%, rgba(157,23,77,0.92) 100%)', rim: '#fbcfe8' },
    ],
    []
  );

  return (
    <div
      className="relative rounded-2xl p-3 border overflow-hidden"
      style={{
        background: 'rgba(18, 7, 9, 0.92)',
        borderColor: 'rgba(239, 68, 68, 0.25)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 14px 28px rgba(0,0,0,0.65)',
      }}
    >
      <div className="flex items-center justify-between mb-2.5 px-1">
        <span className="text-[9px] font-mono-tech uppercase tracking-[0.2em] text-red-300/80">
          CHEMICAL REAGENT RACK · MACRO BATHS
        </span>
        <span className="text-[9px] font-mono-tech text-zinc-500">20°C SAFELIGHT</span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {macroCards.map((m, idx) => {
          const grams = Number(m.grams ?? m.val ?? 0);
          const goal = Math.max(1, Number(m.goal ?? m.target ?? 100));
          const pct = Math.min(100, Math.max(8, Math.round((grams / goal) * 100)));
          const st = liquidStyles[idx] || liquidStyles[0];
          return (
            <div
              key={m.label}
              className="relative flex flex-col items-center rounded-xl pt-2 pb-2.5 px-2 border"
              style={{
                background: 'linear-gradient(180deg, rgba(34,12,16,0.78) 0%, rgba(11,4,5,0.94) 100%)',
                borderColor: 'rgba(255, 255, 255, 0.08)',
              }}
            >
              <span className="text-[8px] font-mono-tech uppercase tracking-[0.16em] text-red-200/55 mb-1.5">
                {st.reagent}
              </span>

              {/* Tall Glass Cylinder Beaker */}
              <div
                className="relative w-12 h-[66px] rounded-b-[10px] rounded-t-[3px] border border-white/25 overflow-hidden bg-black/75"
                style={{
                  boxShadow: 'inset 2px 0 6px rgba(255,255,255,0.14), inset -3px 0 8px rgba(0,0,0,0.85)',
                }}
              >
                {/* Rising reagent fluid with meniscus lip */}
                <motion.div
                  className="absolute inset-x-0 bottom-0"
                  initial={{ height: '10%' }}
                  animate={{ height: `${pct}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  style={{ background: st.grad }}
                >
                  <div
                    className="absolute top-0 inset-x-0 h-[2px] opacity-90"
                    style={{ background: st.rim }}
                  />
                  {/* Micro rising agitation bubbles inside reagent liquid */}
                  <motion.div
                    animate={{ y: [0, -28], opacity: [0.75, 0] }}
                    transition={{ duration: 2.2 + idx * 0.4, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute bottom-1 left-2.5 w-1 h-1 rounded-full bg-white/75"
                  />
                  <motion.div
                    animate={{ y: [0, -22], opacity: [0.65, 0] }}
                    transition={{ duration: 1.8 + idx * 0.5, delay: 0.7, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute bottom-1 right-2.5 w-1.5 h-1.5 rounded-full bg-white/55"
                  />
                </motion.div>

                {/* Etched volumetric ml lines */}
                {[25, 50, 75].map((tick) => (
                  <div
                    key={tick}
                    className="absolute left-0 w-2.5 h-[1px] bg-white/35"
                    style={{ bottom: `${tick}%` }}
                  />
                ))}
              </div>

              <div className="mt-2 text-center leading-tight">
                <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-zinc-200">
                  {m.label}
                </div>
                <div className="text-[12px] font-black font-mono-tech text-red-300 mt-0.5">
                  <NumComp value={grams} />
                  <span className="text-[9px] font-normal text-zinc-400">/{goal}g</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 4. PolaroidForgeHeader — Enlarger Exposure Bench Banner for ForgeView
 */
export function PolaroidForgeHeader({ burned = 0, completedCount = 0, totalCount = 0, activeSplit = 'PUSH' }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border mb-1"
      style={{
        borderColor: 'rgba(239, 68, 68, 0.35)',
        boxShadow: '0 14px 30px rgba(0, 0, 0, 0.65)',
      }}
    >
      <img
        src={darkroomBenchImg}
        alt="Darkroom Agitation Trays"
        loading="eager"
        decoding="sync"
        className="w-full h-[104px] object-cover object-center opacity-85"
      />
      <div
        className="absolute inset-0 flex items-center justify-between px-4"
        style={{
          background: 'linear-gradient(90deg, rgba(12,4,6,0.92) 0%, rgba(28,8,12,0.72) 55%, rgba(12,4,6,0.88) 100%)',
        }}
      >
        <div>
          <div className="flex items-center gap-1.5 text-[9px] font-mono-tech uppercase tracking-[0.2em] text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            SAFELIGHT LAB · {activeSplit}
          </div>
          <div className="text-[17px] font-extrabold text-zinc-100 mt-0.5 tracking-tight">
            Darkroom Burn &amp; Sets
          </div>
        </div>
        <div className="text-right">
          <div className="text-[18px] font-black font-mono-tech text-red-300 leading-none">
            {burned} <span className="text-[10px]">kcal</span>
          </div>
          <div className="text-[9px] font-mono-tech text-zinc-400 mt-1">
            {completedCount}/{totalCount} EXPOSED
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 5. PolaroidPulseHeader — Contact Sheet Densitometry Header for PulseView
 */
export function PolaroidPulseHeader({ avgIntake, streak }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border mb-1"
      style={{
        borderColor: 'rgba(239, 68, 68, 0.4)',
        background: 'linear-gradient(135deg, #1b080b 0%, #090304 100%)',
        boxShadow: '0 14px 28px rgba(0, 0, 0, 0.72)',
      }}
    >
      <img
        src={darkroomBenchImg}
        alt="Silver Halide Tray Bath"
        loading="eager"
        decoding="sync"
        className="w-full h-[102px] object-cover object-center opacity-75"
      />
      <div
        className="absolute inset-0 flex items-center justify-between px-4"
        style={{
          background: 'linear-gradient(90deg, rgba(14,4,6,0.9) 0%, rgba(20,6,9,0.58) 55%, rgba(12,4,6,0.88) 100%)',
        }}
      >
        <div>
          <div className="flex items-center gap-1.5 text-[9px] font-mono-tech uppercase tracking-[0.2em] text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            ILFORD HP5 · DENSITOMETRY ARCHIVE
          </div>
          <div className="text-[17px] font-extrabold text-zinc-100 mt-0.5 tracking-tight">
            30-Frame Contact Sheet
          </div>
          <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/55 border border-red-500/35 text-[8px] font-mono-tech text-red-200/80">
            <span>ASA 400</span>
            <span>·</span>
            <span>{streak}D RUN</span>
          </div>
        </div>
        <div className="text-right font-mono-tech">
          <div className="text-[18px] font-black text-red-300 leading-none">{avgIntake} kcal</div>
          <div className="text-[9px] text-zinc-400 mt-1">MEAN EXPOSURE</div>
        </div>
      </div>
    </div>
  );
}

/**
 * 6. PolaroidFilmStripNav — 35mm Sprocket Negative Dock
 */
export function PolaroidFilmStripNav({ tabs, activePage, onSelect }) {
  const numMap = {
    NUTRITION: '01 EXPOSE',
    ACTIVITY: '02 SCOUT',
    TELEMETRY: '03 PRINT',
  };

  return (
    <nav
      className="fixed left-1/2 z-30 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[366px] select-none"
      style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div
        className="relative w-full rounded-[14px] overflow-hidden border"
        style={{
          background: 'linear-gradient(180deg, rgba(27,10,13,0.96) 0%, rgba(11,4,5,0.98) 100%)',
          borderColor: 'rgba(239, 68, 68, 0.48)',
          boxShadow: '0 18px 36px rgba(0,0,0,0.88), inset 0 1px 0 rgba(255,255,255,0.1)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Top 35mm Sprocket Perforation Strip */}
        <div
          className="h-[6px] w-full opacity-75"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent 0px, transparent 5px, rgba(250,247,240,0.42) 5px, rgba(250,247,240,0.42) 11px, transparent 11px, transparent 18px)',
          }}
        />

        <div className="grid grid-cols-3 gap-1.5 p-1.5">
          {tabs.map((tab) => {
            const isActive = activePage === tab.id;
            const Icon = tab.icon || Flame;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelect(tab.id)}
                className="relative flex items-center justify-center gap-1.5 py-2.5 rounded-[9px] text-[10px] font-mono-tech font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer"
                style={{
                  color: isActive ? '#ffffff' : '#a1a1aa',
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="polaroid-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    className="absolute inset-0 rounded-[9px]"
                    style={{
                      background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
                      boxShadow: '0 0 16px rgba(239,68,68,0.55), inset 0 1px 0 rgba(255,255,255,0.25)',
                    }}
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">{numMap[tab.id] || tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom 35mm Sprocket Perforation Strip */}
        <div
          className="h-[6px] w-full opacity-75"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent 0px, transparent 5px, rgba(250,247,240,0.42) 5px, rgba(250,247,240,0.42) 11px, transparent 11px, transparent 18px)',
          }}
        />
      </div>
    </nav>
  );
}
