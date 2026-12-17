import React, { useId } from 'react';
import { motion } from 'motion/react';
import { androidBridge } from '../../engine/nutritionEngine';

/**
 * Steampunk Vacuum Nixie Valve & Brushed Brass Manifold Backdrop
 */
export const NixieBackdrop = () => (
  <div
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    style={{
      background: 'radial-gradient(ellipse at 50% 24%, #261408 0%, #120c09 52%, #080605 100%)'
    }}
  >
    {/* Warm Ionized Neon Plasma Glow Behind Tubes */}
    <motion.div
      animate={{ opacity: [0.35, 0.55, 0.35] }}
      transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute top-12 left-1/2 -translate-x-1/2 h-64 w-96 rounded-full blur-[95px]"
      style={{ background: 'rgba(255, 107, 26, 0.28)' }}
    />
    {/* Subtle Brushed Gunmetal Diagonal Hatch */}
    <div
      className="absolute inset-0 opacity-20"
      style={{
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(251,191,36,0.06) 0px, rgba(251,191,36,0.06) 1px, transparent 1px, transparent 16px)'
      }}
    />
  </div>
);

/**
 * Individual Arched Glass Vacuum Nixie Tube with Honeycomb Mesh & Stacked Cathodes
 */
const NixieDigitTube = ({ digit, ghostDigit, meshId }) => (
  <div
    className="relative flex h-[76px] w-[42px] items-center justify-center rounded-t-[20px] rounded-b-[5px] overflow-hidden"
    style={{
      background: 'linear-gradient(180deg, rgba(42,24,14,0.88) 0%, rgba(18,10,6,0.96) 100%)',
      border: '1.5px solid rgba(251, 191, 36, 0.42)',
      boxShadow: 'inset 0 4px 12px rgba(255, 107, 26, 0.22), 0 6px 14px rgba(0,0,0,0.65)'
    }}
  >
    {/* Inner Hexagonal Anode Mesh */}
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-25">
      <defs>
        <pattern id={meshId} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M 3 0 L 6 1.5 L 6 4.5 L 3 6 L 0 4.5 L 0 1.5 Z" fill="none" stroke="#92400e" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${meshId})`} />
    </svg>

    {/* Glass Highlight Specular */}
    <div
      className="pointer-events-none absolute left-1.5 top-2 bottom-3 w-[3px] rounded-full opacity-30"
      style={{ background: 'linear-gradient(180deg, #fff, transparent)' }}
    />

    {/* Unlit Stacked Ghost Wire Cathode Behind */}
    <span className="pointer-events-none absolute font-mono-tech text-[36px] font-light text-[#451a03]/45 select-none">
      {ghostDigit}
    </span>

    {/* Blazing Orange Neon Cathode Digit */}
    <motion.span
      key={digit}
      initial={{ opacity: 0.45, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.16 }}
      className="relative z-10 font-mono-tech text-[38px] font-bold leading-none select-none"
      style={{
        color: '#ffe8b3',
        textShadow: '0 0 6px #ff7b00, 0 0 16px #ff5500, 0 0 28px #ea580c'
      }}
    >
      {digit}
    </motion.span>

    {/* Brass Ceramic Socket Base Collar */}
    <div
      className="absolute inset-x-0 bottom-0 h-2"
      style={{
        background: 'linear-gradient(90deg, #78350f, #d97706, #78350f)',
        borderTop: '1px solid #fbbf24'
      }}
    />
  </div>
);

/**
 * Hero Bank: 4-Digit Glowing Nixie Rack + Brass Bourdon Pressure Dial Gauge
 */
export const NixieValveHero = ({ remaining, consumed, burned, target, goal, ratio, isOver }) => {
  const uid = useId().replace(/:/g, '');
  const valStr = String(Math.min(9999, Math.abs(Math.round(remaining)))).padStart(4, '0');
  const pct = Math.round((ratio || 0) * 100);
  const needleDeg = Math.max(-120, Math.min(120, -120 + Math.min(1.2, ratio || 0) * 200));
  const ghosts = ['8', '3', '9', '0'];

  return (
    <div
      className="relative overflow-hidden rounded-[16px] p-3.5"
      style={{
        background: 'linear-gradient(165deg, #211914 0%, #140f0c 72%, #0c0907 100%)',
        border: '2px solid #92400e',
        boxShadow: '0 16px 36px rgba(0,0,0,0.78), inset 0 1px 0 rgba(251,191,36,0.35)'
      }}
    >
      {/* Riveted Top Brass Nameplate */}
      <div className="mb-3 flex items-center justify-between border-b border-amber-700/40 pb-2 text-[10px] font-mono-tech font-bold uppercase tracking-widest">
        <span className="text-amber-400">IN-14 // VALVE_CTR</span>
        <span className={isOver ? 'text-red-400' : 'text-amber-200'}>
          {goal} · {pct}% PSI
        </span>
      </div>

      {/* Left 4-Tube Nixie Digit Rack + Right Brass Bourdon Dial */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 text-[9px] font-mono-tech font-bold uppercase tracking-widest text-amber-300/75">
            {isOver ? 'PRESSURE OVERFLOW [KCAL]' : 'REMAINING CALORIE TUBES'}
          </div>

          <div className="flex items-center gap-1.5">
            {valStr.split('').map((ch, idx) => (
              <NixieDigitTube key={idx} digit={ch} ghostDigit={ghosts[idx]} meshId={`nix-${uid}-${idx}`} />
            ))}
          </div>

          <div className="mt-2.5 flex items-center gap-2 text-[10px] font-mono-tech font-bold text-amber-200/80">
            <span>IN:{consumed}</span>
            <span className="text-amber-600">|</span>
            <span className="text-orange-400">VENT:-{burned}</span>
            <span className="text-amber-600">|</span>
            <span className="text-amber-400">MAX:{target}</span>
          </div>
        </div>

        {/* Analog Brass Bourdon Pressure Gauge */}
        <div
          className="relative flex h-[96px] w-[96px] shrink-0 items-center justify-center rounded-full"
          style={{
            background: 'radial-gradient(circle at 38% 34%, #fef3c7, #d6c39b 68%, #9a7b4f 100%)',
            border: '4px solid #b45309',
            boxShadow: '0 8px 18px rgba(0,0,0,0.72), inset 0 2px 6px rgba(0,0,0,0.38)'
          }}
        >
          <svg viewBox="0 0 100 100" className="h-full w-full">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#451a03" strokeWidth="1.2" strokeDasharray="3 5" />
            <path d="M 22 74 A 34 34 0 1 1 78 74" fill="none" stroke="#78350f" strokeWidth="2" />
            <path d="M 22 30 A 34 34 0 0 1 74 26" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="2.5" strokeLinecap="round" />
            <text x="50" y="79" textAnchor="middle" fill="#451a03" fontSize="9" fontFamily="monospace" fontWeight="bold">
              {pct}%
            </text>
            <motion.g
              style={{ transformOrigin: '50px 50px' }}
              animate={{ rotate: needleDeg }}
              transition={{ type: 'spring', stiffness: 120, damping: 14 }}
            >
              <polygon points="48.5,52 50,15 51.5,52" fill="#dc2626" />
              <circle cx="50" cy="50" r="4.5" fill="#451a03" stroke="#fbbf24" strokeWidth="1.5" />
            </motion.g>
          </svg>
        </div>
      </div>
    </div>
  );
};

/**
 * Sight-Glass Brass Copper Oil Manifold Bars (NIXIE Macros)
 */
export const NixieManifoldBars = ({ macroCards, AnimatedNumber }) => (
  <div
    className="rounded-[14px] p-3.5"
    style={{
      background: 'linear-gradient(165deg, #1b1410 0%, #100c0a 100%)',
      border: '1.5px solid #92400e',
      boxShadow: '0 10px 24px rgba(0,0,0,0.65), inset 0 1px 0 rgba(251,191,36,0.28)'
    }}
  >
    <div className="mb-2 flex items-center justify-between text-[9px] font-mono-tech font-bold uppercase tracking-widest text-amber-400">
      <span>SIGHT-GLASS MANIFOLD // PSI</span>
      <span>OIL TEMP: OPTIMAL</span>
    </div>
    <div className="flex flex-col gap-2.5">
      {macroCards.map((m, idx) => {
        const pct = m.goal > 0 ? Math.min(100, Math.round((m.grams / m.goal) * 100)) : 0;
        const tubeColors = [
          'linear-gradient(90deg, #ea580c, #ff8c2a)',
          'linear-gradient(90deg, #ca8a04, #facc15)',
          'linear-gradient(90deg, #b91c1c, #f87171)'
        ];
        return (
          <div key={m.label} className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] font-mono-tech">
              <span className="font-bold uppercase text-amber-200">{`VALVE-${idx + 1} · ${m.label}`}</span>
              <span className="font-bold text-amber-100">
                <AnimatedNumber value={m.grams} suffix="g" /> / {m.goal}g ({pct}%)
              </span>
            </div>
            {/* Borosilicate Glass Pipe Container with End Clamps & Live Fluid Bubbles */}
            <div className="relative flex items-center">
              <span className="h-4 w-2 shrink-0 rounded-l-[2px] bg-gradient-to-b from-amber-300 to-amber-800 border border-amber-950" />
              <div
                className="relative h-3.5 flex-1 overflow-hidden bg-[#090705]"
                style={{ borderTop: '1.5px solid #b45309', borderBottom: '1.5px solid #b45309', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.85)' }}
              >
                <motion.div
                  animate={{ width: `${Math.max(6, pct)}%` }}
                  transition={{ type: 'spring', stiffness: 150, damping: 20 }}
                  className="relative h-full overflow-hidden"
                  style={{
                    background: tubeColors[idx],
                    boxShadow: '0 0 10px rgba(255, 115, 0, 0.5)'
                  }}
                >
                  <div className="absolute inset-x-1 top-0.5 h-[2px] rounded-full bg-white/40" />
                  <motion.span
                    animate={{ x: ['4%', '90%'], opacity: [0, 0.9, 0] }}
                    transition={{ duration: 2.2 + idx * 0.5, repeat: Infinity, ease: 'linear' }}
                    className="absolute top-1 h-1.5 w-1.5 rounded-full bg-amber-100"
                  />
                </motion.div>
              </div>
              <span className="h-4 w-2 shrink-0 rounded-r-[2px] bg-gradient-to-b from-amber-300 to-amber-800 border border-amber-950" />
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

/**
 * Brass Knife-Switch Navigation Bar (NIXIE Dock)
 */
export const NixieBrassSwitchNav = ({ tabs, activePage, onSelect }) => (
  <nav
    className="fixed left-1/2 z-30 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[360px] select-none"
    style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
  >
    <div
      className="grid grid-cols-3 gap-1.5 rounded-[12px] p-1.5"
      style={{
        background: 'linear-gradient(180deg, #291f19 0%, #140f0c 100%)',
        border: '2px solid #b45309',
        boxShadow: '0 14px 32px rgba(0,0,0,0.85), inset 0 1px 0 rgba(251,191,36,0.4)'
      }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activePage === tab.id;
        return (
          <motion.button
            key={tab.id}
            type="button"
            whileTap={{ y: 2 }}
            onClick={() => {
              androidBridge.haptic('tick');
              onSelect(tab.id);
            }}
            className="flex h-10 items-center justify-center gap-1.5 rounded-[8px] font-mono-tech text-[11px] font-bold uppercase cursor-pointer"
            style={
              active
                ? {
                    background: 'linear-gradient(180deg, #fb923c, #ea580c)',
                    color: '#1c0d04',
                    border: '1.5px solid #fde68a',
                    boxShadow: '0 0 14px rgba(255, 107, 26, 0.55)'
                  }
                : {
                    background: '#19120e',
                    color: '#d6a36b',
                    border: '1px solid #5c3a1e'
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
