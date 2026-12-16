import React, { useMemo, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate
} from 'motion/react';
import { Mic, Plus, Sparkles, Trash2, Flame, Loader2, ArrowUpRight } from 'lucide-react';
import {
  FerrofluidOrb3D,
  FerrofluidCapillaryBar,
  MicroFerroBead,
  FerrofluidButton,
  DraggableGlassModule,
  GameBoyScreenDeck,
  MacWindowHeader,
  MacVerticalScrollbar,
  MacintoshCrtHero,
  PhosphorScopeHero,
  PhosphorVuAnalyzer,
  AnimatedNumber,
  PEANUTS_ASSETS,
  useThemeMode
} from './FerrofluidPrimitives';
import { previewFoodInput, androidBridge } from '../engine/nutritionEngine';

// Swipeable Theme-Aware Meal Row (reuses spring drag-to-delete across Notepad / Slot / CRT / Comic / Glass)
const LiquidMealRow = React.forwardRef(({ item, index, onDelete, variant = 'card' }, ref) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-140, 0], [variant === 'card' ? -3 : 0, 0]);
  const deleteOpacity = useTransform(x, [-110, -25, 0], [1, 0.35, 0]);

  const isUnified = variant !== 'card';
  const radiusCls = variant === 'card' ? 'rounded-[18px]' : '';
  const rowBg =
    variant === 'notepad'
      ? 'transparent'
      : variant === 'crt'
      ? 'rgba(3, 14, 8, 0.94)'
      : variant === 'slot'
      ? 'rgba(32, 14, 68, 0.78)'
      : 'var(--glass-bg)';

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -160, scale: 0.95, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={`relative overflow-hidden ${radiusCls}`}
    >
      <motion.div
        style={{ opacity: deleteOpacity, background: 'var(--alert)', color: '#fff' }}
        className={`absolute inset-0 flex items-center justify-end pr-5 text-xs font-semibold gap-1.5 ${radiusCls}`}
      >
        <Trash2 className="h-4 w-4" />
        Drop
      </motion.div>

      <motion.div
        drag="x"
        dragConstraints={{ left: -130, right: 0 }}
        dragElastic={0.22}
        dragMomentum={false}
        style={{
          x,
          rotate,
          touchAction: 'pan-y',
          background: isUnified ? rowBg : undefined
        }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -75 || info.velocity.x < -420) {
            androidBridge.haptic('tick');
            onDelete(item.id);
          } else {
            animate(x, 0, { type: 'spring', duration: 0.4, bounce: 0.2, velocity: info.velocity.x });
          }
        }}
        className={
          isUnified
            ? 'relative z-10 flex items-center justify-between gap-2.5 px-3.5 py-2 cursor-grab active:cursor-grabbing'
            : 'liquid-glass relative z-10 flex items-center justify-between gap-3 rounded-[18px] px-4 py-2.5 cursor-grab active:cursor-grabbing'
        }
      >
        <div className="min-w-0 flex-1 flex items-center gap-2.5">
          {variant === 'crt' && (
            <span className="shrink-0 font-mono-tech text-[10px] font-bold text-[#00ff66]/70">
              {String(index + 1).padStart(2, '0')}
            </span>
          )}
          {variant === 'slot' && (
            <span
              className="shrink-0 rounded-[4px] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold"
              style={{ background: 'rgba(236,72,153,0.22)', color: '#fbcfe8', border: '1px solid rgba(244,211,238,0.4)' }}
            >
              S{String(index + 1).padStart(2, '0')}
            </span>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold tracking-tight">{item.name}</span>
              {item.source && variant !== 'crt' && (
                <span
                  className={`shrink-0 px-2 py-0.5 text-[9px] font-mono-tech font-bold ${
                    variant === 'notepad' ? 'rounded-[2px]' : 'rounded-full'
                  }`}
                  style={{
                    background: variant === 'slot' ? 'rgba(236,72,153,0.2)' : 'var(--pill-bg)',
                    color: variant === 'slot' ? '#fbcfe8' : 'var(--accent)',
                    border: variant === 'notepad' ? '1px solid #1a1a1a' : undefined
                  }}
                >
                  {item.source}
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-[11px] font-mono-tech" style={{ color: 'var(--ink-secondary)' }}>
              <span>{Math.round(item.p || 0)}P</span>
              <span>·</span>
              <span>{Math.round(item.c || 0)}C</span>
              <span>·</span>
              <span>{Math.round(item.f || 0)}F</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right font-mono-tech">
            <AnimatedNumber value={item.kcal} className="text-base font-bold" />
            <div className="text-[10px] font-medium" style={{ color: 'var(--ink-tertiary)' }}>kcal</div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              androidBridge.haptic('tick');
              onDelete(item.id);
            }}
            aria-label={`Remove ${item.name}`}
            className={`flex h-7 w-7 items-center justify-center opacity-65 hover:opacity-100 ${
              variant === 'notepad' ? 'rounded-[2px]' : variant === 'crt' ? 'rounded-[4px]' : 'rounded-full'
            }`}
            style={{ background: 'var(--pill-bg)' }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
});

export const FuelView = React.forwardRef(({
  consumed,
  burned,
  target,
  goal,
  intakeUnits,
  foodFreq,
  isOnlineFetching,
  isListening,
  onLogFood,
  onDeleteUnit,
  onVoiceLog,
  onQuickBurn,
  customVariants,
  direction
}, ref) => {
  const theme = useThemeMode();
  const isSnoopy = theme === 'SNOOPY';
  const isPurple = theme === 'PURPLE';
  const isBeige = theme === 'BEIGE';
  const isGreen = theme === 'GREEN';

  const [input, setInput] = useState('');
  const [multiplier, setMultiplier] = useState(1);
  const [burnInput, setBurnInput] = useState('');
  const [showBurnBar, setShowBurnBar] = useState(false);
  const [impulseKey, setImpulseKey] = useState(0);
  const heroDragVelRef = useRef(0);

  const preview = useMemo(() => previewFoodInput(input), [input]);

  const macros = useMemo(() => {
    return intakeUnits.reduce(
      (acc, u) => ({
        p: acc.p + (Number(u.p) || 0),
        c: acc.c + (Number(u.c) || 0),
        f: acc.f + (Number(u.f) || 0)
      }),
      { p: 0, c: 0, f: 0 }
    );
  }, [intakeUnits]);

  const macroGoals = useMemo(() => {
    const pRatio = goal === 'CUT' ? 0.34 : goal === 'BULK' ? 0.28 : 0.3;
    const fRatio = 0.25;
    const cRatio = 1 - pRatio - fRatio;
    return {
      p: Math.round((target * pRatio) / 4),
      c: Math.round((target * cRatio) / 4),
      f: Math.round((target * fRatio) / 9)
    };
  }, [target, goal]);

  const frequentFoods = useMemo(() => {
    const entries = Object.entries(foodFreq || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name);
    if (entries.length > 0) return entries;
    return ['2 BOILED EGGS', '100G PANEER', '1 WHEY SCOOP', '1 BANANA', '200G CHICKEN'];
  }, [foodFreq]);

  const net = Math.max(0, consumed - burned);
  const ratio = target > 0 ? net / target : 0;
  const isOver = net > target;
  const remaining = target - net;

  const submitFood = async (rawText) => {
    if (!rawText.trim()) return;
    setImpulseKey((k) => k + 1);
    await onLogFood(rawText.trim(), multiplier);
    setMultiplier(1);
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    setInput('');
    await submitFood(text);
  };

  const handlePrimaryOrFirstQuick = () => {
    if (input.trim()) {
      handleSubmit();
    } else if (frequentFoods[0]) {
      submitFood(frequentFoods[0]);
    }
  };

  const cycleMultiplier = () => {
    const opts = [0.5, 1, 1.5, 2];
    const next = opts[(opts.indexOf(multiplier) + 1) % opts.length];
    setMultiplier(next);
  };

  const handleBurnSubmit = (e) => {
    e.preventDefault();
    const val = parseInt(burnInput, 10);
    if (val > 0) {
      setImpulseKey((k) => k + 1);
      onQuickBurn(val, 'CARDIO / BURN');
      setBurnInput('');
      setShowBurnBar(false);
    }
  };

  const macroCards = [
    { label: 'Protein', grams: Math.round(macros.p), goal: macroGoals.p, color: 'var(--accent)' },
    { label: 'Carbs', grams: Math.round(macros.c), goal: macroGoals.c, color: 'var(--secondary)' },
    { label: 'Fats', grams: Math.round(macros.f), goal: macroGoals.f, color: 'var(--warm)' }
  ];

  // Shared Food Input Composer (styled differently per product chassis)
  const renderComposerBody = ({ prefix, wrapCls = 'liquid-glass rounded-[24px] p-3.5', hideVoiceInForm = false } = {}) => (
    <section className={`${wrapCls} flex flex-col gap-2.5`}>
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative flex-1 flex items-center">
          {prefix && (
            <span className="shrink-0 pl-2.5 font-mono-tech text-xs font-bold text-[#00ff66]">{prefix}</span>
          )}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="200g chicken + 150g rice..."
            className={`w-full py-2 text-sm font-medium outline-none ${
              prefix ? 'px-2' : 'px-3.5'
            } ${isBeige ? 'rounded-[3px]' : isGreen ? 'rounded-[4px]' : 'rounded-full'}`}
            style={{
              background: isBeige ? '#ffffff' : isGreen ? 'transparent' : 'var(--pill-bg)',
              color: 'var(--ink)',
              border: isBeige
                ? '2px solid #1a1a1a'
                : isPurple
                ? '1.5px solid rgba(244, 211, 238, 0.45)'
                : isGreen
                ? '1px solid #1f5c3a'
                : undefined,
              boxShadow: isBeige ? 'inset 1.5px 1.5px 0 #8a847b' : undefined
            }}
          />
          {isOnlineFetching && (
            <Loader2 className="absolute right-3 top-2.5 h-4 w-4 animate-spin" style={{ color: 'var(--secondary)' }} />
          )}
        </div>

        {!hideVoiceInForm && (
          <button
            type="button"
            onClick={() => {
              androidBridge.haptic('tick');
              onVoiceLog();
            }}
            aria-label="Voice Log"
            className={`flex h-9 w-9 shrink-0 items-center justify-center active:translate-y-[1.5px] ${
              isBeige ? 'rounded-[3px]' : isGreen ? 'rounded-[4px]' : 'rounded-full'
            }`}
            style={{
              background: isListening ? 'var(--alert)' : isBeige ? '#e2ddd5' : 'var(--pill-bg)',
              color: isListening ? '#fff' : 'var(--ink)',
              border: isBeige ? '2px solid #1a1a1a' : isGreen ? '1px solid #1f5c3a' : undefined,
              boxShadow: isBeige ? 'inset 1.5px 1.5px 0 #fff, 1.5px 1.5px 0 #1a1a1a' : undefined
            }}
          >
            <Mic className="h-4 w-4" />
          </button>
        )}

        <FerrofluidButton type="submit">
          <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
          {isGreen ? 'Exec' : 'Log'}
        </FerrofluidButton>
      </form>

      <AnimatePresence>
        {preview && (preview.matched > 0 || preview.suggestions.length > 0) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden flex flex-col gap-2"
          >
            {preview.matched > 0 && (
              <div
                className="flex items-center justify-between rounded-xl px-3 py-1.5 text-xs font-mono-tech"
                style={{ background: 'var(--pill-bg)', color: 'var(--accent)' }}
              >
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Sparkles className="h-3 w-3" />
                  {multiplier}× Estimate
                </span>
                <span className="font-bold">
                  {Math.round(preview.kcal * multiplier)} kcal · {Math.round(preview.p * multiplier)}P
                </span>
              </div>
            )}
            {preview.suggestions.length > 0 && (
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {preview.suggestions.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => {
                      androidBridge.haptic('tick');
                      setInput(sug);
                    }}
                    className="shrink-0 rounded-full px-3 py-1 text-[11px] font-medium"
                    style={{ background: 'var(--pill-bg)', color: 'var(--secondary)' }}
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Multiplier & Quick-Add Row */}
      <div className="mask-fade-x flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-5">
        <div
          className={`flex items-center gap-0.5 p-0.5 shrink-0 ${isBeige ? 'rounded-[3px]' : isGreen ? 'rounded-[4px]' : 'rounded-full'}`}
          style={{
            background: 'var(--pill-bg)',
            border: isBeige ? '1.5px solid #1a1a1a' : isGreen ? '1px solid #1b4d31' : undefined
          }}
        >
          {[0.5, 1, 1.5, 2].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                androidBridge.haptic('tick');
                setMultiplier(m);
              }}
              className={`px-2 py-0.5 text-[10px] font-mono-tech font-bold ${isBeige ? 'rounded-[2px]' : isGreen ? 'rounded-[3px]' : 'rounded-full'}`}
              style={{
                background: multiplier === m ? (isGreen ? '#00ff66' : isPurple ? '#ec4899' : 'var(--ferro-core)') : 'transparent',
                color: multiplier === m ? (isGreen ? '#031208' : '#f8fafc') : 'var(--ink-secondary)'
              }}
            >
              {m}×
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            androidBridge.haptic('tick');
            setShowBurnBar((v) => !v);
          }}
          className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold active:translate-y-[1px] ${
            isBeige ? 'rounded-[3px]' : isGreen ? 'rounded-[4px]' : 'rounded-full'
          }`}
          style={{
            background: isBeige ? '#e2ddd5' : 'var(--pill-bg)',
            color: 'var(--warm)',
            border: isBeige ? '1.5px solid #1a1a1a' : isGreen ? '1px solid #1b4d31' : undefined,
            boxShadow: isBeige ? 'inset 1px 1px 0 #fff, 1.5px 1.5px 0 #1a1a1a' : undefined
          }}
        >
          <Flame className="h-3 w-3" />
          Burn
        </button>

        {frequentFoods.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => submitFood(item)}
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium active:translate-y-[1px] ${
              isBeige ? 'rounded-[3px]' : isGreen ? 'rounded-[4px]' : 'rounded-full'
            }`}
            style={{
              background: isBeige ? '#e2ddd5' : 'var(--pill-bg)',
              color: 'var(--ink)',
              border: isBeige ? '1.5px solid #1a1a1a' : isGreen ? '1px solid #1b4d31' : undefined,
              boxShadow: isBeige ? 'inset 1px 1px 0 #fff, 1.5px 1.5px 0 #1a1a1a' : undefined
            }}
          >
            <ArrowUpRight className="h-3 w-3 opacity-60" />
            {item}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {showBurnBar && (
          <motion.form
            onSubmit={handleBurnSubmit}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden flex items-center gap-2 pt-1"
          >
            <button
              type="button"
              onClick={() => {
                setImpulseKey((k) => k + 1);
                onQuickBurn(150, 'WALK / LIGHT BURN');
                setShowBurnBar(false);
              }}
              className="rounded-full px-3 py-1.5 text-xs font-mono-tech font-semibold"
              style={{ background: 'var(--pill-bg)' }}
            >
              +150
            </button>
            <button
              type="button"
              onClick={() => {
                setImpulseKey((k) => k + 1);
                onQuickBurn(300, 'TRAINING SESSION');
                setShowBurnBar(false);
              }}
              className="rounded-full px-3 py-1.5 text-xs font-mono-tech font-semibold"
              style={{ background: 'var(--pill-bg)' }}
            >
              +300
            </button>
            <input
              type="number"
              value={burnInput}
              onChange={(e) => setBurnInput(e.target.value)}
              placeholder="Custom kcal"
              className="flex-1 rounded-full px-3 py-1.5 text-xs outline-none"
              style={{ background: 'var(--pill-bg)', color: 'var(--ink)' }}
            />
            <FerrofluidButton type="submit" className="!py-1.5 !px-3.5">Add</FerrofluidButton>
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );

  return (
    <motion.div
      ref={ref}
      custom={direction}
      variants={customVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-3 pb-36"
    >
      {/* ================================================================= */}
      {/* 1. ATOMIC PURPLE -> GAME BOY COLOR VERTICAL HANDHELD CONSOLE      */}
      {/* ================================================================= */}
      {isPurple && (
        <>
          <DraggableGlassModule dragVelRef={heroDragVelRef} className="p-3">
            <GameBoyScreenDeck
              remaining={remaining}
              consumed={consumed}
              burned={burned}
              target={target}
              goal={goal}
              ratio={ratio}
              isOver={isOver}
              impulseKey={impulseKey}
              multiplier={multiplier}
              onCycleMultiplier={cycleMultiplier}
              onToggleBurn={() => setShowBurnBar((v) => !v)}
              onVoiceLog={onVoiceLog}
              onPrimarySubmit={handlePrimaryOrFirstQuick}
            />
          </DraggableGlassModule>

          {/* Cartridge 3-Bay RAM Macro Array With Gold Edge Connector Pins */}
          <div className="liquid-glass overflow-hidden p-3">
            <div className="mb-2 flex items-center justify-between text-[9px] font-mono-tech font-bold uppercase tracking-widest" style={{ color: 'var(--ink-secondary)' }}>
              <span>CART_RAM // 3-BAY BUFFER</span>
              <span>SRAM 128KB</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {macroCards.map((m) => {
                const pct = m.goal > 0 ? Math.min(100, Math.round((m.grams / m.goal) * 100)) : 0;
                return (
                  <div
                    key={m.label}
                    className="flex flex-col justify-between gap-1.5 rounded-[8px] p-2.5"
                    style={{
                      background: 'rgba(18, 8, 44, 0.72)',
                      border: '1.5px solid rgba(244, 211, 238, 0.42)'
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono-tech font-bold uppercase text-purple-200">{m.label}</span>
                      <span className="h-2 w-2 rounded-full" style={{ background: m.color, boxShadow: `0 0 6px ${m.color}` }} />
                    </div>
                    <div className="text-xl font-extrabold leading-none tabular text-white">
                      <AnimatedNumber value={m.grams} suffix="g" />
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/50">
                      <motion.div
                        animate={{ width: `${pct}%` }}
                        className="h-full rounded-full"
                        style={{ background: m.color }}
                      />
                    </div>
                    <div className="flex justify-between text-[9px] font-mono-tech text-purple-200/80">
                      <span>{pct}%</span>
                      <span>/{m.goal}g</span>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Exposed Gold PCB Edge Connector Fingers */}
            <div className="mt-2.5 flex justify-between gap-1 px-1 opacity-75">
              {Array.from({ length: 18 }).map((_, idx) => (
                <span key={idx} className="h-2 flex-1 rounded-b-[2px] bg-gradient-to-b from-[#f59e0b] to-[#b45309]" />
              ))}
            </div>
          </div>

          {renderComposerBody({ wrapCls: 'liquid-glass p-3.5', hideVoiceInForm: true })}

          {/* Unified Game Pak Save Memory Container */}
          <section className="liquid-glass overflow-hidden">
            <div
              className="flex items-center justify-between px-3.5 py-2 text-[10px] font-mono-tech font-bold uppercase tracking-wider"
              style={{ background: '#f4d3ee', color: '#1e1b4b', borderBottom: '2px solid #ec4899' }}
            >
              <span>SAVE_SLOTS // CART_MEM ({intakeUnits.length})</span>
              <span>SWIPE TO ERASE</span>
            </div>
            <AnimatePresence mode="popLayout">
              {intakeUnits.length === 0 ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 text-center text-xs font-mono-tech text-purple-200">
                  EMPTY SAVE BANK · PRESS [A] OR TAP A PILL
                </motion.div>
              ) : (
                <div className="divide-y divide-[#f4d3ee]/20">
                  {intakeUnits.map((item, idx) => (
                    <LiquidMealRow key={item.id} item={item} index={idx} onDelete={onDeleteUnit} variant="slot" />
                  ))}
                </div>
              )}
            </AnimatePresence>
          </section>
        </>
      )}

      {/* ================================================================= */}
      {/* 2. 80s BEIGE MAC -> SYSTEM 6 DESKTOP WINDOWS + VERTICAL SCROLL    */}
      {/* ================================================================= */}
      {isBeige && (
        <>
          {/* Classic Asymmetric Finder Window: Left 1-Bit CRT, Center Stats, Right Vertical Dithered Scrollbar */}
          <DraggableGlassModule dragVelRef={heroDragVelRef} className="overflow-hidden p-0">
            <MacWindowHeader title="Macintosh // Fuel" rightLabel={`${goal} · ${Math.round(ratio * 100)}%`} />
            <div className="flex items-stretch">
              <div className="flex flex-1 items-center gap-3 p-3.5">
                <MacintoshCrtHero ratio={ratio} isOver={isOver} impulseKey={impulseKey} compact />

                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div className="text-[10px] font-mono-tech font-bold uppercase tracking-wider text-[#383632]">
                    {isOver ? 'CAPACITY EXCEEDED' : 'DISK QUOTA FREE'}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <AnimatedNumber
                      value={Math.abs(remaining)}
                      className="text-[36px] font-extrabold leading-none tracking-[-0.03em] text-[#1a1a1a]"
                    />
                    <span className="text-xs font-bold" style={{ color: isOver ? 'var(--alert)' : '#0044aa' }}>
                      {isOver ? 'over' : 'kcal'}
                    </span>
                  </div>
                  <div
                    className="mt-2.5 flex flex-col gap-0.5 border-t border-[#1a1a1a]/25 pt-1.5 text-[10px] font-mono-tech"
                    style={{ color: '#383632' }}
                  >
                    <div className="flex justify-between">
                      <span>INBOUND:</span>
                      <strong className="text-[#1a1a1a]">{consumed}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>ACTIVE BURN:</span>
                      <strong className="text-[#c2410c]">-{burned}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>ALLOCATED:</span>
                      <strong className="text-[#0044aa]">{target}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Iconic Classic Mac Vertical Scrollbar Track */}
              <MacVerticalScrollbar ratio={ratio} isOver={isOver} />
            </div>
          </DraggableGlassModule>

          {/* Unified "About This System" Horizontal Memory Allocation Bars (NOT 3 cards!) */}
          <section className="liquid-glass overflow-hidden p-0">
            <MacWindowHeader title="NUTRIENTS.DAT" rightLabel="RAM MAP" />
            <div className="divide-y divide-[#1a1a1a]/20 p-3 flex flex-col gap-2">
              {macroCards.map((m) => {
                const pct = m.goal > 0 ? Math.min(100, Math.round((m.grams / m.goal) * 100)) : 0;
                return (
                  <div key={m.label} className="flex flex-col gap-1 pt-1.5 first:pt-0">
                    <div className="flex items-center justify-between text-[11px] font-mono-tech">
                      <span className="font-bold uppercase text-[#1a1a1a]">{m.label}</span>
                      <span className="font-bold text-[#383632]">
                        <AnimatedNumber value={m.grams} suffix="g" /> / {m.goal}g ({pct}%)
                      </span>
                    </div>
                    <div
                      className="h-3 w-full bg-[#ffffff] overflow-hidden"
                      style={{ border: '1.5px solid #1a1a1a', boxShadow: 'inset 1px 1px 0 #8a847b' }}
                    >
                      <motion.div
                        animate={{ width: `${pct}%` }}
                        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                        className="h-full"
                        style={{ background: m.color, borderRight: '1.5px solid #1a1a1a' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Classic Mac Alert/Command Dialog Window */}
          <section className="liquid-glass overflow-hidden p-0">
            <MacWindowHeader title="COMMAND.PRG" />
            <div className="p-3">
              {renderComposerBody({ wrapCls: 'p-0' })}
            </div>
          </section>

          {/* Lined SimpleText Notepad Window */}
          <section className="liquid-glass overflow-hidden p-0">
            <MacWindowHeader title={`LOG.TXT (${intakeUnits.length})`} rightLabel="NOTEPAD" />
            <div className="mac-notepad-lines bg-[#fffdf7]">
              <AnimatePresence mode="popLayout">
                {intakeUnits.length === 0 ? (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 text-center text-xs font-mono-tech text-[#57534e]">
                    EMPTY DOCUMENT · LOG ENTRY VIA COMMAND.PRG
                  </motion.div>
                ) : (
                  <div className="divide-y divide-[#0044aa]/20">
                    {intakeUnits.map((item, idx) => (
                      <LiquidMealRow key={item.id} item={item} index={idx} onDelete={onDeleteUnit} variant="notepad" />
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </section>
        </>
      )}

      {/* ================================================================= */}
      {/* 3. PHOSPHOR CRT -> LEFT RADAR SCOPE + VFD READOUT + VU MATRIX     */}
      {/* ================================================================= */}
      {isGreen && (
        <>
          {/* Asymmetric Scope-Left / Register-Stack-Right CRT Bay */}
          <DraggableGlassModule dragVelRef={heroDragVelRef} className="overflow-hidden p-0">
            <div
              className="flex items-center justify-between px-3.5 py-1.5 text-[10px] font-mono-tech font-bold uppercase tracking-widest"
              style={{ background: '#041f0f', color: '#00ff66', borderBottom: '1px solid #1f5c3a' }}
            >
              <span>OSC_01 // TELEMETRY_CRT</span>
              <span>{goal} // {Math.round(ratio * 100)}%</span>
            </div>

            <div className="flex items-center gap-3.5 px-4 pt-3.5 pb-2.5">
              {/* Circular Phosphor Radar Anchored LEFT */}
              <PhosphorScopeHero ratio={ratio} isOver={isOver} impulseKey={impulseKey} />

              {/* Vertical Technical TTY Register Table RIGHT */}
              <div className="min-w-0 flex-1">
                <div className="text-[9px] font-mono-tech font-bold uppercase tracking-[0.18em] text-[#4ade80]">
                  {isOver ? 'WARN: OVER_CAP' : 'REG_REM_KCAL'}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <AnimatedNumber
                    value={Math.abs(remaining)}
                    className="text-[38px] font-extrabold leading-none tracking-[-0.03em] text-[#d9ffe8]"
                  />
                  <span className="text-xs font-mono-tech font-bold" style={{ color: isOver ? '#ff3344' : '#00ff66' }}>
                    {isOver ? 'OVER' : 'KCAL'}
                  </span>
                </div>

                <div className="mt-2 grid grid-cols-3 gap-1 border-t border-[#1b4d31] pt-2 text-[10px] font-mono-tech">
                  <div>
                    <div className="text-[#4ade80]/70 text-[8px]">IN</div>
                    <div className="font-bold text-[#d9ffe8]">{consumed}</div>
                  </div>
                  <div>
                    <div className="text-[#4ade80]/70 text-[8px]">BURN</div>
                    <div className="font-bold text-[#ffb000]">-{burned}</div>
                  </div>
                  <div>
                    <div className="text-[#4ade80]/70 text-[8px]">CAP</div>
                    <div className="font-bold text-[#00ff66]">{target}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 pb-3.5">
              <FerrofluidCapillaryBar ratio={ratio} isOver={isOver} impulseKey={impulseKey} />
            </div>
          </DraggableGlassModule>

          {/* 3-Channel Vertical LED VU Spectrum Analyzer (REPLACES 3 separate squares) */}
          <PhosphorVuAnalyzer macroCards={macroCards} />

          {/* CLI Prompt Composer (`root@crt:~#`) */}
          {renderComposerBody({ prefix: '>', wrapCls: 'liquid-glass p-3.5' })}

          {/* Continuous CRT Log Stream Table */}
          <section className="liquid-glass overflow-hidden">
            <div
              className="flex items-center justify-between px-3.5 py-1.5 text-[10px] font-mono-tech font-bold uppercase tracking-wider"
              style={{ background: '#041f0f', color: '#00ff66', borderBottom: '1px solid #1b4d31' }}
            >
              <span>BUFFER_FEED // STREAM ({intakeUnits.length})</span>
              <span className="text-[#4ade80]/80">SWIPE &lt;- DROP</span>
            </div>
            <AnimatePresence mode="popLayout">
              {intakeUnits.length === 0 ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 text-center text-xs font-mono-tech text-[#4ade80]">
                  STDOUT EMPTY · AWAITING INPUT STREAM
                </motion.div>
              ) : (
                <div className="divide-y divide-dashed divide-[#1f5c3a]">
                  {intakeUnits.map((item, idx) => (
                    <LiquidMealRow key={item.id} item={item} index={idx} onDelete={onDeleteUnit} variant="crt" />
                  ))}
                </div>
              )}
            </AnimatePresence>
          </section>
        </>
      )}

      {/* ================================================================= */}
      {/* 4. NOTHING GLASS OS -> FERROFLUID HERO + ASYMMETRIC 1+2 BENTO     */}
      {/* ================================================================= */}
      {!isPurple && !isBeige && !isGreen && !isSnoopy && (
        <>
          <DraggableGlassModule dragVelRef={heroDragVelRef} className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-secondary)' }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: isOver ? 'var(--alert)' : 'var(--accent)' }} />
                  {goal} · {Math.round(ratio * 100)}%
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <AnimatedNumber
                    value={Math.abs(remaining)}
                    className="text-[46px] font-extrabold leading-none tracking-[-0.03em]"
                  />
                  <span className="text-sm font-semibold" style={{ color: isOver ? 'var(--alert)' : 'var(--accent)' }}>
                    {isOver ? 'over' : 'kcal'}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs font-mono-tech" style={{ color: 'var(--ink-secondary)' }}>
                  <span><strong style={{ color: 'var(--ink)' }}>{consumed}</strong> in</span>
                  <span>·</span>
                  <span style={{ color: 'var(--warm)' }}>-{burned} burn</span>
                  <span>·</span>
                  <span>{target} cap</span>
                </div>
              </div>
              <FerrofluidOrb3D ratio={ratio} isOver={isOver} impulseKey={impulseKey} dragVelRef={heroDragVelRef} />
            </div>
            <FerrofluidCapillaryBar ratio={ratio} isOver={isOver} impulseKey={impulseKey} />
          </DraggableGlassModule>

          {/* Asymmetric Nothing Bento Grid: Tall Left Protein Hero Tile + Stacked Carbs & Fats Right */}
          <div className="grid grid-cols-2 gap-2.5">
            {(() => {
              const p = macroCards[0];
              const pct = p.goal > 0 ? Math.min(100, Math.round((p.grams / p.goal) * 100)) : 0;
              return (
                <motion.div
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="liquid-glass row-span-2 rounded-[22px] p-4 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-tech uppercase tracking-wider" style={{ color: 'var(--ink-secondary)' }}>
                      {p.label}
                    </span>
                    <MicroFerroBead pct={pct} color={p.color} />
                  </div>
                  <div>
                    <div className="text-4xl font-extrabold tracking-tight tabular leading-none">
                      <AnimatedNumber value={p.grams} suffix="g" />
                    </div>
                    <div className="mt-1.5 text-[11px] font-mono-tech" style={{ color: 'var(--ink-tertiary)' }}>
                      TARGET {p.goal}g · {Math.max(0, p.goal - p.grams)}g left
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--pill-bg)' }}>
                      <motion.div animate={{ width: `${pct}%` }} className="h-full rounded-full" style={{ background: p.color }} />
                    </div>
                    <div className="text-[10px] font-mono-tech font-bold" style={{ color: p.color }}>
                      {pct}% QUOTA
                    </div>
                  </div>
                </motion.div>
              );
            })()}

            {macroCards.slice(1).map((m) => {
              const pct = m.goal > 0 ? Math.min(100, Math.round((m.grams / m.goal) * 100)) : 0;
              return (
                <motion.div
                  key={m.label}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="liquid-glass rounded-[20px] p-3 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>{m.label}</span>
                    <MicroFerroBead pct={pct} color={m.color} />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <AnimatedNumber value={m.grams} suffix="g" className="text-2xl font-bold tracking-tight tabular" />
                    <span className="text-[10px] font-mono-tech" style={{ color: 'var(--ink-tertiary)' }}>/{m.goal}g</span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full" style={{ background: 'var(--pill-bg)' }}>
                    <motion.div animate={{ width: `${pct}%` }} className="h-full rounded-full" style={{ background: m.color }} />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {renderComposerBody()}

          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-mono-tech font-bold uppercase tracking-wider" style={{ color: 'var(--ink-secondary)' }}>
                Today&apos;s Log ({intakeUnits.length})
              </span>
              <span className="text-[11px]" style={{ color: 'var(--ink-tertiary)' }}>
                Swipe left to remove
              </span>
            </div>
            <AnimatePresence mode="popLayout">
              {intakeUnits.length === 0 ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="liquid-glass rounded-[22px] p-6 text-center text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
                  No entries yet today. Log a meal or tap a quick pill above.
                </motion.div>
              ) : (
                intakeUnits.map((item, idx) => (
                  <LiquidMealRow key={item.id} item={item} index={idx} onDelete={onDeleteUnit} variant="card" />
                ))
              )}
            </AnimatePresence>
          </section>
        </>
      )}

      {/* ================================================================= */}
      {/* 5. PEANUTS SNOOPY -> 1965 SUNDAY COMIC STRIP PANELS               */}
      {/* ================================================================= */}
      {isSnoopy && (
        <>
          <DraggableGlassModule dragVelRef={heroDragVelRef} className="overflow-hidden p-0">
            <div
              className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-3"
              style={{ background: 'linear-gradient(180deg, #cbe7f5 0%, #e4f3fa 76%, #faf5e8 100%)' }}
            >
              <div className="min-w-0 flex-1">
                <div
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#d9381e] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#faf5e8]"
                  style={{ border: '1.5px solid #1d1b18' }}
                >
                  {goal} · {Math.round(ratio * 100)}%
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <AnimatedNumber
                    value={Math.abs(remaining)}
                    className="text-[44px] font-extrabold leading-none tracking-[-0.03em]"
                  />
                  <span className="text-sm font-semibold" style={{ color: isOver ? 'var(--alert)' : 'var(--accent)' }}>
                    {isOver ? 'over' : 'kcal'}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] font-mono-tech" style={{ color: 'var(--ink-secondary)' }}>
                  <span><strong style={{ color: 'var(--ink)' }}>{consumed}</strong> in</span>
                  <span>·</span>
                  <span style={{ color: 'var(--warm)' }}>-{burned} burn</span>
                  <span>·</span>
                  <span>{target} cap</span>
                </div>
              </div>
              <FerrofluidOrb3D ratio={ratio} isOver={isOver} impulseKey={impulseKey} dragVelRef={heroDragVelRef} />
            </div>
            <div className="border-t-2 border-[#1d1b18] bg-[#faf5e8] px-4 pb-3 pt-0.5">
              <FerrofluidCapillaryBar ratio={ratio} isOver={isOver} impulseKey={impulseKey} />
            </div>
          </DraggableGlassModule>

          <div
            className="grid grid-cols-3 divide-x-2 divide-[#1d1b18] rounded-[6px] overflow-hidden"
            style={{ border: '2px solid #1d1b18', boxShadow: '2.5px 2.5px 0 #1d1b18' }}
          >
            {macroCards.map((m, idx) => {
              const pct = m.goal > 0 ? Math.min(100, Math.round((m.grams / m.goal) * 100)) : 0;
              const panelFills = ['#fbe3d2', '#d4ecf7', '#faf0be'];
              return (
                <div key={m.label} className="p-3 flex flex-col justify-between gap-2" style={{ background: panelFills[idx] }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1d1b18]">{m.label}</span>
                    <MicroFerroBead pct={pct} color={m.color} />
                  </div>
                  <div className="text-2xl font-extrabold tracking-tight tabular leading-none text-[#1d1b18]">
                    <AnimatedNumber value={m.grams} suffix="g" />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono-tech font-bold text-[#4a453b]">
                    <span>{pct}%</span>
                    <span>/{m.goal}g</span>
                  </div>
                </div>
              );
            })}
          </div>

          {renderComposerBody()}

          <section
            className="rounded-[6px] bg-[#faf5e8] overflow-hidden"
            style={{ border: '2px solid #1d1b18', boxShadow: '2.5px 2.5px 0 #1d1b18' }}
          >
            <div className="flex items-center justify-between border-b-2 border-[#1d1b18] bg-[#f2c94c] px-3.5 py-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1d1b18]" style={{ fontFamily: 'var(--font-mono)' }}>
                Supper Ledger ({intakeUnits.length})
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wide text-[#4a453b]" style={{ fontFamily: 'var(--font-mono)' }}>
                Swipe left to bury
              </span>
            </div>
            <AnimatePresence mode="popLayout">
              {intakeUnits.length === 0 ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 text-center text-xs font-medium text-[#4a453b]">
                  Empty supper bowl! Log a meal above.
                </motion.div>
              ) : (
                <div className="divide-y divide-dashed divide-[#1d1b18]/30">
                  {intakeUnits.map((item, idx) => (
                    <LiquidMealRow key={item.id} item={item} index={idx} onDelete={onDeleteUnit} variant="comic" />
                  ))}
                </div>
              )}
            </AnimatePresence>
          </section>

          <section
            className="relative overflow-hidden rounded-[6px]"
            style={{
              border: '2px solid #1d1b18',
              boxShadow: '2.5px 2.5px 0 #1d1b18',
              background: 'linear-gradient(180deg, #cbe7f5 0%, #eaf5fa 68%, #d9eec0 69%, #cbe5a6 100%)'
            }}
          >
            <div className="flex items-center justify-between border-b-2 border-[#1d1b18] bg-[#faf0be] px-3 py-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#1d1b18]" style={{ fontFamily: 'var(--font-mono)' }}>
                PEANUTS &amp; CO. · CHEERING YOU ON!
              </span>
              <span className="text-[10px] font-bold text-[#d9381e]" style={{ fontFamily: 'var(--font-mono)' }}>
                SUNDAY STRIP
              </span>
            </div>
            <div className="relative flex items-end justify-around px-3 pt-4 pb-1.5 h-[132px]">
              <motion.img
                src={PEANUTS_ASSETS.charlieBrownImg}
                alt="Charlie Brown"
                animate={{ y: [0, -4, 0], rotate: [-1.5, 1.5, -1.5] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                className="h-[104px] w-auto object-contain"
              />
              <motion.img
                src={PEANUTS_ASSETS.woodstockImg}
                alt="Woodstock"
                animate={{ y: [-6, -18, -6], x: [-4, 6, -4], rotate: [-8, 8, -8] }}
                transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                className="mb-12 h-8 w-auto object-contain"
              />
              <motion.img
                src={PEANUTS_ASSETS.lucyImg}
                alt="Lucy van Pelt"
                animate={{ y: [0, -3, 0], rotate: [1.5, -1.5, 1.5] }}
                transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                className="h-[102px] w-auto object-contain"
              />
              <motion.img
                src={PEANUTS_ASSETS.linusImg}
                alt="Linus van Pelt"
                animate={{ y: [0, -3.5, 0], rotate: [-1, 1.5, -1] }}
                transition={{ duration: 2.9, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                className="h-[100px] w-auto object-contain"
              />
            </div>
          </section>
        </>
      )}
    </motion.div>
  );
});
