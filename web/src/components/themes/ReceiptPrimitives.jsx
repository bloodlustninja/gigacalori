import React from 'react';
import { motion } from 'motion/react';
import { androidBridge } from '../../engine/nutritionEngine';

/**
 * Konbini Countertop Mat & POS Printer Shell Backdrop (RECEIPT)
 */
export const ReceiptBackdrop = () => (
  <div
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    style={{
      background: 'linear-gradient(180deg, #cbc5bb 0%, #dad5cc 45%, #c4beb4 100%)'
    }}
  >
    <div
      className="absolute inset-0 opacity-25"
      style={{
        backgroundImage: 'radial-gradient(rgba(24,24,27,0.12) 1px, transparent 1px)',
        backgroundSize: '14px 14px'
      }}
    />
  </div>
);

/**
 * Extruded Dark POS Printer Paper Slot Lip & Thermal Receipt Summary Slip (RECEIPT Hero)
 */
export const ReceiptSlipHero = ({
  remaining,
  consumed,
  burned,
  target,
  goal,
  ratio,
  isOver,
  AnimatedNumber
}) => {
  const pct = Math.min(100, Math.round((ratio || 0) * 100));
  const barSegs = 20;
  const filledSegs = Math.max(1, Math.round((Math.min(1, ratio || 0)) * barSegs));
  const barWidths = [3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3];

  return (
    <div className="relative flex flex-col">
      {/* POS Thermal Printer Feeder Slot Bar */}
      <div
        className="mx-1 h-4 rounded-t-[6px] flex items-center justify-between px-3"
        style={{
          background: 'linear-gradient(180deg, #27272a 0%, #09090b 100%)',
          boxShadow: '0 4px 10px rgba(0,0,0,0.4)'
        }}
      >
        <span className="h-1 w-24 rounded-full bg-zinc-700" />
        <span className="font-mono-tech text-[8px] font-bold tracking-widest text-emerald-400">
          TEC-POS // FEED
        </span>
      </div>

      {/* Thermal Paper Slip Header & Totals */}
      <div
        className="bg-[#faf9f5] px-4 pt-3.5 pb-3 text-[#18181b] font-mono-tech relative"
        style={{
          boxShadow: '0 10px 24px rgba(0,0,0,0.16)',
          borderLeft: '1px solid rgba(24,24,27,0.12)',
          borderRight: '1px solid rgba(24,24,27,0.12)'
        }}
      >
        <div className="flex items-start justify-between gap-2 border-b border-dashed border-zinc-400 pb-2.5">
          <div>
            <div className="text-[11px] font-bold tracking-tight uppercase">
              *** GIGACALORI MART ***
            </div>
            <div className="text-[10px] text-zinc-500">
              STORE #077 · REG 01 · TOKYO-IN
            </div>
          </div>

          {/* Bold Red Vermilion Japanese Hanko Ink Stamp */}
          <motion.div
            initial={{ scale: 1.25, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 0.92 }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            className="-rotate-6 shrink-0 rounded-[4px] border-2 border-[#dc2626] px-2 py-0.5 text-center leading-tight text-[#dc2626]"
          >
            <div className="text-[7px] font-bold tracking-widest opacity-80">領収印</div>
            <div className="text-[10px] font-extrabold uppercase tracking-widest">{goal}</div>
          </motion.div>
        </div>

        {/* Itemized Dotted Leader Balance Rows */}
        <div className="mt-2.5 flex flex-col gap-1 text-[11px]">
          <div className="flex justify-between">
            <span className="text-zinc-600">DAILY BUDGET CAP ......</span>
            <span className="font-bold">{target} kcal</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-600">INTAKE LOGGED .........</span>
            <span className="font-bold">+{consumed} kcal</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-600">ACTIVITY BURN .........</span>
            <span className="font-bold text-[#c2410c]">-{burned} kcal</span>
          </div>
        </div>

        <div className="my-2.5 border-y-2 border-dashed border-zinc-800 py-2 flex items-baseline justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider">
            {isOver ? 'OVERAGE DUE' : 'BALANCE REMAIN'}
          </span>
          <div className="flex items-baseline gap-1">
            <AnimatedNumber
              value={Math.abs(remaining)}
              className="text-[34px] font-extrabold leading-none tracking-tight text-[#18181b]"
            />
            <span className="text-xs font-bold" style={{ color: isOver ? '#dc2626' : '#15803d' }}>
              {isOver ? 'OVER' : 'kcal'}
            </span>
          </div>
        </div>

        {/* Thermal Halftone Progress String & Barcode */}
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <div className="flex flex-1 items-center gap-[2px]">
            {Array.from({ length: barSegs }).map((_, i) => (
              <span
                key={i}
                className="h-2.5 flex-1"
                style={{
                  background: i < filledSegs ? (isOver ? '#dc2626' : '#18181b') : '#e4e4e7'
                }}
              />
            ))}
          </div>
          <span className="text-[10px] font-bold text-zinc-700">{pct}%</span>
        </div>

        <div className="mt-2.5 flex items-center justify-center gap-[2px] h-5 opacity-85">
          {barWidths.map((w, idx) => (
            <span key={idx} className="h-full bg-[#18181b]" style={{ width: `${w}px` }} />
          ))}
        </div>
        <div className="mt-0.5 text-center text-[8px] font-bold tracking-[0.28em] text-zinc-500">
          4 90{String(target).padStart(4, '0')} {String(Math.max(0, Math.round(remaining))).padStart(5, '0')}
        </div>
      </div>
    </div>
  );
};

/**
 * Printed Thermal Slip Nutrient Table Rows (RECEIPT Macros - zero card boxes!)
 */
export const ReceiptMacroTable = ({ macroCards, AnimatedNumber }) => (
  <div
    className="bg-[#faf9f5] px-4 py-2.5 text-[#18181b] font-mono-tech"
    style={{
      borderTop: '1px dashed #a1a1aa',
      borderBottom: '1px dashed #a1a1aa',
      borderLeft: '1px solid rgba(24,24,27,0.12)',
      borderRight: '1px solid rgba(24,24,27,0.12)'
    }}
  >
    <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase text-zinc-500">
      <span>MACRO SUB-RECEIPT</span>
      <span>ACTUAL / CAP</span>
    </div>
    <div className="flex flex-col gap-1.5">
      {macroCards.map((m) => {
        const pct = m.goal > 0 ? Math.min(100, Math.round((m.grams / m.goal) * 100)) : 0;
        const blocks = 10;
        const lit = Math.round((pct / 100) * blocks);
        return (
          <div key={m.label} className="flex items-center justify-between gap-2 text-[11px]">
            <span className="w-16 font-bold uppercase">{m.label.slice(0, 4)}</span>
            <div className="flex flex-1 gap-[2px]">
              {Array.from({ length: blocks }).map((_, idx) => (
                <span
                  key={idx}
                  className="h-2 flex-1"
                  style={{ background: idx < lit ? '#18181b' : '#e4e4e7' }}
                />
              ))}
            </div>
            <span className="w-24 text-right font-bold">
              <AnimatedNumber value={m.grams} suffix="g" />/{m.goal}g
            </span>
          </div>
        );
      })}
    </div>
  </div>
);

/**
 * Pullable Serrated Sawtooth Thermal Paper Tear-Off Edge (RECEIPT Bottom Tear Physics)
 */
export const ReceiptSerratedTear = () => (
  <motion.div
    drag="y"
    dragConstraints={{ top: 0, bottom: 38 }}
    dragElastic={0.4}
    onDragEnd={() => androidBridge.haptic('tick')}
    className="relative mb-2 cursor-grab active:cursor-grabbing select-none"
    style={{ filter: 'drop-shadow(0 5px 5px rgba(0,0,0,0.22))' }}
  >
    <div
      className="bg-[#faf9f5] px-4 pt-3 pb-2 text-center font-mono-tech"
      style={{
        borderLeft: '1px solid rgba(24,24,27,0.12)',
        borderRight: '1px solid rgba(24,24,27,0.12)'
      }}
    >
      <div className="border-t border-dashed border-zinc-400 pt-2 text-[10px] font-bold tracking-widest text-zinc-500">
        *** THANK YOU · PULL DOWN TO TEAR ***
      </div>
    </div>
    <svg className="w-full h-3.5 block" preserveAspectRatio="none" viewBox="0 0 240 14">
      <polygon
        points="0,0 10,14 20,0 30,14 40,0 50,14 60,0 70,14 80,0 90,14 100,0 110,14 120,0 130,14 140,0 150,14 160,0 170,14 180,0 190,14 200,0 210,14 220,0 230,14 240,0"
        fill="#faf9f5"
      />
    </svg>
  </motion.div>
);

/**
 * Punched Cash-Register Tape Navigation Dock (RECEIPT)
 */
export const ReceiptPunchDockNav = ({ tabs, activePage, onSelect }) => (
  <nav
    className="fixed left-1/2 z-30 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[360px] select-none"
    style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
  >
    <div
      className="grid grid-cols-3 divide-x divide-dashed divide-zinc-400 rounded-[4px] bg-[#faf9f5] font-mono-tech"
      style={{
        border: '2px solid #18181b',
        boxShadow: '3px 3px 0 #18181b'
      }}
    >
      {tabs.map((tab, i) => {
        const Icon = tab.icon;
        const active = activePage === tab.id;
        return (
          <motion.button
            key={tab.id}
            type="button"
            whileTap={{ y: 1.5 }}
            onClick={() => {
              androidBridge.haptic('tick');
              onSelect(tab.id);
            }}
            className="flex h-11 items-center justify-center gap-1.5 text-[11px] font-bold uppercase cursor-pointer"
            style={{
              background: active ? '#18181b' : '#faf9f5',
              color: active ? '#faf9f5' : '#52525b'
            }}
          >
            <Icon className="h-3.5 w-3.5" style={{ color: active ? '#ef4444' : undefined }} />
            <span>{`${i + 1}.${tab.label}`}</span>
          </motion.button>
        );
      })}
    </div>
  </nav>
);
