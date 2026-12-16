import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Dumbbell,
  ExternalLink,
  Flame,
  Inbox,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  Edit3
} from 'lucide-react';
import {
  DAY_LABELS,
  QUOTES,
  ROUTINES,
  androidBridge,
  getExerciseMuscles
} from '../engine/nutritionEngine';
import {
  AnimatedNumber,
  DraggableGlassModule,
  FerrofluidButton,
  FluidSheet,
  MacWindowHeader,
  PEANUTS_ASSETS,
  useThemeMode
} from './FerrofluidPrimitives';

export const ForgeView = React.forwardRef(({
  weeklySplits,
  selectedDayIdx,
  onSelectDay,
  onUpdateSplit,
  checkedExercises,
  onToggleExercise,
  customRoutines,
  onAddExercise,
  onDeleteExercise,
  exercisePrs,
  onSavePr,
  justPrId,
  stashedProtocols,
  onInjectProtocol,
  activities,
  burned,
  onAddActivity,
  onDeleteActivity,
  customVariants,
  direction
}, ref) => {
  const [splitPickerDay, setSplitPickerDay] = useState(null);
  const [customSplitName, setCustomSplitName] = useState('');
  const [isEditRoutine, setIsEditRoutine] = useState(false);
  const [addExOpen, setAddExOpen] = useState(false);
  const [addExName, setAddExName] = useState('');
  const [addExSets, setAddExSets] = useState('3 SETS x 10 REPS');

  const [prModalEx, setPrModalEx] = useState(null);
  const [prWeight, setPrWeight] = useState('');
  const [prReps, setPrReps] = useState('');

  const [stashOpen, setStashOpen] = useState(false);
  const [bonfireOpen, setBonfireOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const [actName, setActName] = useState('');
  const [actKcal, setActKcal] = useState('');

  const theme = useThemeMode();
  const isSnoopy = theme === 'SNOOPY';
  const isPurple = theme === 'PURPLE';
  const isBeige = theme === 'BEIGE';
  const isGreen = theme === 'GREEN';
  const activeSplit = weeklySplits[selectedDayIdx] || 'PUSH';
  const exercises = customRoutines[activeSplit] || ROUTINES[activeSplit] || ROUTINES.CUSTOM;
  const completedCount = exercises.filter((ex) => checkedExercises[ex.id]).length;
  const progressPct = exercises.length > 0 ? Math.round((completedCount / exercises.length) * 100) : 0;

  const openPrModal = (ex) => {
    const existing = exercisePrs[ex.name];
    setPrWeight(existing ? String(existing.weight) : '');
    setPrReps(existing ? String(existing.reps) : '');
    setPrModalEx(ex);
  };

  const submitPr = (e) => {
    e.preventDefault();
    if (!prModalEx || !prWeight) return;
    onSavePr(prModalEx.id, prModalEx.name, parseFloat(prWeight), parseInt(prReps || '1', 10));
    setPrModalEx(null);
  };

  const submitExercise = (e) => {
    e.preventDefault();
    if (!addExName.trim()) return;
    onAddExercise(activeSplit, addExName.trim().toUpperCase(), addExSets.trim().toUpperCase() || '3 SETS x 10 REPS');
    setAddExName('');
    setAddExOpen(false);
  };

  const submitActivity = (e) => {
    e.preventDefault();
    const kcal = parseInt(actKcal, 10);
    if (!actName.trim() || !(kcal > 0)) return;
    onAddActivity(kcal, actName.trim().toUpperCase());
    setActName('');
    setActKcal('');
  };

  return (
    <motion.div
      ref={ref}
      custom={direction}
      variants={customVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-3.5 pb-32"
    >
      {/* Draggable Split Stage */}
      <DraggableGlassModule className={isBeige || isGreen || isPurple ? 'overflow-hidden p-0' : 'p-5 flex flex-col gap-3.5'}>
        {isBeige && <MacWindowHeader title={`FORGE // ${activeSplit}`} rightLabel={`${DAY_LABELS[selectedDayIdx]} · ${progressPct}%`} />}
        {isGreen && (
          <div className="flex items-center justify-between bg-[#041f0f] px-3.5 py-1.5 text-[10px] font-mono-tech font-bold uppercase tracking-widest text-[#00ff66] border-b border-[#1f5c3a]">
            <span>SYS_SCHED // {activeSplit}</span>
            <span>{DAY_LABELS[selectedDayIdx]} · {progressPct}%</span>
          </div>
        )}
        {isPurple && (
          <div className="flex items-center justify-between bg-[#f4d3ee] px-3.5 py-1.5 text-[10px] font-mono-tech font-bold uppercase tracking-widest text-[#1e1b4b] border-b-2 border-[#ec4899]">
            <span>GBC_QUEST // {activeSplit}</span>
            <span>{DAY_LABELS[selectedDayIdx]} · {progressPct}%</span>
          </div>
        )}

        <div className={`${isBeige || isGreen || isPurple ? 'p-4 flex flex-col gap-3' : 'flex flex-col gap-3.5'}`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-secondary)' }}>
              {isSnoopy ? `BEAGLE SCOUTS · ${DAY_LABELS[selectedDayIdx]} · ${progressPct}%` : `${DAY_LABELS[selectedDayIdx]} · ${progressPct}% Complete`}
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight mt-0.5">{activeSplit}</h2>
          </div>

          {isSnoopy && (
            <motion.img
              src={PEANUTS_ASSETS.beagleScoutImg}
              alt="Beagle Scout Snoopy & Woodstock"
              animate={{ y: [0, -4, 0], rotate: [-1.8, 1.8, -1.8] }}
              transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
              className="h-16 w-auto object-contain shrink-0"
            />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                androidBridge.haptic('tick');
                setStashOpen(true);
              }}
              className="relative flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold"
              style={{ background: 'var(--pill-bg)' }}
            >
              <Inbox className="h-3.5 w-3.5" />
              Stash
              {stashedProtocols.length > 0 && (
                <span
                  className="flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold"
                  style={{ background: 'var(--accent)', color: '#fff' }}
                >
                  {stashedProtocols.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                androidBridge.haptic('tick');
                setQuoteIdx((i) => (i + 1) % QUOTES.length);
                setBonfireOpen(true);
              }}
              className="flex h-9 items-center gap-1 rounded-full px-3 text-xs font-semibold"
              style={{ background: 'var(--pill-bg)', color: 'var(--warm)' }}
            >
              <Flame className="h-3.5 w-3.5" />
              {isSnoopy ? 'Camp' : 'Focus'}
            </button>
          </div>
        </div>

        {/* Clean 7-column split bar (no awkward right-edge clipping!) */}
        <div className={`grid grid-cols-7 gap-1 p-1 ${isBeige ? 'rounded-[4px]' : isGreen ? 'rounded-[6px]' : 'rounded-2xl'}`} style={{ background: 'var(--pill-bg)', border: isBeige ? '1.5px solid #1a1a1a' : undefined }}>
          {DAY_LABELS.map((day, idx) => {
            const isSelected = idx === selectedDayIdx;
            const split = weeklySplits[idx] || 'REST';
            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  androidBridge.haptic('tick');
                  if (isSelected) setSplitPickerDay(idx);
                  else onSelectDay(idx);
                }}
                className="relative flex flex-col items-center rounded-xl py-2 px-0.5 text-center transition-colors"
                style={{ color: isSelected ? (isSnoopy ? '#18181b' : isGreen ? '#031208' : '#f8fafc') : 'var(--ink-secondary)' }}
              >
                {isSelected && (
                  <motion.div
                    layoutId="forge-day-liquid"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-xl"
                    style={
                      isSnoopy
                        ? {
                            background: '#facc15',
                            border: '2px solid #18181b',
                            boxShadow: '1.5px 1.5px 0 #18181b'
                          }
                        : isPurple
                        ? {
                            background: 'linear-gradient(180deg, #f472b6, #db2777)',
                            border: '1.5px solid #fdf2f8',
                            boxShadow: '0 2px 0 #831843'
                          }
                        : isBeige
                        ? {
                            background: '#0044aa',
                            border: '1.5px solid #1a1a1a',
                            boxShadow: 'inset 1px 1px 0 rgba(255,255,255,0.4)'
                          }
                        : isGreen
                        ? {
                            background: '#00ff66',
                            color: '#031208',
                            boxShadow: '0 0 10px rgba(0,255,102,0.45)'
                          }
                        : {
                            background: 'radial-gradient(120% 140% at 30% 20%, var(--ferro-mid), var(--ferro-core) 70%)'
                          }
                    }
                  />
                )}
                <span className="relative z-10 text-[9px] font-semibold opacity-75">{day}</span>
                <span className="relative z-10 mt-0.5 text-[10px] font-bold truncate max-w-full">
                  {split === 'UPPER' ? 'UPR' : split === 'LOWER' ? 'LWR' : split === 'CARDIO' ? 'CRD' : split.slice(0, 4)}
                </span>
              </button>
            );
          })}
        </div>
        <div className="text-[11px] text-center" style={{ color: 'var(--ink-tertiary)' }}>
          Tap selected day again to customize split
        </div>
        </div>
      </DraggableGlassModule>

      {/* Checklist */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-mono-tech font-bold uppercase" style={{ color: 'var(--ink-secondary)' }}>
            {isSnoopy
              ? `Scout Merit Drills (${completedCount}/${exercises.length})`
              : isPurple
              ? `GBC TRAINING (${completedCount}/${exercises.length})`
              : isBeige
              ? `ROUTINE.SYS (${completedCount}/${exercises.length})`
              : `Protocol (${completedCount}/${exercises.length})`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditRoutine((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
              style={{ background: 'var(--pill-bg)' }}
            >
              <Edit3 className="h-3 w-3" />
              {isEditRoutine ? 'Done' : 'Edit'}
            </button>
            <FerrofluidButton onClick={() => setAddExOpen(true)} className="!py-1.5 !px-3.5">
              <Plus className="h-3 w-3" />
              Add
            </FerrofluidButton>
          </div>
        </div>

        <AnimatePresence mode="popLayout">
          {activeSplit === 'REST' ? (
            <motion.div
              key="rest"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="liquid-glass rounded-[22px] p-7 text-center"
            >
              <Dumbbell className="mx-auto h-6 w-6 mb-2 opacity-60" />
              <div className="text-base font-bold">Recovery Day</div>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Tap the selected day above to assign a split, or log active burn below.
              </p>
            </motion.div>
          ) : (
            exercises.map((ex) => {
              const checked = !!checkedExercises[ex.id];
              const pr = exercisePrs[ex.name];
              const isNewPr = justPrId === ex.id;
              const muscles = getExerciseMuscles(ex.name, activeSplit);

              return (
                <motion.div
                  key={ex.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -120 }}
                  className="liquid-glass relative rounded-[22px] p-3.5 flex items-center gap-3"
                >
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.84 }}
                    onClick={() => {
                      androidBridge.haptic(checked ? 'tick' : 'confirm');
                      onToggleExercise(ex.id);
                    }}
                    aria-label={`Toggle ${ex.name}`}
                    className="relative flex h-8 w-8 shrink-0 items-center justify-center"
                  >
                    {isBeige ? (
                      <div
                        className="flex h-6 w-6 items-center justify-center rounded-[2px]"
                        style={{
                          background: checked ? '#0044aa' : '#ffffff',
                          border: '2px solid #1a1a1a',
                          boxShadow: checked ? 'inset 1px 1px 0 rgba(0,0,0,0.4)' : 'inset 1.5px 1.5px 0 #8a847b'
                        }}
                      >
                        {checked && <Check className="h-4 w-4 stroke-[3] text-white" />}
                      </div>
                    ) : isGreen ? (
                      <div
                        className="flex h-6 w-6 items-center justify-center rounded-[4px]"
                        style={{
                          background: checked ? '#00ff66' : '#020804',
                          border: '1.5px solid #1f5c3a',
                          boxShadow: checked ? '0 0 10px rgba(0,255,102,0.5)' : 'none'
                        }}
                      >
                        {checked && <Check className="h-4 w-4 stroke-[3] text-[#031208]" />}
                      </div>
                    ) : (
                      <>
                        <svg viewBox="0 0 36 36" className="h-full w-full overflow-visible">
                          <motion.path
                            fill={
                              checked
                                ? isSnoopy
                                  ? '#facc15'
                                  : isPurple
                                  ? '#ec4899'
                                  : 'var(--ferro-core)'
                                : 'var(--pill-bg)'
                            }
                            stroke={isSnoopy ? '#18181b' : checked ? 'var(--accent)' : 'var(--ink-tertiary)'}
                            strokeWidth={isSnoopy ? '2.2' : '1.4'}
                            initial={false}
                            d="M18,5 C25,5 31,11 31,18 C31,25 25,31 18,31 C11,31 5,25 5,18 C5,11 11,5 18,5 Z"
                            animate={{
                              d: checked
                                ? 'M18,2 L22,8 L29,6 L27,13 L34,18 L27,23 L29,30 L22,28 L18,34 L14,28 L7,30 L9,23 L2,18 L9,13 L7,6 L14,8 Z'
                                : 'M18,5 C25,5 31,11 31,18 C31,25 25,31 18,31 C11,31 5,25 5,18 C5,11 11,5 18,5 Z'
                            }}
                            transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                          />
                        </svg>
                        {checked && <Check className="absolute h-3.5 w-3.5 stroke-[3]" style={{ color: isSnoopy ? '#18181b' : '#ffffff' }} />}
                      </>
                    )}
                  </motion.button>

                  <div className="min-w-0 flex-1">
                    <div className={`text-sm font-semibold ${checked ? 'line-through opacity-45' : ''}`}>
                      {ex.name}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                      <span className="font-mono-tech">{ex.setsReps}</span>
                      {muscles.slice(0, 2).map((m) => (
                        <span key={m} className="font-semibold" style={{ color: 'var(--secondary)' }}>
                          · {m}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="relative flex items-center gap-1.5 shrink-0">
                    <AnimatePresence>
                      {isNewPr && (
                        <motion.span
                          initial={{ scale: 0.5, opacity: 1 }}
                          animate={{ scale: 1.8, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          className="pointer-events-none absolute inset-0 rounded-full border-2"
                          style={{ borderColor: 'var(--accent)' }}
                        />
                      )}
                    </AnimatePresence>

                    <button
                      type="button"
                      onClick={() => openPrModal(ex)}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-mono-tech font-semibold"
                      style={{ background: 'var(--pill-bg)' }}
                    >
                      <Trophy className="h-3 w-3" style={{ color: pr ? 'var(--accent)' : undefined }} />
                      {pr ? `${pr.weight}kg×${pr.reps}` : 'PR'}
                    </button>

                    {isEditRoutine && (
                      <button
                        type="button"
                        onClick={() => onDeleteExercise(activeSplit, ex.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-full"
                        style={{ color: 'var(--alert)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </section>

      {/* Active Burn Logger */}
      <DraggableGlassModule className="p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>Active Burn</span>
          <span className="text-sm font-bold tabular" style={{ color: 'var(--warm)' }}>
            <AnimatedNumber value={burned} suffix=" kcal" />
          </span>
        </div>

        <form onSubmit={submitActivity} className="flex items-center gap-2">
          <input
            type="text"
            value={actName}
            onChange={(e) => setActName(e.target.value)}
            placeholder="Session (e.g. 5K Run)"
            className="flex-1 rounded-full px-3.5 py-2 text-xs font-medium outline-none"
            style={{ background: 'var(--pill-bg)', color: 'var(--ink)' }}
          />
          <input
            type="number"
            value={actKcal}
            onChange={(e) => setActKcal(e.target.value)}
            placeholder="kcal"
            className="w-16 rounded-full px-3 py-2 text-xs font-mono-tech font-bold outline-none text-center"
            style={{ background: 'var(--pill-bg)', color: 'var(--ink)' }}
          />
          <FerrofluidButton type="submit">Log</FerrofluidButton>
        </form>

        {activities.map((a) => (
          <div key={a.id} className="flex items-center justify-between px-2 py-1 text-xs">
            <span className="font-medium">{a.name}</span>
            <div className="flex items-center gap-2">
              <span className="font-mono-tech font-semibold" style={{ color: 'var(--warm)' }}>-{a.kcal} kcal</span>
              <button type="button" onClick={() => onDeleteActivity(a.id)} className="opacity-60 hover:opacity-100">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </DraggableGlassModule>

      <FluidSheet
        open={splitPickerDay !== null}
        onClose={() => setSplitPickerDay(null)}
        title={`Assign ${splitPickerDay !== null ? DAY_LABELS[splitPickerDay] : ''}`}
        subtitle="Protocol"
      >
        <div className="grid grid-cols-3 gap-2">
          {['PUSH', 'PULL', 'LEGS', 'UPPER', 'LOWER', 'CARDIO', 'REST', 'CUSTOM'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                onUpdateSplit(splitPickerDay, s);
                setSplitPickerDay(null);
              }}
              className="rounded-2xl py-2.5 text-xs font-semibold"
              style={{
                background: weeklySplits[splitPickerDay] === s ? 'var(--ferro-core)' : 'var(--pill-bg)',
                color: weeklySplits[splitPickerDay] === s ? '#f8fafc' : 'var(--ink)'
              }}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={customSplitName}
            onChange={(e) => setCustomSplitName(e.target.value)}
            placeholder="Custom split..."
            className="flex-1 rounded-full px-4 py-2 text-xs outline-none"
            style={{ background: 'var(--pill-bg)', color: 'var(--ink)' }}
          />
          <FerrofluidButton
            onClick={() => {
              if (customSplitName.trim()) {
                onUpdateSplit(splitPickerDay, customSplitName.trim().toUpperCase());
                setCustomSplitName('');
                setSplitPickerDay(null);
              }
            }}
          >
            Set
          </FerrofluidButton>
        </div>
      </FluidSheet>

      <FluidSheet
        open={!!prModalEx}
        onClose={() => setPrModalEx(null)}
        title={prModalEx ? prModalEx.name : ''}
        subtitle="Personal Record"
      >
        <form onSubmit={submitPr} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="number"
              step="0.5"
              value={prWeight}
              onChange={(e) => setPrWeight(e.target.value)}
              placeholder="Weight (kg)"
              className="rounded-full px-4 py-3 text-sm font-mono-tech outline-none"
              style={{ background: 'var(--pill-bg)', color: 'var(--ink)' }}
            />
            <input
              type="number"
              value={prReps}
              onChange={(e) => setPrReps(e.target.value)}
              placeholder="Reps"
              className="rounded-full px-4 py-3 text-sm font-mono-tech outline-none"
              style={{ background: 'var(--pill-bg)', color: 'var(--ink)' }}
            />
          </div>
          <FerrofluidButton type="submit" className="w-full">Save Personal Record</FerrofluidButton>
        </form>
      </FluidSheet>

      <FluidSheet
        open={addExOpen}
        onClose={() => setAddExOpen(false)}
        title={`Add to ${activeSplit}`}
        subtitle="Movement"
      >
        <form onSubmit={submitExercise} className="flex flex-col gap-3">
          <input
            type="text"
            value={addExName}
            onChange={(e) => setAddExName(e.target.value)}
            placeholder="Exercise name"
            className="rounded-full px-4 py-3 text-sm outline-none"
            style={{ background: 'var(--pill-bg)', color: 'var(--ink)' }}
          />
          <input
            type="text"
            value={addExSets}
            onChange={(e) => setAddExSets(e.target.value)}
            placeholder="3 SETS x 10 REPS"
            className="rounded-full px-4 py-3 text-xs font-mono-tech outline-none"
            style={{ background: 'var(--pill-bg)', color: 'var(--ink)' }}
          />
          <FerrofluidButton type="submit" className="w-full">Add Exercise</FerrofluidButton>
        </form>
      </FluidSheet>

      <FluidSheet
        open={stashOpen}
        onClose={() => setStashOpen(false)}
        title="Stashed Reels"
        subtitle="Share Buffer"
      >
        {stashedProtocols.length === 0 ? (
          <p className="py-6 text-center text-xs" style={{ color: 'var(--ink-secondary)' }}>
            No stashed workout reels yet.
          </p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {stashedProtocols.map((p) => (
              <div key={p.id} className="rounded-2xl p-3.5 flex flex-col gap-2" style={{ background: 'var(--pill-bg)' }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">{p.title || 'Stashed Protocol'}</span>
                  <span className="text-[10px] font-mono-tech font-bold" style={{ color: 'var(--accent)' }}>
                    {p.targetSplit || 'CUSTOM'}
                  </span>
                </div>
                {p.formNotes && <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>{p.formNotes}</p>}
                <div className="flex items-center gap-2 pt-1">
                  {p.sourceUrl && (
                    <a
                      href={p.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold"
                      style={{ background: 'var(--glass-bg)' }}
                    >
                      <ExternalLink className="h-3 w-3" />
                      Reel
                    </a>
                  )}
                  <FerrofluidButton
                    onClick={() => {
                      onInjectProtocol(p, activeSplit);
                      setStashOpen(false);
                    }}
                    className="flex-1"
                  >
                    Inject into {activeSplit}
                  </FerrofluidButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </FluidSheet>

      <AnimatePresence>
        {bonfireOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBonfireOpen(false)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center backdrop-blur-2xl"
            style={{ background: 'rgba(6, 8, 14, 0.88)', color: '#f8fafc' }}
          >
            <Sparkles className="h-5 w-5 mb-4" style={{ color: 'var(--accent)' }} />
            <p className="max-w-md text-2xl font-bold leading-snug">
              &ldquo;{QUOTES[quoteIdx].text}&rdquo;
            </p>
            <div className="mt-4 text-xs font-mono-tech font-semibold tracking-widest uppercase" style={{ color: 'var(--accent)' }}>
              — {QUOTES[quoteIdx].author}
            </div>
            <div className="mt-10 text-xs opacity-45">Tap anywhere to return</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
