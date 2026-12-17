import React, { useId } from 'react';
import { motion } from 'motion/react';
import { androidBridge } from '../../engine/nutritionEngine';

/**
 * Cold-Press Archival Watercolor Paper & Floating Botanical Leaves Backdrop (GHIBLI)
 */
export const GhibliWatercolorBackdrop = () => (
  <div
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    style={{
      background: 'linear-gradient(180deg, #f3ecdc 0%, #f7f1e5 55%, #ebe4d2 100%)'
    }}
  >
    {/* Subtle Soft Sky & Moss Watercolor Pigment Washes */}
    <motion.div
      animate={{ scale: [1, 1.07, 1], x: [-12, 16, -12] }}
      transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -top-24 -left-16 h-80 w-80 rounded-full blur-[70px] opacity-35"
      style={{ background: 'radial-gradient(circle, #7fb3d5, transparent 70%)' }}
    />
    <motion.div
      animate={{ scale: [1.04, 0.96, 1.04], y: [10, -14, 10] }}
      transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-8 -right-12 h-80 w-80 rounded-full blur-[75px] opacity-35"
      style={{ background: 'radial-gradient(circle, #82b38c, transparent 70%)' }}
    />

    {/* Drifting Hand-Inked Botanical Leaf Sprigs in Outer Margins */}
    <motion.svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      initial={{ x: '-8vw', y: 90, rotate: -10 }}
      animate={{ x: ['-8vw', '46vw', '108vw'], y: [90, 125, 78], rotate: [-10, 22, -8] }}
      transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
      className="fixed top-12 left-0 opacity-45"
    >
      <path d="M 4 18 Q 16 4, 28 14 Q 16 26, 4 18 Z" fill="#6b9e78" stroke="#2d3b2d" strokeWidth="1.2" />
      <path d="M 4 18 Q 16 15, 28 14" fill="none" stroke="#2d3b2d" strokeWidth="1" />
    </motion.svg>

    <motion.svg
      width="26"
      height="26"
      viewBox="0 0 28 28"
      initial={{ x: '108vw', y: 360, rotate: 15 }}
      animate={{ x: ['108vw', '52vw', '-8vw'], y: [360, 392, 340], rotate: [15, -18, 12] }}
      transition={{ duration: 29, repeat: Infinity, ease: 'linear', delay: 4 }}
      className="fixed top-12 left-0 opacity-40"
    >
      <path d="M 4 14 Q 14 2, 24 14 Q 14 24, 4 14 Z" fill="#e29578" stroke="#3d2c24" strokeWidth="1.2" />
    </motion.svg>

    {/* Sketchbook Margin Spine Thread Guide on Desktop/Tablet */}
    <div className="hidden sm:block absolute inset-y-0 left-8 border-l-2 border-dashed border-[#c96a42]/25" />
  </div>
);

/**
 * Field Journal Spread Hero with SVG Turbulence Watercolor Pigment Wash & Wax Stamp (GHIBLI)
 */
export const GhibliJournalHero = ({
  remaining,
  consumed,
  burned,
  target,
  goal,
  ratio,
  isOver,
  AnimatedNumber
}) => {
  const uid = useId().replace(/:/g, '');
  const pct = Math.min(100, Math.round((ratio || 0) * 100));

  return (
    <div
      className="relative overflow-hidden rounded-[12px] p-4"
      style={{
        background: '#faf6ec',
        border: '1.5px solid #3c362c',
        boxShadow: '3px 4px 0 rgba(60, 54, 44, 0.16), inset 0 0 36px rgba(186, 166, 124, 0.18)'
      }}
    >
      {/* Living Watercolor Wash Underlay Using SVG Turbulence Displacement */}
      <svg className="pointer-events-none absolute -right-8 -top-8 h-52 w-52 opacity-40" viewBox="0 0 200 200">
        <defs>
          <filter id={`ghibli-wash-${uid}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="18" />
          </filter>
        </defs>
        <g filter={`url(#ghibli-wash-${uid})`}>
          <circle cx="115" cy="95" r="68" fill={isOver ? '#e07a5f' : '#74a892'} fillOpacity="0.65" />
          <circle cx="84" cy="122" r="44" fill="#6b9ac4" fillOpacity="0.52" />
        </g>
      </svg>

      {/* Top Journal Chapter Header & Wax Seal */}
      <div className="relative z-10 flex items-center justify-between border-b border-[#3c362c]/20 pb-2">
        <span className="italic text-xs font-semibold text-[#5a5143]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
          Field Entry · Day Log
        </span>
        <div
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#faf6ec]"
          style={{
            background: isOver ? '#b91c1c' : '#c96a42',
            boxShadow: '0 2px 0 #7c2d12'
          }}
        >
          <span>{goal}</span>
          <span>· {pct}%</span>
        </div>
      </div>

      {/* Main Spread Typography + Botanical Sketch */}
      <div className="relative z-10 mt-3 flex items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-widest text-[#6b6252]">
            {isOver ? 'Surplus Harvested' : 'Remaining Field Budget'}
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <AnimatedNumber
              value={Math.abs(remaining)}
              className="text-[44px] font-extrabold leading-none tracking-tight text-[#2b261e]"
            />
            <span className="italic text-sm font-bold" style={{ color: isOver ? '#b91c1c' : '#4a7c59', fontFamily: "'Playfair Display', serif" }}>
              {isOver ? 'over' : 'kcal'}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-[#5a5143]">
            <span><strong className="text-[#2b261e]">{consumed}</strong> harvested</span>
            <span>·</span>
            <span className="text-[#c96a42]">-{burned} trek</span>
            <span>·</span>
            <span>{target} goal</span>
          </div>
        </div>

        {/* Hand-Inked Gently Rocking Sun & Botanical Leaf Emblem */}
        <motion.svg
          width="86"
          height="86"
          viewBox="0 0 90 90"
          animate={{ y: [0, -3.5, 0], rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="shrink-0"
        >
          <circle cx="45" cy="45" r="30" fill="#fde68a" fillOpacity="0.6" stroke="#3c362c" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M 45 72 Q 45 46, 45 24" fill="none" stroke="#3d5a45" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 45 50 Q 26 42, 24 28 Q 40 30, 45 48 Z" fill="#6b9e78" stroke="#2d3b2d" strokeWidth="1.5" />
          <path d="M 45 42 Q 66 34, 68 20 Q 52 22, 45 40 Z" fill="#81b29a" stroke="#2d3b2d" strokeWidth="1.5" />
          <circle cx="45" cy="22" r="5" fill="#e07a5f" stroke="#3c362c" strokeWidth="1.4" />
        </motion.svg>
      </div>

      {/* Hand-Painted Brushstroke Progress Bar */}
      <div className="relative z-10 mt-3 h-3.5 w-full overflow-hidden rounded-full bg-[#e6decb] border border-[#3c362c]/35">
        <motion.div
          animate={{ width: `${Math.max(4, pct)}%` }}
          transition={{ type: 'spring', stiffness: 140, damping: 20 }}
          className="h-full rounded-full"
          style={{
            background: isOver
              ? 'linear-gradient(90deg, #e07a5f, #b91c1c)'
              : 'linear-gradient(90deg, #6b9e78 0%, #5b8fb9 100%)'
          }}
        />
      </div>
    </div>
  );
};

/**
 * Hand-Painted Organic Watercolor Swatch Pebble Macro Tokens (GHIBLI Macros)
 */
export const GhibliBotanicalMacros = ({ macroCards, AnimatedNumber }) => {
  const fills = ['#f4d6cc', '#d4e4ed', '#f4e6c1'];
  const washes = ['#c96a42', '#4d7ea8', '#b78929'];
  const shapes = [
    '26% 32% 24% 28% / 24% 22% 28% 26%',
    '28% 24% 30% 22% / 22% 28% 24% 26%',
    '24% 28% 26% 30% / 26% 24% 22% 28%'
  ];

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {macroCards.map((m, idx) => {
        const pct = m.goal > 0 ? Math.min(100, Math.round((m.grams / m.goal) * 100)) : 0;
        return (
          <motion.div
            key={m.label}
            whileHover={{ y: -2, rotate: idx % 2 === 0 ? -1 : 1 }}
            whileTap={{ scale: 0.96 }}
            className="px-3 py-3 flex flex-col justify-between gap-2"
            style={{
              background: fills[idx],
              borderRadius: shapes[idx],
              border: '1.5px solid #3c362c',
              boxShadow: '2px 3px 0 rgba(60,54,44,0.18)'
            }}
          >
            <div className="flex items-center justify-between px-1">
              <span className="italic text-xs font-bold text-[#2b261e]" style={{ fontFamily: "'Playfair Display', serif" }}>
                {m.label}
              </span>
              <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#3c362c]" style={{ background: washes[idx] }} />
            </div>

            <div className="text-center text-2xl font-extrabold leading-none text-[#2b261e]">
              <AnimatedNumber value={m.grams} suffix="g" />
            </div>

            <div className="text-center text-[10px] font-bold text-[#5a5143]">
              {pct}% · /{m.goal}g
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

/**
 * Woven Stitched Silk Bookmark Ribbon Tabs Dock (GHIBLI)
 */
export const GhibliRibbonNav = ({ tabs, activePage, onSelect }) => (
  <nav
    className="fixed left-1/2 z-30 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[360px] select-none"
    style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
  >
    <div
      className="grid grid-cols-3 gap-2 rounded-[14px] bg-[#faf6ec] p-1.5"
      style={{
        border: '1.5px solid #3c362c',
        boxShadow: '0 10px 24px rgba(45,40,30,0.18), 2px 3px 0 #3c362c'
      }}
    >
      {tabs.map((tab) => {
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
            className="flex h-10 items-center justify-center gap-1.5 rounded-[10px] text-xs font-bold cursor-pointer"
            style={
              active
                ? {
                    background: '#4a7c59',
                    color: '#faf6ec',
                    border: '1.5px solid #2d3b2d',
                    boxShadow: '0 2px 0 #2d3b2d'
                  }
                : {
                    background: 'transparent',
                    color: '#5a5143'
                  }
            }
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{tab.label}</span>
          </motion.button>
        );
      })}
    </div>
  </nav>
);
