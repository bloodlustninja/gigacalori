import React from 'react';
import { motion } from 'motion/react';
import { Flame, Compass, LineChart } from 'lucide-react';
import printerHeadImg from '../../assets/themes/receipt/konbini_printer_head.webp';
import konbiniCounterImg from '../../assets/themes/receipt/konbini_counter.webp';
import hankoStampImg from '../../assets/themes/receipt/hanko_stamp.webp';

/**
 * 1. ReceiptBackdrop — Warm Japanese Hinoki Cypress Store Counter Surface
 */
export function ReceiptBackdrop() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0">
      {/* Real Pale Hinoki Wood Countertop */}
      <img
        src={konbiniCounterImg}
        alt=""
        loading="eager"
        decoding="sync"
        className="absolute inset-0 w-full h-full object-cover opacity-[0.86]"
      />
      {/* Overhead 2AM konbini store ambient gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 95% 75% at 50% 25%, rgba(255, 252, 244, 0.22) 0%, rgba(168, 152, 128, 0.28) 70%, rgba(92, 80, 64, 0.42) 100%)',
        }}
      />
    </div>
  );
}

/**
 * Sharp Vector NW-7 / JAN-13 Thermal POS Barcode
 */
function ThermalBarcode() {
  const widths = [3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 1, 2, 1, 2, 3, 1, 1, 2, 1, 3];
  let x = 2;
  const bars = widths.map((w, i) => {
    const isBlack = i % 2 === 0;
    const rect = isBlack ? <rect key={i} x={x} y={0} width={w * 2.1} height={28} fill="#18181b" /> : null;
    x += w * 2.1;
    return rect;
  });

  return (
    <div className="flex flex-col items-center pt-2 pb-1">
      <svg viewBox={`0 0 ${Math.ceil(x + 2)} 28`} className="w-[216px] h-[26px]">
        {bars}
      </svg>
      <div className="text-[9px] font-mono-tech tracking-[0.28em] text-zinc-700 mt-1">
        49 01234 56789 2
      </div>
    </div>
  );
}

/**
 * 2. ReceiptSlipHero — Physical Thermal POS Dispenser Bezel + Emerging Live Receipt Roll + Vermilion Hanko Stamp
 */
export function ReceiptSlipHero({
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
  const pts = Math.max(12, Math.round(consumed * 0.03));

  return (
    <div className="relative mx-auto w-full max-w-[392px] select-none">
      {/* Real Photographed Dark Slate POS Dispenser Bezel & Serrated Metallic Cutter Blade */}
      <div className="relative z-20 mx-auto w-[96%] max-w-[376px] -mb-[14px]">
        <img
          src={printerHeadImg}
          alt="Konbini Thermal POS Printer Dispenser"
          loading="eager"
          decoding="sync"
          className="w-full h-auto block drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)] pointer-events-none"
        />
      </div>

      {/* Continuous 58mm Thermal Paper Roll Emerging Directly Under Serrated Teeth */}
      <div
        className="relative z-10 mx-auto w-[88%] max-w-[345px] px-4 pt-6 pb-4 text-[#18181b]"
        style={{
          background: 'linear-gradient(180deg, #e5e0d4 0%, #f9f7f1 18px, #faf8f2 100%)',
          boxShadow:
            '0 18px 28px -12px rgba(45, 36, 24, 0.45), inset 0 14px 16px -10px rgba(0, 0, 0, 0.48)',
          fontFamily: "'Courier Prime', 'JetBrains Mono', monospace",
        }}
      >
        {/* Genuine Vermilion Red Japanese Hanko Stamp Seal */}
        <motion.img
          src={hankoStampImg}
          alt="Verified Hanko Seal"
          loading="eager"
          decoding="sync"
          initial={{ scale: 1.15, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 0.88 }}
          transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          className="absolute right-3 top-6 w-[56px] h-[56px] object-contain pointer-events-none -rotate-[8deg] mix-blend-multiply"
        />

        {/* Convenience Store Header */}
        <div className="text-center border-b border-dashed border-zinc-400 pb-2.5">
          <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-zinc-900">
            GIGA-MART 24H · 渋谷駅南口店
          </div>
          <div className="text-[9px] text-zinc-600 mt-0.5 tracking-wider">
            POS #04 · STAFF 802 · {goal} PLAN
          </div>
        </div>

        {/* Hero Thermal Register Printout */}
        <div className="py-3 text-center border-b border-dashed border-zinc-400">
          <div className="text-[10px] font-bold tracking-[0.22em] text-zinc-600 uppercase">
            {isOver ? '※ OVERAGE DUE / 超過' : 'REMAINING BALANCE / 残高'}
          </div>
          <div
            className="text-[44px] leading-none font-bold tracking-tight mt-1"
            style={{ color: isOver ? '#dc2626' : '#111827' }}
          >
            <NumComp value={Math.abs(remaining)} />
            <span className="text-[14px] font-bold ml-1 text-zinc-600">kcal</span>
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[10px] text-zinc-700 px-1">
            <span>TARGET {target}</span>
            <span>*LOGGED {consumed}</span>
            <span>-BURN {burned}</span>
          </div>
        </div>

        {/* Thermal Utilization Strip + JAN Barcode */}
        <div className="pt-2.5">
          <div className="flex items-center justify-between text-[9px] font-bold text-zinc-700 mb-1">
            <span>METER [{Math.round(ratio * 100)}%]</span>
            <span className="text-red-700">※ 軽減税率対象 GIGA +{pts}P</span>
          </div>
          <div className="w-full h-2 border border-zinc-800 p-[1px] bg-white">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, Math.round(ratio * 100))}%` }}
              transition={{ type: 'spring', stiffness: 130, damping: 20 }}
              className="h-full"
              style={{ background: isOver ? '#dc2626' : '#18181b' }}
            />
          </div>
          <ThermalBarcode />
        </div>
      </div>
    </div>
  );
}

/**
 * 3. ReceiptMacroTable — Dotted POS Macro Sub-Receipt Continuation
 */
export function ReceiptMacroTable({ macroCards, AnimatedNumber }) {
  const NumComp = AnimatedNumber || (({ value }) => <span>{Math.round(value)}</span>);

  return (
    <div
      className="relative z-10 mx-auto w-[88%] max-w-[345px] px-4 py-3 text-[#18181b] border-t border-dashed border-zinc-400"
      style={{
        background: '#faf8f2',
        boxShadow: '0 14px 24px -14px rgba(45, 36, 24, 0.35)',
        fontFamily: "'Courier Prime', 'JetBrains Mono', monospace",
      }}
    >
      <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-zinc-600 mb-2 flex justify-between">
        <span>* MACRO SUMMARY / 栄養内訳</span>
        <span>QTY / GOAL</span>
      </div>

      <div className="flex flex-col gap-2">
        {macroCards.map((m) => {
          const grams = Number(m.grams ?? m.val ?? 0);
          const goal = Math.max(1, Number(m.goal ?? m.target ?? 100));
          const pct = Math.min(100, Math.max(4, Math.round((grams / goal) * 100)));
          return (
            <div key={m.label}>
              <div className="flex items-baseline justify-between text-[11px] font-bold">
                <span className="uppercase">* {m.label}</span>
                <span className="flex-1 mx-1.5 border-b border-dotted border-zinc-400" />
                <span>
                  <NumComp value={grams} />g / {goal}g
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full bg-zinc-200 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  className="h-full bg-zinc-900"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 4. ReceiptSerratedTear — Zigzag Perforated Thermal Paper Bottom Edge
 */
export function ReceiptSerratedTear() {
  return (
    <div className="relative z-10 mx-auto w-[88%] max-w-[345px] -mt-[1px] pb-2 select-none">
      <svg viewBox="0 0 320 14" preserveAspectRatio="none" className="w-full h-[14px] block drop-shadow-[0_6px_6px_rgba(60,45,30,0.28)]">
        <path
          d="M0 0 L320 0 L320 12 L310 3 L300 12 L290 3 L280 12 L270 3 L260 12 L250 3 L240 12 L230 3 L220 12 L210 3 L200 12 L190 3 L180 12 L170 3 L160 12 L150 3 L140 12 L130 3 L120 12 L110 3 L100 12 L90 3 L80 12 L70 3 L60 12 L50 3 L40 12 L30 3 L20 12 L10 3 L0 12 Z"
          fill="#faf8f2"
        />
      </svg>
    </div>
  );
}

/**
 * 5. ReceiptForgeShiftSlip — Convenience Store Shift Tally Header for ForgeView
 */
export function ReceiptForgeShiftSlip({ burned = 0, completedCount = 0, totalCount = 0, activeSplit = 'PUSH' }) {
  return (
    <div className="relative mx-auto w-full mb-1 select-none">
      <div
        className="relative overflow-hidden mx-auto w-full border border-zinc-300 px-4 py-3 text-[#18181b]"
        style={{
          background: '#faf8f2',
          boxShadow: '0 8px 20px rgba(60, 45, 30, 0.18)',
          fontFamily: "'Courier Prime', monospace",
        }}
      >
        <img
          src={hankoStampImg}
          alt=""
          loading="eager"
          decoding="sync"
          className="absolute right-3 top-2.5 w-11 h-11 object-contain opacity-85 -rotate-12 mix-blend-multiply pointer-events-none"
        />
        <div className="text-[9px] font-bold tracking-[0.2em] uppercase text-red-700">
          * SHIFT TALLY / {activeSplit} 点検 *
        </div>
        <div className="text-[16px] font-bold tracking-tight mt-0.5">
          Burn &amp; Exercise Register
        </div>
        <div className="mt-1.5 pt-1.5 border-t border-dashed border-zinc-400 flex items-center justify-between text-[11px] font-bold">
          <span>BURN TOTAL: {burned > 0 ? `-${burned}` : '0'} kcal</span>
          <span>DONE: {completedCount}/{totalCount}</span>
        </div>
      </div>
      <svg viewBox="0 0 320 10" preserveAspectRatio="none" className="w-full h-[10px] block -mt-[1px] drop-shadow-[0_4px_4px_rgba(60,45,30,0.22)]">
        <path d="M0 0 L320 0 L320 9 L312 2 L304 9 L296 2 L288 9 L280 2 L272 9 L264 2 L256 9 L248 2 L240 9 L232 2 L224 9 L216 2 L208 9 L200 2 L192 9 L184 2 L176 9 L168 2 L160 9 L152 2 L144 9 L136 2 L128 9 L120 2 L112 9 L104 2 L96 9 L88 2 L80 9 L72 2 L64 9 L56 2 L48 9 L40 2 L32 9 L24 2 L16 9 L8 2 L0 9 Z" fill="#faf8f2" />
      </svg>
    </div>
  );
}

/**
 * 6. ReceiptPulseStatement — Thermal Audit Statement Banner for PulseView
 */
export function ReceiptPulseStatement({ avgIntake, streak }) {
  return (
    <div className="relative mx-auto w-full mb-1 select-none">
      <div
        className="relative overflow-hidden mx-auto w-full border border-zinc-300 px-4 py-3 text-[#18181b]"
        style={{
          background: '#faf8f2',
          boxShadow: '0 8px 20px rgba(60, 45, 30, 0.18)',
          fontFamily: "'Courier Prime', monospace",
        }}
      >
        <img
          src={hankoStampImg}
          alt=""
          loading="eager"
          decoding="sync"
          className="absolute right-3 top-2.5 w-11 h-11 object-contain opacity-85 rotate-6 mix-blend-multiply pointer-events-none"
        />
        <div className="text-[9px] font-bold tracking-[0.2em] uppercase text-red-700">
          * MONTHLY AUDIT / 月次レポート *
        </div>
        <div className="text-[16px] font-bold tracking-tight mt-0.5">
          30-Day Konbini Statement
        </div>
        <div className="mt-1.5 pt-1.5 border-t border-dashed border-zinc-400 flex items-center justify-between text-[11px] font-bold">
          <span>AVG: {avgIntake} kcal/day</span>
          <span>STREAK: {streak} SLIPS</span>
        </div>
      </div>
      <svg viewBox="0 0 320 10" preserveAspectRatio="none" className="w-full h-[10px] block -mt-[1px] drop-shadow-[0_4px_4px_rgba(60,45,30,0.22)]">
        <path d="M0 0 L320 0 L320 9 L312 2 L304 9 L296 2 L288 9 L280 2 L272 9 L264 2 L256 9 L248 2 L240 9 L232 2 L224 9 L216 2 L208 9 L200 2 L192 9 L184 2 L176 9 L168 2 L160 9 L152 2 L144 9 L136 2 L128 9 L120 2 L112 9 L104 2 L96 9 L88 2 L80 9 L72 2 L64 9 L56 2 L48 9 L40 2 L32 9 L24 2 L16 9 L8 2 L0 9 Z" fill="#faf8f2" />
      </svg>
    </div>
  );
}

/**
 * 7. ReceiptPunchDockNav — Dark Slate Konbini Cash Register Keypad Dock
 */
export function ReceiptPunchDockNav({ tabs, activePage, onSelect }) {
  const numMap = { NUTRITION: '[01] ORDER', ACTIVITY: '[02] TASKS', TELEMETRY: '[03] AUDIT' };

  return (
    <nav
      className="fixed left-1/2 z-30 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[366px] select-none"
      style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div
        className="relative w-full rounded-[12px] border p-1.5"
        style={{
          background: 'linear-gradient(180deg, rgba(39,39,42,0.96) 0%, rgba(20,20,23,0.98) 100%)',
          borderColor: '#3f3f46',
          boxShadow: '0 16px 32px rgba(24,24,27,0.48), inset 0 1px 0 rgba(255,255,255,0.14)',
          fontFamily: "'Courier Prime', monospace",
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
                className="relative flex items-center justify-center gap-1.5 py-2.5 rounded-[8px] text-[10px] font-bold tracking-[0.1em] uppercase transition-colors cursor-pointer"
                style={{
                  color: isActive ? '#ffffff' : '#d4d4d8',
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="receipt-pos-key"
                    transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                    className="absolute inset-0 rounded-[8px]"
                    style={{
                      background: 'linear-gradient(180deg, #dc2626 0%, #b91c1c 100%)',
                      boxShadow: '0 2px 10px rgba(220,38,38,0.45), inset 0 1px 0 rgba(255,255,255,0.28)',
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
