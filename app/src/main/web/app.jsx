console.log("CYBER_SYSTEM: INITIALIZING...");
        const { useState, useEffect } = React;

        const CyberPanel = ({ title, unit, children }) => (
            <div className="cyber-panel">
                <div className="panel-header">{unit} // {title.toUpperCase()}</div>
                {children}
            </div>
        );

        const TerminalButton = ({ label, onClick, variant = 'primary', pulsing = false, disabled = false }) => (
            <button
                onClick={onClick}
                disabled={disabled}
                className={`terminal-button ${pulsing ? 'pulse-glow' : ''} ${variant}`}
                style={{ opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}>
                {label}
            </button>
        );

        const ProgressBar = ({ current, target, label = "CONSUMPTION_METER" }) => {
            const blocks = 20;
            const percentage = target > 0 ? (current / target) : 0;
            const filledBlocks = Math.min(blocks, Math.floor(percentage * blocks));
            const isOver = current > target;

            return (
                <div className="progress-container">
                    <div className="progress-label">
                        <span>{label}</span>
                        <span style={{ color: isOver ? 'var(--alert)' : 'var(--primary)' }}>
                            {current} / {target} KCAL {isOver ? '[OVERLIMIT]' : ''}
                        </span>
                    </div>
                    <div className="led-bar">
                        {Array.from({ length: blocks }).map((_, i) => (
                            <div
                                key={i}
                                className={`led-block ${i < filledBlocks ? 'active' : ''} ${isOver ? 'over-limit' : ''}`}
                            />
                        ))}
                    </div>
                </div>
            );
        };

        const QUOTES = [
            { text: "The resistance that you fight physically in the gym and in life can only build a strong character.", author: "ARNOLD SCHWARZENEGGER" },
            { text: "Everybody wants to be a bodybuilder, but nobody wants to lift no heavy-ass weights!", author: "RONNIE COLEMAN" },
            { text: "Concentration, focus, and relentless intensity. You don't train to fail, you train to succeed.", author: "DORIAN YATES" },
            { text: "Failure is not an option. It is a prerequisite for growth.", author: "TOM PLATZ" },
            { text: "In the midst of chaos, there is also opportunity. Victory belongs to those who prepare.", author: "SUN TZU" },
            { text: "You have power over your mind - not outside events. Realize this, and you will find strength.", author: "MARCUS AURELIUS" },
            { text: "There is nothing outside of yourself that can enable you to get stronger. Everything is within.", author: "MIYAMOTO MUSASHI" },
            { text: "There is nothing impossible to him who will try.", author: "ALEXANDER THE GREAT" },
            { text: "Cowards die many times before their deaths; the valiant taste of death but once.", author: "JULIUS CAESAR" },
            { text: "Victory belongs to the most persevering. Impossible is a word found only in the dictionary of fools.", author: "NAPOLEON BONAPARTE" },
            { text: "A good plan violently executed now is better than a perfect plan executed next week.", author: "GEN. GEORGE S. PATTON" },
            { text: "Difficulties strengthen the mind, as labor does the body.", author: "SENECA" },
            { text: "Stimulate, don't annihilate. Consistency is the key to longevity and strength.", author: "LEE HANEY" },
            { text: "Conquer yourself first before you attempt to conquer the world.", author: "GENGHIS KHAN" }
        ];

        const DEFAULT_SPLITS = ['PUSH', 'PULL', 'LEGS', 'REST', 'UPPER', 'LOWER', 'REST'];

        const ROUTINES = {
            'PUSH': [
                { id: 'p1', name: 'BARBELL BENCH PRESS', setsReps: '4 SETS x 8 REPS' },
                { id: 'p2', name: 'OVERHEAD SHOULDER PRESS', setsReps: '3 SETS x 10 REPS' },
                { id: 'p3', name: 'INCLINE DUMBBELL PRESS', setsReps: '3 SETS x 12 REPS' },
                { id: 'p4', name: 'TRICEP CABLE PRESS', setsReps: '3 SETS x 15 REPS' },
                { id: 'p5', name: 'LATERAL RAISES', setsReps: '4 SETS x 15 REPS' }
            ],
            'PULL': [
                { id: 'l1', name: 'CONVENTIONAL DEADLIFT', setsReps: '4 SETS x 5 REPS' },
                { id: 'l2', name: 'BARBELL BENT-OVER ROW', setsReps: '4 SETS x 8 REPS' },
                { id: 'l3', name: 'LAT PULLDOWNS', setsReps: '3 SETS x 10 REPS' },
                { id: 'l4', name: 'FACE PULLS', setsReps: '3 SETS x 15 REPS' },
                { id: 'l5', name: 'EZ-BAR BICEP CURLS', setsReps: '3 SETS x 12 REPS' }
            ],
            'LEGS': [
                { id: 'g1', name: 'BARBELL BACK SQUAT', setsReps: '4 SETS x 8 REPS' },
                { id: 'g2', name: 'ROMANIAN DEADLIFT', setsReps: '3 SETS x 10 REPS' },
                { id: 'g3', name: 'LEG PRESS', setsReps: '3 SETS x 12 REPS' },
                { id: 'g4', name: 'HAMSTRING CURLS', setsReps: '3 SETS x 15 REPS' },
                { id: 'g5', name: 'STANDING CALF RAISES', setsReps: '4 SETS x 20 REPS' }
            ],
            'UPPER': [
                { id: 'u1', name: 'INCLINE BENCH PRESS', setsReps: '4 SETS x 8 REPS' },
                { id: 'u2', name: 'CHEST SUPPORTED ROW', setsReps: '4 SETS x 10 REPS' },
                { id: 'u3', name: 'DUMBBELL SHOULDER PRESS', setsReps: '3 SETS x 10 REPS' },
                { id: 'u4', name: 'CABLE FLYES', setsReps: '3 SETS x 15 REPS' }
            ],
            'LOWER': [
                { id: 'w1', name: 'FRONT SQUAT / HACK SQUAT', setsReps: '4 SETS x 8 REPS' },
                { id: 'w2', name: 'BULGARIAN SPLIT SQUAT', setsReps: '3 SETS x 10 REPS' },
                { id: 'w3', name: 'LEG EXTENSIONS', setsReps: '3 SETS x 15 REPS' }
            ],
            'CARDIO': [
                { id: 'c1', name: 'ZONE 2 CARDIO / RUNNING', setsReps: '30 MINS' },
                { id: 'c2', name: 'HIIT SPRINT INTERVALS', setsReps: '10 MINS' },
                { id: 'c3', name: 'PLANK HOLD', setsReps: '3 SETS x 60 SECS' }
            ],
            'CUSTOM': [
                { id: 'k1', name: 'CUSTOM COMPOUND MOVEMENT', setsReps: '4 SETS x 10 REPS' },
                { id: 'k2', name: 'ISOLATION ACCESSORY', setsReps: '3 SETS x 12 REPS' }
            ]
        };

        const MUSCLE_ORDER = ['CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'CORE', 'QUADS', 'HAMSTRINGS', 'GLUTES', 'CALVES'];

        const getExerciseMuscles = (name, splitName) => {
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
            if (/CARDIO|RUN|SPRINT|BIKE|CYCLE|ROWING/.test(n)) {
                hits.push('QUADS', 'CALVES', 'CORE');
            }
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

        const getLocalDateKey = (d = new Date()) => {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
        };

        const getWeekStartDate = (d = new Date()) => {
            const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
            const monOffset = (copy.getDay() + 6) % 7;
            copy.setDate(copy.getDate() - monOffset);
            return copy;
        };

        const computeWeeklyStreak = (historyMap) => {
            const weekBuckets = {};
            Object.keys(historyMap || {}).forEach(dateKey => {
                const entry = historyMap[dateKey];
                if (!entry || entry.split === 'REST') return;
                const parts = dateKey.split('-').map(Number);
                if (parts.length !== 3) return;
                const dt = new Date(parts[0], parts[1] - 1, parts[2]);
                const ws = getLocalDateKey(getWeekStartDate(dt));
                weekBuckets[ws] = (weekBuckets[ws] || 0) + 1;
            });
            const curWeekStart = getWeekStartDate(new Date());
            let streak = 0;
            // Forgiving streak: if current week has >=1 executed workout, count backwards;
            // if current week has 0 so far, check from last week so streak isn't lost mid-week.
            let cursor = new Date(curWeekStart);
            if (!weekBuckets[getLocalDateKey(cursor)]) {
                cursor.setDate(cursor.getDate() - 7);
            }
            while (weekBuckets[getLocalDateKey(cursor)] > 0) {
                streak++;
                cursor.setDate(cursor.getDate() - 7);
            }
            return streak;
        };

        const MUSCLE_TIERS = [
            { name: 'APEX', short: 'APX', min: 12, color: 'var(--tier-apx)', fill: 'rgba(255, 42, 85, 0.52)' },
            { name: 'ELITE', short: 'ELT', min: 8, color: 'var(--tier-elt)', fill: 'rgba(185, 103, 255, 0.48)' },
            { name: 'ADVANCED', short: 'ADV', min: 5, color: 'var(--tier-adv)', fill: 'rgba(255, 176, 0, 0.46)' },
            { name: 'INTERMEDIATE', short: 'INT', min: 3, color: 'var(--tier-int)', fill: 'rgba(0, 212, 255, 0.44)' },
            { name: 'BEGINNER', short: 'BEG', min: 1, color: 'var(--tier-beg)', fill: 'rgba(0, 255, 102, 0.42)' }
        ];

        const getMuscleTier = (count) => {
            const c = Number(count) || 0;
            for (let i = 0; i < MUSCLE_TIERS.length; i++) {
                if (c >= MUSCLE_TIERS[i].min) {
                    const nextTier = i > 0 ? MUSCLE_TIERS[i - 1] : null;
                    return { ...MUSCLE_TIERS[i], nextMin: nextTier ? nextTier.min : null, nextName: nextTier ? nextTier.name : null };
                }
            }
            return { name: 'UNTRAINED', short: '---', min: 0, color: 'var(--primary-dim)', fill: 'var(--svg-fill)', nextMin: 1, nextName: 'BEGINNER' };
        };

        const MuscleHeatmapSvg = ({ litMuscles, plannedMuscles, rankCounts, selectedMuscle, onSelectMuscle }) => {
            const styleFor = (muscle) => {
                const isLit = !!(litMuscles && litMuscles[muscle] > 0);
                const isPlanned = !!(plannedMuscles && plannedMuscles[muscle]);
                const isSel = selectedMuscle === muscle;
                if (isLit) {
                    const rankVal = (rankCounts && rankCounts[muscle]) || litMuscles[muscle] || 1;
                    const tier = getMuscleTier(rankVal);
                    return {
                        fill: isSel ? 'var(--warning)' : tier.fill,
                        stroke: isSel ? 'var(--ink)' : tier.color,
                        strokeWidth: isSel ? '1.6' : '1.15',
                        cursor: 'pointer'
                    };
                }
                if (isPlanned) {
                    return {
                        fill: isSel ? 'rgba(255, 176, 0, 0.22)' : 'var(--svg-fill)',
                        stroke: isSel ? 'var(--warning)' : 'var(--primary-dim)',
                        strokeWidth: isSel ? '1.4' : '0.95',
                        strokeDasharray: '2 1.5',
                        cursor: 'pointer'
                    };
                }
                return {
                    fill: isSel ? 'rgba(255, 176, 0, 0.18)' : 'var(--svg-fill)',
                    stroke: isSel ? 'var(--warning)' : 'var(--svg-outline)',
                    strokeWidth: isSel ? '1.3' : '0.8',
                    cursor: 'pointer'
                };
            };

            return (
                <svg viewBox="0 0 180 128" style={{ width: '100%', maxWidth: '205px', height: '136px', display: 'block', margin: '0 auto' }}>
                    {/* FRONT SILHOUETTE LABEL */}
                    <text x="42" y="9" textAnchor="middle" fill="var(--primary-dim)" fontSize="6" fontFamily="monospace">FRONT</text>
                    {/* Head */}
                    <circle cx="42" cy="20" r="6" fill="var(--svg-fill)" stroke="var(--svg-outline)" strokeWidth="0.8" />
                    {/* Shoulders (Front) */}
                    <path d="M26 30 Q29 27 33 29 L33 36 L25 35 Z" {...styleFor('SHOULDERS')} onClick={() => onSelectMuscle('SHOULDERS')} />
                    <path d="M58 30 Q55 27 51 29 L51 36 L59 35 Z" {...styleFor('SHOULDERS')} onClick={() => onSelectMuscle('SHOULDERS')} />
                    {/* Chest */}
                    <path d="M33 29 L41.5 30 L41.5 41 L33 40 Z" {...styleFor('CHEST')} onClick={() => onSelectMuscle('CHEST')} />
                    <path d="M51 29 L42.5 30 L42.5 41 L51 40 Z" {...styleFor('CHEST')} onClick={() => onSelectMuscle('CHEST')} />
                    {/* Biceps */}
                    <rect x="23" y="36" width="5.5" height="16" rx="2.5" {...styleFor('BICEPS')} onClick={() => onSelectMuscle('BICEPS')} />
                    <rect x="55.5" y="36" width="5.5" height="16" rx="2.5" {...styleFor('BICEPS')} onClick={() => onSelectMuscle('BICEPS')} />
                    {/* Forearms (decorative) */}
                    <rect x="22" y="53" width="4.5" height="14" rx="2" fill="var(--svg-fill)" stroke="var(--svg-outline)" strokeWidth="0.7" />
                    <rect x="57.5" y="53" width="4.5" height="14" rx="2" fill="var(--svg-fill)" stroke="var(--svg-outline)" strokeWidth="0.7" />
                    {/* Core */}
                    <rect x="35" y="42" width="14" height="21" rx="2" {...styleFor('CORE')} onClick={() => onSelectMuscle('CORE')} />
                    {/* Quads */}
                    <path d="M33 65 L41 65 L40 93 L33 93 Z" {...styleFor('QUADS')} onClick={() => onSelectMuscle('QUADS')} />
                    <path d="M43 65 L51 65 L51 93 L44 93 Z" {...styleFor('QUADS')} onClick={() => onSelectMuscle('QUADS')} />
                    {/* Lower legs front (decorative) */}
                    <rect x="33.5" y="95" width="6" height="22" rx="2.5" fill="var(--svg-fill)" stroke="var(--svg-outline)" strokeWidth="0.7" />
                    <rect x="44.5" y="95" width="6" height="22" rx="2.5" fill="var(--svg-fill)" stroke="var(--svg-outline)" strokeWidth="0.7" />

                    {/* BACK SILHOUETTE LABEL */}
                    <text x="136" y="9" textAnchor="middle" fill="var(--primary-dim)" fontSize="6" fontFamily="monospace">BACK</text>
                    {/* Head */}
                    <circle cx="136" cy="20" r="6" fill="var(--svg-fill)" stroke="var(--svg-outline)" strokeWidth="0.8" />
                    {/* Rear Delts */}
                    <path d="M120 30 Q123 27 127 29 L127 36 L119 35 Z" {...styleFor('SHOULDERS')} onClick={() => onSelectMuscle('SHOULDERS')} />
                    <path d="M152 30 Q149 27 145 29 L145 36 L153 35 Z" {...styleFor('SHOULDERS')} onClick={() => onSelectMuscle('SHOULDERS')} />
                    {/* Back (Lats + Traps) */}
                    <path d="M127 29 L145 29 L143 53 L129 53 Z" {...styleFor('BACK')} onClick={() => onSelectMuscle('BACK')} />
                    {/* Triceps */}
                    <rect x="117" y="36" width="5.5" height="16" rx="2.5" {...styleFor('TRICEPS')} onClick={() => onSelectMuscle('TRICEPS')} />
                    <rect x="149.5" y="36" width="5.5" height="16" rx="2.5" {...styleFor('TRICEPS')} onClick={() => onSelectMuscle('TRICEPS')} />
                    {/* Forearms back */}
                    <rect x="116" y="53" width="4.5" height="14" rx="2" fill="var(--svg-fill)" stroke="var(--svg-outline)" strokeWidth="0.7" />
                    <rect x="151.5" y="53" width="4.5" height="14" rx="2" fill="var(--svg-fill)" stroke="var(--svg-outline)" strokeWidth="0.7" />
                    {/* Glutes */}
                    <path d="M128 55 L135.5 55 L135.5 67 L127 66 Z" {...styleFor('GLUTES')} onClick={() => onSelectMuscle('GLUTES')} />
                    <path d="M136.5 55 L144 55 L145 66 L136.5 67 Z" {...styleFor('GLUTES')} onClick={() => onSelectMuscle('GLUTES')} />
                    {/* Hamstrings */}
                    <path d="M127 68 L135 68 L134 93 L127.5 93 Z" {...styleFor('HAMSTRINGS')} onClick={() => onSelectMuscle('HAMSTRINGS')} />
                    <path d="M137 68 L145 68 L144.5 93 L138 93 Z" {...styleFor('HAMSTRINGS')} onClick={() => onSelectMuscle('HAMSTRINGS')} />
                    {/* Calves */}
                    <rect x="127.5" y="95" width="6" height="22" rx="2.5" {...styleFor('CALVES')} onClick={() => onSelectMuscle('CALVES')} />
                    <rect x="138.5" y="95" width="6" height="22" rx="2.5" {...styleFor('CALVES')} onClick={() => onSelectMuscle('CALVES')} />
                </svg>
            );
        };

        // Calibrated 100g Base Profiles & Single Serving Piece Weights
        // Shared Nutrition Database (loaded from assets/food_db.json)
        let FOOD_DB = {};
        let SORTED_FOOD_KEYS = [];
        const rebuildFoodKeys = () => {
            SORTED_FOOD_KEYS = Object.keys(FOOD_DB).sort((a, b) => b.length - a.length);
        };
        const triggerHaptic = (type = 'tap') => {
            try {
                if (window.AndroidHost && window.AndroidHost.hapticImpact) {
                    window.AndroidHost.hapticImpact(type);
                }
            } catch (e) {}
        };
        const previewFoodInput = (rawInput) => {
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
                const hitKey = FOOD_DB[q] ? q : SORTED_FOOD_KEYS.find(k => q.includes(k) || (q.length >= 3 && k.includes(q)));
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
            const lastToken = (parts[parts.length - 1] || '').replace(/^\s*\d+(?:\.\d+)?\s*(?:G|GM|GMS|GRAMS|KG|ML|L|BOWLS?|CUPS?|PLATES?|PCS?|PIECES?)?\s*/i, '').trim();
            const suggestions = lastToken.length >= 2
                ? SORTED_FOOD_KEYS.filter(k => k.includes(lastToken) && k !== lastToken).slice(0, 3)
                : [];
            return { kcal, p, c, f, matched, suggestions };
        };
        (function initSharedFoodDb() {
            try {
                if (window.AndroidHost && window.AndroidHost.getFoodDbJson) {
                    const raw = window.AndroidHost.getFoodDbJson();
                    if (raw && raw !== '{}') {
                        FOOD_DB = JSON.parse(raw);
                        rebuildFoodKeys();
                        return;
                    }
                }
            } catch (e) {}
            fetch('food_db.json')
                .then(r => r.ok ? r.json() : {})
                .then(data => {
                    if (data && typeof data === 'object') {
                        FOOD_DB = data;
                        rebuildFoodKeys();
                    }
                })
                .catch(() => {});
        })();

        const parseWordToNumber = (str) => {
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
            const m = a.length, n = b.length;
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

        const getItemMacros = (item) => {
            if (typeof item.p === 'number' && typeof item.c === 'number' && typeof item.f === 'number') {
                return { p: item.p, c: item.c, f: item.f };
            }

            const nameUpper = (item.name || '').toUpperCase();
            let foundFood = null;
            const sortedFoods = Object.keys(FOOD_DB).sort((a, b) => b.length - a.length);

            for (const food of sortedFoods) {
                if (nameUpper.replace(/\s+/g, '').includes(food.replace(/\s+/g, ''))) {
                    foundFood = FOOD_DB[food];
                    break;
                }
            }

            if (foundFood) {
                const factor = (item.kcal || foundFood.kcal) / (foundFood.kcal || 150);
                return {
                    p: (foundFood.p || 0) * factor,
                    c: (foundFood.c || 0) * factor,
                    f: (foundFood.f || 0) * factor
                };
            }

            const ratioKcal = (item.kcal || 150) / 150;
            return {
                p: 3.5 * ratioKcal,
                c: 22.0 * ratioKcal,
                f: 5.0 * ratioKcal
            };
        };

        // Smart Categorical Macro Estimator Fallback Engine
        const estimateCategoryMacros = (query, hasExplicitGramWeight) => {
            const q = query.toUpperCase();

            // Category 1: Poultry & Lean Meats
            if (q.includes('CHICKEN') || q.includes('TURKEY') || q.includes('TANDOORI') || q.includes('TIKKA')) {
                return { kcal: 180, p: 26.0, c: 3.0, f: 7.0, std: 100, pieceGrams: 150, unit: 'G' };
            }
            // Category 2: Red Meats
            if (q.includes('MUTTON') || q.includes('LAMB') || q.includes('BEEF') || q.includes('KEEMA')) {
                return { kcal: 250, p: 22.0, c: 2.0, f: 18.0, std: 100, pieceGrams: 150, unit: 'G' };
            }
            // Category 3: Fish & Seafood
            if (q.includes('FISH') || q.includes('SURMAI') || q.includes('POMFRET') || q.includes('PRAWN') || q.includes('SALMON')) {
                return { kcal: 190, p: 22.0, c: 1.0, f: 11.0, std: 100, pieceGrams: 120, unit: 'G' };
            }
            // Category 4: High-Protein Dairy & Whey
            if (q.includes('WHEY') || q.includes('ISOLATE') || q.includes('PROTEIN') || q.includes('PANEER')) {
                return { kcal: 240, p: 20.0, c: 10.0, f: 12.0, std: 100, pieceGrams: 50, unit: 'G' };
            }
            // Category 4b: Yogurt, Curd & Cottage Cheese
            if (q.includes('COTTAGE CHEESE')) {
                return { kcal: 98, p: 11.0, c: 3.4, f: 4.3, std: 100, pieceGrams: 113, unit: 'G' };
            }
            if (q.includes('CHEESE')) {
                return { kcal: 360, p: 23.0, c: 2.0, f: 28.0, std: 100, pieceGrams: 28, unit: 'G' };
            }
            if (q.includes('CURD') || q.includes('YOGURT') || q.includes('DAHI')) {
                return { kcal: 75, p: 6.5, c: 5.0, f: 3.0, std: 100, pieceGrams: 150, unit: 'G' };
            }
            // Category 5: Chocolates, Candies, Wafers, Bars, Cookies
            if (q.includes('COOKIE') || q.includes('OREO') || q.includes('BISCUIT')) {
                return { kcal: 470, p: 5.5, c: 68.0, f: 20.0, std: 100, pieceGrams: 30, unit: 'G' };
            }
            if (q.includes('BAR') || q.includes('CHOCOLATE') || q.includes('CANDY') || q.includes('WAFER') || q.includes('KIT') || q.includes('MILKY') || q.includes('SNICKER')) {
                const isMini = q.includes('MINI') || q.includes('WAFER') || q.includes('BITE');
                return { kcal: 475, p: 10.0, c: 54.0, f: 24.0, std: 100, pieceGrams: isMini ? 20 : 42, unit: 'G' };
            }
            // Category 6: Fast Food, Rolls, Wraps, Burgers
            if (q.includes('ROLL') || q.includes('FRANKIE') || q.includes('WRAP') || q.includes('SHAWARMA') || q.includes('BURGER') || q.includes('PIZZA')) {
                return { kcal: 230, p: 14.0, c: 26.0, f: 9.0, std: 100, pieceGrams: 140, unit: 'G' };
            }
            // Category 7: Breads & Toast (calibrated ~28g per slice)
            if (q.includes('BREAD') || q.includes('TOAST') || q.includes('BUN')) {
                return { kcal: 265, p: 9.0, c: 49.0, f: 3.2, std: 100, pieceGrams: 28, unit: 'G' };
            }
            // Category 8: Cereals, Oats, Rice, Rotis
            if (q.includes('FRIED RICE') || q.includes('PULAO') || q.includes('BIRYANI')) {
                return { kcal: 165, p: 5.5, c: 23.0, f: 5.5, std: 100, pieceGrams: 280, unit: 'G' };
            }
            if (q.includes('NOODLES') || q.includes('MANCHURIAN') || q.includes('MOMO')) {
                return { kcal: 170, p: 5.0, c: 23.0, f: 6.2, std: 100, pieceGrams: 220, unit: 'G' };
            }
            if (q.includes('SABZI') || q.includes('BHAJI') || q.includes('BHARIT') || q.includes('SUKHA')) {
                return { kcal: 110, p: 2.5, c: 11.0, f: 6.0, std: 100, pieceGrams: 150, unit: 'G' };
            }
            if (q.includes('DAL') || q.includes('SAMBAR') || q.includes('KADHI') || q.includes('RASAM')) {
                return { kcal: 115, p: 5.5, c: 14.5, f: 3.5, std: 100, pieceGrams: 180, unit: 'G' };
            }
            if (q.includes('MASALA') || q.includes('KORMA') || q.includes('MAKHANI') || q.includes('CURRY')) {
                return { kcal: 175, p: 8.5, c: 8.0, f: 12.0, std: 100, pieceGrams: 180, unit: 'G' };
            }
            if (q.includes('OAT') || q.includes('OATS') || q.includes('MUESLI') || q.includes('ROTI') || q.includes('RICE')) {
                return { kcal: 360, p: 12.0, c: 65.0, f: 5.0, std: 100, pieceGrams: 50, unit: 'G' };
            }
            // Category 9: Cooking Oils, Ghee & Butter
            if (q.includes('OIL') || q.includes('GHEE') || q.includes('BUTTER')) {
                return { kcal: 880, p: 0.0, c: 0.0, f: 99.0, std: 100, pieceGrams: 15, unit: 'G' };
            }
            // Category 10: Plant Milks & Sodas/Juices
            if (q.includes('ALMOND MILK') || q.includes('OAT MILK') || q.includes('SOY MILK')) {
                const isAlmond = q.includes('ALMOND');
                return { kcal: isAlmond ? 15 : 40, p: isAlmond ? 0.5 : 1.5, c: isAlmond ? 0.6 : 5.0, f: 1.2, std: 100, pieceGrams: 240, unit: 'G' };
            }
            if (q.includes('COKE') || q.includes('COLA') || q.includes('PEPSI') || q.includes('SPRITE') || q.includes('FANTA') || q.includes('SODA') || q.includes('JUICE')) {
                return { kcal: 42, p: 0.0, c: 10.6, f: 0.0, std: 100, pieceGrams: 330, unit: 'G' };
            }
            // Category 11: Nuts, Seeds & Nut Pastes
            if (q.includes('WALNUT') || q.includes('CASHEW') || q.includes('PISTACHIO') || q.includes('PECAN') || q.includes('CHIA') || q.includes('FLAX') || q.includes('TAHINI') || q.includes('SEED') || q.includes('NUT')) {
                return { kcal: 595, p: 18.0, c: 18.0, f: 52.0, std: 100, pieceGrams: 28, unit: 'G' };
            }
            // Category 12: Legumes, Edamame & Cooked Grains/Tubers
            if (q.includes('EDAMAME') || q.includes('LENTIL') || q.includes('CHICKPEA') || q.includes('KIDNEY BEAN') || q.includes('BLACK BEAN')) {
                return { kcal: 125, p: 10.0, c: 15.0, f: 3.0, std: 100, pieceGrams: 150, unit: 'G' };
            }
            if (q.includes('QUINOA') || q.includes('SWEET POTATO') || q.includes('POTATO') || q.includes('COUSCOUS') || q.includes('CORN')) {
                const isSweetPot = q.includes('SWEET POTATO');
                return { kcal: isSweetPot ? 86 : 115, p: isSweetPot ? 1.6 : 3.5, c: isSweetPot ? 20.0 : 23.0, f: 0.6, std: 100, pieceGrams: 150, unit: 'G' };
            }
            // Category 13: Vegetables & Greens
            if (q.includes('BROCCOLI') || q.includes('SPINACH') || q.includes('CARROT') || q.includes('CUCUMBER') || q.includes('TOMATO') || q.includes('ONION') || q.includes('CAULIFLOWER') || q.includes('CABBAGE') || q.includes('LETTUCE') || q.includes('MUSHROOM') || q.includes('ZUCCHINI') || q.includes('SALAD')) {
                return { kcal: 34, p: 2.5, c: 6.0, f: 0.3, std: 100, pieceGrams: 100, unit: 'G' };
            }
            // Category 14: Fruits & Berries
            if (q.includes('BERR') || q.includes('APPLE') || q.includes('ORANGE') || q.includes('MANGO') || q.includes('GRAPE') || q.includes('MELON') || q.includes('PINEAPPLE') || q.includes('KIWI') || q.includes('PEAR') || q.includes('PEACH')) {
                return { kcal: 55, p: 0.8, c: 13.5, f: 0.3, std: 100, pieceGrams: 120, unit: 'G' };
            }

            // Universal Default Fallback
            return { kcal: 200, p: 8.0, c: 28.0, f: 6.0, std: 100, pieceGrams: 100, unit: 'G' };
        };

        // Multi-Engine Online Live Nutrition Lookup (OpenFoodFacts Primary + USDA SR Legacy/Foundation Fallback)
        const fetchFromUsda = async (cleanQuery, unitHintFn) => {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000);
                const res = await fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&query=${encodeURIComponent(cleanQuery)}&dataType=Foundation,SR%20Legacy&pageSize=6`, { signal: controller.signal });
                clearTimeout(timeoutId);
                if (!res.ok) return null;
                const data = await res.json();
                const foods = data && data.foods;
                if (!foods || foods.length === 0) return null;
                const qWords = cleanQuery.toUpperCase().split(/\s+/).filter(w => w.length > 2);
                const scored = [];
                for (const f of foods) {
                    const nuts = f.foodNutrients || [];
                    const getN = (ids) => {
                        const hit = nuts.find(n => ids.includes(n.nutrientId));
                        return hit && typeof hit.value === 'number' ? hit.value : null;
                    };
                    const kcal = getN([1008, 2047, 2048]);
                    if (kcal === null || kcal < 0 || kcal > 900) continue;
                    const p = getN([1003]) ?? 0;
                    const c = getN([1005]) ?? 0;
                    const fat = getN([1004]) ?? 0;
                    const desc = (f.description || '').toUpperCase();
                    const matchedWords = qWords.filter(w => desc.includes(w)).length;
                    if (qWords.length > 0 && matchedWords < qWords.length) continue;
                    const servingQty = parseFloat(f.servingSize);
                    scored.push({
                        score: matchedWords * 10 - desc.length * 0.05,
                        data: {
                            kcal: Math.round(kcal),
                            p: parseFloat(p.toFixed(1)),
                            c: parseFloat(c.toFixed(1)),
                            f: parseFloat(fat.toFixed(1)),
                            std: 100,
                            pieceGrams: unitHintFn(!isNaN(servingQty) ? servingQty : NaN),
                            unit: 'G'
                        }
                    });
                }
                if (scored.length === 0) return null;
                scored.sort((a, b) => b.score - a.score);
                return scored[0].data;
            } catch (e) { return null; }
        };

        const fetchFromOpenFoodFacts = async (cleanQuery, unitHintFn) => {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 7000);
                const res = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(cleanQuery)}&search_simple=1&action=process&json=1&page_size=12&fields=product_name,nutriments,serving_quantity`, { signal: controller.signal });
                clearTimeout(timeoutId);
                if (!res.ok) return null;
                const data = await res.json();
                if (!data || !data.products || data.products.length === 0) return null;
                const qWords = cleanQuery.toUpperCase().split(/\s+/).filter(w => w.length > 2);
                const scored = [];
                for (const prod of data.products) {
                    const nutriments = prod.nutriments || {};
                    const rawKcal = nutriments['energy-kcal_100g'] ?? nutriments['energy-kcal_value'] ?? (nutriments['energy_100g'] ? nutriments['energy_100g'] / 4.184 : null);
                    if (rawKcal === null || rawKcal === undefined || isNaN(rawKcal) || rawKcal < 0 || rawKcal > 900) continue;
                    const p100 = typeof nutriments['proteins_100g'] === 'number' ? nutriments['proteins_100g'] : 0;
                    const c100 = typeof nutriments['carbohydrates_100g'] === 'number' ? nutriments['carbohydrates_100g'] : 0;
                    const f100 = typeof nutriments['fat_100g'] === 'number' ? nutriments['fat_100g'] : 0;
                    const name = (prod.product_name || '').toUpperCase();
                    const matchedWords = qWords.filter(w => name.includes(w)).length;
                    if (qWords.length > 0 && matchedWords === 0) continue;
                    if (/EDAMAME|CHICKPEA|LENTIL/.test(cleanQuery.toUpperCase()) && !/DRY|ROASTED|CRUNCHY/.test(cleanQuery.toUpperCase()) && rawKcal > 260) continue;
                    const junkWords = ['FRIES', 'CHIPS', 'CRISP', 'ROASTED', 'DRIED', 'CANDY', 'CAKE', 'SAUCE', 'POWDER', 'SNACK'];
                    const penalty = junkWords.reduce((acc, jw) => (!cleanQuery.toUpperCase().includes(jw) && name.includes(jw)) ? acc + 25 : acc, 0);
                    const servingQty = parseFloat(prod.serving_quantity);
                    scored.push({
                        score: matchedWords * 10 - penalty - name.length * 0.05,
                        data: {
                            kcal: Math.round(rawKcal),
                            p: parseFloat(p100.toFixed(1)),
                            c: parseFloat(c100.toFixed(1)),
                            f: parseFloat(f100.toFixed(1)),
                            std: 100,
                            pieceGrams: unitHintFn(servingQty),
                            unit: 'G'
                        }
                    });
                }
                if (scored.length === 0) return null;
                scored.sort((a, b) => b.score - a.score);
                if (scored[0].score <= 0) return null;
                const top = scored.slice(0, 3);
                if (top.length === 3 && top[0].score === top[2].score) {
                    top.sort((a, b) => a.data.kcal - b.data.kcal);
                    return top[1].data;
                }
                return top[0].data;
            } catch (e) { return null; }
        };

        const fetchOnlineNutrition = async (foodQuery, hasExplicitGramWeight) => {
            const cleanQuery = foodQuery.trim();
            if (!cleanQuery) return null;
            const queryUpper = cleanQuery.toUpperCase();
            const isSnackOrBar = queryUpper.includes('BAR') || queryUpper.includes('CHOCOLATE') || queryUpper.includes('CANDY') || queryUpper.includes('WAFER') || queryUpper.includes('KIT') || queryUpper.includes('MILKY');
            const isMini = queryUpper.includes('MINI') || queryUpper.includes('WAFER') || queryUpper.includes('BITE');
            const unitHintFn = (servingQty) => queryUpper.includes('SLICE') || queryUpper.includes('BREAD') ? 28
                : queryUpper.includes('SCOOP') ? 30
                : queryUpper.includes('TBSP') ? 15
                : queryUpper.includes('TSP') ? 5
                : queryUpper.includes('BOWL') ? 180
                : isSnackOrBar ? (isMini ? 20 : 42)
                : (!isNaN(servingQty) && servingQty >= 5 && servingQty <= 300) ? servingQty
                : 100;

            const [usdaHit, offHit] = await Promise.all([
                fetchFromUsda(cleanQuery, unitHintFn),
                fetchFromOpenFoodFacts(cleanQuery, unitHintFn)
            ]);
            return usdaHit || offHit;
        };

        const SPLIT_BURN_MAP = {
            LEGS: 450,
            CARDIO: 400,
            PULL: 350,
            UPPER: 320,
            LOWER: 320,
            PUSH: 300,
            REST: 0
        };

        const SparklineChart = ({ values, color, label, summary, dashedTarget }) => {
            const pts = values && values.length > 0 ? values : [0];
            const W = 280, H = 46, PAD = 4;
            const maxV = Math.max(...pts, dashedTarget || 0, 1);
            const minV = Math.min(...pts, dashedTarget || Infinity) === Infinity ? 0 : Math.min(...pts, dashedTarget || pts[0]);
            const span = Math.max(maxV - minV, 1);
            const coords = pts.map((v, i) => {
                const x = pts.length === 1 ? W / 2 : PAD + (i / (pts.length - 1)) * (W - PAD * 2);
                const y = H - PAD - ((v - minV) / span) * (H - PAD * 2);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
            });
            const targetY = dashedTarget !== undefined
                ? (H - PAD - ((dashedTarget - minV) / span) * (H - PAD * 2)).toFixed(1)
                : null;
            return (
                <div style={{ border: '1px solid var(--border)', padding: '8px', background: 'rgba(0,0,0,0.28)', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.58rem', marginBottom: '4px' }}>
                        <span style={{ color: 'var(--primary-dim)' }}>{label}</span>
                        <span style={{ color, fontWeight: 'bold' }}>{summary}</span>
                    </div>
                    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '46px', display: 'block' }}>
                        {targetY !== null && (
                            <line x1={PAD} y1={targetY} x2={W - PAD} y2={targetY} stroke="var(--primary-dim)" strokeWidth="1" strokeDasharray="4 4" opacity="0.55" />
                        )}
                        {pts.length > 1 ? (
                            <polyline fill="none" stroke={color} strokeWidth="2" points={coords.join(' ')} strokeLinejoin="round" strokeLinecap="round" />
                        ) : (
                            <circle cx={W / 2} cy={H / 2} r="3" fill={color} />
                        )}
                    </svg>
                </div>
            );
        };


        const IconFlame = () => (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: '-2px', marginRight: '4px' }}>
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
            </svg>
        );
        const IconBolt = () => (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: '-2px', marginRight: '4px' }}>
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
        );
        const IconSliders = () => (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: '-2px', marginRight: '4px' }}>
                <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
            </svg>
        );
        const IconSave = () => (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: '-2px', marginRight: '4px' }}>
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
            </svg>
        );
        const IconMic = () => (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" />
            </svg>
        );
        const IconCheck = () => (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
            </svg>
        );

        function App() {
            const [stats, setStats] = useState(() => {
                try {
                    const saved = localStorage.getItem('cyber_stats');
                    return saved ? JSON.parse(saved) : { weight: '70', height: '175', age: 25, gender: 'M' };
                } catch (e) { return { weight: '70', height: '175', age: 25, gender: 'M' }; }
            });

            const [theme, setTheme] = useState(() => {
                const saved = localStorage.getItem('cyber_theme') || 'GREEN';
                return (saved === 'ARCADE' || saved === 'SELPHIE') ? 'GREEN' : saved;
            });

            useEffect(() => {
                document.body.classList.remove('theme-purple', 'theme-beige', 'theme-glass');
                if (theme === 'PURPLE') {
                    document.body.classList.add('theme-purple');
                } else if (theme === 'BEIGE') {
                    document.body.classList.add('theme-beige');
                } else if (theme === 'GLASS') {
                    document.body.classList.add('theme-glass');
                }
                localStorage.setItem('cyber_theme', theme);
                if (window.AndroidHost && window.AndroidHost.saveTheme) {
                    window.AndroidHost.saveTheme(theme);
                }
            }, [theme]);

            const toggleTheme = (newTheme) => {
                triggerHaptic('tick');
                setTheme(newTheme);
            };

            const [currentPage, setCurrentPage] = useState(() => {
                return localStorage.getItem('cyber_current_page') || 'NUTRITION';
            });

            const changePage = (page) => {
                triggerHaptic('tick');
                setCurrentPage(page);
                localStorage.setItem('cyber_current_page', page);
            };

            const [goal, setGoal] = useState(() => {
                return localStorage.getItem('cyber_goal') || 'MAINTAIN';
            });

            const calculateBaseCalories = (wStr, hStr, aNum, gStr) => {
                const w = parseFloat(wStr) || 70;
                const h = parseFloat(hStr) || 175;
                const a = parseFloat(aNum) || 25;
                const isMale = (gStr || 'M').toUpperCase().startsWith('M');
                const bmr = (10 * w) + (6.25 * h) - (5 * a) + (isMale ? 5 : -161);
                return Math.round(bmr * 1.375);
            };

            const baseCalories = calculateBaseCalories(stats.weight, stats.height, stats.age, stats.gender);
            const [target, setTarget] = useState(baseCalories);

            useEffect(() => {
                let newTarget = baseCalories;
                if (goal === 'CUT') newTarget = baseCalories - 500;
                else if (goal === 'BULK') newTarget = baseCalories + 500;
                const finalTarget = Math.max(1200, newTarget);
                setTarget(finalTarget);
                localStorage.setItem('cyber_target', finalTarget);
                if (window.AndroidHost && window.AndroidHost.syncTarget) {
                    window.AndroidHost.syncTarget(finalTarget);
                }
            }, [stats.weight, stats.height, stats.age, stats.gender, goal]);

            const [consumed, setConsumed] = useState(0);
            const [burned, setBurned] = useState(0);
            const [protocolBurnOffset, setProtocolBurnOffset] = useState(0);
            const [intakeUnits, setIntakeUnits] = useState([
                { id: 'UNIT_01', label: 'BREAKFAST', items: [] },
                { id: 'UNIT_02', label: 'LUNCH', items: [] },
                { id: 'UNIT_03', label: 'SNACKS', items: [] },
                { id: 'UNIT_04', label: 'DINNER', items: [] },
            ]);
            const [activities, setActivities] = useState([]);
            const [historyLogs, setHistoryLogs] = useState(() => {
                try {
                    const saved = localStorage.getItem('cyber_rolling_history');
                    return saved ? JSON.parse(saved) : [];
                } catch (e) { return []; }
            });

            const [weeklySplits, setWeeklySplits] = useState(() => {
                const saved = localStorage.getItem('cyber_weekly_split');
                return saved ? JSON.parse(saved) : DEFAULT_SPLITS;
            });

            const todayIdx = (new Date().getDay() + 6) % 7;
            const [selectedDayIdx, setSelectedDayIdx] = useState(todayIdx);
            const [quoteIdx, setQuoteIdx] = useState(0);
            const [splitPickerDay, setSplitPickerDay] = useState(null);
            const [customSplitName, setCustomSplitName] = useState('');
            const [imageError, setImageError] = useState(false);
            const [showThemeModal, setShowThemeModal] = useState(false);
            const [showCalibrate, setShowCalibrate] = useState(false);
            const [undoToast, setUndoToast] = useState(null);
            const undoTimerRef = React.useRef(null);
            const [showHeatmap, setShowHeatmap] = useState(false);
            const [showBackupModal, setShowBackupModal] = useState(false);
            const [showAllHistory, setShowAllHistory] = useState(false);
            const [foodFreq, setFoodFreq] = useState(() => {
                try {
                    const saved = localStorage.getItem('cyber_food_freq');
                    return saved ? JSON.parse(saved) : {};
                } catch (e) { return {}; }
            });
            useEffect(() => {
                localStorage.setItem('cyber_food_freq', JSON.stringify(foodFreq));
            }, [foodFreq]);
            const [backupText, setBackupText] = useState('');
            const [backupMsg, setBackupMsg] = useState('');
            const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem('cyber_onboarded') && !localStorage.getItem('cyber_stats'));
            const [onbWeight, setOnbWeight] = useState('70');
            const [onbHeight, setOnbHeight] = useState('175');
            const [onbAge, setOnbAge] = useState('25');
            const [onbGender, setOnbGender] = useState('M');
            const [onbGoal, setOnbGoal] = useState('MAINTAIN');
            const [isOnlineFetching, setIsOnlineFetching] = useState(false);

            const [checkedExercises, setCheckedExercises] = useState({});
            const [isBonfireExpanded, setIsBonfireExpanded] = useState(false);
            const [isEditRoutine, setIsEditRoutine] = useState(false);
            const [customRoutines, setCustomRoutines] = useState(() => {
                try {
                    const saved = localStorage.getItem('cyber_custom_routines');
                    return saved ? JSON.parse(saved) : {};
                } catch (e) { return {}; }
            });
            const [exercisePrs, setExercisePrs] = useState(() => {
                try {
                    const saved = localStorage.getItem('cyber_prs');
                    return saved ? JSON.parse(saved) : {};
                } catch (e) { return {}; }
            });
            const [justPrId, setJustPrId] = useState(null);
            const [prModalEx, setPrModalEx] = useState(null);
            const [prWeightInput, setPrWeightInput] = useState('');
            const [prRepsInput, setPrRepsInput] = useState('');
            const [addExModalOpen, setAddExModalOpen] = useState(false);
            const [addExName, setAddExName] = useState('');
            const [addExSetsReps, setAddExSetsReps] = useState('3 SETS x 10 REPS');
            const [sparkRange, setSparkRange] = useState('7D');
            const [isListening, setIsListening] = useState(false);
            const [stashedProtocols, setStashedProtocols] = useState(() => {
                try {
                    if (window.AndroidHost && window.AndroidHost.getStashedProtocolsJson) {
                        return JSON.parse(window.AndroidHost.getStashedProtocolsJson() || '[]');
                    }
                } catch (e) {}
                return [];
            });
            const [isBufferStashOpen, setIsBufferStashOpen] = useState(false);

            const injectStashedProtocol = (item) => {
                const currentList = ensureCustomRoutine(activeSplit);
                const newEx = {
                    id: `stashed_${item.id}`,
                    name: (item.title || 'CAPTURED MOVEMENT').toUpperCase(),
                    setsReps: `3 SETS x 12 REPS [${item.targetSplit || 'AUX'}]`,
                    notes: item.formNotes || '',
                    sourceUrl: item.sourceUrl || ''
                };
                setCustomRoutines(prev => ({ ...prev, [activeSplit]: [...currentList, newEx] }));
                setStashedProtocols(prev => prev.filter(p => p.id !== item.id));
                if (window.AndroidHost && window.AndroidHost.consumeStashedProtocol) {
                    window.AndroidHost.consumeStashedProtocol(item.id);
                }
            };

            const [isProtocolExecuted, setIsProtocolExecuted] = useState(() => {
                const todayStr = new Date().toLocaleDateString();
                return localStorage.getItem(`cyber_protocol_executed_${todayStr}`) === 'true';
            });

            const [heatmapRange, setHeatmapRange] = useState('TODAY');
            const [selectedMuscle, setSelectedMuscle] = useState(null);
            const [protocolHistory, setProtocolHistory] = useState(() => {
                try {
                    const saved = localStorage.getItem('cyber_protocol_history');
                    const parsed = saved ? JSON.parse(saved) : {};
                    const todayKey = getLocalDateKey(new Date());
                    const todayStr = new Date().toLocaleDateString();
                    if (localStorage.getItem(`cyber_protocol_executed_${todayStr}`) === 'true' && !parsed[todayKey]) {
                        parsed[todayKey] = { split: DEFAULT_SPLITS[(new Date().getDay() + 6) % 7] || 'PUSH', muscles: {}, burn: 300 };
                    }
                    return parsed;
                } catch (e) { return {}; }
            });

            useEffect(() => {
                localStorage.setItem('cyber_protocol_history', JSON.stringify(protocolHistory));
            }, [protocolHistory]);

            useEffect(() => {
                localStorage.setItem('cyber_custom_routines', JSON.stringify(customRoutines));
            }, [customRoutines]);

            useEffect(() => {
                localStorage.setItem('cyber_prs', JSON.stringify(exercisePrs));
            }, [exercisePrs]);

            useEffect(() => {
                window.onNativeVoiceResult = (spokenText, candidates) => {
                    setIsListening(false);
                    const list = Array.isArray(candidates) && candidates.length > 0 ? candidates : (spokenText ? [spokenText] : []);
                    if (list.length > 0) {
                        const keysList = SORTED_FOOD_KEYS.length > 0 ? SORTED_FOOD_KEYS : Object.keys(FOOD_DB).sort((a, b) => b.length - a.length);
                        let best = list[0];
                        let bestScore = -1;
                        for (const cand of list) {
                            const norm = parseWordToNumber(String(cand || '').toUpperCase());
                            let score = 0;
                            for (const fk of keysList) {
                                if (fk.length >= 3 && new RegExp('\\b' + fk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(norm)) {
                                    score += fk.length;
                                }
                            }
                            if (score > bestScore) {
                                bestScore = score;
                                best = cand;
                            }
                        }
                        setInputValue(best);
                        setInputError('');
                    }
                };
                window.onNativeVoiceError = () => {
                    setIsListening(false);
                    setInputError('[ ERR: VOICE RECOGNITION UNAVAILABLE ]');
                };
            }, []);

            const [dialogMode, setDialogMode] = useState(null);
            const [activeUnitId, setActiveUnitId] = useState(null);
            const [inputValue, setInputValue] = useState('');
            const [inputError, setInputError] = useState('');
            const [sheetDragY, setSheetDragY] = useState(0);
            const sheetDragStartRef = React.useRef(null);

            const closeDialog = () => {
                setDialogMode(null);
                setInputValue('');
                setInputError('');
                setSheetDragY(0);
                sheetDragStartRef.current = null;
            };

            useEffect(() => {
                window.handleNativeBack = () => {
                    if (dialogMode !== null) { setDialogMode(null); setInputValue(''); setInputError(''); return true; }
                    if (showThemeModal) { setShowThemeModal(false); return true; }
                    if (showBackupModal) { setShowBackupModal(false); return true; }
                    if (addExModalOpen) { setAddExModalOpen(false); return true; }
                    if (prModalEx) { setPrModalEx(null); return true; }
                    if (splitPickerDay !== null) { setSplitPickerDay(null); return true; }
                    return false;
                };
                return () => { window.handleNativeBack = null; };
            }, [dialogMode, showThemeModal, showBackupModal, addExModalOpen, prModalEx, splitPickerDay]);

            const getDefaultMealUnit = () => {
                const hr = new Date().getHours();
                if (hr < 11) return 'UNIT_01';
                if (hr < 16) return 'UNIT_02';
                if (hr < 19) return 'UNIT_03';
                return 'UNIT_04';
            };

            useEffect(() => {
                window.syncFromNativeStorage = () => {
                    try {
                        const savedConsumed = localStorage.getItem('cyber_consumed');
                        if (savedConsumed !== null) setConsumed(parseInt(savedConsumed) || 0);

                        const savedUnits = localStorage.getItem('cyber_units');
                        if (savedUnits) setIntakeUnits(JSON.parse(savedUnits));

                        const savedTarget = localStorage.getItem('cyber_target');
                        if (savedTarget !== null) setTarget(parseInt(savedTarget) || 2432);

                        const savedGoal = localStorage.getItem('cyber_goal');
                        if (savedGoal) setGoal(savedGoal);
                    } catch (e) {
                        console.error("Native Storage Sync Error:", e);
                    }
                };

                window.triggerQuickLog = (mealName) => {
                    const unitMap = { 'BREAKFAST': 'UNIT_01', 'LUNCH': 'UNIT_02', 'SNACKS': 'UNIT_03', 'DINNER': 'UNIT_04' };
                    const unitId = unitMap[mealName] || 'UNIT_01';
                    changePage('NUTRITION');
                    setActiveUnitId(unitId);
                    setDialogMode('FOOD');
                    setInputValue('');
                };
            }, []);

            useEffect(() => {
                localStorage.setItem('cyber_weekly_split', JSON.stringify(weeklySplits));
            }, [weeklySplits]);

            useEffect(() => {
                const todayDateStr = new Date().toLocaleDateString();
                const lastSavedDate = localStorage.getItem('cyber_last_date');

                if (lastSavedDate && lastSavedDate !== todayDateStr) {
                    const prevConsumed = parseInt(localStorage.getItem('cyber_consumed') || '0');
                    const prevBurned = parseInt(localStorage.getItem('cyber_burned') || '0');
                    const prevTarget = target;

                    let prevProtein = 0, prevCarbs = 0, prevFats = 0;
                    try {
                        const savedUnits = JSON.parse(localStorage.getItem('cyber_units') || '[]');
                        savedUnits.forEach(u => {
                            (u.items || []).forEach(it => {
                                const m = getItemMacros(it);
                                prevProtein += m.p;
                                prevCarbs += m.c;
                                prevFats += m.f;
                            });
                        });
                    } catch(e) {}

                    const yesterdayLog = {
                        date: lastSavedDate,
                        consumed: prevConsumed,
                        target: prevTarget,
                        burned: prevBurned,
                        protein: Math.round(prevProtein),
                        carbs: Math.round(prevCarbs),
                        fats: Math.round(prevFats),
                        weight: parseFloat(stats.weight) || 70
                    };

                    const existingLogs = JSON.parse(localStorage.getItem('cyber_rolling_history') || '[]');
                    const updatedLogs = [yesterdayLog, ...existingLogs].slice(0, 30);

                    localStorage.setItem('cyber_rolling_history', JSON.stringify(updatedLogs));
                    setHistoryLogs(updatedLogs);

                    localStorage.setItem('cyber_last_date', todayDateStr);
                    localStorage.setItem('cyber_consumed', '0');
                    localStorage.setItem('cyber_burned', '0');
                    localStorage.setItem('cyber_activities', '[]');
                    const cleanUnits = [
                        { id: 'UNIT_01', label: 'BREAKFAST', items: [] },
                        { id: 'UNIT_02', label: 'LUNCH', items: [] },
                        { id: 'UNIT_03', label: 'SNACKS', items: [] },
                        { id: 'UNIT_04', label: 'DINNER', items: [] },
                    ];
                    localStorage.setItem('cyber_units', JSON.stringify(cleanUnits));

                    setConsumed(0);
                    setBurned(0);
                    setActivities([]);
                    setIntakeUnits(cleanUnits);
                    setIsProtocolExecuted(false);
                } else {
                    setConsumed(parseInt(localStorage.getItem('cyber_consumed') || '0'));
                    setBurned(parseInt(localStorage.getItem('cyber_burned') || '0'));
                    const savedUnits = localStorage.getItem('cyber_units');
                    if (savedUnits) setIntakeUnits(JSON.parse(savedUnits));
                    const savedActs = localStorage.getItem('cyber_activities');
                    if (savedActs) setActivities(JSON.parse(savedActs));
                    const savedHist = localStorage.getItem('cyber_rolling_history');
                    if (savedHist) setHistoryLogs(JSON.parse(savedHist));

                    if (localStorage.getItem(`cyber_protocol_executed_${todayDateStr}`) === 'true') {
                        setIsProtocolExecuted(true);
                        setProtocolBurnOffset(300);
                    }
                }
            }, []);

            useEffect(() => {
                const todayDateStr = new Date().toLocaleDateString();
                localStorage.setItem('cyber_last_date', todayDateStr);
                localStorage.setItem('cyber_consumed', consumed);
                localStorage.setItem('cyber_burned', burned);
                localStorage.setItem('cyber_units', JSON.stringify(intakeUnits));
                localStorage.setItem('cyber_activities', JSON.stringify(activities));
                localStorage.setItem('cyber_stats', JSON.stringify(stats));
                localStorage.setItem('cyber_goal', goal);
                localStorage.setItem('cyber_target', target);

                const timerId = setTimeout(() => {
                    if (window.AndroidHost && window.AndroidHost.syncStorage) {
                        window.AndroidHost.syncStorage(consumed, JSON.stringify(intakeUnits));
                    }
                    if (window.AndroidHost && window.AndroidHost.syncTarget) {
                        window.AndroidHost.syncTarget(target);
                    }
                }, 150);
                return () => clearTimeout(timerId);
            }, [consumed, burned, intakeUnits, activities, stats, goal, target]);

            const cycleQuote = () => {
                setQuoteIdx(prev => (prev + 1) % QUOTES.length);
            };

            const toggleExerciseCheck = (exId) => {
                triggerHaptic('tap');
                setCheckedExercises(prev => ({ ...prev, [exId]: !prev[exId] }));
            };

            const getSplitBurn = (splitName) => {
                if (!splitName) return 250;
                const upper = splitName.toUpperCase();
                if (SPLIT_BURN_MAP[upper] !== undefined) return SPLIT_BURN_MAP[upper];
                return 250;
            };

            const executeProtocol = () => {
                if (isProtocolExecuted) return;
                triggerHaptic('confirm');
                const splitBurn = getSplitBurn(activeSplit);
                setShowHeatmap(true);
                const todayStr = new Date().toLocaleDateString();
                const todayKey = getLocalDateKey(new Date());
                const muscleCounts = {};
                activeRoutine.forEach(ex => {
                    getExerciseMuscles(ex.name, activeSplit).forEach(m => {
                        muscleCounts[m] = (muscleCounts[m] || 0) + 1;
                    });
                });
                setIsProtocolExecuted(true);
                setProtocolBurnOffset(splitBurn);
                localStorage.setItem(`cyber_protocol_executed_${todayStr}`, 'true');
                setProtocolHistory(prev => ({
                    ...prev,
                    [todayKey]: { split: activeSplit, muscles: muscleCounts, burn: splitBurn }
                }));
                if (splitBurn > 0) {
                    setActivities(prev => {
                        if (prev.some(a => a.isProtocol)) return prev;
                        return [...prev, { name: `PROTOCOL // ${activeSplit}`, kcal: splitBurn, isProtocol: true }];
                    });
                }
            };

            const ensureCustomRoutine = (splitName) => {
                if (customRoutines[splitName]) return customRoutines[splitName];
                const seed = ROUTINES[splitName] || (splitName === 'REST' ? [] : []);
                return seed.map(item => ({ ...item }));
            };

            const handleAddExercise = () => {
                const cleanName = addExName.toUpperCase().trim();
                if (!cleanName) return;
                const cleanSets = addExSetsReps.toUpperCase().trim() || '3 SETS x 10 REPS';
                const currentList = ensureCustomRoutine(activeSplit);
                const newEx = { id: `ex_${Date.now()}`, name: cleanName, setsReps: cleanSets };
                setCustomRoutines(prev => ({ ...prev, [activeSplit]: [...currentList, newEx] }));
                setAddExName('');
                setAddExSetsReps('3 SETS x 10 REPS');
                setAddExModalOpen(false);
            };

            const handleDeleteExercise = (exId) => {
                const currentList = ensureCustomRoutine(activeSplit);
                setCustomRoutines(prev => ({
                    ...prev,
                    [activeSplit]: currentList.filter(item => item.id !== exId)
                }));
            };

            const handleMoveExercise = (idx, dir) => {
                const currentList = [...ensureCustomRoutine(activeSplit)];
                const targetIdx = idx + dir;
                if (targetIdx < 0 || targetIdx >= currentList.length) return;
                const tmp = currentList[idx];
                currentList[idx] = currentList[targetIdx];
                currentList[targetIdx] = tmp;
                setCustomRoutines(prev => ({ ...prev, [activeSplit]: currentList }));
            };

            const handleSavePr = () => {
                if (!prModalEx) return;
                const w = parseFloat(prWeightInput);
                const r = parseInt(prRepsInput, 10);
                if (isNaN(w) || w <= 0 || isNaN(r) || r <= 0) return;
                const prKey = prModalEx.name.toUpperCase();
                const prevPr = exercisePrs[prKey];
                const isNewPr = !prevPr || (w * (1 + r / 30)) > (prevPr.weight * (1 + prevPr.reps / 30));
                setExercisePrs(prev => ({
                    ...prev,
                    [prKey]: { weight: w, reps: r, updatedAt: Date.now() }
                }));
                if (isNewPr) {
                    setJustPrId(prModalEx.id);
                    setTimeout(() => setJustPrId(null), 900);
                }
                setPrModalEx(null);
            };

            const triggerVoiceInput = () => {
                setInputError('');
                if (window.AndroidHost && window.AndroidHost.startVoiceLog) {
                    setIsListening(true);
                    window.AndroidHost.startVoiceLog();
                    return;
                }
                const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
                if (!SpeechRec) {
                    setInputError('[ ERR: VOICE NOT SUPPORTED IN THIS BROWSER ]');
                    return;
                }
                try {
                    const rec = new SpeechRec();
                    rec.lang = 'en-US';
                    rec.interimResults = false;
                    rec.maxAlternatives = 1;
                    setIsListening(true);
                    rec.onresult = (e) => {
                        const text = e.results?.[0]?.[0]?.transcript || '';
                        setIsListening(false);
                        if (text) setInputValue(text.trim());
                    };
                    rec.onerror = () => {
                        setIsListening(false);
                        setInputError('[ ERR: VOICE CAPTURE FAILED ]');
                    };
                    rec.onend = () => setIsListening(false);
                    rec.start();
                } catch (err) {
                    setIsListening(false);
                    setInputError('[ ERR: VOICE CAPTURE FAILED ]');
                }
            };

            const handleUpdateSplit = (dayIdx, newSplit) => {
                setWeeklySplits(prev => {
                    const updated = [...prev];
                    updated[dayIdx] = newSplit;
                    return updated;
                });
                setSplitPickerDay(null);
                setCustomSplitName('');
            };

            const handleGoalChange = (newGoal) => {
                setGoal(newGoal);
                localStorage.setItem('cyber_goal', newGoal);
                if (window.AndroidHost && window.AndroidHost.saveGoal) {
                    window.AndroidHost.saveGoal(newGoal);
                }
            };

            const removeItem = (unitId, itemIdx) => {
                triggerHaptic('tap');
                const targetUnit = intakeUnits.find(u => u.id === unitId);
                const removedItem = targetUnit ? targetUnit.items[itemIdx] : null;
                setIntakeUnits(prev => prev.map(unit => {
                    if (unit.id === unitId) {
                        const item = unit.items[itemIdx];
                        if (item) {
                            setConsumed(c => Math.max(0, c - item.kcal));
                        }
                        return { ...unit, items: unit.items.filter((_, idx) => idx !== itemIdx) };
                    }
                    return unit;
                }));
                if (removedItem) {
                    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
                    setUndoToast({ unitId, itemIdx, item: removedItem });
                    undoTimerRef.current = setTimeout(() => setUndoToast(null), 4000);
                }
            };

            const restoreUndoItem = () => {
                if (!undoToast) return;
                triggerHaptic('confirm');
                const { unitId, itemIdx, item } = undoToast;
                setIntakeUnits(prev => prev.map(unit => {
                    if (unit.id !== unitId) return unit;
                    const nextItems = [...unit.items];
                    nextItems.splice(Math.min(itemIdx, nextItems.length), 0, item);
                    return { ...unit, items: nextItems };
                }));
                setConsumed(c => c + (item.kcal || 0));
                if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
                setUndoToast(null);
            };

            const removeActivity = (actIdx) => {
                setActivities(prev => {
                    const item = prev[actIdx];
                    if (item && item.isProtocol) {
                        const todayStr = new Date().toLocaleDateString();
                        setProtocolBurnOffset(0);
                        setIsProtocolExecuted(false);
                        localStorage.removeItem(`cyber_protocol_executed_${todayStr}`);
                    } else if (item) {
                        setBurned(b => Math.max(0, b - item.kcal));
                    }
                    return prev.filter((_, idx) => idx !== actIdx);
                });
            };

            const handleModalSubmit = (e) => {
                if (e.key === 'Enter') {
                    submitDialogForm();
                }
            };

            const submitDialogForm = async () => {
                const val = inputValue.toUpperCase().trim();
                if (!val) {
                    setInputError('[ ERR: INPUT REQUIRED ]');
                    return;
                }

                if (dialogMode === 'METRIC_WGT') {
                    const num = parseFloat(val);
                    if (isNaN(num) || num < 20 || num > 350) {
                        setInputError('[ ERR: WEIGHT MUST BE 20 - 350 KG ]');
                        return;
                    }
                    setStats(prev => ({ ...prev, weight: String(num) }));
                    setDialogMode(null);
                } else if (dialogMode === 'METRIC_HGT') {
                    const num = parseFloat(val);
                    if (isNaN(num) || num < 80 || num > 260) {
                        setInputError('[ ERR: HEIGHT MUST BE 80 - 260 CM ]');
                        return;
                    }
                    setStats(prev => ({ ...prev, height: String(num) }));
                    setDialogMode(null);
                } else if (dialogMode === 'METRIC_AGE') {
                    const num = parseInt(val, 10);
                    if (isNaN(num) || num < 10 || num > 120) {
                        setInputError('[ ERR: AGE MUST BE 10 - 120 YRS ]');
                        return;
                    }
                    setStats(prev => ({ ...prev, age: String(num) }));
                    setDialogMode(null);
                } else if (dialogMode === 'METRIC_GEN') {
                    if (val !== 'M' && val !== 'F') {
                        setInputError('[ ERR: ENTER M OR F ]');
                        return;
                    }
                    setStats(prev => ({ ...prev, gender: val }));
                    setDialogMode(null);
                } else if (dialogMode === 'FOOD') {
                    setInputError('');
                    setIsOnlineFetching(true);
                    try {
                        await processFoodLog(val, activeUnitId || getDefaultMealUnit());
                        triggerHaptic('confirm');
                    } finally {
                        setIsOnlineFetching(false);
                    }
                    setDialogMode(null);
                } else if (dialogMode === 'ACTIVITY') {
                    processActivityLog(val);
                    triggerHaptic('confirm');
                    setDialogMode(null);
                }

                setInputError('');
                setInputValue('');
            };

            // Precision Food Quantity, Weight & Smart Category Parser
            const processFoodLog = async (input, unitId) => {
                const parts = input.split(/ AND | WITH |\+| , |,/);
                let totalKcal = 0;
                let itemNames = [];
                let itemProtein = 0, itemCarbs = 0, itemFats = 0;

                for (let part of parts) {
                    const p = parseWordToNumber(part.trim().toUpperCase());
                    if (!p) continue;

                    const weightMatch = p.match(/\b(\d+(?:\.\d+)?)\s*(KG|GRAMS|GRAM|GMS|GM|G|LITERS|LITER|LITRES|LITRE|L|ML)\b/i);
                    const countMatch = p.match(/^(\d+(?:\.\d+)?)\s*(PIECES|PIECE|PCS|PC|SLICES|SLICE|SCOOPS|SCOOP|TBSP|TSP|CHAMACH|CHAMCHA|KATORIS|KATORI|VATIS|VATI|BOWLS|BOWL|CUPS|CUP|PLATES|PLATE|GLASSES|GLASS)?\b/i);

                    let totalWeightGrams = null;
                    let pieceCount = 1;
                    let hasExplicitGramWeight = false;
                    let countUnit = '';
                    let rawQuery = p;

                    if (weightMatch) {
                        const wVal = parseFloat(weightMatch[1]);
                        const wUnit = weightMatch[2].toUpperCase();
                        const mult = (wUnit === 'KG' || wUnit === 'L' || wUnit === 'LITER' || wUnit === 'LITERS' || wUnit === 'LITRE' || wUnit === 'LITRES') ? 1000 : 1;
                        totalWeightGrams = wVal * mult;
                        hasExplicitGramWeight = true;
                        rawQuery = p.replace(weightMatch[0], ' ').replace(/\s+/g, ' ').trim();
                    } else if (countMatch) {
                        pieceCount = parseFloat(countMatch[1]);
                        countUnit = (countMatch[2] || '').toUpperCase();
                        rawQuery = p.replace(countMatch[0], ' ').replace(/\s+/g, ' ').trim();
                    }

                    const singularizeQuery = (q) => q
                        .replace(/\b([A-Z]+)IES\b/g, '$1Y')
                        .replace(/\b([A-Z]{3,})ES\b/g, '$1')
                        .replace(/\b([A-Z]{3,})S\b/g, '$1');
                    const singularQuery = singularizeQuery(rawQuery);

                    let foundFood = null;
                    let foodKey = null;

                    // 1. Exact Full Query Local DB Match (raw or singularized)
                    if (FOOD_DB[rawQuery]) {
                        foundFood = FOOD_DB[rawQuery];
                        foodKey = rawQuery;
                    } else if (FOOD_DB[singularQuery]) {
                        foundFood = FOOD_DB[singularQuery];
                        foodKey = singularQuery;
                    }

                    // 2. Exact Word Boundary Local DB Check (with Qualifier Guard for multi-word distinct foods)
                    let partialFallbackFood = null;
                    let partialFallbackKey = null;
                    if (!foundFood) {
                        const keysList = SORTED_FOOD_KEYS.length > 0 ? SORTED_FOOD_KEYS : Object.keys(FOOD_DB).sort((a, b) => b.length - a.length);
                        const queryWords = rawQuery.split(/\s+/).filter(Boolean);
                        const cookingModifiers = new Set(['BOILED', 'COOKED', 'STEAMED', 'GRILLED', 'RAW', 'FRESH', 'ROASTED', 'FRIED', 'BAKED', 'WHITE', 'BROWN', 'WHOLE', 'HOT', 'COLD', 'LARGE', 'SMALL', 'MEDIUM']);
                        for (const food of keysList) {
                            const wordRegex = new RegExp('\\b' + food.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
                            if (wordRegex.test(rawQuery) || wordRegex.test(singularQuery)) {
                                const isSingleWordKey = !food.includes(' ');
                                const hasNonCookingModifier = isSingleWordKey && queryWords.length > 1 && queryWords.some(w => w !== food && w !== singularQuery && !cookingModifiers.has(w) && !singularizeQuery(w).includes(food));
                                if (hasNonCookingModifier && (food === 'MILK' || food === 'CHICKEN' || food === 'BREAD' || food === 'CHEESE' || food === 'WATER' || food === 'SUGAR' || food === 'OIL' || food === 'BUTTER')) {
                                    partialFallbackFood = FOOD_DB[food];
                                    partialFallbackKey = food;
                                } else {
                                    foundFood = FOOD_DB[food];
                                    foodKey = food;
                                }
                                break;
                            }
                        }
                    }

                    // 2b. Fuzzy Spellcheck Match on FOOD_DB (handles typos like chciken, paner, etc.)
                    if (!foundFood) {
                        const keysList = SORTED_FOOD_KEYS.length > 0 ? SORTED_FOOD_KEYS : Object.keys(FOOD_DB).sort((a, b) => b.length - a.length);
                        const fuzzyKey = fuzzyMatchFoodKey(rawQuery, keysList) || fuzzyMatchFoodKey(singularQuery, keysList);
                        if (fuzzyKey && FOOD_DB[fuzzyKey]) {
                            foundFood = FOOD_DB[fuzzyKey];
                            foodKey = fuzzyKey;
                        }
                    }

                    // 3. Online Search Fallback (USDA + OpenFoodFacts)
                    if (!foundFood && rawQuery.length > 2) {
                        const onlineNutr = await fetchOnlineNutrition(rawQuery, hasExplicitGramWeight);
                        if (onlineNutr) {
                            foundFood = onlineNutr;
                            foodKey = rawQuery;
                            FOOD_DB[foodKey] = onlineNutr;
                            rebuildFoodKeys();
                        }
                    }

                    // 3b. Use guarded partial match if online lookup failed/offline
                    if (!foundFood && partialFallbackFood) {
                        foundFood = partialFallbackFood;
                        foodKey = partialFallbackKey;
                    }

                    // 4. Smart Categorical Fallback Engine
                    if (!foundFood) {
                        foundFood = estimateCategoryMacros(rawQuery, hasExplicitGramWeight);
                        foodKey = `${rawQuery} [EST]`;
                    }

                    let finalKcal = 0;
                    let displayName = "";
                    let calcP = 0, calcC = 0, calcF = 0;

                    const baseStd = foundFood.std || 100;
                    const isDryCup = /\b(OAT|OATS|MUESLI|FLOUR|ATTA|WHEY|PROTEIN)\b/i.test(rawQuery);
                    const isPizzaOrCake = /\b(PIZZA|CAKE)\b/i.test(rawQuery) || /\b(PIZZA|CAKE)\b/i.test(foodKey);
                    const unitOverrideGrams = countUnit.startsWith('SLICE') ? (isPizzaOrCake ? (foundFood.pieceGrams || 105) : 28)
                        : countUnit.startsWith('SCOOP') ? 30
                        : countUnit === 'TBSP' ? 15
                        : (countUnit === 'TSP' || countUnit.startsWith('CHAMACH')) ? 5
                        : (countUnit.startsWith('KATORI') || countUnit.startsWith('VATI')) ? (foundFood.pieceGrams >= 130 ? foundFood.pieceGrams : 150)
                        : countUnit.startsWith('BOWL') ? (foundFood.pieceGrams >= 150 ? foundFood.pieceGrams : 180)
                        : countUnit.startsWith('PLATE') ? (foundFood.pieceGrams && foundFood.pieceGrams >= 140 ? foundFood.pieceGrams : 220)
                        : countUnit.startsWith('GLASS') ? (foundFood.pieceGrams || 240)
                        : countUnit.startsWith('CUP') ? (isDryCup ? 80 : (foundFood.pieceGrams && foundFood.pieceGrams >= 150 ? foundFood.pieceGrams : 200))
                        : null;
                    const pieceGrams = unitOverrideGrams || foundFood.pieceGrams || 100;

                    let calculatedWeightGrams = 100;
                    if (hasExplicitGramWeight && totalWeightGrams !== null) {
                        calculatedWeightGrams = totalWeightGrams;
                        displayName = `${totalWeightGrams}G ${foodKey}`;
                    } else {
                        calculatedWeightGrams = pieceCount * pieceGrams;
                        const unitLabel = countUnit ? `${countUnit} ` : (pieceCount > 1 ? 'x ' : '');
                        displayName = `${pieceCount}${unitLabel ? ' ' + unitLabel : ' '}${foodKey} (${Math.round(calculatedWeightGrams)}G)`.replace(/\s+/g, ' ').trim();
                    }

                    const factor = calculatedWeightGrams / baseStd;
                    finalKcal = Math.floor(foundFood.kcal * factor);
                    calcP = (foundFood.p || 0) * factor;
                    calcC = (foundFood.c || 0) * factor;
                    calcF = (foundFood.f || 0) * factor;

                    totalKcal += finalKcal;
                    itemProtein += calcP;
                    itemCarbs += calcC;
                    itemFats += calcF;
                    itemNames.push(displayName);
                }

                const parsedItem = {
                    name: itemNames.join(" + "),
                    kcal: totalKcal,
                    p: parseFloat(itemProtein.toFixed(1)),
                    c: parseFloat(itemCarbs.toFixed(1)),
                    f: parseFloat(itemFats.toFixed(1))
                };

                const freqKey = input.trim().toUpperCase();
                if (freqKey) {
                    setFoodFreq(prev => ({
                        ...prev,
                        [freqKey]: { count: ((prev[freqKey] && prev[freqKey].count) || 0) + 1, lastAt: Date.now() }
                    }));
                }

                setIntakeUnits(prev => prev.map(unit =>
                    unit.id === unitId
                    ? { ...unit, items: [...unit.items, parsedItem] }
                    : unit
                ));

                setConsumed(prev => prev + totalKcal);
            };

            const processActivityLog = (input) => {
                const hrMatch = input.match(/(\d+)\s*(HR|HRS|HOUR|HOURS|H)/);
                const minMatch = input.match(/(\d+)\s*(MIN|MINS|M)/);

                let durationHrs = 1;
                if (hrMatch) durationHrs = parseFloat(hrMatch[1]);
                else if (minMatch) durationHrs = parseFloat(minMatch[1]) / 60;

                let foundAct = "GENERAL_ACTIVITY";
                let kcalPerHr = 300;

                const sortedActs = Object.keys(ACTIVITY_DB).sort((a, b) => b.length - a.length);

                for (const act of sortedActs) {
                    if (input.includes(act)) {
                        foundAct = act;
                        kcalPerHr = ACTIVITY_DB[act];
                        break;
                    }
                }

                if (input.includes('HARD') || input.includes('INTENSE')) {
                    kcalPerHr *= 1.3;
                }

                const totalBurned = Math.floor(kcalPerHr * durationHrs);
                const activityEntry = {
                    name: `${durationHrs.toFixed(1)}H ${foundAct}`,
                    kcal: totalBurned
                };

                setActivities(prev => [...prev, activityEntry]);
                setBurned(prev => prev + totalBurned);
            };

            const netCalories = consumed - burned - protocolBurnOffset;

            let proteinEst = 0, carbsEst = 0, fatEst = 0;
            intakeUnits.forEach(unit => {
                (unit.items || []).forEach(item => {
                    const m = getItemMacros(item);
                    proteinEst += m.p;
                    carbsEst += m.c;
                    fatEst += m.f;
                });
            });
            proteinEst = Math.round(proteinEst);
            carbsEst = Math.round(carbsEst);
            fatEst = Math.round(fatEst);

            const dayNames = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
            const activeSplit = weeklySplits[selectedDayIdx];
            const activeSplitBurn = getSplitBurn(activeSplit);
            const activeRoutine = customRoutines[activeSplit] !== undefined
                ? customRoutines[activeSplit]
                : (ROUTINES[activeSplit] || []);
            const currentQuote = QUOTES[quoteIdx];
            const themeLabel = theme === 'PURPLE' ? 'ATOMIC_GLASS' : theme === 'BEIGE' ? '80S_BEIGE' : theme === 'GLASS' ? 'GLASS_OS' : 'PHOSPHOR';
            const appVersion = (window.AndroidHost && window.AndroidHost.getAppVersion) ? window.AndroidHost.getAppVersion() : '3.1.3';

            return (
                <div className="app-container">
                    <div className="top-hud">
                        <div className="hud-status">
                            <div className="status-dot"></div>
                            <span>CALORIENGINE // {currentPage}</span>
                        </div>
                        <div>SYS_VER: {appVersion} // {themeLabel}</div>
                    </div>

                    {currentPage === 'PROTOCOL' ? (
                        <>
                            <div className="quiet-strip" style={{ display: 'flex', alignItems: 'center', paddingTop: '2px' }}>
                                <div
                                    role="button"
                                    tabIndex={0}
                                    onClick={cycleQuote}
                                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') cycleQuote(); }}
                                    style={{ flex: 1, minWidth: 0, cursor: 'pointer', borderLeft: '2px solid var(--accent)', paddingLeft: '10px' }}
                                >
                                    <div style={{ fontSize: '0.58rem', color: 'var(--primary-dim)', lineHeight: '1.3', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        "{currentQuote.text}"
                                    </div>
                                    <div style={{ fontSize: '0.48rem', color: 'var(--warning)', marginTop: '2px', opacity: 0.85 }}>
                                        HUB_01 // {currentQuote.author}
                                    </div>
                                </div>
                            </div>

                            <div className="quiet-strip">
                                {(() => {
                                    const weekStart = getWeekStartDate(new Date());
                                    const weeklyStreak = computeWeeklyStreak(protocolHistory);
                                    const plannedCount = weeklySplits.filter(s => s !== 'REST').length;
                                    const weekDates = dayNames.map((_, idx) => {
                                        const d = new Date(weekStart);
                                        d.setDate(d.getDate() + idx);
                                        return getLocalDateKey(d);
                                    });
                                    const weekDoneCount = weekDates.filter((dk, idx) => {
                                        if (weeklySplits[idx] === 'REST') return false;
                                        return !!protocolHistory[dk] || (idx === todayIdx && isProtocolExecuted);
                                    }).length;
                                    return (
                                        <>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.54rem', marginBottom: '6px', padding: '0 2px' }}>
                                                <span style={{ color: weeklyStreak > 0 ? 'var(--warning)' : 'var(--primary-dim)', fontWeight: 'bold' }}>
                                                    {weeklyStreak > 0 ? <><IconFlame />{weeklyStreak} WK STREAK</> : <><IconBolt />7-DAY SPLIT</>}
                                                </span>
                                                <span style={{ color: 'var(--primary-dim)' }}>
                                                    THIS WEEK: {weekDoneCount}/{plannedCount}
                                                </span>
                                            </div>
                                            <div className="split-strip" style={{ marginTop: 0 }}>
                                                {dayNames.map((day, idx) => {
                                                    const isToday = idx === todayIdx;
                                                    const isSelected = idx === selectedDayIdx;
                                                    const splitTag = weeklySplits[idx];
                                                    const isDayDone = !!protocolHistory[weekDates[idx]] || (isToday && isProtocolExecuted);
                                                    const dotClass = splitTag === 'REST'
                                                        ? 'rest'
                                                        : isDayDone
                                                            ? 'done'
                                                            : idx < todayIdx
                                                                ? 'missed'
                                                                : 'pending';

                                                    return (
                                                        <div
                                                            key={day}
                                                            role="button"
                                                            tabIndex={0}
                                                            className={`split-chip ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                                                            onClick={() => { setSelectedDayIdx(idx); setSplitPickerDay(idx); }}
                                                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setSelectedDayIdx(idx); setSplitPickerDay(idx); } }}>
                                                            <div className="day-lbl">{day}{isToday ? '*' : ''}</div>
                                                            <div className="tag-lbl" style={{ fontSize: splitTag.length > 5 ? '0.44rem' : undefined }}>{splitTag === 'ARMS & ABS' ? 'ARMS' : splitTag.slice(0, 6)}</div>
                                                            <div className={`split-dot ${dotClass}`} title={splitTag === 'REST' ? 'Rest' : isDayDone ? 'Executed' : 'Scheduled'} />
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </>
                                    );
                                })()}
                            </div>

                            <CyberPanel title={`TODAY'S PROTOCOL // ${activeSplit}`} unit="ACT_03">
                                {activeSplit === 'REST' ? (
                                    <div style={{ border: '1px solid var(--warning)', padding: '12px', background: 'rgba(0,0,0,0.5)' }}>
                                        <div style={{ color: 'var(--warning)', fontSize: '0.72rem', fontWeight: 'bold', marginBottom: '6px' }}>
                                            [ STATUS: RECOVERY // CELLULAR REPAIR ACTIVE ]
                                        </div>
                                        <div style={{ color: 'var(--primary-dim)', fontSize: '0.62rem', lineHeight: '1.4' }}>
                                            Calorie ceiling locked to baseline maintenance ({target} KCAL). No kinetic expenditure required today. Rebuild.
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        {(() => {
                                            const doneCount = activeRoutine.filter(ex => !!checkedExercises[ex.id]).length;
                                            const pct = activeRoutine.length > 0 ? Math.round((doneCount / activeRoutine.length) * 100) : 0;
                                            const muscleTag = activeSplit === 'PUSH' ? 'CHEST • SHOULDERS • TRICEPS'
                                                : activeSplit === 'PULL' ? 'BACK • REAR DELTS • BICEPS'
                                                : activeSplit === 'LEGS' ? 'QUADS • HAMSTRINGS • CALVES'
                                                : activeSplit === 'UPPER' ? 'CHEST • BACK • ARMS'
                                                : activeSplit === 'LOWER' ? 'QUADS • GLUTES • HAMS'
                                                : activeSplit === 'CARDIO' ? 'VO2MAX • ENDURANCE'
                                                : `CUSTOM // ${activeSplit}`;
                                            return (
                                                <>
                                                <div style={{ border: '1px solid #27272a', padding: '14px', marginBottom: '12px', background: 'rgba(0, 0, 0, 0.80)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderRadius: '16px', boxShadow: '0 14px 36px rgba(0, 0, 0, 0.75)', position: 'relative', overflow: 'hidden' }}>
                                                    <div style={{ position: 'absolute', left: '-40px', bottom: '-40px', width: '128px', height: '128px', borderRadius: '9999px', background: 'rgba(255, 42, 42, 0.10)', filter: 'blur(24px)', pointerEvents: 'none' }} />
                                                    <div style={{ display: 'flex', alignItems: 'stretch', justifyContent: 'space-between', gap: '12px', position: 'relative' }}>
                                                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, minWidth: 0 }}>
                                                            <div>
                                                                <div style={{ fontSize: '1.15rem', fontWeight: 'bold', color: '#ffffff', letterSpacing: '1px' }}>
                                                                    {activeSplit} SESSION
                                                                </div>
                                                                <div style={{ fontSize: '0.56rem', color: '#a1a1aa', letterSpacing: '0.6px', marginTop: '4px' }}>
                                                                    [ {muscleTag} ]
                                                                </div>
                                                                <div style={{ fontSize: '0.56rem', color: '#ff2a2a', fontWeight: 'bold', letterSpacing: '0.6px', marginTop: '3px' }}>
                                                                    -{activeSplitBurn} KCAL TARGET
                                                                </div>
                                                            </div>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '14px' }}>
                                                                <button
                                                                    type="button"
                                                                    className="terminal-button"
                                                                    style={{ padding: '5px 11px', fontSize: '0.58rem', borderRadius: '9999px', background: 'rgba(255, 42, 42, 0.20)', border: '1px solid rgba(255, 42, 42, 0.55)', color: '#ffffff', letterSpacing: '1px' }}
                                                                    onClick={() => setAddExModalOpen(true)}
                                                                >
                                                                    [+ ADD]
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className={`terminal-button ${isEditRoutine ? 'active' : ''}`}
                                                                    style={{ padding: '5px 11px', fontSize: '0.58rem', borderRadius: '9999px', background: isEditRoutine ? 'rgba(255, 42, 42, 0.25)' : '#18181b', border: isEditRoutine ? '1px solid #ff2a2a' : '1px solid #3f3f46', color: isEditRoutine ? '#ffffff' : '#a1a1aa', letterSpacing: '1px' }}
                                                                    onClick={() => setIsEditRoutine(prev => !prev)}
                                                                >
                                                                    {isEditRoutine ? '[DONE]' : '[EDIT]'}
                                                                </button>
                                                                {stashedProtocols.length > 0 && (
                                                                    <button
                                                                        type="button"
                                                                        className={`terminal-button ${isBufferStashOpen ? 'active' : ''}`}
                                                                        style={{ padding: '5px 10px', fontSize: '0.54rem', borderRadius: '9999px', background: '#18181b', border: '1px solid #3f3f46', color: '#d4d4d8' }}
                                                                        onClick={() => setIsBufferStashOpen(prev => !prev)}
                                                                    >
                                                                        [ STASH ({stashedProtocols.length}) ]
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div style={{ width: '48px', minHeight: '86px', borderRadius: '12px', background: '#09090b', border: '1px solid rgba(63, 63, 70, 0.70)', padding: '6px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
                                                            <div style={{ width: '100%', flex: 1, minHeight: '52px', borderRadius: '8px', background: 'rgba(24, 24, 27, 0.90)', border: '1px solid #27272a', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                                                                <div style={{ width: '100%', height: `${pct === 0 ? 4 : pct}%`, background: 'linear-gradient(to top, #b91c1c, #ff2a2a)', boxShadow: pct > 0 ? '0 0 12px rgba(255, 42, 42, 0.60)' : 'none', transition: 'height 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }} />
                                                                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', padding: '0 4px', pointerEvents: 'none' }}>
                                                                    <div style={{ height: '1px', background: 'rgba(113, 113, 122, 0.60)', width: '8px' }} />
                                                                    <div style={{ height: '1px', background: 'rgba(161, 161, 170, 0.70)', width: '12px' }} />
                                                                    <div style={{ height: '1px', background: 'rgba(113, 113, 122, 0.60)', width: '8px' }} />
                                                                </div>
                                                            </div>
                                                            <span style={{ fontSize: '0.62rem', fontWeight: 'bold', color: pct > 0 ? '#ff2a2a' : '#e4e4e7', marginTop: '6px' }}>{pct}%</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                {(() => {
                                                    const plannedMuscles = {};
                                                    activeRoutine.forEach(ex => {
                                                        getExerciseMuscles(ex.name, activeSplit).forEach(m => {
                                                            plannedMuscles[m] = (plannedMuscles[m] || 0) + 1;
                                                        });
                                                    });

                                                    const rankCounts = {};
                                                    const nowDate = new Date();
                                                    for (let i = 0; i < 30; i++) {
                                                        const d = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - i);
                                                        const dk = getLocalDateKey(d);
                                                        const rec = protocolHistory && protocolHistory[dk];
                                                        if (!rec || rec.split === 'REST') continue;
                                                        const hitMuscles = rec.muscles && Object.keys(rec.muscles).length > 0
                                                            ? Object.keys(rec.muscles)
                                                            : getExerciseMuscles('', rec.split);
                                                        hitMuscles.forEach(m => {
                                                            rankCounts[m] = (rankCounts[m] || 0) + 1;
                                                        });
                                                    }
                                                    const todayKey = getLocalDateKey(nowDate);
                                                    if (isProtocolExecuted && !protocolHistory[todayKey]) {
                                                        Object.keys(plannedMuscles).forEach(m => {
                                                            rankCounts[m] = (rankCounts[m] || 0) + 1;
                                                        });
                                                    }

                                                    const todayLit = isProtocolExecuted ? plannedMuscles : {};
                                                    const activeLit = heatmapRange === 'TODAY' ? todayLit : rankCounts;
                                                    const displayList = heatmapRange === 'TODAY'
                                                        ? Object.keys(plannedMuscles)
                                                        : MUSCLE_ORDER.filter(m => (rankCounts[m] || 0) > 0).sort((a, b) => (rankCounts[b] || 0) - (rankCounts[a] || 0));

                                                    if (!showHeatmap) {
                                                        return (
                                                            <div
                                                                role="button"
                                                                tabIndex={0}
                                                                onClick={() => setShowHeatmap(true)}
                                                                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', marginBottom: '12px', border: '1px solid var(--border)', borderRadius: '6px', background: 'var(--surface-alt)', cursor: 'pointer', fontSize: '0.54rem', color: 'var(--primary-dim)' }}
                                                            >
                                                                <span>[ MUSCLE_HEATMAP // 30D RANKS ]</span>
                                                                <span style={{ color: isProtocolExecuted ? 'var(--tier-beg)' : 'var(--primary-dim)' }}>{isProtocolExecuted ? 'EXECUTED' : 'VIEW'}</span>
                                                            </div>
                                                        );
                                                    }
                                                    return (
                                                        <div className="muscle-heatmap-card">
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                                <div role="button" onClick={() => setShowHeatmap(false)} style={{ cursor: 'pointer', fontSize: '0.56rem', fontWeight: 'bold', color: 'var(--primary-dim)', letterSpacing: '0.8px' }}>
                                                                    ▴ MUSCLE_HEATMAP // {heatmapRange === 'TODAY' ? (isProtocolExecuted ? 'EXECUTED' : 'AWAITING') : '30D RANKS'}
                                                                </div>
                                                                <div style={{ display: 'flex', gap: '4px' }}>
                                                                    <button
                                                                        type="button"
                                                                        className={`terminal-button ${heatmapRange === 'TODAY' ? 'active' : ''}`}
                                                                        style={{ padding: '2px 6px', fontSize: '0.48rem' }}
                                                                        onClick={() => setHeatmapRange('TODAY')}
                                                                    >TODAY</button>
                                                                    <button
                                                                        type="button"
                                                                        className={`terminal-button ${heatmapRange === 'RANKS' ? 'active' : ''}`}
                                                                        style={{ padding: '2px 6px', fontSize: '0.48rem' }}
                                                                        onClick={() => setHeatmapRange('RANKS')}
                                                                    >RANKS</button>
                                                                </div>
                                                            </div>

                                                            <MuscleHeatmapSvg
                                                                litMuscles={activeLit}
                                                                plannedMuscles={heatmapRange === 'TODAY' && !isProtocolExecuted ? plannedMuscles : {}}
                                                                rankCounts={rankCounts}
                                                                selectedMuscle={selectedMuscle}
                                                                onSelectMuscle={(m) => setSelectedMuscle(prev => prev === m ? null : m)}
                                                            />

                                                            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', margin: '6px 0 8px', padding: '4px 6px', borderRadius: '4px', background: 'var(--surface-alt)', border: '1px solid var(--border)' }}>
                                                                {[...MUSCLE_TIERS].reverse().map(t => (
                                                                    <span key={t.name} style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.46rem', color: t.color, fontWeight: 'bold' }}>
                                                                        <span style={{ width: '6px', height: '6px', borderRadius: '2px', background: t.color, display: 'inline-block' }} />
                                                                        {t.short} {t.min}+
                                                                    </span>
                                                                ))}
                                                            </div>

                                                            {displayList.length === 0 ? (
                                                                <div style={{ fontSize: '0.54rem', color: 'var(--primary-dim)', textAlign: 'center', padding: '6px 0' }}>
                                                                    {heatmapRange === 'TODAY'
                                                                        ? 'NO MUSCLES TARGETED IN TODAY\'S SPLIT'
                                                                        : 'EXECUTE PROTOCOL TO UNLOCK MUSCLE RANKS'}
                                                                </div>
                                                            ) : (
                                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '5px' }}>
                                                                    {displayList.map(m => {
                                                                        const count = rankCounts[m] || 0;
                                                                        const tier = getMuscleTier(count);
                                                                        const isSel = selectedMuscle === m;
                                                                        const isDimTarget = heatmapRange === 'TODAY' && !isProtocolExecuted;
                                                                        const progressPct = tier.nextMin
                                                                            ? Math.min(100, Math.round(((count - tier.min) / Math.max(1, tier.nextMin - tier.min)) * 100))
                                                                            : 100;
                                                                        return (
                                                                            <div
                                                                                key={m}
                                                                                role="button"
                                                                                tabIndex={0}
                                                                                className={`muscle-pill ${isSel ? 'active' : ''}`}
                                                                                style={{
                                                                                    flexDirection: 'column',
                                                                                    alignItems: 'stretch',
                                                                                    gap: '3px',
                                                                                    borderColor: isSel ? 'var(--ink)' : (isDimTarget ? 'var(--border)' : tier.color)
                                                                                }}
                                                                                onClick={() => setSelectedMuscle(prev => prev === m ? null : m)}
                                                                            >
                                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                                                                                    <span style={{ color: 'var(--ink)', fontWeight: 'bold', fontSize: '0.52rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m}</span>
                                                                                    <span style={{ color: tier.color, fontWeight: 'bold', fontSize: '0.46rem' }}>{tier.name}</span>
                                                                                </div>
                                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                                                    <div style={{ flex: 1, height: '4px', background: 'var(--svg-outline)', borderRadius: '2px', overflow: 'hidden' }}>
                                                                                        <div style={{ width: `${count > 0 ? Math.max(14, progressPct) : 0}%`, height: '100%', background: tier.color }} />
                                                                                    </div>
                                                                                    <span style={{ color: 'var(--primary-dim)', fontSize: '0.46rem' }}>
                                                                                        {count}x{tier.nextMin ? `/${tier.nextMin}` : ''}
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            )}

                                                            {selectedMuscle && (
                                                                <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid var(--border)', fontSize: '0.52rem', color: 'var(--warning)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <span>FILTER: {selectedMuscle} ({activeRoutine.filter(ex => getExerciseMuscles(ex.name, activeSplit).includes(selectedMuscle)).length} IN TODAY'S SPLIT)</span>
                                                                    <span role="button" style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setSelectedMuscle(null)}>CLEAR</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })()}
                                                </>
                                            );
                                        })()}

                                        {isBufferStashOpen && (
                                            <div style={{ border: '1px dashed var(--border-bright)', padding: '8px', marginBottom: '12px', background: 'rgba(0,0,0,0.45)', borderRadius: '6px' }}>
                                                <div style={{ fontSize: '0.56rem', color: 'var(--primary-dim)', marginBottom: '6px' }}>
                                                    // INSTAGRAM BUFFER_STASH QUEUE ({stashedProtocols.length})
                                                </div>
                                                {stashedProtocols.length === 0 ? (
                                                    <div style={{ fontSize: '0.58rem', color: 'var(--primary-dim)' }}>NO QUEUED REEL MOVEMENTS</div>
                                                ) : stashedProtocols.map(item => (
                                                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                                                        <div>
                                                            <div style={{ fontSize: '0.64rem', color: 'var(--primary)', fontWeight: 'bold' }}>{item.title}</div>
                                                            <div style={{ fontSize: '0.52rem', color: 'var(--primary-dim)' }}>TARGET: {item.targetSplit}{item.formNotes ? ` • ${item.formNotes}` : ''}</div>
                                                        </div>
                                                        <button type="button" className="terminal-button" style={{ padding: '3px 7px', fontSize: '0.54rem' }} onClick={() => injectStashedProtocol(item)}>
                                                            [+ INJECT]
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {activeRoutine.length === 0 ? (
                                            <div className="no-data" style={{ padding: '14px', border: '1px dashed var(--border)' }}>
                                                CUSTOM SPLIT "{activeSplit}" HAS NO MOVEMENTS YET — TAP [+ ADD]
                                            </div>
                                        ) : activeRoutine.map((ex, idx) => {
                                            const isDone = !!checkedExercises[ex.id];
                                            const prKey = ex.name.toUpperCase();
                                            const pr = exercisePrs[prKey];
                                            const isFlashing = justPrId === ex.id;
                                            const matchesMuscle = !selectedMuscle || getExerciseMuscles(ex.name, activeSplit).includes(selectedMuscle);
                                            return (
                                                <div
                                                    key={ex.id}
                                                    className={`item-row ex-card-row ${isDone ? 'done' : ''} ${isFlashing ? 'pr-flash' : ''}`}
                                                    style={{
                                                        flexDirection: 'column',
                                                        alignItems: 'stretch',
                                                        gap: '4px',
                                                        padding: '9px 8px',
                                                        marginBottom: '6px',
                                                        border: `1px solid ${selectedMuscle && matchesMuscle ? 'var(--warning)' : 'var(--border)'}`,
                                                        borderLeft: `3px solid ${isDone ? 'var(--primary)' : (selectedMuscle && matchesMuscle ? 'var(--warning)' : 'var(--border-bright)')}`,
                                                        borderRadius: '4px',
                                                        background: 'var(--surface-alt)',
                                                        opacity: matchesMuscle ? 1 : 0.42,
                                                        transition: 'opacity 0.2s ease, border-color 0.2s ease'
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        {!isEditRoutine && (
                                                            <div
                                                                role="checkbox"
                                                                aria-checked={isDone}
                                                                tabIndex={0}
                                                                className={`custom-checkbox ${isDone ? 'checked' : ''}`}
                                                                onClick={() => toggleExerciseCheck(ex.id)}
                                                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleExerciseCheck(ex.id); }}
                                                            >
                                                                {isDone && <IconCheck />}
                                                            </div>
                                                        )}
                                                        <div
                                                            style={{ flex: 1, cursor: isEditRoutine ? 'default' : 'pointer' }}
                                                            onClick={() => { if (!isEditRoutine) toggleExerciseCheck(ex.id); }}
                                                        >
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                                                <span style={{ fontSize: '0.72rem', fontWeight: 'bold', color: isDone ? 'var(--primary-dim)' : 'var(--primary)', textDecoration: isDone ? 'line-through' : 'none', lineHeight: 1.25 }}>
                                                                    {ex.name}
                                                                </span>
                                                                <span style={{ fontSize: '0.5rem', color: 'var(--primary-dim)', opacity: 0.85 }}>
                                                                    {ex.setsReps}
                                                                </span>
                                                            </div>
                                                            {(pr || ex.notes) && (
                                                                <div style={{ fontSize: '0.54rem', color: 'var(--warning)', marginTop: '3px' }}>
                                                                    {pr ? `PREV: ${pr.weight}KG×${pr.reps} → BEAT: ${pr.weight}KG×${pr.reps + 1}` : ''}
                                                                    {ex.notes ? `${pr ? ' | ' : ''}CUE: ${ex.notes}` : ''}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {isEditRoutine ? (
                                                            <div style={{ display: 'flex', gap: '4px' }}>
                                                                <button type="button" className="terminal-button" style={{ padding: '2px 6px', fontSize: '0.56rem' }} onClick={() => handleMoveExercise(idx, -1)}>↑</button>
                                                                <button type="button" className="terminal-button" style={{ padding: '2px 6px', fontSize: '0.56rem' }} onClick={() => handleMoveExercise(idx, 1)}>↓</button>
                                                                <button type="button" className="terminal-button" style={{ padding: '2px 6px', fontSize: '0.56rem', color: 'var(--alert)' }} onClick={() => handleDeleteExercise(ex.id)}>×</button>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                className="terminal-button"
                                                                style={{ padding: '3px 7px', fontSize: '0.54rem', borderColor: pr ? 'var(--warning)' : 'var(--border)' }}
                                                                onClick={() => {
                                                                    setPrModalEx(ex);
                                                                    setPrWeightInput(pr ? String(pr.weight) : '');
                                                                    setPrRepsInput(pr ? String(pr.reps) : '');
                                                                }}
                                                            >
                                                                {isFlashing ? 'PR!' : pr ? `${pr.weight}×${pr.reps}` : '+ PR'}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                                            <TerminalButton
                                                label={isProtocolExecuted ? `[ PROTOCOL EXECUTED (-${activeSplitBurn} KCAL) ]` : `[ EXECUTE PROTOCOL // -${activeSplitBurn} KCAL ]`}
                                                onClick={executeProtocol}
                                                disabled={isProtocolExecuted}
                                            />
                                        </div>
                                    </div>
                                )}
                            </CyberPanel>
                        </>
                    ) : currentPage === 'NUTRITION' ? (
                        <>
                            <CyberPanel title="METABOLIC_CORE" unit="SYS_01">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
                                    <div>
                                        <div style={{ fontSize: '1.65rem', fontWeight: 'bold', color: 'var(--ink)', lineHeight: 1 }}>
                                            {Math.max(0, target + burned + protocolBurnOffset - consumed)}
                                            <span style={{ fontSize: '0.62rem', color: 'var(--primary-dim)', marginLeft: '6px', fontWeight: 'normal' }}>KCAL LEFT / {target}</span>
                                        </div>
                                        <div style={{ fontSize: '0.52rem', color: 'var(--primary-dim)', marginTop: '3px' }}>
                                            {stats.weight || '70'} KG • {goal} • BURNED {burned + protocolBurnOffset} KCAL
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        className={`terminal-button ${showCalibrate ? 'active' : ''}`}
                                        style={{ padding: '5px 8px', fontSize: '0.52rem' }}
                                        onClick={() => setShowCalibrate(prev => !prev)}
                                    >
                                        {showCalibrate ? '[ ▴ DONE ]' : '[ ⚙ CALIBRATE ]'}
                                    </button>
                                </div>

                                {showCalibrate && (
                                    <div style={{ paddingTop: '8px', marginBottom: '12px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                                        <div className="hardware-inputs">
                                            <div className="input-group" onClick={() => setDialogMode('METRIC_WGT')}>
                                                <label>WGT</label>
                                                <div className="input-value">{stats.weight || '70'} KG</div>
                                            </div>
                                            <div className="input-group" onClick={() => setDialogMode('METRIC_HGT')}>
                                                <label>HGT</label>
                                                <div className="input-value">{stats.height || '175'} CM</div>
                                            </div>
                                            <div className="input-group" onClick={() => setDialogMode('METRIC_AGE')}>
                                                <label>AGE</label>
                                                <div className="input-value">{stats.age || '25'} YRS</div>
                                            </div>
                                            <div className="input-group" onClick={() => setDialogMode('METRIC_GEN')}>
                                                <label>GEN</label>
                                                <div className="input-value">{stats.gender || 'M'}</div>
                                            </div>
                                        </div>
                                        <div className="goal-selector">
                                            {['CUT', 'MAINTAIN', 'BULK'].map(g => (
                                                <button key={g} className={goal === g ? 'active' : ''} onClick={() => handleGoalChange(g)}>[{g}]</button>
                                            ))}
                                        </div>
                                        <div className="slider-control">
                                            <div className="slider-header"><label>TARGET_CALORIES (BMR: {baseCalories} KCAL)</label><span className="delta-readout">TARGET: {target} KCAL</span></div>
                                            <input type="range" min="1000" max="4000" value={target} onChange={(e) => {
                                                const newT = parseInt(e.target.value);
                                                setTarget(newT);
                                                localStorage.setItem('cyber_target', newT);
                                                if (window.AndroidHost && window.AndroidHost.syncTarget) {
                                                    window.AndroidHost.syncTarget(newT);
                                                }
                                            }} />
                                        </div>
                                    </div>
                                )}

                                <div style={{ marginBottom: '10px' }}>
                                    <ProgressBar current={Math.max(0, netCalories)} target={target} label="NET_CONSUMPTION" />
                                </div>

                                <div className="macro-telemetry">
                                    <div className="macro-item"><div className="macro-header"><span>PROT</span><span>{proteinEst}/140G</span></div><div className="macro-bar"><div className="macro-fill" style={{ width: `${Math.min(100, (proteinEst / 140) * 100)}%` }}></div></div></div>
                                    <div className="macro-item"><div className="macro-header"><span>CARB</span><span>{carbsEst}/220G</span></div><div className="macro-bar"><div className="macro-fill" style={{ width: `${Math.min(100, (carbsEst / 220) * 100)}%` }}></div></div></div>
                                    <div className="macro-item"><div className="macro-header"><span>FAT</span><span>{fatEst}/60G</span></div><div className="macro-bar"><div className="macro-fill" style={{ width: `${Math.min(100, (fatEst / 60) * 100)}%` }}></div></div></div>
                                </div>

                                <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                    <TerminalButton
                                        label="[ + LOG_INTAKE ]"
                                        onClick={() => {
                                            setActiveUnitId(getDefaultMealUnit());
                                            setDialogMode('FOOD');
                                            setInputValue('');
                                        }}
                                    />
                                </div>
                            </CyberPanel>

                            <div className="intake-grid">
                                {intakeUnits.map(unit => {
                                    const unitKcal = unit.items.reduce((sum, item) => sum + item.kcal, 0);
                                    if (unit.items.length === 0) {
                                        return (
                                            <div key={unit.id} className="quiet-strip" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 12px', marginBottom: '8px', border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface-alt)' }}>
                                                <div>
                                                    <div style={{ fontSize: '0.66rem', color: 'var(--ink)', fontWeight: 'bold' }}>{unit.label}</div>
                                                    <div style={{ fontSize: '0.5rem', color: 'var(--primary-dim)', marginTop: '2px' }}>{unit.id} • 0 KCAL LOGGED</div>
                                                </div>
                                                <TerminalButton
                                                    label="[ + LOG ]"
                                                    onClick={() => {
                                                        setActiveUnitId(unit.id);
                                                        setDialogMode('FOOD');
                                                        setInputValue('');
                                                    }}
                                                />
                                            </div>
                                        );
                                    }
                                    return (
                                        <CyberPanel key={unit.id} title={`${unit.label} [ ${unitKcal} KCAL ]`} unit={unit.id}>
                                            <div className="item-table">
                                                {unit.items.map((item, i) => (
                                                    <div key={i} className="item-row">
                                                        <span style={{ flex: 1 }}>{item.name}</span>
                                                        <span className="item-kcal">{item.kcal} KCAL</span>
                                                        <span className="item-delete" onClick={() => removeItem(unit.id, i)}>X</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="unit-actions">
                                                <TerminalButton
                                                    label="[ + LOG ]"
                                                    onClick={() => {
                                                        setActiveUnitId(unit.id);
                                                        setDialogMode('FOOD');
                                                        setInputValue('');
                                                    }}
                                                />
                                            </div>
                                        </CyberPanel>
                                    );
                                })}
                            </div>

                            <div style={{ marginTop: '10px', padding: '10px 12px', border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)' }}>
                                <div style={{ fontSize: '0.52rem', color: 'var(--primary-dim)', marginBottom: '8px', letterSpacing: '0.8px' }}>
                                    QUICK_STAPLES // 1-TAP LOG TO {intakeUnits.find(u => u.id === getDefaultMealUnit())?.label || 'MEAL'}
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '6px' }}>
                                    {(() => {
                                        const defaults = [
                                            { label: '+ 4 BOILED EGGS', query: '4 BOILED EGGS' },
                                            { label: '+ 1 SCOOP WHEY', query: '1 SCOOP WHEY PROTEIN' },
                                            { label: '+ 1 OATS & COFFEE', query: '1 OATS AND 1 BLACK COFFEE' },
                                            { label: '+ 2 ROTI + DAL', query: '2 ROTIS AND 1 BOWL DAL' }
                                        ];
                                        const learned = Object.entries(foodFreq || {})
                                            .sort((a, b) => ((b[1]?.count || 0) - (a[1]?.count || 0)) || ((b[1]?.lastAt || 0) - (a[1]?.lastAt || 0)))
                                            .slice(0, 4)
                                            .map(([q]) => ({ label: '+ ' + q, query: q }));
                                        const combined = [...learned];
                                        for (const d of defaults) {
                                            if (combined.length >= 4) break;
                                            if (!combined.some(x => x.query === d.query)) combined.push(d);
                                        }
                                        return combined;
                                    })().map(st => (
                                        <button
                                            key={st.label}
                                            type="button"
                                            className="terminal-button"
                                            style={{ padding: '7px 6px', fontSize: '0.52rem', textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                                            onClick={() => processFoodLog(st.query, getDefaultMealUnit())}
                                        >
                                            {st.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {(activities.length === 0 && !isProtocolExecuted) ? (
                                <div className="quiet-strip" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap', padding: '6px 4px 12px', marginBottom: '12px' }}>
                                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                        <button type="button" className="terminal-button" style={{ padding: '6px 10px', fontSize: '0.56rem', display: 'inline-flex', alignItems: 'center' }} onClick={() => setShowThemeModal(true)}><IconSliders />THEME</button>
                                        <button type="button" className="terminal-button" style={{ padding: '6px 10px', fontSize: '0.56rem', display: 'inline-flex', alignItems: 'center' }} onClick={() => {
                                            const dump = {};
                                            for (let i = 0; i < localStorage.length; i++) {
                                                const k = localStorage.key(i);
                                                if (k && k.startsWith('cyber_')) dump[k] = localStorage.getItem(k);
                                            }
                                            setBackupText(JSON.stringify(dump, null, 2));
                                            setBackupMsg('');
                                            setShowBackupModal(true);
                                        }}><IconSave />BACKUP</button>
                                    </div>
                                    <TerminalButton
                                        label="[ + LOG_ACTIVITY ]"
                                        onClick={() => {
                                            setDialogMode('ACTIVITY');
                                            setInputValue('');
                                        }}
                                    />
                                </div>
                            ) : (
                            <CyberPanel title="KINETIC_OUTPUT" unit="ACT_01">
                                <div style={{ fontSize: '0.7rem', color: 'var(--primary-dim)', marginBottom: '1rem' }}>ENERGY EXPENDITURE LOGGED...</div>
                                <div className="item-table" style={{ minHeight: '100px' }}>
                                    {(activities.length > 0 || isProtocolExecuted) ? (
                                        <>
                                            {isProtocolExecuted && !activities.some(a => a.isProtocol) && (
                                                <div className="item-row">
                                                    <span style={{ flex: 1 }}>PROTOCOL // {activeSplit}</span>
                                                    <span style={{ color: 'var(--warning)' }}>-300 KCAL</span>
                                                    <span className="item-delete" onClick={() => {
                                                        const todayStr = new Date().toLocaleDateString();
                                                        setProtocolBurnOffset(0);
                                                        setIsProtocolExecuted(false);
                                                        localStorage.removeItem(`cyber_protocol_executed_${todayStr}`);
                                                    }}>X</span>
                                                </div>
                                            )}
                                            {activities.map((act, i) => (
                                                <div key={i} className="item-row">
                                                    <span style={{ flex: 1 }}>{act.name}</span>
                                                    <span style={{ color: 'var(--warning)' }}>-{act.kcal} KCAL</span>
                                                    <span className="item-delete" onClick={() => removeActivity(i)}>X</span>
                                                </div>
                                            ))}
                                        </>
                                    ) : <div className="no-data">STATUS: IDLE</div>}
                                </div>
                                <div className="unit-actions" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                        <button type="button" className="terminal-button" style={{ padding: '6px 10px', fontSize: '0.56rem', display: 'inline-flex', alignItems: 'center' }} onClick={() => setShowThemeModal(true)}>
                                            <IconSliders />THEME
                                        </button>
                                        <button type="button" className="terminal-button" style={{ padding: '6px 10px', fontSize: '0.56rem', display: 'inline-flex', alignItems: 'center' }} onClick={() => {
                                            const dump = {};
                                            for (let i = 0; i < localStorage.length; i++) {
                                                const k = localStorage.key(i);
                                                if (k && k.startsWith('cyber_')) dump[k] = localStorage.getItem(k);
                                            }
                                            setBackupText(JSON.stringify(dump, null, 2));
                                            setBackupMsg('');
                                            setShowBackupModal(true);
                                        }}>
                                            <IconSave />BACKUP
                                        </button>
                                    </div>
                                    <TerminalButton
                                        label="[ + LOG_ACTIVITY ]"
                                        onClick={() => {
                                            setDialogMode('ACTIVITY');
                                            setInputValue('');
                                        }}
                                    />
                                </div>
                            </CyberPanel>
                            )}

                            <CyberPanel title="WEEKLY ADHERENCE & DEFICIT" unit="ACT_02">
                                {(() => {
                                    const weekStart = getWeekStartDate(new Date());
                                    const protTarget = 140;
                                    const weekDays = dayNames.map((dayLbl, idx) => {
                                        const d = new Date(weekStart);
                                        d.setDate(d.getDate() + idx);
                                        const dLocale = d.toLocaleDateString();
                                        if (idx === todayIdx) {
                                            return {
                                                dayLbl,
                                                isToday: true,
                                                isFuture: false,
                                                consumed,
                                                target,
                                                burned: burned + protocolBurnOffset,
                                                protein: proteinEst,
                                                hasData: consumed > 0 || burned > 0 || protocolBurnOffset > 0
                                            };
                                        }
                                        const match = historyLogs.find(l => l.date === dLocale);
                                        return {
                                            dayLbl,
                                            isToday: false,
                                            isFuture: idx > todayIdx,
                                            consumed: match ? (match.consumed || 0) : 0,
                                            target: match ? (match.target || target) : target,
                                            burned: match ? (match.burned || 0) : 0,
                                            protein: match ? (match.protein || 0) : 0,
                                            hasData: !!match && (match.consumed > 0 || match.burned > 0)
                                        };
                                    });

                                    const loggedDays = weekDays.filter(d => d.hasData);
                                    const netDiff = loggedDays.reduce((sum, d) => sum + (d.consumed - (d.target + d.burned)), 0);
                                    const estKg = (netDiff / 7700).toFixed(2);
                                    const protHits = loggedDays.filter(d => d.protein >= protTarget).length;
                                    const avgKcal = loggedDays.length > 0 ? Math.round(loggedDays.reduce((s, d) => s + d.consumed, 0) / loggedDays.length) : consumed;
                                    const avgProt = loggedDays.length > 0 ? Math.round(loggedDays.reduce((s, d) => s + d.protein, 0) / loggedDays.length) : proteinEst;

                                    return (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: historyLogs.length > 0 ? '12px' : 0 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 9px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '0.56rem', gap: '8px' }}>
                                                <div>
                                                    <div style={{ color: 'var(--primary-dim)', fontSize: '0.48rem' }}>WEEKLY NET BALANCE</div>
                                                    <div style={{ color: netDiff <= 0 ? (theme === 'GLASS' ? '#34D399' : 'var(--tier-beg)') : (theme === 'GLASS' ? '#FBBF24' : 'var(--warning)'), fontWeight: 'bold', marginTop: '2px' }}>
                                                        {netDiff > 0 ? `+${netDiff}` : netDiff} KCAL ({netDiff > 0 ? `+${estKg}` : estKg} KG)
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ color: 'var(--primary-dim)', fontSize: '0.48rem' }}>PROTEIN ≥ {protTarget}G</div>
                                                    <div style={{ color: theme === 'GLASS' ? '#F87171' : 'var(--accent)', fontWeight: 'bold', marginTop: '2px' }}>
                                                        {protHits}/{Math.max(1, loggedDays.length)} DAYS HIT
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '4px' }}>
                                                {weekDays.map(d => {
                                                    const effBudget = d.target + d.burned;
                                                    const statusColor = !d.hasData
                                                        ? 'var(--svg-outline)'
                                                        : d.consumed <= effBudget * 1.05
                                                            ? 'var(--tier-beg)'
                                                            : d.consumed <= effBudget * 1.15
                                                                ? 'var(--tier-adv)'
                                                                : 'var(--tier-apx)';
                                                    const delta = d.consumed - effBudget;
                                                    const shortVal = !d.hasData
                                                        ? '—'
                                                        : d.consumed >= 1000
                                                            ? `${(d.consumed / 1000).toFixed(1)}k`
                                                            : `${d.consumed}`;
                                                    return (
                                                        <div
                                                            key={d.dayLbl}
                                                            title={d.hasData ? `${d.consumed} / ${effBudget} KCAL (${delta > 0 ? '+' : ''}${delta})` : 'No logs'}
                                                            style={{
                                                                border: `1px solid ${d.isToday ? 'var(--primary)' : 'var(--border)'}`,
                                                                background: d.isToday ? 'var(--surface)' : 'var(--surface-alt)',
                                                                borderRadius: '6px',
                                                                padding: '6px 2px',
                                                                textAlign: 'center',
                                                                opacity: d.isFuture ? 0.5 : 1
                                                            }}
                                                        >
                                                            <div style={{ fontSize: '0.52rem', fontWeight: 'bold', color: 'var(--ink)' }}>{d.dayLbl}</div>
                                                            <div style={{ height: '4px', width: '70%', margin: '5px auto', borderRadius: '2px', background: statusColor }} />
                                                            <div style={{ fontSize: '0.48rem', color: d.hasData ? statusColor : 'var(--primary-dim)', fontWeight: 'bold' }}>{shortVal}</div>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', fontSize: '0.56rem', textAlign: 'center' }}>
                                                <div style={{ border: '1px solid var(--border)', padding: '6px', borderRadius: '4px', background: 'var(--surface-alt)' }}>
                                                    <div style={{ color: 'var(--primary-dim)' }}>AVG KCAL</div>
                                                    <div style={{ color: 'var(--primary)', fontWeight: 'bold', marginTop: '2px' }}>{avgKcal}</div>
                                                </div>
                                                <div style={{ border: '1px solid var(--border)', padding: '6px', borderRadius: '4px', background: 'var(--surface-alt)' }}>
                                                    <div style={{ color: 'var(--primary-dim)' }}>AVG PROT</div>
                                                    <div style={{ color: 'var(--accent)', fontWeight: 'bold', marginTop: '2px' }}>{avgProt}G</div>
                                                </div>
                                                <div style={{ border: '1px solid var(--border)', padding: '6px', borderRadius: '4px', background: 'var(--surface-alt)' }}>
                                                    <div style={{ color: 'var(--primary-dim)' }}>WEIGHT</div>
                                                    <div style={{ color: 'var(--warning)', fontWeight: 'bold', marginTop: '2px' }}>{parseFloat(stats.weight) || 70} KG</div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })()}
                                {historyLogs.length > 0 ? (
                                    <>
                                    {(showAllHistory ? historyLogs : historyLogs.slice(0, 6)).map((log, idx) => (
                                        <div key={idx} style={{
                                            border: '1px solid var(--border)',
                                            padding: '10px',
                                            marginBottom: idx === historyLogs.length - 1 ? 0 : '10px',
                                            background: 'var(--surface-alt)',
                                            borderRadius: '4px'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', fontWeight: 'bold', marginBottom: '6px' }}>
                                                <span style={{ color: 'var(--primary)' }}>&gt; {log.date}</span>
                                                <span style={{ color: log.consumed > log.target ? 'var(--alert)' : 'var(--primary)' }}>
                                                    {log.consumed} / {log.target} KCAL
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.58rem', color: 'var(--primary-dim)' }}>
                                                <span>BURNED: {log.burned ? '-' + log.burned : '0'} KCAL</span>
                                                <span>MACROS: {log.protein}G P | {log.carbs}G C | {log.fats}G F</span>
                                            </div>
                                        </div>
                                    ))}
                                    {historyLogs.length > 6 && (
                                        <div style={{ textAlign: 'center', marginTop: '8px' }}>
                                            <button
                                                type="button"
                                                className="terminal-button"
                                                style={{ padding: '4px 10px', fontSize: '0.52rem' }}
                                                onClick={() => setShowAllHistory(prev => !prev)}
                                            >
                                                {showAllHistory ? '[ SHOW LESS ]' : `[ SHOW ALL (${historyLogs.length}) ]`}
                                            </button>
                                        </div>
                                    )}
                                    </>
                                ) : (
                                    <div className="no-data" style={{ padding: '16px 8px' }}>LOG TODAY TO BUILD YOUR 30-DAY TELEMETRY HISTORY...</div>
                                )}
                            </CyberPanel>
                        </>
                    )}

                    {showThemeModal && (
                        <div className="terminal-overlay">
                            <div className="terminal-dialog">
                                <div className="prompt">&gt; SELECT HARDWARE_THEME MATRIX...</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: '1.2rem 0' }}>
                                    <button
                                        className="terminal-button"
                                        style={{ border: theme === 'GREEN' ? '2px solid var(--primary)' : '1px solid var(--border)' }}
                                        onClick={() => { toggleTheme('GREEN'); setShowThemeModal(false); }}>
                                        [ PHOSPHOR GREEN // ORIGINAL ]
                                    </button>
                                    <button
                                        className="terminal-button"
                                        style={{ border: theme === 'PURPLE' ? '2px solid var(--primary)' : '1px solid var(--border)', color: 'var(--primary)' }}
                                        onClick={() => { toggleTheme('PURPLE'); setShowThemeModal(false); }}>
                                        [ ATOMIC PINK GAME BOY &amp; COBALT PCB ]
                                    </button>
                                    <button
                                        className="terminal-button"
                                        style={{ border: theme === 'BEIGE' ? '2px solid var(--primary)' : '1px solid var(--border)', background: '#E2DDD5', color: '#1A1A1A' }}
                                        onClick={() => { toggleTheme('BEIGE'); setShowThemeModal(false); }}>
                                        [ 80S BEIGE MACINTOSH // ATARI ST ]
                                    </button>
                                    <button
                                        className="terminal-button"
                                        style={{ border: theme === 'GLASS' ? '2px solid #FF2A4B' : '1px solid rgba(255,255,255,0.2)', background: '#14161C', color: '#FFFFFF' }}
                                        onClick={() => { toggleTheme('GLASS'); setShowThemeModal(false); }}>
                                        [ NOTHING GLASS_OS // OBSIDIAN ]
                                    </button>
                                </div>
                                <div className="dialog-actions">
                                    <TerminalButton label="ABORT" onClick={() => setShowThemeModal(false)} />
                                </div>
                            </div>
                        </div>
                    )}

                    {showBackupModal && (
                        <div className="terminal-overlay">
                            <div className="terminal-dialog">
                                <div className="prompt">&gt; DATA_VAULT // EXPORT OR RESTORE JSON</div>
                                <textarea
                                    value={backupText}
                                    onChange={(e) => setBackupText(e.target.value)}
                                    rows={7}
                                    style={{
                                        width: '100%',
                                        boxSizing: 'border-box',
                                        background: 'rgba(0,0,0,0.45)',
                                        color: 'var(--primary)',
                                        border: '1px solid var(--border-bright)',
                                        fontFamily: 'var(--font)',
                                        fontSize: '0.58rem',
                                        padding: '8px',
                                        marginTop: '8px',
                                        borderRadius: '4px'
                                    }}
                                    placeholder="PASTE BACKUP JSON HERE TO RESTORE..."
                                />
                                {backupMsg && (
                                    <div style={{ fontSize: '0.56rem', color: 'var(--warning)', marginTop: '6px' }}>{backupMsg}</div>
                                )}
                                <div className="dialog-actions" style={{ marginTop: '10px', flexWrap: 'wrap', gap: '6px' }}>
                                    <TerminalButton
                                        label="COPY"
                                        onClick={() => {
                                            if (navigator.clipboard && backupText) {
                                                navigator.clipboard.writeText(backupText).then(() => setBackupMsg('COPIED TO CLIPBOARD')).catch(() => {});
                                            }
                                            try {
                                                const blob = new Blob([backupText], { type: 'application/json' });
                                                const url = URL.createObjectURL(blob);
                                                const a = document.createElement('a');
                                                a.href = url;
                                                a.download = 'caloriengine-backup.json';
                                                a.click();
                                                URL.revokeObjectURL(url);
                                                setBackupMsg('BACKUP EXPORTED');
                                            } catch (e) {}
                                        }}
                                    />
                                    <TerminalButton
                                        label="RESTORE"
                                        onClick={() => {
                                            try {
                                                const parsed = JSON.parse(backupText);
                                                if (!parsed || typeof parsed !== 'object') throw new Error('Invalid');
                                                Object.entries(parsed).forEach(([k, v]) => {
                                                    if (k.startsWith('cyber_') && typeof v === 'string') localStorage.setItem(k, v);
                                                });
                                                setBackupMsg('RESTORED — RELOADING...');
                                                setTimeout(() => window.location.reload(), 300);
                                            } catch (e) {
                                                setBackupMsg('ERR: INVALID BACKUP JSON');
                                            }
                                        }}
                                    />
                                    <TerminalButton label="CLOSE" onClick={() => setShowBackupModal(false)} />
                                </div>
                            </div>
                        </div>
                    )}

                    {showOnboarding && (
                        <div className="terminal-overlay">
                            <div className="terminal-dialog">
                                <div className="prompt">&gt; INITIALIZE_ENGINE // QUICK SETUP</div>
                                <div style={{ fontSize: '0.58rem', color: 'var(--primary-dim)', marginBottom: '10px' }}>
                                    CALIBRATE YOUR DAILY METABOLIC TARGET IN 10 SECONDS
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '10px' }}>
                                    <div>
                                        <div style={{ fontSize: '0.52rem', color: 'var(--primary-dim)' }}>WEIGHT (KG)</div>
                                        <input type="number" className="terminal-input" style={{ margin: '4px 0 0', fontSize: '0.8rem', padding: '6px' }} value={onbWeight} onChange={(e) => setOnbWeight(e.target.value)} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.52rem', color: 'var(--primary-dim)' }}>HEIGHT (CM)</div>
                                        <input type="number" className="terminal-input" style={{ margin: '4px 0 0', fontSize: '0.8rem', padding: '6px' }} value={onbHeight} onChange={(e) => setOnbHeight(e.target.value)} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.52rem', color: 'var(--primary-dim)' }}>AGE</div>
                                        <input type="number" className="terminal-input" style={{ margin: '4px 0 0', fontSize: '0.8rem', padding: '6px' }} value={onbAge} onChange={(e) => setOnbAge(e.target.value)} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.52rem', color: 'var(--primary-dim)' }}>GENDER</div>
                                        <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                                            {['M', 'F'].map(g => (
                                                <button key={g} type="button" className={`terminal-button ${onbGender === g ? 'active' : ''}`} style={{ flex: 1, padding: '6px', fontSize: '0.62rem' }} onClick={() => setOnbGender(g)}>{g}</button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ fontSize: '0.52rem', color: 'var(--primary-dim)', marginBottom: '4px' }}>GOAL</div>
                                <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                                    {['CUT', 'MAINTAIN', 'BULK'].map(g => (
                                        <button key={g} type="button" className={`terminal-button ${onbGoal === g ? 'active' : ''}`} style={{ flex: 1, padding: '6px', fontSize: '0.58rem' }} onClick={() => setOnbGoal(g)}>{g}</button>
                                    ))}
                                </div>
                                <div className="dialog-actions">
                                    <TerminalButton label="SKIP" onClick={() => { localStorage.setItem('cyber_onboarded', 'true'); setShowOnboarding(false); }} />
                                    <TerminalButton
                                        label="[ INITIALIZE ]"
                                        onClick={() => {
                                            const nextStats = {
                                                weight: String(parseFloat(onbWeight) || 70),
                                                height: String(parseFloat(onbHeight) || 175),
                                                age: String(parseInt(onbAge, 10) || 25),
                                                gender: onbGender
                                            };
                                            setStats(nextStats);
                                            setGoal(onbGoal);
                                            const bmr = nextStats.gender === 'M'
                                                ? (10 * parseFloat(nextStats.weight)) + (6.25 * parseFloat(nextStats.height)) - (5 * parseInt(nextStats.age, 10)) + 5
                                                : (10 * parseFloat(nextStats.weight)) + (6.25 * parseFloat(nextStats.height)) - (5 * parseInt(nextStats.age, 10)) - 161;
                                            const tdee = Math.round(bmr * 1.45);
                                            const nextTarget = onbGoal === 'CUT' ? Math.max(1200, tdee - 450) : onbGoal === 'BULK' ? tdee + 350 : tdee;
                                            setTarget(nextTarget);
                                            localStorage.setItem('cyber_onboarded', 'true');
                                            setShowOnboarding(false);
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {splitPickerDay !== null && (
                        <div className="terminal-overlay">
                            <div className="terminal-dialog">
                                <div className="prompt">&gt; REASSIGN SPLIT FOR {dayNames[splitPickerDay]}...</div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', margin: '1rem 0' }}>
                                    {['PUSH', 'PULL', 'LEGS', 'UPPER', 'LOWER', 'CARDIO', 'REST'].map(s => (
                                        <button
                                            key={s}
                                            className="terminal-button"
                                            onClick={() => handleUpdateSplit(splitPickerDay, s)}>
                                            [{s}]
                                        </button>
                                    ))}
                                </div>
                                <div style={{ marginTop: '1rem', borderTop: '1px dashed var(--border)', paddingTop: '10px' }}>
                                    <div style={{ fontSize: '0.62rem', color: 'var(--primary-dim)', marginBottom: '6px' }}>OR TYPE CUSTOM DAY NAME:</div>
                                    <input
                                        className="terminal-input"
                                        value={customSplitName}
                                        onChange={(e) => setCustomSplitName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && customSplitName.trim()) {
                                                handleUpdateSplit(splitPickerDay, customSplitName.toUpperCase().trim());
                                            }
                                        }}
                                        placeholder="E.G. ARMS & ABS"
                                        style={{ fontSize: '0.85rem' }}
                                    />
                                </div>
                                <div className="dialog-actions" style={{ marginTop: '1rem' }}>
                                    <TerminalButton label="ABORT" onClick={() => { setSplitPickerDay(null); setCustomSplitName(''); }} />
                                    {customSplitName.trim() && (
                                        <TerminalButton
                                            label="[ SAVE CUSTOM NAME ]"
                                            onClick={() => handleUpdateSplit(splitPickerDay, customSplitName.toUpperCase().trim())}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {dialogMode !== null && (() => {
                        const foodPreview = dialogMode === 'FOOD' ? previewFoodInput(inputValue) : null;
                        const isSheet = dialogMode === 'FOOD';
                        const onSheetStart = (clientY, target) => {
                            if (!isSheet || isOnlineFetching) return;
                            if (target && target.closest && target.closest('input, button')) return;
                            sheetDragStartRef.current = clientY;
                        };
                        const onSheetMove = (clientY) => {
                            if (sheetDragStartRef.current === null) return;
                            const dy = Math.max(0, clientY - sheetDragStartRef.current);
                            setSheetDragY(dy);
                        };
                        const onSheetEnd = () => {
                            if (sheetDragStartRef.current === null) return;
                            sheetDragStartRef.current = null;
                            if (sheetDragY >= 72 && !isOnlineFetching) {
                                triggerHaptic('tick');
                                closeDialog();
                            } else {
                                setSheetDragY(0);
                            }
                        };
                        return (
                        <div
                            className={isSheet ? 'terminal-overlay sheet-overlay' : 'terminal-overlay'}
                            onClick={(e) => { if (isSheet && e.target === e.currentTarget && !isOnlineFetching) { triggerHaptic('tick'); closeDialog(); } }}
                        >
                            <div
                                className="terminal-dialog"
                                style={isSheet ? {
                                    transform: `translateY(${sheetDragY}px)`,
                                    transition: sheetDragStartRef.current !== null ? 'none' : 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)'
                                } : undefined}
                                onTouchStart={(e) => e.touches[0] && onSheetStart(e.touches[0].clientY, e.target)}
                                onTouchMove={(e) => e.touches[0] && onSheetMove(e.touches[0].clientY)}
                                onTouchEnd={onSheetEnd}
                                onPointerDown={(e) => { if (e.pointerType === 'mouse') onSheetStart(e.clientY, e.target); }}
                                onPointerMove={(e) => { if (e.pointerType === 'mouse') onSheetMove(e.clientY); }}
                                onPointerUp={(e) => { if (e.pointerType === 'mouse') onSheetEnd(); }}
                            >
                                {isSheet && <div className="sheet-handle" />}
                                <div className="prompt">
                                    &gt; {
                                        dialogMode === 'METRIC_WGT' ? 'UPDATE WEIGHT (KG):' :
                                        dialogMode === 'METRIC_HGT' ? 'UPDATE HEIGHT (CM):' :
                                        dialogMode === 'METRIC_AGE' ? 'UPDATE AGE:' :
                                        dialogMode === 'METRIC_GEN' ? 'UPDATE GENDER (M/F):' :
                                        dialogMode === 'ACTIVITY' ? 'ENTER ACTIVITY (E.G. 1HR GYM):' :
                                        'LOG_INTAKE // FOOD:'
                                    } <span className="cursor">_</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <input
                                        autoFocus
                                        className="terminal-input"
                                        style={{ flex: 1 }}
                                        value={inputValue}
                                        onChange={(e) => { setInputValue(e.target.value); if (inputError) setInputError(''); }}
                                        onKeyDown={handleModalSubmit}
                                        disabled={isOnlineFetching}
                                        placeholder={
                                            dialogMode === 'METRIC_WGT' ? "E.G. 75" :
                                            dialogMode === 'METRIC_HGT' ? "E.G. 180" :
                                            dialogMode === 'METRIC_AGE' ? "E.G. 26" :
                                            dialogMode === 'METRIC_GEN' ? "E.G. M" :
                                            dialogMode === 'ACTIVITY' ? "E.G. 1HR GYM OR 30MIN RUN" :
                                            "50G OATS, 2 EGGS"
                                        }
                                    />
                                    {(dialogMode === 'FOOD' || dialogMode === 'ACTIVITY') && (
                                        <button
                                            type="button"
                                            className={`terminal-button ${isListening ? 'active' : ''}`}
                                            style={{ padding: '6px 10px', fontSize: '0.72rem' }}
                                            onClick={triggerVoiceInput}
                                            title="Voice-to-Log"
                                        >
                                            {isListening ? '...' : <IconMic />}
                                        </button>
                                    )}
                                </div>
                                {dialogMode === 'FOOD' && foodPreview && foodPreview.matched > 0 && (
                                    <div className="live-preview-pill">
                                        <span>EST: {foodPreview.kcal} KCAL</span>
                                        <span style={{ color: 'var(--primary-dim)' }}>
                                            {foodPreview.p}G P • {foodPreview.c}G C • {foodPreview.f}G F
                                        </span>
                                    </div>
                                )}
                                {dialogMode === 'FOOD' && foodPreview && foodPreview.suggestions.length > 0 && (
                                    <div className="autocomplete-row">
                                        {foodPreview.suggestions.map(sug => (
                                            <button
                                                key={sug}
                                                type="button"
                                                className="autocomplete-chip"
                                                onClick={() => {
                                                    triggerHaptic('tick');
                                                    const parts = inputValue.split(',');
                                                    const last = parts[parts.length - 1] || '';
                                                    const prefixMatch = last.match(/^(\s*\d+(?:\.\d+)?\s*(?:G|GM|GMS|GRAMS|KG|ML|L|BOWLS?|CUPS?|PLATES?|PCS?|PIECES?)?\s*)/i);
                                                    const qtyPrefix = prefixMatch ? prefixMatch[1] : '';
                                                    parts[parts.length - 1] = (parts.length > 1 ? ' ' : '') + qtyPrefix + sug;
                                                    setInputValue(parts.join(','));
                                                }}
                                            >
                                                + {sug}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {dialogMode === 'FOOD' && (
                                    <div style={{ display: 'flex', gap: '6px', marginTop: '10px', flexWrap: 'wrap' }}>
                                        {[
                                            { id: 'UNIT_01', short: 'BRK' },
                                            { id: 'UNIT_02', short: 'LUN' },
                                            { id: 'UNIT_03', short: 'SNK' },
                                            { id: 'UNIT_04', short: 'DIN' }
                                        ].map(slot => {
                                            const currentSlot = activeUnitId || getDefaultMealUnit();
                                            const isSlotActive = currentSlot === slot.id;
                                            return (
                                                <button
                                                    key={slot.id}
                                                    type="button"
                                                    className={`terminal-button ${isSlotActive ? 'active' : ''}`}
                                                    style={{ padding: '4px 8px', fontSize: '0.58rem' }}
                                                    onClick={() => setActiveUnitId(slot.id)}
                                                >
                                                    [{slot.short}]
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                                {inputError && (
                                    <div style={{ fontSize: '0.62rem', color: 'var(--alert)', marginTop: '8px', fontWeight: 'bold' }}>
                                        {inputError}
                                    </div>
                                )}
                                {isOnlineFetching && (
                                    <div style={{ fontSize: '0.6rem', color: 'var(--warning)', marginTop: '8px', letterSpacing: '1px' }}>
                                        [ FETCHING LIVE ONLINE NUTRITIONAL TELEMETRY... ]
                                    </div>
                                )}
                                <div className="dialog-actions">
                                    <TerminalButton label="ABORT" onClick={() => { setDialogMode(null); setInputValue(''); setInputError(''); }} disabled={isOnlineFetching} />
                                    <TerminalButton
                                        label={
                                            isOnlineFetching ? "[ SEARCHING... ]" :
                                            dialogMode === 'ACTIVITY' ? "[ LOG ACTIVITY ]" :
                                            dialogMode.startsWith('METRIC_') ? "[ UPDATE ]" :
                                            "[ LOG INTAKE ]"
                                        }
                                        onClick={submitDialogForm}
                                        disabled={isOnlineFetching}
                                    />
                                </div>
                            </div>
                        </div>
                        );
                    })()}

                    {addExModalOpen && (
                        <div className="terminal-overlay">
                            <div className="terminal-dialog">
                                <div className="prompt">&gt; ADD MOVEMENT TO {activeSplit}...</div>
                                <input
                                    autoFocus
                                    className="terminal-input"
                                    value={addExName}
                                    onChange={(e) => setAddExName(e.target.value)}
                                    placeholder="E.G. INCLINE DB CURL"
                                    style={{ marginBottom: '12px' }}
                                />
                                <input
                                    className="terminal-input"
                                    value={addExSetsReps}
                                    onChange={(e) => setAddExSetsReps(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddExercise(); }}
                                    placeholder="E.G. 3 SETS x 10 REPS"
                                />
                                <div className="dialog-actions">
                                    <TerminalButton label="ABORT" onClick={() => setAddExModalOpen(false)} />
                                    <TerminalButton label="[ + ADD MOVEMENT ]" onClick={handleAddExercise} />
                                </div>
                            </div>
                        </div>
                    )}

                    {prModalEx && (
                        <div className="terminal-overlay">
                            <div className="terminal-dialog">
                                <div className="prompt">&gt; TOP-SET PR // {prModalEx.name}</div>
                                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '0.56rem', color: 'var(--primary-dim)' }}>WEIGHT (KG)</div>
                                        <input
                                            autoFocus
                                            className="terminal-input"
                                            value={prWeightInput}
                                            onChange={(e) => setPrWeightInput(e.target.value)}
                                            placeholder="E.G. 80"
                                        />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '0.56rem', color: 'var(--primary-dim)' }}>REPS</div>
                                        <input
                                            className="terminal-input"
                                            value={prRepsInput}
                                            onChange={(e) => setPrRepsInput(e.target.value)}
                                            onKeyDown={(e) => { if (e.key === 'Enter') handleSavePr(); }}
                                            placeholder="E.G. 8"
                                        />
                                    </div>
                                </div>
                                <div className="dialog-actions">
                                    <TerminalButton label="ABORT" onClick={() => setPrModalEx(null)} />
                                    <TerminalButton label="[ SAVE PR ]" onClick={handleSavePr} />
                                </div>
                            </div>
                        </div>
                    )}

                    {undoToast && (
                        <div className="undo-toast">
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                REMOVED: {undoToast.item.name} ({undoToast.item.kcal} KCAL)
                            </span>
                            <button
                                type="button"
                                className="terminal-button"
                                style={{ padding: '4px 10px', fontSize: '0.58rem', flexShrink: 0 }}
                                onClick={restoreUndoItem}
                            >
                                [ UNDO ]
                            </button>
                        </div>
                    )}

                    <div className="bottom-dock">
                        <button className={`terminal-button ${currentPage === 'PROTOCOL' ? 'active' : ''}`} onClick={() => changePage('PROTOCOL')}>
                            {currentPage === 'PROTOCOL' ? '● HUB' : 'HUB'}
                        </button>
                        <button className={`terminal-button ${currentPage === 'NUTRITION' ? 'active' : ''}`} onClick={() => changePage('NUTRITION')}>
                            {currentPage === 'NUTRITION' ? '● CORE' : 'CORE'}
                        </button>
                        <button className={`terminal-button ${currentPage === 'ACTIVITY' ? 'active' : ''}`} onClick={() => changePage('ACTIVITY')}>
                            {currentPage === 'ACTIVITY' ? '● ACT' : 'ACT'}
                        </button>
                    </div>
                </div>
            );
        }

        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(React.createElement(App, null));
