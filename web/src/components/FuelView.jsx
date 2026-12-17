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
  PolaroidCameraHero,
  DarkroomBeakers,
  NixieValveHero,
  NixieManifoldBars,
  ReceiptSlipHero,
  ReceiptMacroTable,
  ReceiptSerratedTear,
  GhibliJournalHero,
  GhibliBotanicalMacros,
  AnimatedNumber,
  PEANUTS_ASSETS,
  useThemeMode
} from './FerrofluidPrimitives';
import { previewFoodInput, androidBridge } from '../engine/nutritionEngine';

// Swipeable Theme-Aware Meal Row
const LiquidMealRow = React.forwardRef(({ item, index, onDelete, variant = 'card' }, ref) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-140, 0], [variant === 'card' ? -3 : 0, 0]);
  const deleteOpacity = useTransform(x, [-110, -25, 0], [1, 0.35, 0]);

  const isInline = variant !== 'card' && variant !== 'polaroid';
  const radiusCls = variant === 'card' ? 'rounded-[18px]' : variant === 'polaroid' ? 'rounded-[4px]' : '';

  const rowBg =
    variant === 'receipt'
      ? '#faf9f5'
      : variant === 'polaroid'
      ? '#f6f3ec'
      : variant === 'nixie'
      ? '#16110e'
      : variant === 'ghibli'
      ? '#faf6ec'
      : 'var(--glass-bg)';

  return (
    <motion.div
      ref={ref}
      layout
      initial={
        variant === 'polaroid'
          ? { opacity: 0.5, y: -10, filter: 'brightness(0.45) sepia(0.55)' }
          : { opacity: 0, y: 10, scale: 0.98 }
      }
      animate={
        variant === 'polaroid'
          ? { opacity: 1, y: 0, filter: 'brightness(1) sepia(0)' }
          : { opacity: 1, y: 0, scale: 1 }
      }
      exit={{ opacity: 0, x: -160, scale: 0.95, transition: { duration: 0.2 } }}
      transition={{ duration: variant === 'polaroid' ? 0.85 : 0.24, type: variant === 'polaroid' ? 'tween' : 'spring', stiffness: 320, damping: 26 }}
      className={`relative overflow-hidden ${radiusCls}`}
      style={
        variant === 'polaroid'
          ? { border: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 8px 16px rgba(0,0,0,0.45)' }
          : undefined
      }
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
          background: variant === 'card' ? undefined : rowBg,
          color: variant === 'polaroid' ? '#18181b' : undefined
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
          variant === 'card'
            ? 'liquid-glass relative z-10 flex items-center justify-between gap-3 rounded-[18px] px-4 py-2.5 cursor-grab active:cursor-grabbing'
            : `relative z-10 flex items-center justify-between gap-2.5 px-3.5 ${
                variant === 'polaroid' ? 'py-2.5 border-b-[4px] border-[#e7e2d8]' : 'py-2'
              } cursor-grab active:cursor-grabbing`
        }
      >
        <div className="min-w-0 flex-1 flex items-center gap-2">
          {variant === 'receipt' && (
            <span className="shrink-0 font-mono-tech text-[10px] font-bold text-zinc-500">
              {String(index + 1).padStart(2, '0')}
            </span>
          )}
          {variant === 'nixie' && (
            <span className="shrink-0 rounded-sm border border-amber-700/60 bg-amber-950/70 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-amber-300">
              V{String(index + 1).padStart(2, '0')}
            </span>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold tracking-tight">{item.name}</span>
              {item.source && variant !== 'receipt' && (
                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-[9px] font-mono-tech font-bold"
                  style={{
                    background: variant === 'polaroid' ? '#e7e2d8' : 'var(--pill-bg)',
                    color: variant === 'polaroid' ? '#dc2626' : 'var(--accent)'
                  }}
                >
                  {item.source}
                </span>
              )}
            </div>
            <div
              className="mt-0.5 flex items-center gap-2 text-[11px] font-mono-tech"
              style={{ color: variant === 'polaroid' ? '#52525b' : 'var(--ink-secondary)' }}
            >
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
            <div className="text-[10px] font-medium" style={{ color: variant === 'polaroid' ? '#71717a' : 'var(--ink-tertiary)' }}>
              kcal
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              androidBridge.haptic('tick');
              onDelete(item.id);
            }}
            aria-label={`Remove ${item.name}`}
            className="flex h-7 w-7 items-center justify-center rounded-full opacity-65 hover:opacity-100"
            style={{ background: variant === 'polaroid' ? '#e4e4e7' : 'var(--pill-bg)' }}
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
  const isPolaroid = theme === 'POLAROID';
  const isNixie = theme === 'NIXIE';
  const isReceipt = theme === 'RECEIPT';
  const isGhibli = theme === 'GHIBLI';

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

  const renderComposer = ({
    btnLabel = 'Log',
    placeholder = '200g chicken + 150g rice...',
    wrapCls = 'liquid-glass rounded-[24px] p-3.5',
    wrapStyle
  } = {}) => (
    <section className={`${wrapCls} flex flex-col gap-2.5`} style={wrapStyle}>
      <form onSubmit={handleSubmit} className="flex items-center gap-2 min-w-0">
        <div className="relative flex-1 min-w-0 flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholder}
            className={`w-full min-w-0 px-3 py-2 text-[13px] font-medium outline-none ${isReceipt ? 'rounded-[3px] border border-zinc-400' : 'rounded-full'}`}
            style={{ background: isReceipt ? '#f2f0e8' : 'var(--pill-bg)', color: 'var(--ink)' }}
          />
          {isOnlineFetching && (
            <Loader2 className="absolute right-3 top-2.5 h-4 w-4 animate-spin" style={{ color: 'var(--secondary)' }} />
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            androidBridge.haptic('tick');
            onVoiceLog();
          }}
          aria-label="Voice Log"
          className={`flex h-9 w-9 shrink-0 items-center justify-center active:translate-y-[1.5px] ${isReceipt ? 'rounded-[3px] border border-zinc-400' : 'rounded-full'}`}
          style={{
            background: isListening ? 'var(--alert)' : 'var(--pill-bg)',
            color: isListening ? '#fff' : 'var(--ink)'
          }}
        >
          <Mic className="h-4 w-4" />
        </button>

        <FerrofluidButton type="submit">
          <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
          {btnLabel}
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

      <div className="mask-fade-x flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-5">
        <div className={`flex items-center gap-0.5 p-0.5 shrink-0 ${isReceipt ? 'rounded-[3px]' : 'rounded-full'}`} style={{ background: 'var(--pill-bg)' }}>
          {[0.5, 1, 1.5, 2].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                androidBridge.haptic('tick');
                setMultiplier(m);
              }}
              className={`px-2 py-0.5 text-[10px] font-mono-tech font-bold ${isReceipt ? 'rounded-[2px]' : 'rounded-full'}`}
              style={{
                background: multiplier === m ? 'var(--ferro-core)' : 'transparent',
                color: multiplier === m ? '#f8fafc' : 'var(--ink-secondary)'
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
          className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold active:translate-y-[1px] ${isReceipt ? 'rounded-[3px]' : 'rounded-full'}`}
          style={{ background: 'var(--pill-bg)', color: 'var(--warm)' }}
        >
          <Flame className="h-3 w-3" />
          Burn
        </button>

        {frequentFoods.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => submitFood(item)}
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium active:translate-y-[1px] ${isReceipt ? 'rounded-[3px]' : 'rounded-full'}`}
            style={{ background: 'var(--pill-bg)', color: 'var(--ink)' }}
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
      className={`flex flex-col pb-36 ${isReceipt ? 'gap-0' : 'gap-3'}`}
    >
      {/* 1. POLAROID SX-70 / DARKROOM LAB */}
      {isPolaroid && (
        <>
          <PolaroidCameraHero
            remaining={remaining}
            consumed={consumed}
            burned={burned}
            target={target}
            goal={goal}
            ratio={ratio}
            isOver={isOver}
            impulseKey={impulseKey}
            AnimatedNumber={AnimatedNumber}
          />
          <DarkroomBeakers macroCards={macroCards} AnimatedNumber={AnimatedNumber} />
          {renderComposer({ btnLabel: 'Snap' })}
          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-mono-tech font-bold uppercase tracking-wider text-amber-200">
                CONTACT SHEET ({intakeUnits.length})
              </span>
              <span className="text-[11px] text-red-200/70">Swipe left to discard film</span>
            </div>
            <AnimatePresence mode="popLayout">
              {intakeUnits.length === 0 ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="liquid-glass p-6 text-center text-xs text-amber-100/75">
                  No frames exposed yet. Snap an entry above.
                </motion.div>
              ) : (
                intakeUnits.map((item, idx) => (
                  <LiquidMealRow key={item.id} item={item} index={idx} onDelete={onDeleteUnit} variant="polaroid" />
                ))
              )}
            </AnimatePresence>
          </section>
        </>
      )}

      {/* 2. NIXIE TUBE & BRASS VALVE COUNTER */}
      {isNixie && (
        <>
          <NixieValveHero
            remaining={remaining}
            consumed={consumed}
            burned={burned}
            target={target}
            goal={goal}
            ratio={ratio}
            isOver={isOver}
          />
          <NixieManifoldBars macroCards={macroCards} AnimatedNumber={AnimatedNumber} />
          {renderComposer({ btnLabel: 'Fire' })}
          <section className="liquid-glass overflow-hidden">
            <div className="flex items-center justify-between bg-[#261b14] px-3.5 py-2 border-b border-amber-700/50 text-[10px] font-mono-tech font-bold uppercase tracking-wider text-amber-300">
              <span>VALVE LOG ({intakeUnits.length})</span>
              <span>SWIPE TO PURGE</span>
            </div>
            <AnimatePresence mode="popLayout">
              {intakeUnits.length === 0 ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 text-center text-xs font-mono-tech text-amber-200/75">
                  CHAMBERS EMPTY · LOG INTAKE TO FIRE VALVES
                </motion.div>
              ) : (
                <div className="divide-y divide-amber-800/40">
                  {intakeUnits.map((item, idx) => (
                    <LiquidMealRow key={item.id} item={item} index={idx} onDelete={onDeleteUnit} variant="nixie" />
                  ))}
                </div>
              )}
            </AnimatePresence>
          </section>
        </>
      )}

      {/* 3. JAPANESE KONBINI / THERMAL POS RECEIPT ROLL */}
      {isReceipt && (
        <>
          <ReceiptSlipHero
            remaining={remaining}
            consumed={consumed}
            burned={burned}
            target={target}
            goal={goal}
            ratio={ratio}
            isOver={isOver}
            AnimatedNumber={AnimatedNumber}
          />
          <ReceiptMacroTable macroCards={macroCards} AnimatedNumber={AnimatedNumber} />
          <div className="mx-auto w-full max-w-[392px]">
            {renderComposer({
              btnLabel: 'Add',
              placeholder: '200g chicken, 2 eggs...',
              wrapCls: 'mx-auto w-[88%] max-w-[345px] bg-[#faf8f2] px-3 py-3',
              wrapStyle: {
                borderLeft: '1px solid rgba(24,24,27,0.12)',
                borderRight: '1px solid rgba(24,24,27,0.12)',
                borderBottom: '1px dashed #a1a1aa'
              }
            })}
            <section
              className="mx-auto w-[88%] max-w-[345px] bg-[#faf8f2] font-mono-tech text-[#18181b]"
              style={{
                borderLeft: '1px solid rgba(24,24,27,0.12)',
                borderRight: '1px solid rgba(24,24,27,0.12)'
              }}
            >
              <div className="flex items-center justify-between px-4 py-2 text-[10px] font-bold uppercase text-zinc-500">
                <span>#  ITEMIZED ORDER ({intakeUnits.length})</span>
                <span>SWIPE &lt;- VOID</span>
              </div>
              <AnimatePresence mode="popLayout">
                {intakeUnits.length === 0 ? (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 text-center text-xs text-zinc-500">
                    * NO ITEMS ON SLIP *
                  </motion.div>
                ) : (
                  <div className="divide-y divide-dashed divide-zinc-300">
                    {intakeUnits.map((item, idx) => (
                      <LiquidMealRow key={item.id} item={item} index={idx} onDelete={onDeleteUnit} variant="receipt" />
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </section>
          </div>
          <ReceiptSerratedTear />
        </>
      )}

      {/* 4. STUDIO WATERCOLOR FIELD JOURNAL (GHIBLI) */}
      {isGhibli && (
        <>
          <GhibliJournalHero
            remaining={remaining}
            consumed={consumed}
            burned={burned}
            target={target}
            goal={goal}
            ratio={ratio}
            isOver={isOver}
            AnimatedNumber={AnimatedNumber}
          />
          <GhibliBotanicalMacros macroCards={macroCards} AnimatedNumber={AnimatedNumber} />
          {renderComposer({ btnLabel: 'Press', placeholder: 'Sketch today’s meal note...' })}
          <section
            className="overflow-hidden rounded-[12px] bg-[#faf6ec]"
            style={{ border: '1.5px solid #3c362c', boxShadow: '2px 3px 0 rgba(60,54,44,0.18)' }}
          >
            <div className="flex items-center justify-between border-b border-[#3c362c]/25 bg-[#e6decb] px-3.5 py-2 text-xs font-bold text-[#2b261e]">
              <span className="italic" style={{ fontFamily: "'Playfair Display', serif" }}>
                Botanical Specimen Log ({intakeUnits.length})
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#5a5143]">Swipe to erase</span>
            </div>
            <AnimatePresence mode="popLayout">
              {intakeUnits.length === 0 ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 text-center text-xs text-[#5a5143]">
                  Blank journal page. Write a meal entry above.
                </motion.div>
              ) : (
                <div className="divide-y divide-dashed divide-[#3c362c]/25">
                  {intakeUnits.map((item, idx) => (
                    <LiquidMealRow key={item.id} item={item} index={idx} onDelete={onDeleteUnit} variant="ghibli" />
                  ))}
                </div>
              )}
            </AnimatePresence>
          </section>
        </>
      )}

      {/* 5. NOTHING GLASS OS -> FERROFLUID HERO + ASYMMETRIC 1+2 BENTO */}
      {!isPolaroid && !isNixie && !isReceipt && !isGhibli && !isSnoopy && (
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

          {renderComposer()}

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

      {/* 6. PEANUTS SNOOPY -> 1965 SUNDAY COMIC STRIP PANELS */}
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

          {renderComposer()}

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
