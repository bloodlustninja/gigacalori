import React from 'react';
import { motion } from 'motion/react';
import { Flame, Compass, LineChart } from 'lucide-react';
import meadowSkyImg from '../../assets/themes/ghibli/ghibli_meadow_sky.webp';
import paintboxImg from '../../assets/themes/ghibli/ghibli_paintbox_flowers.webp';

/**
 * 1. GhibliWatercolorBackdrop — Cold-Press Cream Watercolor Paper + Gentle Woodland Washes
 */
export function GhibliWatercolorBackdrop() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 25% 15%, rgba(167, 211, 166, 0.24) 0%, transparent 55%), radial-gradient(ellipse 80% 55% at 85% 75%, rgba(251, 207, 134, 0.22) 0%, transparent 58%), #faf5e8',
        }}
      />
      {/* Subtle botanical double hairline journal border */}
      <div
        className="absolute inset-3 rounded-[22px] border pointer-events-none"
        style={{ borderColor: 'rgba(74, 124, 89, 0.16)' }}
      />
    </div>
  );
}

/**
 * 2. GhibliJournalHero — Hand-Painted Meadow Panorama + Sunlit Sketchbook Plate
 */
export function GhibliJournalHero({
  remaining,
  consumed,
  burned,
  target,
  goal,
  ratio,
  isOver,
  AnimatedNumber,
}) {
  const NumComp = AnimatedNumber || (({ value }) => <span>{Math.round(value)}</span>);
  const fillPct = Math.min(100, Math.max(4, Math.round(ratio * 100)));

  return (
    <div
      className="relative mx-auto w-full max-w-[404px] rounded-[24px] overflow-hidden border select-none"
      style={{
        background: '#fdfaf1',
        borderColor: 'rgba(74, 124, 89, 0.34)',
        boxShadow: '0 18px 36px -14px rgba(56, 78, 52, 0.28), inset 0 0 0 1px rgba(255,255,255,0.8)',
      }}
    >
      {/* Top Sunlit Kazuo Oga Gouache Meadow Painting */}
      <div className="relative h-[164px] w-full overflow-hidden">
        <motion.img
          src={meadowSkyImg}
          alt="Sunlit Meadow Watercolor Vista"
          loading="eager"
          decoding="sync"
          animate={{ scale: [1.01, 1.045, 1.01] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="w-full h-full object-cover object-center"
        />
        {/* Watercolor paper wash fade at bottom edge */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(44,58,38,0.12) 0%, transparent 45%, rgba(253,250,241,0.92) 92%, #fdfaf1 100%)',
          }}
        />
        {/* Corner Field Note Tag */}
        <div
          className="absolute top-3 left-3 px-2.5 py-1 rounded-full border backdrop-blur-sm text-[10px] font-semibold tracking-wide"
          style={{
            background: 'rgba(253, 250, 241, 0.86)',
            borderColor: 'rgba(74, 124, 89, 0.38)',
            color: '#2c3d27',
            fontFamily: "'Playfair Display', Georgia, serif",
          }}
        >
          Field Notebook · {goal} Balance
        </div>
        <div
          className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold"
          style={{
            background: 'rgba(74, 124, 89, 0.88)',
            color: '#faf5e8',
          }}
        >
          {fillPct}% Filled
        </div>
      </div>

      {/* Naturalist Cream Paper Calorie Entry Section */}
      <div className="relative px-4 pt-1 pb-4 text-center">
        <div
          className="text-[11px] italic tracking-wide text-[#5a6b52]"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {isOver ? 'Gentle surplus beyond today’s bowl' : 'Daylight nourishment remaining'}
        </div>

        <div
          className="mt-0.5 text-[46px] leading-none font-bold tracking-tight"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            color: isOver ? '#b45309' : '#263822',
          }}
        >
          <NumComp value={Math.abs(remaining)} />
          <span className="text-[15px] font-normal italic ml-1.5 text-[#5c6e54]">kcal</span>
        </div>

        {/* Soft Gouache Brushstroke Progress Meter */}
        <div className="mt-3 mx-auto w-[88%] h-2.5 rounded-full bg-[#e9e3d2] overflow-hidden border border-[#c7c0aa]/60">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${fillPct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            className="h-full rounded-full"
            style={{
              background: isOver
                ? 'linear-gradient(90deg, #d97706 0%, #ea580c 100%)'
                : 'linear-gradient(90deg, #74a67d 0%, #4a7c59 70%, #2f573b 100%)',
            }}
          />
        </div>

        {/* Handwritten Ink Ledger Pills */}
        <div className="mt-3.5 pt-2.5 border-t border-[#4a7c59]/18 grid grid-cols-3 text-center">
          <div>
            <div className="text-[9px] uppercase tracking-[0.14em] text-[#6d7c66]">Daily Target</div>
            <div className="text-[13px] font-bold text-[#2c3a27] font-mono-tech mt-0.5">{target}</div>
          </div>
          <div>
            <div className="text-[9px] uppercase tracking-[0.14em] text-[#6d7c66]">Nourished</div>
            <div className="text-[13px] font-bold text-[#3e6b4c] font-mono-tech mt-0.5">{consumed}</div>
          </div>
          <div>
            <div className="text-[9px] uppercase tracking-[0.14em] text-[#6d7c66]">Trail Burn</div>
            <div className="text-[13px] font-bold text-[#b45309] font-mono-tech mt-0.5">{burned}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 3. GhibliBotanicalMacros — Watercolor Paintbox & Pressed Clover Pigment Swatches
 */
export function GhibliBotanicalMacros({ macroCards, AnimatedNumber }) {
  const NumComp = AnimatedNumber || (({ value }) => <span>{Math.round(value)}</span>);
  const pigments = [
    { name: 'Sap Green', wash: 'linear-gradient(135deg, #4a7c59 0%, #74a87e 100%)', tint: 'rgba(74, 124, 89, 0.14)' },
    { name: 'Warm Ochre', wash: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)', tint: 'rgba(217, 119, 6, 0.14)' },
    { name: 'Berry Rose', wash: 'linear-gradient(135deg, #be123c 0%, #e11d48 100%)', tint: 'rgba(190, 18, 60, 0.12)' },
  ];

  return (
    <div
      className="relative rounded-2xl border p-3.5 overflow-hidden"
      style={{
        background: '#fdfaf1',
        borderColor: 'rgba(74, 124, 89, 0.28)',
        boxShadow: '0 10px 24px -12px rgba(64, 84, 58, 0.2)',
      }}
    >
      {/* Hand-Painted Botanical Specimen Strip nestled seamlessly at top */}
      <div className="relative flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-[#4a7c59]/15">
        <div>
          <span
            className="text-[12px] italic font-semibold text-[#2d3e28] block leading-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Watercolor Swatches
          </span>
          <span className="text-[9px] uppercase tracking-[0.14em] text-[#6d7c66]">
            Naturalist Pigment Palette
          </span>
        </div>
        <img
          src={paintboxImg}
          alt="Watercolor Paint Tin and Clover"
          loading="eager"
          decoding="sync"
          className="h-[54px] w-auto object-contain pointer-events-none drop-shadow-[0_4px_8px_rgba(44,62,40,0.14)]"
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {macroCards.map((m, idx) => {
          const grams = Number(m.grams ?? m.val ?? 0);
          const goal = Math.max(1, Number(m.goal ?? m.target ?? 100));
          const pct = Math.min(100, Math.max(6, Math.round((grams / goal) * 100)));
          const p = pigments[idx] || pigments[0];
          return (
            <div
              key={m.label}
              className="rounded-xl p-2.5 border flex flex-col justify-between"
              style={{
                background: p.tint,
                borderColor: 'rgba(74, 124, 89, 0.2)',
              }}
            >
              <div>
                <div className="text-[9px] italic text-[#5c6b53]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  {p.name}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-[#243420] mt-0.5">
                  {m.label}
                </div>
              </div>

              <div className="mt-2">
                <div className="text-[13px] font-bold font-mono-tech text-[#243420]">
                  <NumComp value={grams} />
                  <span className="text-[10px] font-normal text-[#5c6b53]">/{goal}g</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/75 overflow-hidden border border-black/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                    className="h-full rounded-full"
                    style={{ background: p.wash }}
                  />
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
 * 4. GhibliForgeHeader — Meadow Vista Banner for ForgeView
 */
export function GhibliForgeHeader({ burned = 0, completedCount = 0, totalCount = 0, activeSplit = 'PUSH' }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border mb-1"
      style={{
        borderColor: 'rgba(74, 124, 89, 0.34)',
        boxShadow: '0 10px 24px -10px rgba(52, 74, 48, 0.26)',
      }}
    >
      <img
        src={meadowSkyImg}
        alt="Meadow Horizon"
        loading="eager"
        decoding="sync"
        className="w-full h-[106px] object-cover object-center"
      />
      <div
        className="absolute inset-0 flex items-center justify-between px-4"
        style={{
          background:
            'linear-gradient(90deg, rgba(253,250,241,0.92) 0%, rgba(253,250,241,0.34) 55%, rgba(253,250,241,0.88) 100%)',
        }}
      >
        <div>
          <div className="text-[10px] italic font-semibold text-[#4a7c59]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Countryside Walk · {activeSplit} Routine
          </div>
          <div className="text-[18px] font-bold text-[#243420] mt-0.5 tracking-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Trail &amp; Metabolic Garden
          </div>
        </div>
        <div className="text-right">
          <div className="text-[17px] font-black font-mono-tech text-[#4a7c59]">{burned} kcal</div>
          <div className="text-[9px] font-semibold uppercase tracking-wider text-[#5a6b52] mt-0.5">
            {completedCount}/{totalCount} exercises done
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 5. GhibliPulseHeader — Botanical Sketchbook Banner for PulseView
 */
export function GhibliPulseHeader({ avgIntake, streak }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border px-4 py-3 mb-2 flex items-center justify-between"
      style={{
        background: 'linear-gradient(135deg, #fdfaf1 0%, #f4efdf 100%)',
        borderColor: 'rgba(74, 124, 89, 0.34)',
        boxShadow: '0 10px 24px -10px rgba(52, 74, 48, 0.22)',
      }}
    >
      <div>
        <div className="text-[10px] italic font-semibold text-[#4a7c59]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
          Monthly Herbarium &amp; Almanac
        </div>
        <div className="text-[18px] font-bold text-[#243420] mt-0.5 tracking-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
          30-Day Field Almanac
        </div>
        <div className="text-[10px] font-mono-tech font-bold text-[#5a6b52] mt-1">
          AVG {avgIntake} kcal · {streak}D ENTRY STREAK
        </div>
      </div>
      <img
        src={paintboxImg}
        alt="Botanical Paint Palette"
        loading="eager"
        decoding="sync"
        className="h-[64px] w-auto object-contain shrink-0 pointer-events-none"
      />
    </div>
  );
}

/**
 * 6. GhibliRibbonNav — Woven Sage Field Bookmark Dock
 */
export function GhibliRibbonNav({ tabs, activePage, onSelect }) {
  const numMap = { NUTRITION: 'Pantry', ACTIVITY: 'Trail', TELEMETRY: 'Sketch' };

  return (
    <nav
      className="fixed left-1/2 z-30 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[366px] select-none"
      style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div
        className="relative w-full rounded-[20px] border p-1.5"
        style={{
          background: 'rgba(253, 250, 241, 0.94)',
          borderColor: 'rgba(74, 124, 89, 0.42)',
          boxShadow: '0 16px 32px -12px rgba(46, 68, 42, 0.34), inset 0 1px 0 rgba(255,255,255,0.9)',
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
                className="relative flex items-center justify-center gap-1.5 py-2.5 rounded-[14px] text-[12px] font-semibold transition-colors cursor-pointer"
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  color: isActive ? '#fdfaf1' : '#3d4f38',
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="ghibli-ribbon-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-0 rounded-[14px]"
                    style={{
                      background: 'linear-gradient(135deg, #4a7c59 0%, #376143 100%)',
                      boxShadow: '0 4px 12px rgba(74, 124, 89, 0.36)',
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
