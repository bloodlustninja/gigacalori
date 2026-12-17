import React from 'react';
import { motion } from 'motion/react';
import { Flame, Compass, LineChart } from 'lucide-react';
import nixieShellImg from '../../assets/themes/nixie/nixie_in18_shell.webp';
import bourdonDialImg from '../../assets/themes/nixie/bourdon_dial.webp';
import walnutBrassImg from '../../assets/themes/nixie/walnut_brass_panel.webp';

/**
 * 1. NixieBackdrop — Oiled Walnut Grain + Warm Cathode Amber Glow
 */
export function NixieBackdrop() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0">
      {/* Real American Walnut Woodgrain & Brass Frame Base */}
      <img
        src={walnutBrassImg}
        alt=""
        loading="eager"
        decoding="sync"
        className="absolute inset-0 w-full h-full object-cover opacity-[0.42]"
      />

      {/* Deep Espresso Vignette so instrument panels pop razor clean */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 22%, rgba(255, 107, 26, 0.14) 0%, rgba(16, 10, 6, 0.86) 62%, rgba(9, 5, 3, 0.97) 100%)',
        }}
      />

      {/* Subtle warm vacuum tube filament breath */}
      <motion.div
        animate={{ opacity: [0.35, 0.62, 0.35] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-10 left-1/2 -translate-x-1/2 w-[380px] h-[220px] rounded-full blur-[54px]"
        style={{
          background: 'radial-gradient(circle, rgba(255, 107, 26, 0.25) 0%, transparent 72%)',
        }}
      />
    </div>
  );
}

/**
 * Individual Real Glass IN-18 Tube Cell with Glowing Orange Cathode Numeral Inside Hex Mesh
 */
export function NixieDigitTube({ digit }) {
  return (
    <div className="relative w-[68px] sm:w-[74px] h-[168px] sm:h-[182px] flex items-center justify-center select-none">
      {/* Internal Vacuum Cavity Plasma Radial Glow */}
      <div
        className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 w-[48px] h-[94px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 115, 29, 0.56) 0%, rgba(234, 88, 12, 0.24) 55%, rgba(139, 92, 246, 0.14) 85%, transparent 100%)',
          filter: 'blur(7px)',
        }}
      />

      {/* Faint unlit background cathode stack ("8" wire silhouette depth) */}
      <span
        className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 font-mono-tech text-[46px] font-light pointer-events-none"
        style={{ color: 'rgba(255, 145, 77, 0.08)' }}
      >
        8
      </span>

      {/* Live Glowing Ionized Neon Digit Filament */}
      <motion.span
        key={digit}
        initial={{ opacity: 0.45, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 460, damping: 24 }}
        className="relative z-10 -mt-[26px] font-mono-tech text-[46px] sm:text-[50px] leading-none font-bold"
        style={{
          color: '#ffd09b',
          textShadow:
            '0 0 4px #fff7ed, 0 0 12px #ff8533, 0 0 26px #ff5500, 0 0 44px rgba(234, 88, 12, 0.9)',
        }}
      >
        {digit}
      </motion.span>

      {/* Photographed Soviet IN-18 Glass Dome + Hexagonal Copper Mesh + Knurled Brass Socket Overlay */}
      <img
        src={nixieShellImg}
        alt=""
        loading="eager"
        decoding="sync"
        className="absolute inset-0 z-20 w-full h-full object-contain pointer-events-none"
        style={{ filter: 'contrast(1.06) drop-shadow(0 8px 14px rgba(0,0,0,0.85))' }}
      />
    </div>
  );
}

/**
 * 2. NixieValveHero — 4-Tube IN-18 Bank + Live Riveted Bourdon Manometer Dial
 */
export function NixieValveHero({
  remaining,
  consumed,
  burned,
  target,
  goal,
  ratio,
  isOver,
}) {
  const padded = String(Math.min(9999, Math.abs(Math.round(remaining)))).padStart(4, '0');
  const clamped = Math.min(1, Math.max(0, ratio));
  // Gauge sweep -135deg (left ~7 o'clock) to +135deg (right ~5 o'clock) matching dial ticks
  const needleAngle = -135 + clamped * 270;

  return (
    <div
      className="relative mx-auto w-full max-w-[404px] rounded-[22px] overflow-hidden border p-3.5 select-none"
      style={{
        backgroundImage: `url(${walnutBrassImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderColor: 'rgba(217, 155, 67, 0.55)',
        boxShadow:
          '0 22px 46px rgba(0,0,0,0.88), inset 0 1px 0 rgba(254, 243, 199, 0.28), inset 0 0 40px rgba(0,0,0,0.75)',
      }}
    >
      {/* Brushed dark espresso overlay for high-contrast faceplate legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, rgba(16,9,5,0.72) 0%, rgba(12,7,4,0.84) 100%)' }}
      />

      <div className="relative z-10">
        {/* Engraved Brass Top Nameplate */}
        <div className="flex items-center justify-between px-1 pb-2.5 border-b border-amber-500/25">
          <div className="flex items-center gap-2">
            {/* Glowing miniature IN-3 neon indicator lamp */}
            <motion.span
              animate={{ opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-2.5 h-2.5 rounded-full"
              style={{
                background: '#ff7a29',
                boxShadow: '0 0 10px #ff6b1a, 0 0 2px #fff inset',
              }}
            />
            <span className="text-[10px] font-mono-tech font-bold uppercase tracking-[0.2em] text-amber-200/90">
              IN-18 CALORIMETER · 170V DC
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/40 text-[9px] font-mono-tech text-amber-300">
            {goal} MODE
          </span>
        </div>

        {/* Four Real Soviet IN-18 Glass Tubes Bank */}
        <div className="flex items-center justify-center gap-1 pt-2.5 pb-1">
          {padded.split('').map((d, idx) => (
            <NixieDigitTube key={idx} digit={d} />
          ))}
        </div>

        {/* Lower Analog Instrument Strip: Bourdon Dial Left + Brass Nameplate Readouts Right */}
        <div
          className="mt-1.5 rounded-xl border p-2.5 flex items-center gap-3"
          style={{
            background: 'linear-gradient(180deg, rgba(24,14,8,0.92) 0%, rgba(12,7,4,0.96) 100%)',
            borderColor: 'rgba(217, 155, 67, 0.35)',
            boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.85)',
          }}
        >
          {/* Real Photographed Bourdon Pressure Gauge + Live Sweeping Needle */}
          <div className="relative w-[86px] h-[86px] shrink-0">
            <img
              src={bourdonDialImg}
              alt="Bourdon Manometer Dial"
              loading="eager"
              decoding="sync"
              className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.9)]"
            />
            {/* Physics-driven Blued-Steel & Vermilion Tipped Needle */}
            <motion.svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full pointer-events-none"
              animate={{ rotate: needleAngle }}
              transition={{ type: 'spring', stiffness: 110, damping: 16 }}
              style={{ originX: '50%', originY: '50%' }}
            >
              <line x1="50" y1="62" x2="50" y2="17" stroke="#18181b" strokeWidth="3.2" strokeLinecap="round" />
              <line x1="50" y1="30" x2="50" y2="16" stroke="#dc2626" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="50" cy="50" r="5.5" fill="#92400e" stroke="#f59e0b" strokeWidth="1.2" />
            </motion.svg>
          </div>

          {/* Right Brass Engraving Plaque */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono-tech uppercase tracking-[0.18em] text-amber-400/80">
                {isOver ? 'PRESSURE OVERLOAD' : 'CAPACITY LEFT'}
              </span>
              <span className="text-[11px] font-bold font-mono-tech text-orange-400">
                {Math.round(ratio * 100)}% PSI
              </span>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-lg bg-black/55 border border-amber-700/35 py-1.5 px-1">
                <div className="text-[8px] font-mono-tech text-amber-200/60">TARGET</div>
                <div className="text-[12px] font-bold font-mono-tech text-amber-100">{target}</div>
              </div>
              <div className="rounded-lg bg-black/55 border border-amber-700/35 py-1.5 px-1">
                <div className="text-[8px] font-mono-tech text-amber-200/60">INTAKE</div>
                <div className="text-[12px] font-bold font-mono-tech text-orange-400">{consumed}</div>
              </div>
              <div className="rounded-lg bg-black/55 border border-amber-700/35 py-1.5 px-1">
                <div className="text-[8px] font-mono-tech text-amber-200/60">VENTED</div>
                <div className="text-[12px] font-bold font-mono-tech text-amber-300">{burned}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 3. NixieManifoldBars — IN-9 / IN-13 Horizontal Neon Plasma Gas Bargraphs
 */
export function NixieManifoldBars({ macroCards, AnimatedNumber }) {
  const NumComp = AnimatedNumber || (({ value }) => <span>{Math.round(value)}</span>);

  return (
    <div
      className="relative rounded-2xl border p-3.5 overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, rgba(31,19,11,0.95) 0%, rgba(16,9,5,0.98) 100%)',
        borderColor: 'rgba(217, 155, 67, 0.42)',
        boxShadow: 'inset 0 1px 0 rgba(254,243,199,0.14), 0 14px 28px rgba(0,0,0,0.65)',
      }}
    >
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[9px] font-mono-tech uppercase tracking-[0.2em] text-amber-300/85">
          IN-9 LINEAR PLASMA MANIFOLD
        </span>
        <span className="text-[9px] font-mono-tech text-orange-400/85">HV RAIL ACTIVE</span>
      </div>

      <div className="flex flex-col gap-2.5">
        {macroCards.map((m, idx) => {
          const grams = Number(m.grams ?? m.val ?? 0);
          const goal = Math.max(1, Number(m.goal ?? m.target ?? 100));
          const pct = Math.min(100, Math.max(6, Math.round((grams / goal) * 100)));
          return (
            <div key={m.label} className="flex items-center gap-2.5">
              {/* Engraved label plate */}
              <div className="w-[74px] shrink-0">
                <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-amber-200">
                  {m.label}
                </div>
                <div className="text-[11px] font-mono-tech font-bold text-orange-400">
                  <NumComp value={grams} />
                  <span className="text-[9px] text-amber-200/50">/{goal}g</span>
                </div>
              </div>

              {/* Brass-Capped Quartz Vacuum Plasma Bargraph Tube */}
              <div className="flex-1 flex items-center">
                <div className="w-2.5 h-5 rounded-l bg-gradient-to-b from-amber-300 via-amber-600 to-amber-900 border-r border-black/80" />
                <div
                  className="relative flex-1 h-4 bg-[#110804] border-y border-amber-500/35 overflow-hidden"
                  style={{ boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.95)' }}
                >
                  <motion.div
                    initial={{ width: '4%' }}
                    animate={{ width: `${pct}%` }}
                    transition={{ type: 'spring', stiffness: 140, damping: 18 }}
                    className="h-full relative"
                    style={{
                      background:
                        idx === 1
                          ? 'linear-gradient(90deg, #ea580c 0%, #fbbf24 85%, #fff7ed 100%)'
                          : 'linear-gradient(90deg, #c2410c 0%, #ff6b1a 82%, #ffedd5 100%)',
                      boxShadow: '0 0 12px rgba(255, 107, 26, 0.9)',
                    }}
                  />
                  {/* Glass top glint highlight */}
                  <div className="absolute top-[2px] inset-x-1 h-[1.5px] bg-white/25 rounded-full" />
                </div>
                <div className="w-2.5 h-5 rounded-r bg-gradient-to-b from-amber-300 via-amber-600 to-amber-900 border-l border-black/80" />
              </div>

              <span className="w-9 text-right text-[10px] font-mono-tech font-bold text-amber-200/75">
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 4. NixieForgeHeader — Riveted Walnut & Brass Output Manifold for ForgeView
 */
export function NixieForgeHeader({ burned = 0, completedCount = 0, totalCount = 0, activeSplit = 'PUSH' }) {
  const pct = totalCount > 0 ? completedCount / totalCount : 0;
  const miniAngle = -135 + pct * 270;
  return (
    <div
      className="relative overflow-hidden rounded-2xl border p-3.5 mb-1"
      style={{
        backgroundImage: `url(${walnutBrassImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderColor: 'rgba(217, 155, 67, 0.58)',
        boxShadow: '0 14px 30px rgba(0, 0, 0, 0.72)',
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(90deg, rgba(16,9,5,0.9) 0%, rgba(16,9,5,0.72) 100%)' }}
      />
      <div className="relative z-10 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          {/* Miniature Embedded Brass Bourdon Completion Gauge */}
          <div className="relative w-12 h-12 shrink-0">
            <img src={bourdonDialImg} alt="" loading="eager" decoding="sync" className="w-full h-full object-contain" />
            <motion.svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full pointer-events-none"
              animate={{ rotate: miniAngle }}
              transition={{ type: 'spring', stiffness: 130, damping: 18 }}
              style={{ originX: '50%', originY: '50%' }}
            >
              <line x1="50" y1="60" x2="50" y2="18" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
              <circle cx="50" cy="50" r="6" fill="#92400e" />
            </motion.svg>
          </div>
          <div>
            <div className="text-[9px] font-mono-tech uppercase tracking-[0.2em] text-orange-400">
              BRASS PATCHBAY · {activeSplit}
            </div>
            <div className="text-[16px] font-extrabold text-amber-100 mt-0.5 tracking-tight">
              Thermal Load &amp; Actuators
            </div>
          </div>
        </div>
        <div className="text-right font-mono-tech shrink-0">
          <div className="text-[17px] font-black text-orange-400">{burned} kcal</div>
          <div className="text-[9px] text-amber-200/70 mt-0.5">{completedCount}/{totalCount} RELAYS</div>
        </div>
      </div>
    </div>
  );
}

/**
 * 5. NixiePulseHeader — Cathode Oscilloscope Brass Plate for PulseView
 */
export function NixiePulseHeader({ avgIntake, streak }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border p-4 mb-1"
      style={{
        backgroundImage: `url(${walnutBrassImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'bottom',
        borderColor: 'rgba(217, 155, 67, 0.52)',
        boxShadow: '0 14px 28px rgba(0, 0, 0, 0.72)',
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,9,5,0.9) 0%, rgba(16,9,5,0.72) 100%), repeating-linear-gradient(90deg, rgba(255,107,26,0.06) 0px, rgba(255,107,26,0.06) 1px, transparent 1px, transparent 18px)',
        }}
      />
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[9px] font-mono-tech uppercase tracking-[0.18em] text-orange-400 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse shrink-0" />
            CRT SCOPE · TELEMETRY
          </div>
          <div className="text-[17px] font-extrabold text-amber-100 mt-0.5 tracking-tight">
            30-Day Cathode Waveform
          </div>
        </div>
        <div className="text-right font-mono-tech shrink-0">
          <div className="text-[17px] font-black text-orange-400 whitespace-nowrap">{avgIntake} kcal</div>
          <div className="text-[9px] text-amber-200/70 mt-0.5 whitespace-nowrap">{streak}D STREAK</div>
        </div>
      </div>
    </div>
  );
}

/**
 * 6. NixieBrassSwitchNav — Riveted Walnut & Brass Selector Dock
 */
export function NixieBrassSwitchNav({ tabs, activePage, onSelect }) {
  const numMap = { NUTRITION: 'CH-1 VALVE', ACTIVITY: 'CH-2 FORGE', TELEMETRY: 'CH-3 GAUGE' };

  return (
    <nav
      className="fixed left-1/2 z-30 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[366px] select-none"
      style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div
        className="relative w-full rounded-[16px] border p-1.5"
        style={{
          background: 'linear-gradient(180deg, rgba(39,23,13,0.96) 0%, rgba(20,11,6,0.98) 100%)',
          borderColor: 'rgba(217, 155, 67, 0.6)',
          boxShadow: '0 18px 36px rgba(0,0,0,0.9), inset 0 1px 0 rgba(254, 243, 199, 0.22)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="grid grid-cols-3 gap-1.5">
          {tabs.map((tab) => {
            const isActive = activePage === tab.id;
            const Icon = tab.icon || Flame;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelect(tab.id)}
                className="relative flex items-center justify-center gap-1.5 py-2.5 rounded-[11px] text-[10px] font-mono-tech font-bold tracking-[0.1em] uppercase transition-colors cursor-pointer"
                style={{
                  color: isActive ? '#1c0f06' : '#d6b48a',
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="nixie-brass-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                    className="absolute inset-0 rounded-[11px]"
                    style={{
                      background: 'linear-gradient(135deg, #fbbf24 0%, #ff6b1a 60%, #ea580c 100%)',
                      boxShadow: '0 0 18px rgba(255,107,26,0.6), inset 0 1px 0 rgba(255,255,255,0.45)',
                    }}
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">{numMap[tab.id] || tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
