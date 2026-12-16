import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Download, Sliders, Upload } from 'lucide-react';
import { androidBridge, getLocalDateKey, getExerciseMuscles } from '../engine/nutritionEngine';
import {
  DraggableGlassModule,
  FerrofluidButton,
  FerrofluidSlider,
  FerrofluidToggle,
  FluidSheet,
  MacWindowHeader,
  PEANUTS_ASSETS,
  useThemeMode
} from './FerrofluidPrimitives';

const buildSmoothPath = (pts) => {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
};

export const PulseView = React.forwardRef(({
  historyLogs,
  consumed,
  burned,
  target,
  goal,
  stats,
  activeExercises,
  activeSplit,
  onChangeGoal,
  onCalibrateStats,
  onExportBackup,
  onImportBackup,
  customVariants,
  direction
}, ref) => {
  const theme = useThemeMode();
  const isSnoopy = theme === 'SNOOPY';
  const isPurple = theme === 'PURPLE';
  const isBeige = theme === 'BEIGE';
  const isGreen = theme === 'GREEN';
  const [sparkRange, setSparkRange] = useState('7D');
  const [hoverIdx, setHoverIdx] = useState(null);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const svgRef = useRef(null);

  const [weight, setWeight] = useState(Number(stats?.weight) || 70);
  const [height, setHeight] = useState(Number(stats?.height) || 175);
  const [age, setAge] = useState(Number(stats?.age) || 25);
  const [gender, setGender] = useState(stats?.gender || 'M');
  const [calSaved, setCalSaved] = useState(false);

  const [backupOpen, setBackupOpen] = useState(false);
  const [backupText, setBackupText] = useState('');
  const [backupStatus, setBackupStatus] = useState('');

  const sparkData = useMemo(() => {
    const days = sparkRange === '30D' ? 30 : sparkRange === '14D' ? 14 : 7;
    const list = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = getLocalDateKey(d);
      if (i === 0) {
        list.push({ date: key, kcal: Math.max(0, consumed - burned), consumed, burned, target });
      } else {
        const entry = historyLogs[key];
        list.push({
          date: key,
          kcal: entry ? Math.max(0, (entry.consumed || 0) - (entry.burned || 0)) : 0,
          consumed: entry?.consumed || 0,
          burned: entry?.burned || 0,
          target: entry?.target || target
        });
      }
    }
    return list;
  }, [sparkRange, historyLogs, consumed, burned, target]);

  const maxKcal = Math.max(target * 1.15, ...sparkData.map((d) => d.kcal), 1000);
  const svgW = 320;
  const svgH = 128;
  const points = sparkData.map((d, i) => {
    const x = sparkData.length > 1 ? (i / (sparkData.length - 1)) * svgW : svgW / 2;
    const y = svgH - (d.kcal / maxKcal) * (svgH - 24) - 10;
    return { x, y, ...d };
  });
  const linePath = buildSmoothPath(points);
  const areaPath = `${linePath} L ${svgW} ${svgH} L 0 ${svgH} Z`;
  const targetY = svgH - (target / maxKcal) * (svgH - 24) - 10;

  const handleScrub = (clientX) => {
    const svg = svgRef.current;
    if (!svg || points.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const rel = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(rel * (points.length - 1));
    if (idx !== hoverIdx) setHoverIdx(idx);
  };

  const muscleLoad = useMemo(() => {
    const map = {};
    (activeExercises || []).forEach((ex) => {
      getExerciseMuscles(ex.name, activeSplit).forEach((m) => {
        map[m] = (map[m] || 0) + 1;
      });
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [activeExercises, activeSplit]);

  const historyEntries = useMemo(() => {
    return Object.entries(historyLogs || {})
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, showAllHistory ? 30 : 4);
  }, [historyLogs, showAllHistory]);

  const handleSaveCalibrate = (e) => {
    e.preventDefault();
    androidBridge.haptic('confirm');
    onCalibrateStats({
      weight: Number(weight) || 70,
      height: Number(height) || 175,
      age: Number(age) || 25,
      gender
    });
    setCalSaved(true);
    setTimeout(() => setCalSaved(false), 1800);
  };

  const activePoint = hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : points[points.length - 1];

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
      {/* Draggable Telemetry Chart Stage */}
      <DraggableGlassModule className={isBeige || isGreen || isPurple ? 'overflow-hidden p-0' : 'p-5 flex flex-col gap-3.5'}>
        {isBeige && <MacWindowHeader title="GRAPHING.SYS" rightLabel={sparkRange} />}
        {isGreen && (
          <div className="flex items-center justify-between bg-[#041f0f] px-3.5 py-1.5 text-[10px] font-mono-tech font-bold uppercase tracking-widest text-[#00ff66] border-b border-[#1f5c3a]">
            <span>OSC_TREND // P31</span>
            <span>RANGE: {sparkRange}</span>
          </div>
        )}
        {isPurple && (
          <div className="flex items-center justify-between bg-[#f4d3ee] px-3.5 py-1.5 text-[10px] font-mono-tech font-bold uppercase tracking-widest text-[#1e1b4b] border-b-2 border-[#ec4899]">
            <span>POKEDEX // TELEMETRY</span>
            <span>{sparkRange} LOG</span>
          </div>
        )}

        <div className={`${isBeige || isGreen || isPurple ? 'p-4 flex flex-col gap-3' : 'flex flex-col gap-3.5'}`}>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium" style={{ color: 'var(--ink-secondary)' }}>
              {isSnoopy ? `SUNDAY STRIP · ${activePoint ? activePoint.date : 'Velocity'}` : activePoint ? activePoint.date : 'Velocity'}
            </span>
            <h2 className="text-2xl font-extrabold tabular tracking-tight mt-0.5">
              {activePoint ? `${activePoint.kcal.toLocaleString()} kcal` : 'Trend'}
            </h2>
          </div>

          <div className="w-40">
            <FerrofluidToggle
              layoutId="spark-range-ferro"
              value={sparkRange}
              onChange={(v) => {
                setSparkRange(v);
                setHoverIdx(null);
              }}
              options={[
                { label: '7D', value: '7D' },
                { label: '14D', value: '14D' },
                { label: '30D', value: '30D' }
              ]}
            />
          </div>
        </div>

        {isSnoopy && (
          <div
            className="flex items-center justify-between gap-2 rounded-[6px] px-3 py-1.5 text-xs font-bold tracking-wide"
            style={{ background: '#fff9e6', border: '1.8px solid #1d1b18', color: '#1d1b18' }}
          >
            <span>
              {goal === 'CUT'
                ? '“It was a dark and stormy cut...” — Snoopy'
                : goal === 'BULK'
                ? '“Good grief! Pass another bowl of kibble!” — Snoopy'
                : '“Keeping life balanced on top of the doghouse.” — Snoopy'}
            </span>
            <div className="flex items-end gap-1 shrink-0">
              <motion.img
                src={PEANUTS_ASSETS.charlieBrownImg}
                alt="Charlie Brown"
                animate={{ y: [0, -2.5, 0] }}
                transition={{ duration: 2.4, repeat: Infinity }}
                className="h-9 w-auto object-contain"
              />
              <motion.img
                src={PEANUTS_ASSETS.lucyImg}
                alt="Lucy"
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, delay: 0.4 }}
                className="h-9 w-auto object-contain"
              />
            </div>
          </div>
        )}

        <div
          className={
            isPurple
              ? 'rounded-[10px] bg-[#161326] p-2 border-2 border-[#f4d3ee]/45'
              : isBeige
              ? 'rounded-[2px] bg-[#ffffff] p-2 border-2 border-[#1a1a1a]'
              : isGreen
              ? 'rounded-[4px] bg-[#020804] p-2 border border-[#1f5c3a]'
              : ''
          }
          style={
            isPurple
              ? { boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.8)' }
              : isBeige
              ? { boxShadow: 'inset 2px 2px 0 #8a847b' }
              : undefined
          }
        >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className={`w-full h-32 overflow-visible cursor-crosshair touch-none ${isPurple ? 'rounded-[3px] p-1' : ''}`}
          style={
            isPurple
              ? {
                  background: 'linear-gradient(155deg, #a6c912 0%, #8bac0f 100%)',
                  border: '2px solid #0f380f'
                }
              : undefined
          }
          onPointerMove={(e) => handleScrub(e.clientX)}
          onPointerDown={(e) => handleScrub(e.clientX)}
          onPointerLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="glassCurveGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--secondary)" />
              <stop offset="100%" stopColor="var(--accent)" />
            </linearGradient>
            <linearGradient id="glassCurveArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.0" />
            </linearGradient>
            <pattern id="peanutsBenday" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.4" fill="#e11d48" fillOpacity="0.32" />
            </pattern>
          </defs>

          <line x1="0" y1={targetY} x2={svgW} y2={targetY} stroke={isPurple ? '#0f380f' : isSnoopy || isBeige ? '#1a1a1a' : 'var(--ink-tertiary)'} strokeWidth={isSnoopy || isBeige || isPurple ? '1.5' : '1'} strokeDasharray="4 4" />
          <path d={areaPath} fill={isPurple ? 'rgba(15, 56, 15, 0.16)' : isSnoopy ? 'url(#peanutsBenday)' : 'url(#glassCurveArea)'} />
          <motion.path
            d={linePath}
            fill="none"
            stroke={isPurple ? '#0f380f' : isSnoopy || isBeige ? '#0044aa' : isGreen ? '#00ff66' : 'url(#glassCurveGrad)'}
            strokeWidth={isSnoopy || isBeige || isPurple ? '3.4' : '2.8'}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65 }}
          />

          {activePoint && (
            <>
              <line x1={activePoint.x} y1={0} x2={activePoint.x} y2={svgH} stroke={isPurple ? '#0f380f' : 'var(--accent)'} strokeWidth="1" opacity="0.55" />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="6"
                fill={isPurple ? '#0f380f' : isSnoopy ? '#facc15' : 'var(--ferro-core)'}
                stroke={isPurple ? '#a6c912' : isSnoopy ? '#18181b' : 'var(--accent)'}
                strokeWidth="2.5"
              />
            </>
          )}
        </svg>
        </div>

        <div className="flex items-center justify-between gap-1.5 pt-1">
          {sparkData.slice(-14).map((d) => {
            const ratio = target > 0 ? d.kcal / target : 0;
            const bg =
              d.kcal === 0
                ? 'var(--pill-bg)'
                : ratio > 1.1
                ? 'var(--alert)'
                : ratio >= 0.75
                ? 'var(--accent)'
                : 'var(--secondary)';
            return (
              <div
                key={d.date}
                title={`${d.date}: ${d.kcal} kcal`}
                className="h-4 flex-1 rounded-full"
                style={{ background: bg }}
              />
            );
          })}
        </div>

        {muscleLoad.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t text-[11px]" style={{ borderColor: 'var(--pill-bg)' }}>
            <span style={{ color: 'var(--ink-secondary)' }}>{activeSplit}:</span>
            {muscleLoad.map(([m, count]) => (
              <span key={m} className="font-mono-tech font-semibold" style={{ color: 'var(--secondary)' }}>
                {m} ×{count}
              </span>
            ))}
          </div>
        )}
        </div>
      </DraggableGlassModule>

      {/* Calibration */}
      <DraggableGlassModule className={isBeige ? 'overflow-hidden p-0' : 'p-5 flex flex-col gap-3.5'}>
        {isBeige && <MacWindowHeader title="CONTROL PANEL" rightLabel={`${target} KCAL`} />}
        <div className={`${isBeige ? 'p-4 flex flex-col gap-3' : 'flex flex-col gap-3.5'}`}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            <Sliders className="h-3.5 w-3.5" />
            Metabolic Calibration
          </span>
          <span className="font-mono-tech text-xs font-bold" style={{ color: 'var(--accent)' }}>{target} kcal/day</span>
        </div>

        <FerrofluidToggle
          layoutId="goal-ferro-toggle"
          value={goal}
          onChange={onChangeGoal}
          options={[
            { label: 'Cut', value: 'CUT' },
            { label: 'Maintain', value: 'MAINTAIN' },
            { label: 'Bulk', value: 'BULK' }
          ]}
        />

        <form onSubmit={handleSaveCalibrate} className="flex flex-col gap-3">
          <FerrofluidSlider min={40} max={160} step={1} value={weight} onChange={setWeight} label="Weight" unit=" kg" />
          <FerrofluidSlider min={130} max={220} step={1} value={height} onChange={setHeight} label="Height" unit=" cm" />
          <FerrofluidSlider min={14} max={85} step={1} value={age} onChange={setAge} label="Age" unit=" yrs" />

          <FerrofluidToggle
            layoutId="sex-ferro-toggle"
            value={gender}
            onChange={setGender}
            options={[
              { label: 'Male', value: 'M' },
              { label: 'Female', value: 'F' }
            ]}
          />

          <FerrofluidButton type="submit" className="w-full mt-1">
            {calSaved ? 'Calibration Saved ✓' : 'Apply Calibration'}
          </FerrofluidButton>
        </form>
        </div>
      </DraggableGlassModule>

      {/* Rolling Archive */}
      <section className="liquid-glass rounded-[28px] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>Rolling Archive</span>
          <button
            type="button"
            onClick={() => {
              setBackupText(onExportBackup());
              setBackupStatus('');
              setBackupOpen(true);
            }}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold"
            style={{ background: 'var(--pill-bg)' }}
          >
            <Download className="h-3.5 w-3.5" />
            Backup
          </button>
        </div>

        {historyEntries.length === 0 ? (
          <div className="py-4 text-center text-xs" style={{ color: 'var(--ink-tertiary)' }}>
            Previous days automatically archive here at midnight.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {historyEntries.map(([date, entry]) => (
              <div
                key={date}
                className="flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-mono-tech"
                style={{ background: 'var(--pill-bg)' }}
              >
                <span className="font-semibold">{date}</span>
                <span style={{ color: 'var(--ink-secondary)' }}>{entry.split || 'LOG'}</span>
                <span className="font-bold">
                  {entry.consumed || 0} in / -{entry.burned || 0} out
                </span>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setShowAllHistory((v) => !v)}
              className="mt-1 text-xs font-semibold text-left px-1"
              style={{ color: 'var(--secondary)' }}
            >
              {showAllHistory ? 'Show less' : 'Show full archive'}
            </button>
          </div>
        )}
      </section>

      <FluidSheet
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        title="JSON Backup"
        subtitle="Archive"
      >
        <div className="flex flex-col gap-3">
          <textarea
            rows={6}
            value={backupText}
            onChange={(e) => setBackupText(e.target.value)}
            className="w-full rounded-2xl p-3 text-xs font-mono-tech outline-none"
            style={{ background: 'var(--pill-bg)', color: 'var(--ink)' }}
          />
          {backupStatus && <div className="text-xs font-semibold">{backupStatus}</div>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(backupText);
                setBackupStatus('Copied ✓');
              }}
              className="flex-1 rounded-full py-2.5 text-xs font-semibold"
              style={{ background: 'var(--pill-bg)' }}
            >
              Copy JSON
            </button>
            <FerrofluidButton
              onClick={() => {
                const ok = onImportBackup(backupText);
                setBackupStatus(ok ? 'Restored ✓' : 'Invalid JSON');
              }}
              className="flex-1"
            >
              <Upload className="h-3.5 w-3.5" />
              Restore
            </FerrofluidButton>
          </div>
        </div>
      </FluidSheet>
    </motion.div>
  );
});
