import React, { useEffect, useState, useCallback, useRef } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';
import { Flame, Dumbbell, Activity, RotateCcw } from 'lucide-react';
import {
  DEFAULT_SPLITS,
  ROUTINES,
  androidBridge,
  computeTargetCalories,
  getLocalDateKey,
  initSharedFoodDb,
  parseAndResolveFood
} from './engine/nutritionEngine';
import { FuelView } from './components/FuelView';
import { ForgeView } from './components/ForgeView';
import { PulseView } from './components/PulseView';
import { OnboardingWizard } from './components/OnboardingWizard';
import { ThemeContext, LiquidMeshBackdrop, FluidSheet, FerrofluidTestTubeNav } from './components/FerrofluidPrimitives';

const THEMES = [
  { id: 'PURPLE', name: 'Atomic Purple', desc: 'Game Boy Color · Translucent PCB & A/B Tactile Deck', accent: '#ec4899', badge: 'BASE' },
  { id: 'BEIGE', name: '80s Beige Mac', desc: 'Platinum ABS · 1-Bit CRT & Alps Keycaps', accent: '#0044aa', badge: 'BASE' },
  { id: 'GREEN', name: 'Phosphor CRT', desc: 'Original Terminal · Oscilloscope & LED Blocks', accent: '#00ff66', badge: 'BASE' },
  { id: 'GLASS', name: 'Nothing Glass', desc: 'Obsidian Polycarbonate · Liquid Ferrofluid', accent: '#ff2a4b' },
  { id: 'SNOOPY', name: 'Peanuts Snoopy', desc: 'Saved · Vintage 1965 Sunday Comics', accent: '#e11d48', badge: 'SAVED' }
];

const PAGES = ['NUTRITION', 'ACTIVITY', 'TELEMETRY'];

const pageVariants = {
  enter: (dir) => ({
    x: dir > 0 ? 36 : -36,
    opacity: 0
  }),
  center: {
    x: 0,
    opacity: 1
  },
  exit: (dir) => ({
    x: dir > 0 ? -36 : 36,
    opacity: 0
  })
};

const loadJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('cyber_theme') || 'PURPLE');
  const [page, setPage] = useState(() => localStorage.getItem('cyber_current_page') || 'NUTRITION');
  const prevPageIdxRef = useRef(PAGES.indexOf(page));
  const [direction, setDirection] = useState(1);

  const [stats, setStats] = useState(() => loadJson('cyber_stats', { weight: 72, height: 176, age: 24, gender: 'M' }));
  const [goal, setGoal] = useState(() => localStorage.getItem('cyber_goal') || 'MAINTAIN');
  const [target, setTarget] = useState(() => {
    const saved = parseInt(localStorage.getItem('cyber_target') || '0', 10);
    return saved > 0 ? saved : computeTargetCalories(loadJson('cyber_stats', null), localStorage.getItem('cyber_goal') || 'MAINTAIN');
  });

  const [intakeUnits, setIntakeUnits] = useState(() => loadJson('cyber_units', []));
  const [activities, setActivities] = useState(() => loadJson('cyber_activities', []));
  const [historyLogs, setHistoryLogs] = useState(() => loadJson('cyber_rolling_history', {}));
  const [weeklySplits, setWeeklySplits] = useState(() => loadJson('cyber_weekly_split', DEFAULT_SPLITS));
  const [selectedDayIdx, setSelectedDayIdx] = useState(() => (new Date().getDay() + 6) % 7);
  const [foodFreq, setFoodFreq] = useState(() => loadJson('cyber_food_freq', {}));
  const [customRoutines, setCustomRoutines] = useState(() => loadJson('cyber_custom_routines', {}));
  const [checkedExercises, setCheckedExercises] = useState(() => loadJson(`cyber_checked_${getLocalDateKey()}`, {}));
  const [exercisePrs, setExercisePrs] = useState(() => loadJson('cyber_prs', {}));
  const [justPrId, setJustPrId] = useState(null);
  const [stashedProtocols, setStashedProtocols] = useState(() => androidBridge.getStashedProtocols());

  const [showOnboarding, setShowOnboarding] = useState(
    () => !localStorage.getItem('cyber_onboarded') && !localStorage.getItem('cyber_stats')
  );
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [isOnlineFetching, setIsOnlineFetching] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [undoToast, setUndoToast] = useState(null);

  const consumed = intakeUnits.reduce((sum, u) => sum + (Number(u.kcal) || 0), 0);
  const burned = activities.reduce((sum, a) => sum + (Number(a.kcal) || 0), 0);

  const navigateTo = useCallback((nextPage) => {
    const nextIdx = PAGES.indexOf(nextPage);
    const curIdx = prevPageIdxRef.current;
    if (nextIdx === curIdx) return;
    setDirection(nextIdx > curIdx ? 1 : -1);
    prevPageIdxRef.current = nextIdx;
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    initSharedFoodDb();
    const today = getLocalDateKey();
    const lastDate = localStorage.getItem('cyber_last_date');
    if (lastDate && lastDate !== today) {
      const prevUnits = loadJson('cyber_units', []);
      const prevActs = loadJson('cyber_activities', []);
      const prevConsumed = prevUnits.reduce((s, u) => s + (Number(u.kcal) || 0), 0);
      const prevBurned = prevActs.reduce((s, a) => s + (Number(a.kcal) || 0), 0);
      if (prevConsumed > 0 || prevBurned > 0) {
        setHistoryLogs((prev) => {
          const next = {
            ...prev,
            [lastDate]: {
              consumed: prevConsumed,
              burned: prevBurned,
              target,
              split: weeklySplits[(new Date(lastDate).getDay() + 6) % 7] || 'LOG'
            }
          };
          localStorage.setItem('cyber_rolling_history', JSON.stringify(next));
          return next;
        });
      }
      setIntakeUnits([]);
      setActivities([]);
      setCheckedExercises({});
      localStorage.setItem('cyber_units', '[]');
      localStorage.setItem('cyber_activities', '[]');
    }
    localStorage.setItem('cyber_last_date', today);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cyber_theme', theme);
    androidBridge.saveTheme(theme);
    const tcMap = { SNOOPY: '#f4eedc', PURPLE: '#090612', GREEN: '#070910', GLASS: '#050811', BEIGE: '#e8e2d8' };
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', tcMap[theme] || '#f4eedc');
    const appleStatus = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (appleStatus) appleStatus.setAttribute('content', theme === 'SNOOPY' || theme === 'BEIGE' ? 'default' : 'black-translucent');
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('cyber_current_page', page);
  }, [page]);

  useEffect(() => {
    localStorage.setItem('cyber_target', String(target));
    androidBridge.syncTarget(target);
  }, [target]);

  useEffect(() => {
    localStorage.setItem('cyber_units', JSON.stringify(intakeUnits));
    localStorage.setItem('cyber_consumed', String(consumed));
    androidBridge.syncStorage(consumed, intakeUnits);
  }, [intakeUnits, consumed]);

  useEffect(() => {
    localStorage.setItem('cyber_activities', JSON.stringify(activities));
    localStorage.setItem('cyber_burned', String(burned));
  }, [activities, burned]);

  useEffect(() => {
    localStorage.setItem(`cyber_checked_${getLocalDateKey()}`, JSON.stringify(checkedExercises));
  }, [checkedExercises]);

  const handleLogFood = useCallback(async (rawText, multiplier = 1) => {
    const items = await parseAndResolveFood(
      rawText,
      () => setIsOnlineFetching(true),
      () => setIsOnlineFetching(false)
    );
    if (items.length === 0) return;

    const scaled =
      multiplier === 1
        ? items
        : items.map((item) => ({
            ...item,
            name: `${multiplier}× ${item.name}`,
            kcal: Math.max(1, Math.round(item.kcal * multiplier)),
            p: Math.round(item.p * multiplier),
            c: Math.round(item.c * multiplier),
            f: Math.round(item.f * multiplier)
          }));

    androidBridge.haptic('confirm');
    setIntakeUnits((prev) => [...scaled, ...prev]);
    setFoodFreq((prev) => {
      const next = { ...prev };
      const key = rawText.toUpperCase().trim();
      next[key] = (next[key] || 0) + 1;
      localStorage.setItem('cyber_food_freq', JSON.stringify(next));
      return next;
    });
  }, []);

  useEffect(() => {
    window.syncFromNativeStorage = () => {
      setIntakeUnits(loadJson('cyber_units', []));
      const t = parseInt(localStorage.getItem('cyber_target') || '0', 10);
      if (t > 0) setTarget(t);
      const th = localStorage.getItem('cyber_theme');
      if (th) setTheme(th);
      const g = localStorage.getItem('cyber_goal');
      if (g) setGoal(g);
    };

    window.triggerQuickLog = (mealText) => {
      if (mealText) handleLogFood(mealText);
    };

    window.onNativeVoiceResult = (spoken) => {
      setIsListening(false);
      if (spoken) handleLogFood(spoken);
    };

    window.onNativeVoiceError = () => {
      setIsListening(false);
    };

    window.handleNativeBack = () => {
      if (showThemeModal) {
        setShowThemeModal(false);
        return true;
      }
      if (page !== 'NUTRITION') {
        navigateTo('NUTRITION');
        return true;
      }
      return false;
    };
  }, [handleLogFood, page, showThemeModal, navigateTo]);

  const handleVoiceLog = () => {
    setIsListening(true);
    const handledNative = androidBridge.startVoiceLog();
    if (!handledNative) {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        const rec = new SpeechRec();
        rec.lang = 'en-IN';
        rec.onresult = (e) => {
          setIsListening(false);
          const text = e.results?.[0]?.[0]?.transcript;
          if (text) handleLogFood(text);
        };
        rec.onerror = () => setIsListening(false);
        rec.onend = () => setIsListening(false);
        rec.start();
      } else {
        setTimeout(() => setIsListening(false), 1200);
      }
    }
  };

  const handleDeleteUnit = (id) => {
    const removed = intakeUnits.find((u) => u.id === id);
    if (!removed) return;
    setIntakeUnits((prev) => prev.filter((u) => u.id !== id));
    setUndoToast({ item: removed, timer: Date.now() });
    setTimeout(() => {
      setUndoToast((cur) => (cur && cur.item.id === removed.id ? null : cur));
    }, 4500);
  };

  const handleUndo = () => {
    if (!undoToast) return;
    androidBridge.haptic('tick');
    setIntakeUnits((prev) => [undoToast.item, ...prev]);
    setUndoToast(null);
  };

  const handleAddActivity = (kcal, name) => {
    androidBridge.haptic('confirm');
    setActivities((prev) => [{ id: `${Date.now()}`, name, kcal }, ...prev]);
  };

  const handleDeleteActivity = (id) => {
    setActivities((prev) => prev.filter((a) => a.id !== id));
  };

  const handleUpdateSplit = (dayIdx, splitName) => {
    setWeeklySplits((prev) => {
      const next = [...prev];
      next[dayIdx] = splitName;
      localStorage.setItem('cyber_weekly_split', JSON.stringify(next));
      return next;
    });
  };

  const handleToggleExercise = (exId) => {
    setCheckedExercises((prev) => ({ ...prev, [exId]: !prev[exId] }));
  };

  const handleAddExercise = (splitName, name, setsReps) => {
    setCustomRoutines((prev) => {
      const base = prev[splitName] || ROUTINES[splitName] || [];
      const next = {
        ...prev,
        [splitName]: [...base, { id: `cx_${Date.now()}`, name, setsReps }]
      };
      localStorage.setItem('cyber_custom_routines', JSON.stringify(next));
      return next;
    });
  };

  const handleDeleteExercise = (splitName, exId) => {
    setCustomRoutines((prev) => {
      const base = prev[splitName] || ROUTINES[splitName] || [];
      const next = { ...prev, [splitName]: base.filter((e) => e.id !== exId) };
      localStorage.setItem('cyber_custom_routines', JSON.stringify(next));
      return next;
    });
  };

  const handleSavePr = (exId, exName, weight, reps) => {
    androidBridge.haptic('confirm');
    setExercisePrs((prev) => {
      const next = { ...prev, [exName]: { weight, reps } };
      localStorage.setItem('cyber_prs', JSON.stringify(next));
      return next;
    });
    setJustPrId(exId);
    setTimeout(() => setJustPrId(null), 900);
  };

  const handleInjectProtocol = (item, targetSplit) => {
    handleAddExercise(targetSplit, item.title || 'REEL EXERCISE', item.formNotes || '3 SETS x 10 REPS');
    androidBridge.consumeStashedProtocol(item.id);
    setStashedProtocols((prev) => prev.filter((p) => p.id !== item.id));
  };

  const handleChangeGoal = (newGoal) => {
    setGoal(newGoal);
    localStorage.setItem('cyber_goal', newGoal);
    androidBridge.saveGoal(newGoal);
    setTarget(computeTargetCalories(stats, newGoal));
  };

  const handleCalibrateStats = (newStats) => {
    setStats(newStats);
    localStorage.setItem('cyber_stats', JSON.stringify(newStats));
    setTarget(computeTargetCalories(newStats, goal));
  };

  const handleCompleteOnboarding = (newStats, newGoal) => {
    setStats(newStats);
    setGoal(newGoal);
    localStorage.setItem('cyber_stats', JSON.stringify(newStats));
    localStorage.setItem('cyber_goal', newGoal);
    localStorage.setItem('cyber_onboarded', 'true');
    androidBridge.saveGoal(newGoal);
    setTarget(computeTargetCalories(newStats, newGoal));
    setShowOnboarding(false);
  };

  const handleExportBackup = () =>
    JSON.stringify(
      { stats, goal, target, theme, weeklySplits, customRoutines, exercisePrs, historyLogs, foodFreq },
      null,
      2
    );

  const handleImportBackup = (raw) => {
    try {
      const data = JSON.parse(raw);
      if (data.stats) handleCalibrateStats(data.stats);
      if (data.goal) handleChangeGoal(data.goal);
      if (data.theme) setTheme(data.theme);
      if (data.weeklySplits) {
        setWeeklySplits(data.weeklySplits);
        localStorage.setItem('cyber_weekly_split', JSON.stringify(data.weeklySplits));
      }
      if (data.customRoutines) {
        setCustomRoutines(data.customRoutines);
        localStorage.setItem('cyber_custom_routines', JSON.stringify(data.customRoutines));
      }
      if (data.exercisePrs) {
        setExercisePrs(data.exercisePrs);
        localStorage.setItem('cyber_prs', JSON.stringify(data.exercisePrs));
      }
      if (data.historyLogs) {
        setHistoryLogs(data.historyLogs);
        localStorage.setItem('cyber_rolling_history', JSON.stringify(data.historyLogs));
      }
      return true;
    } catch {
      return false;
    }
  };

  const activeSplit = weeklySplits[selectedDayIdx] || 'PUSH';
  const activeExercises = customRoutines[activeSplit] || ROUTINES[activeSplit] || ROUTINES.CUSTOM;
  const currentThemeObj = THEMES.find((t) => t.id === theme) || THEMES[0];
  const todayLabel = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const isSnoopy = theme === 'SNOOPY';
  const isPurple = theme === 'PURPLE';
  const isBeige = theme === 'BEIGE';
  const isGreen = theme === 'GREEN';

  const dockTabs = isSnoopy
    ? [
        { id: 'NUTRITION', label: 'Supper', icon: Flame },
        { id: 'ACTIVITY', label: 'Scouts', icon: Dumbbell },
        { id: 'TELEMETRY', label: 'Strip', icon: Activity }
      ]
    : [
        { id: 'NUTRITION', label: 'Fuel', icon: Flame },
        { id: 'ACTIVITY', label: 'Forge', icon: Dumbbell },
        { id: 'TELEMETRY', label: 'Pulse', icon: Activity }
      ];

  const isGlass = theme === 'GLASS';

  return (
    <ThemeContext.Provider value={theme}>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen w-full overflow-x-hidden">
          <LiquidMeshBackdrop />

          {/* Theme-Authentic Top Chrome Architecture */}
          {isBeige ? (
            /* 1984 Classic Macintosh Global Top Menu Bar */
            <header
              className="sticky top-0 z-30 mx-auto max-w-md bg-[#ffffff] text-[#1a1a1a] px-3 py-1.5 flex items-center justify-between"
              style={{ borderBottom: '2px solid #1a1a1a', boxShadow: '0 2px 0 rgba(26,26,26,0.12)' }}
            >
              <div className="flex items-center gap-2 text-[11px] font-mono-tech font-bold min-w-0">
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] bg-[#0044aa]">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <rect x="1" y="1" width="8" height="8" fill="#ffffff" />
                    <rect x="2.5" y="2.5" width="5" height="3.5" fill="#0044aa" />
                    <rect x="4" y="7" width="2" height="1" fill="#1a1a1a" />
                  </svg>
                </span>
                <h1 className="text-[12px] font-extrabold tracking-tight leading-none shrink-0">GigaCalori</h1>
                <div className="flex items-center gap-0.5 border-l border-[#1a1a1a]/30 pl-1.5 min-w-0">
                  {dockTabs.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => navigateTo(t.id)}
                      className="px-1.5 py-0.5 text-[9.5px] rounded-[2px] uppercase cursor-pointer"
                      style={page === t.id ? { background: '#0044aa', color: '#fff' } : { color: '#383632' }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  androidBridge.haptic('tick');
                  setShowThemeModal(true);
                }}
                aria-label="Switch Theme"
                className="flex h-6 items-center gap-1.5 rounded-[2px] bg-[#e2ddd5] px-2 text-[10px] font-mono-tech font-bold text-[#1a1a1a] cursor-pointer"
                style={{ border: '1.5px solid #1a1a1a', boxShadow: 'inset 1px 1px 0 #fff' }}
              >
                <span className="h-2 w-2 rounded-[1px]" style={{ background: currentThemeObj.accent }} />
                <span>{currentThemeObj.name.split(' ')[0]} ▼</span>
              </button>
            </header>
          ) : (
            <div className="relative z-10 mx-auto max-w-md px-4 pt-3.5">
              <header
                className={`mb-3 flex items-center justify-between ${
                  isSnoopy
                    ? 'pb-2.5 border-b-2 border-[#1d1b18]'
                    : isGreen
                    ? 'rounded-[6px] bg-[#041109]/90 px-3 py-2 border border-[#1f5c3a]'
                    : isPurple
                    ? 'rounded-[12px] bg-[#2e1065]/55 px-3 py-2 border border-[#f4d3ee]/40'
                    : 'pb-1'
                }`}
              >
                <div>
                  <div
                    className="flex items-center gap-1.5 text-[10px] font-mono-tech font-bold tracking-wider uppercase"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {(isPurple || isGreen || isGlass) && (
                      <motion.span
                        animate={{ opacity: [1, 0.35, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="h-2 w-2 rounded-full"
                        style={{
                          background: isPurple ? '#ec4899' : isGreen ? '#00ff66' : '#ff2a4b',
                          boxShadow: `0 0 8px ${isPurple ? '#ec4899' : isGreen ? '#00ff66' : '#ff2a4b'}`
                        }}
                      />
                    )}
                    <span>
                      {isSnoopy
                        ? `SUNDAY FUNNIES · ${todayLabel.toUpperCase()}`
                        : isPurple
                        ? `DMG-COLOR · PCB_REV.2`
                        : isGreen
                        ? `TTY0 // P31 // ${todayLabel}`
                        : `REC · NOTHING_OS · ${todayLabel}`}
                    </span>
                  </div>
                  <h1 className="text-[24px] font-extrabold tracking-tight leading-none mt-0.5">
                    {isSnoopy ? 'PEANUTSCALORI' : 'GigaCalori'}
                  </h1>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    androidBridge.haptic('tick');
                    setShowThemeModal(true);
                  }}
                  aria-label="Switch Theme"
                  className="liquid-glass flex h-9 items-center gap-2 rounded-full px-3.5 text-xs font-semibold"
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: currentThemeObj.accent }} />
                  <span>{currentThemeObj.name.split(' ')[0]}</span>
                </motion.button>
              </header>
            </div>
          )}

          <div className={`relative z-10 mx-auto max-w-md px-4 ${isBeige ? 'pt-3' : ''}`}>

          {/* Main View */}
          <AnimatePresence mode="popLayout" custom={direction}>
            {page === 'NUTRITION' && (
              <FuelView
                key="NUTRITION"
                direction={direction}
                customVariants={pageVariants}
                consumed={consumed}
                burned={burned}
                target={target}
                goal={goal}
                intakeUnits={intakeUnits}
                foodFreq={foodFreq}
                isOnlineFetching={isOnlineFetching}
                isListening={isListening}
                onLogFood={handleLogFood}
                onDeleteUnit={handleDeleteUnit}
                onVoiceLog={handleVoiceLog}
                onQuickBurn={handleAddActivity}
              />
            )}
            {page === 'ACTIVITY' && (
              <ForgeView
                key="ACTIVITY"
                direction={direction}
                customVariants={pageVariants}
                weeklySplits={weeklySplits}
                selectedDayIdx={selectedDayIdx}
                onSelectDay={setSelectedDayIdx}
                onUpdateSplit={handleUpdateSplit}
                checkedExercises={checkedExercises}
                onToggleExercise={handleToggleExercise}
                customRoutines={customRoutines}
                onAddExercise={handleAddExercise}
                onDeleteExercise={handleDeleteExercise}
                exercisePrs={exercisePrs}
                onSavePr={handleSavePr}
                justPrId={justPrId}
                stashedProtocols={stashedProtocols}
                onInjectProtocol={handleInjectProtocol}
                activities={activities}
                burned={burned}
                onAddActivity={handleAddActivity}
                onDeleteActivity={handleDeleteActivity}
              />
            )}
            {page === 'TELEMETRY' && (
              <PulseView
                key="TELEMETRY"
                direction={direction}
                customVariants={pageVariants}
                historyLogs={historyLogs}
                consumed={consumed}
                burned={burned}
                target={target}
                goal={goal}
                stats={stats}
                activeExercises={activeExercises}
                activeSplit={activeSplit}
                onChangeGoal={handleChangeGoal}
                onCalibrateStats={handleCalibrateStats}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Undo Toast */}
        <AnimatePresence>
          {undoToast && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="liquid-glass-elevated fixed bottom-24 left-1/2 z-40 -translate-x-1/2 flex items-center gap-3 rounded-full px-4 py-2"
            >
              <span className="text-xs font-medium truncate max-w-[180px]">
                Removed {undoToast.item.name}
              </span>
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold"
                style={{ background: 'var(--ferro-core)', color: '#f8fafc' }}
              >
                <RotateCcw className="h-3 w-3" />
                Undo
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ferrofluid Glass Test-Tube Navigation Bar (Drag internal magnet across tube) */}
        <FerrofluidTestTubeNav tabs={dockTabs} activePage={page} onSelect={navigateTo} />

        {/* Glass / Comic Theme Switcher Sheet */}
        <FluidSheet
          open={showThemeModal}
          onClose={() => setShowThemeModal(false)}
          title={isSnoopy ? 'Comic Worlds' : 'Theme Worlds'}
          subtitle="Morph UI"
        >
          <div className="flex flex-col gap-2">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  androidBridge.haptic('confirm');
                  setTheme(t.id);
                  setShowThemeModal(false);
                }}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-left transition-colors"
                style={{
                  background: theme === t.id ? 'var(--pill-bg)' : 'transparent',
                  border: `1.5px solid ${theme === t.id ? t.accent : 'transparent'}`
                }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-5 w-5 rounded-full shrink-0"
                    style={{
                      background: t.accent,
                      border: isSnoopy ? '1.5px solid #18181b' : undefined
                    }}
                  />
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span>{t.name}</span>
                      {t.badge && (
                        <span
                          className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase"
                          style={{ background: t.accent, color: '#fff' }}
                        >
                          {t.badge}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>{t.desc}</div>
                  </div>
                </div>
                {theme === t.id && (
                  <span className="text-xs font-semibold" style={{ color: t.accent }}>Active</span>
                )}
              </button>
            ))}
          </div>
        </FluidSheet>

        {showOnboarding && <OnboardingWizard onComplete={handleCompleteOnboarding} />}
      </div>
    </MotionConfig>
    </ThemeContext.Provider>
  );
}
