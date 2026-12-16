// GigaCalori Core Nutrition, Parser, Routine & Telemetry Engine
// Preserves 100% of caloriengine's local DB, ICMR-NIN/IFCT food parser, typo rules, and AndroidHost bridge.

let FOOD_DB = {};
let SORTED_FOOD_KEYS = [];

export const rebuildFoodKeys = () => {
  SORTED_FOOD_KEYS = Object.keys(FOOD_DB).sort((a, b) => b.length - a.length);
};

export const getFoodDb = () => FOOD_DB;

export const initSharedFoodDb = async () => {
  try {
    if (window.AndroidHost && window.AndroidHost.getFoodDbJson) {
      const raw = window.AndroidHost.getFoodDbJson();
      if (raw && raw !== '{}') {
        FOOD_DB = JSON.parse(raw);
        rebuildFoodKeys();
        return FOOD_DB;
      }
    }
  } catch {}
  try {
    const res = await fetch('./food_db.json');
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object') {
        FOOD_DB = data;
        rebuildFoodKeys();
      }
    }
  } catch {}
  return FOOD_DB;
};

export const androidBridge = {
  haptic(type = 'tap') {
    try {
      if (window.AndroidHost?.hapticImpact) {
        window.AndroidHost.hapticImpact(type);
      } else if (navigator.vibrate) {
        navigator.vibrate(type === 'confirm' ? 24 : 10);
      }
    } catch {}
  },
  saveTheme(theme) {
    try {
      window.AndroidHost?.saveTheme?.(theme);
    } catch {}
  },
  saveGoal(goal) {
    try {
      window.AndroidHost?.saveGoal?.(goal);
    } catch {}
  },
  syncTarget(target) {
    try {
      window.AndroidHost?.syncTarget?.(Math.round(target));
    } catch {}
  },
  syncStorage(consumed, units) {
    try {
      window.AndroidHost?.syncStorage?.(Math.round(consumed), JSON.stringify(units));
    } catch {}
  },
  getStashedProtocols() {
    try {
      if (window.AndroidHost?.getStashedProtocolsJson) {
        return JSON.parse(window.AndroidHost.getStashedProtocolsJson() || '[]');
      }
    } catch {}
    return [];
  },
  consumeStashedProtocol(id) {
    try {
      window.AndroidHost?.consumeStashedProtocol?.(id);
    } catch {}
  },
  startVoiceLog() {
    try {
      if (window.AndroidHost?.startVoiceLog) {
        window.AndroidHost.startVoiceLog();
        return true;
      }
    } catch {}
    return false;
  },
  getAppVersion() {
    try {
      return window.AndroidHost?.getAppVersion?.() || '4.0.0-GIGA';
    } catch {
      return '4.0.0-GIGA';
    }
  }
};

export const QUOTES = [
  { text: 'The resistance that you fight physically in the gym and in life can only build a strong character.', author: 'ARNOLD SCHWARZENEGGER' },
  { text: 'Everybody wants to be a bodybuilder, but nobody wants to lift no heavy-ass weights!', author: 'RONNIE COLEMAN' },
  { text: 'Concentration, focus, and relentless intensity. You do not train to fail, you train to succeed.', author: 'DORIAN YATES' },
  { text: 'Failure is not an option. It is a prerequisite for growth.', author: 'TOM PLATZ' },
  { text: 'In the midst of chaos, there is also opportunity. Victory belongs to those who prepare.', author: 'SUN TZU' },
  { text: 'You have power over your mind - not outside events. Realize this, and you will find strength.', author: 'MARCUS AURELIUS' },
  { text: 'There is nothing outside of yourself that can enable you to get stronger. Everything is within.', author: 'MIYAMOTO MUSASHI' },
  { text: 'There is nothing impossible to him who will try.', author: 'ALEXANDER THE GREAT' },
  { text: 'A good plan violently executed now is better than a perfect plan executed next week.', author: 'GEN. GEORGE S. PATTON' },
  { text: 'Difficulties strengthen the mind, as labor does the body.', author: 'SENECA' },
  { text: 'Stimulate, do not annihilate. Consistency is the key to longevity and strength.', author: 'LEE HANEY' }
];

export const DEFAULT_SPLITS = ['PUSH', 'PULL', 'LEGS', 'REST', 'UPPER', 'LOWER', 'REST'];
export const DAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export const ROUTINES = {
  PUSH: [
    { id: 'p1', name: 'BARBELL BENCH PRESS', setsReps: '4 SETS x 8 REPS' },
    { id: 'p2', name: 'OVERHEAD SHOULDER PRESS', setsReps: '3 SETS x 10 REPS' },
    { id: 'p3', name: 'INCLINE DUMBBELL PRESS', setsReps: '3 SETS x 12 REPS' },
    { id: 'p4', name: 'TRICEP CABLE PRESS', setsReps: '3 SETS x 15 REPS' },
    { id: 'p5', name: 'LATERAL RAISES', setsReps: '4 SETS x 15 REPS' }
  ],
  PULL: [
    { id: 'l1', name: 'CONVENTIONAL DEADLIFT', setsReps: '4 SETS x 5 REPS' },
    { id: 'l2', name: 'BARBELL BENT-OVER ROW', setsReps: '4 SETS x 8 REPS' },
    { id: 'l3', name: 'LAT PULLDOWNS', setsReps: '3 SETS x 10 REPS' },
    { id: 'l4', name: 'FACE PULLS', setsReps: '3 SETS x 15 REPS' },
    { id: 'l5', name: 'EZ-BAR BICEP CURLS', setsReps: '3 SETS x 12 REPS' }
  ],
  LEGS: [
    { id: 'g1', name: 'BARBELL BACK SQUAT', setsReps: '4 SETS x 8 REPS' },
    { id: 'g2', name: 'ROMANIAN DEADLIFT', setsReps: '3 SETS x 10 REPS' },
    { id: 'g3', name: 'LEG PRESS', setsReps: '3 SETS x 12 REPS' },
    { id: 'g4', name: 'HAMSTRING CURLS', setsReps: '3 SETS x 15 REPS' },
    { id: 'g5', name: 'STANDING CALF RAISES', setsReps: '4 SETS x 20 REPS' }
  ],
  UPPER: [
    { id: 'u1', name: 'INCLINE BENCH PRESS', setsReps: '4 SETS x 8 REPS' },
    { id: 'u2', name: 'CHEST SUPPORTED ROW', setsReps: '4 SETS x 10 REPS' },
    { id: 'u3', name: 'DUMBBELL SHOULDER PRESS', setsReps: '3 SETS x 10 REPS' },
    { id: 'u4', name: 'CABLE FLYES', setsReps: '3 SETS x 15 REPS' }
  ],
  LOWER: [
    { id: 'w1', name: 'FRONT SQUAT / HACK SQUAT', setsReps: '4 SETS x 8 REPS' },
    { id: 'w2', name: 'BULGARIAN SPLIT SQUAT', setsReps: '3 SETS x 10 REPS' },
    { id: 'w3', name: 'LEG EXTENSIONS', setsReps: '3 SETS x 15 REPS' }
  ],
  CARDIO: [
    { id: 'c1', name: 'ZONE 2 CARDIO / RUNNING', setsReps: '30 MINS' },
    { id: 'c2', name: 'HIIT SPRINT INTERVALS', setsReps: '10 MINS' },
    { id: 'c3', name: 'PLANK HOLD', setsReps: '3 SETS x 60 SECS' }
  ],
  CUSTOM: [
    { id: 'k1', name: 'CUSTOM COMPOUND MOVEMENT', setsReps: '4 SETS x 10 REPS' },
    { id: 'k2', name: 'ISOLATION ACCESSORY', setsReps: '3 SETS x 12 REPS' }
  ]
};

export const getExerciseMuscles = (name, splitName) => {
  const n = (name || '').toUpperCase();
  const s = (splitName || '').toUpperCase();
  const hits = [];
  if (/BENCH|CHEST|FLYE|FLY|PEC|PUSH-?UP|DIP/.test(n)) hits.push('CHEST');
  if (/SHOULDER|OVERHEAD|OHP|MILITARY|LATERAL|FACE PULL|REAR DELT|ARNOLD/.test(n)) hits.push('SHOULDERS');
  if (/TRICEP|SKULL|PUSHDOWN|CLOSE GRIP|DIP/.test(n)) hits.push('TRICEPS');
  if (/ROW|PULLDOWN|PULL-?UP|CHIN-?UP|LAT |DEADLIFT|BACK|TRAP|SHRUG/.test(n)) hits.push('BACK');
  if (/BICEP|CURL|HAMMER|PREACHER/.test(n)) hits.push('BICEPS');
  if (/SQUAT|LEG PRESS|LEG EXT|LUNGE|SPLIT SQUAT|QUAD/.test(n)) hits.push('QUADS');
  if (/ROMANIAN|RDL|HAMSTRING|LEG CURL|GOOD MORNING|DEADLIFT/.test(n)) hits.push('HAMSTRINGS');
  if (/GLUTE|HIP THRUST|BULGARIAN|SQUAT|DEADLIFT/.test(n)) hits.push('GLUTES');
  if (/CALF|CALVES/.test(n)) hits.push('CALVES');
  if (/PLANK|CRUNCH|AB |CORE|LEG RAISE|SIT-?UP/.test(n)) hits.push('CORE');
  if (/CARDIO|RUN|SPRINT|BIKE|CYCLE|ROWING/.test(n)) hits.push('QUADS', 'CALVES', 'CORE');
  if (hits.length === 0) {
    if (s === 'PUSH') return ['CHEST', 'SHOULDERS', 'TRICEPS'];
    if (s === 'PULL') return ['BACK', 'BICEPS', 'SHOULDERS'];
    if (s === 'LEGS') return ['QUADS', 'HAMSTRINGS', 'GLUTES', 'CALVES'];
    if (s === 'UPPER') return ['CHEST', 'BACK', 'SHOULDERS'];
    if (s === 'LOWER') return ['QUADS', 'HAMSTRINGS', 'GLUTES'];
    if (s === 'CARDIO') return ['QUADS', 'CALVES', 'CORE'];
    return ['CHEST', 'BACK'];
  }
  return [...new Set(hits)];
};

export const getLocalDateKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const computeTargetCalories = (stats, goal) => {
  const w = Number(stats?.weight) || 70;
  const h = Number(stats?.height) || 175;
  const a = Number(stats?.age) || 25;
  const isMale = (stats?.gender || 'M') === 'M';
  const bmr = 10 * w + 6.25 * h - 5 * a + (isMale ? 5 : -161);
  const tdee = Math.round(bmr * 1.45);
  if (goal === 'CUT') return Math.max(1200, tdee - 450);
  if (goal === 'BULK') return tdee + 350;
  return tdee;
};

export const parseWordToNumber = (str) => {
  return str
    .replace(/\b1\/2\b/g, '0.5')
    .replace(/\b1\/4\b/g, '0.25')
    .replace(/\b3\/4\b/g, '0.75')
    .replace(/\b1\/3\b/g, '0.33')
    .replace(/\b2\/3\b/g, '0.67')
    .replace(/\bONE\b/g, '1')
    .replace(/\bTWO\b/g, '2')
    .replace(/\bTHREE\b/g, '3')
    .replace(/\bFOUR\b/g, '4')
    .replace(/\bFIVE\b/g, '5')
    .replace(/\bSIX\b/g, '6')
    .replace(/\bSEVEN\b/g, '7')
    .replace(/\bEIGHT\b/g, '8')
    .replace(/\bNINE\b/g, '9')
    .replace(/\bTEN\b/g, '10')
    .replace(/\bDOZEN\b/g, '12')
    .replace(/\bCOUPLE\b/g, '2')
    .replace(/\bHALF\b/g, '0.5')
    .replace(/^(A|AN)\s+/g, '1 ')
    .replace(/\bBTR\b/g, 'BUTTER')
    .replace(/\b(CHKN|CHCIKEN|CHIKEN|CHICKN)\b/g, 'CHICKEN')
    .replace(/\bPANER\b/g, 'PANEER')
    .replace(/\bPOHE\b/g, 'POHA')
    .replace(/\b(WONGA|BANGA|WANGA)\b/g, 'VANGA')
    .replace(/\bTHALI\s*FEET\b/g, 'THALIPEETH')
    .replace(/\b(MISSILE|MISAL)\s*POWER\b/g, 'MISAL PAV')
    .replace(/\bJUNKA\b/g, 'ZUNKA')
    .replace(/\bBAKERY\b/g, 'BHAKRI')
    .replace(/\bMASOOR\s*DOLL\b/g, 'MASOOR DAL');
};

const editDistance = (a, b) => {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
};

const fuzzyMatchFoodKey = (rawQuery, keysList) => {
  if (!rawQuery || rawQuery.length < 4) return null;
  let bestKey = null;
  let bestDist = 3;
  for (const key of keysList) {
    if (key.includes(' ') && !rawQuery.includes(' ')) continue;
    const maxAllowed = key.length >= 6 ? 2 : 1;
    const d = editDistance(rawQuery, key);
    if (d <= maxAllowed && d < bestDist) {
      bestDist = d;
      bestKey = key;
      if (d === 1) break;
    }
  }
  return bestKey;
};

export const estimateCategoryMacros = (query) => {
  const q = query.toUpperCase();
  if (q.includes('CHICKEN') || q.includes('TURKEY') || q.includes('TANDOORI') || q.includes('TIKKA')) return { kcal: 180, p: 26, c: 3, f: 7, std: 100, pieceGrams: 150 };
  if (q.includes('MUTTON') || q.includes('LAMB') || q.includes('BEEF') || q.includes('KEEMA')) return { kcal: 250, p: 22, c: 2, f: 18, std: 100, pieceGrams: 150 };
  if (q.includes('FISH') || q.includes('SURMAI') || q.includes('POMFRET') || q.includes('PRAWN') || q.includes('SALMON')) return { kcal: 190, p: 22, c: 1, f: 11, std: 100, pieceGrams: 120 };
  if (q.includes('WHEY') || q.includes('ISOLATE') || q.includes('PROTEIN') || q.includes('PANEER')) return { kcal: 240, p: 20, c: 10, f: 12, std: 100, pieceGrams: 50 };
  if (q.includes('CHEESE')) return { kcal: 360, p: 23, c: 2, f: 28, std: 100, pieceGrams: 28 };
  if (q.includes('CURD') || q.includes('YOGURT') || q.includes('DAHI')) return { kcal: 75, p: 6.5, c: 5, f: 3, std: 100, pieceGrams: 150 };
  if (q.includes('COOKIE') || q.includes('OREO') || q.includes('BISCUIT')) return { kcal: 470, p: 5.5, c: 68, f: 20, std: 100, pieceGrams: 30 };
  if (q.includes('BAR') || q.includes('CHOCOLATE') || q.includes('CANDY') || q.includes('WAFER') || q.includes('MILKY') || q.includes('SNICKER')) {
    const isMini = q.includes('MINI') || q.includes('WAFER') || q.includes('BITE');
    return { kcal: 475, p: 10, c: 54, f: 24, std: 100, pieceGrams: isMini ? 20 : 42 };
  }
  if (q.includes('ROLL') || q.includes('FRANKIE') || q.includes('WRAP') || q.includes('SHAWARMA') || q.includes('BURGER') || q.includes('PIZZA')) return { kcal: 230, p: 14, c: 26, f: 9, std: 100, pieceGrams: 140 };
  if (q.includes('BREAD') || q.includes('TOAST') || q.includes('BUN')) return { kcal: 265, p: 9, c: 49, f: 3.2, std: 100, pieceGrams: 28 };
  if (q.includes('FRIED RICE') || q.includes('PULAO') || q.includes('BIRYANI')) return { kcal: 165, p: 5.5, c: 23, f: 5.5, std: 100, pieceGrams: 280 };
  if (q.includes('NOODLES') || q.includes('MANCHURIAN') || q.includes('MOMO')) return { kcal: 170, p: 5, c: 23, f: 6.2, std: 100, pieceGrams: 220 };
  if (q.includes('DAL') || q.includes('SAMBAR') || q.includes('KADHI') || q.includes('RASAM')) return { kcal: 115, p: 5.5, c: 14.5, f: 3.5, std: 100, pieceGrams: 180 };
  if (q.includes('OAT') || q.includes('OATS') || q.includes('MUESLI') || q.includes('ROTI') || q.includes('RICE')) return { kcal: 360, p: 12, c: 65, f: 5, std: 100, pieceGrams: 50 };
  if (q.includes('OIL') || q.includes('GHEE') || q.includes('BUTTER')) return { kcal: 880, p: 0, c: 0, f: 99, std: 100, pieceGrams: 15 };
  if (q.includes('BROCCOLI') || q.includes('SPINACH') || q.includes('CARROT') || q.includes('SALAD')) return { kcal: 34, p: 2.5, c: 6, f: 0.3, std: 100, pieceGrams: 100 };
  if (q.includes('BERR') || q.includes('APPLE') || q.includes('ORANGE') || q.includes('MANGO') || q.includes('BANANA')) return { kcal: 55, p: 0.8, c: 13.5, f: 0.3, std: 100, pieceGrams: 120 };
  return { kcal: 200, p: 8, c: 28, f: 6, std: 100, pieceGrams: 100 };
};

export const previewFoodInput = (rawInput) => {
  if (!rawInput || rawInput.trim().length < 2) return null;
  const upper = rawInput.toUpperCase();
  const parts = upper.split(/ AND | WITH |\+| , |,/);
  let kcal = 0, p = 0, c = 0, f = 0, matched = 0;

  for (const rawPart of parts) {
    const part = parseWordToNumber(rawPart.trim());
    if (!part) continue;
    const wMatch = part.match(/\b(\d+(?:\.\d+)?)\s*(KG|GRAMS|GRAM|GMS|GM|G|LITERS|LITER|LITRES|LITRE|L|ML)\b/i);
    const cMatch = part.match(/^(\d+(?:\.\d+)?)\s*(PIECES|PIECE|PCS|PC|SLICES|SLICE|SCOOPS|SCOOP|TBSP|TSP|CHAMACH|CHAMCHA|KATORIS|KATORI|VATIS|VATI|BOWLS|BOWL|CUPS|CUP|PLATES|PLATE|GLASSES|GLASS)?\b/i);
    let grams = null, count = 1, q = part;
    if (wMatch) {
      const mult = /^(KG|L|LITER|LITERS|LITRE|LITRES)$/i.test(wMatch[2]) ? 1000 : 1;
      grams = parseFloat(wMatch[1]) * mult;
      q = part.replace(wMatch[0], ' ').replace(/\s+/g, ' ').trim();
    } else if (cMatch) {
      count = parseFloat(cMatch[1]);
      q = part.replace(cMatch[0], ' ').replace(/\s+/g, ' ').trim();
    }
    if (!q) continue;
    const hitKey = FOOD_DB[q]
      ? q
      : SORTED_FOOD_KEYS.find(k => q.includes(k) || (q.length >= 3 && k.includes(q))) || fuzzyMatchFoodKey(q, SORTED_FOOD_KEYS);
    if (hitKey && FOOD_DB[hitKey]) {
      const entry = FOOD_DB[hitKey];
      const scale = grams !== null ? (grams / 100) : ((count * (entry.unit_g || 100)) / 100);
      kcal += Math.round((entry.kcal || 0) * scale);
      p += Math.round((entry.p || 0) * scale);
      c += Math.round((entry.c || 0) * scale);
      f += Math.round((entry.f || 0) * scale);
      matched++;
    }
  }

  const lastToken = (parts[parts.length - 1] || '')
    .replace(/^\s*\d+(?:\.\d+)?\s*(?:G|GM|GMS|GRAMS|KG|ML|L|BOWLS?|CUPS?|PLATES?|PCS?|PIECES?)?\s*/i, '')
    .trim();
  const suggestions = lastToken.length >= 2
    ? SORTED_FOOD_KEYS.filter(k => k.includes(lastToken) && k !== lastToken).slice(0, 5)
    : [];

  return { kcal, p, c, f, matched, suggestions };
};

const fetchOnlineFood = async (cleanQuery) => {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(cleanQuery)}&search_simple=1&action=process&json=1&page_size=6&fields=product_name,nutriments,serving_quantity`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      for (const prod of data?.products || []) {
        const n = prod.nutriments || {};
        const kcal = n['energy-kcal_100g'] ?? n['energy-kcal_value'];
        if (typeof kcal === 'number' && kcal > 0 && kcal <= 900) {
          return {
            kcal: Math.round(kcal),
            p: Number((n.proteins_100g || 0).toFixed(1)),
            c: Number((n.carbohydrates_100g || 0).toFixed(1)),
            f: Number((n.fat_100g || 0).toFixed(1)),
            unit_g: parseFloat(prod.serving_quantity) || 100,
            source: 'OPENFOODFACTS'
          };
        }
      }
    }
  } catch {}
  return null;
};

export const parseAndResolveFood = async (rawInput, onOnlineStart, onOnlineEnd) => {
  const upper = rawInput.toUpperCase().trim();
  if (!upper) return [];

  // Allow explicit "ITEM 250 KCAL" syntax
  const explicitKcal = upper.match(/^(.+?)\s+(\d+)\s*KCAL$/i);
  if (explicitKcal) {
    const name = explicitKcal[1].trim();
    const kcal = parseInt(explicitKcal[2], 10);
    const est = estimateCategoryMacros(name);
    const ratio = kcal / (est.kcal || 200);
    return [{
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      kcal,
      p: Math.round(est.p * ratio),
      c: Math.round(est.c * ratio),
      f: Math.round(est.f * ratio),
      source: 'MANUAL'
    }];
  }

  const parts = upper.split(/ AND | WITH |\+| , |,/);
  const results = [];

  for (const rawPart of parts) {
    const part = parseWordToNumber(rawPart.trim());
    if (!part) continue;

    const wMatch = part.match(/\b(\d+(?:\.\d+)?)\s*(KG|GRAMS|GRAM|GMS|GM|G|LITERS|LITER|LITRES|LITRE|L|ML)\b/i);
    const cMatch = part.match(/^(\d+(?:\.\d+)?)\s*(PIECES|PIECE|PCS|PC|SLICES|SLICE|SCOOPS|SCOOP|TBSP|TSP|CHAMACH|CHAMCHA|KATORIS|KATORI|VATIS|VATI|BOWLS|BOWL|CUPS|CUP|PLATES|PLATE|GLASSES|GLASS)?\b/i);

    let grams = null, count = 1, q = part;
    if (wMatch) {
      const mult = /^(KG|L|LITER|LITERS|LITRE|LITRES)$/i.test(wMatch[2]) ? 1000 : 1;
      grams = parseFloat(wMatch[1]) * mult;
      q = part.replace(wMatch[0], ' ').replace(/\s+/g, ' ').trim();
    } else if (cMatch) {
      count = parseFloat(cMatch[1]);
      q = part.replace(cMatch[0], ' ').replace(/\s+/g, ' ').trim();
    }
    if (!q) continue;

    const hitKey = FOOD_DB[q]
      ? q
      : SORTED_FOOD_KEYS.find(k => q.includes(k) || (q.length >= 3 && k.includes(q))) || fuzzyMatchFoodKey(q, SORTED_FOOD_KEYS);

    let entry = hitKey ? { ...FOOD_DB[hitKey], source: 'ICMR-LOCAL' } : null;
    if (!entry) {
      onOnlineStart?.();
      entry = await fetchOnlineFood(q);
      onOnlineEnd?.();
    }
    if (!entry) {
      const est = estimateCategoryMacros(q);
      entry = { kcal: est.kcal, p: est.p, c: est.c, f: est.f, unit_g: est.pieceGrams, source: 'SMART-EST' };
    }

    const scale = grams !== null ? (grams / 100) : ((count * (entry.unit_g || 100)) / 100);
    results.push({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: part,
      kcal: Math.max(1, Math.round((entry.kcal || 0) * scale)),
      p: Math.round((entry.p || 0) * scale),
      c: Math.round((entry.c || 0) * scale),
      f: Math.round((entry.f || 0) * scale),
      source: entry.source
    });
  }

  return results;
};
