import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { computeTargetCalories } from '../engine/nutritionEngine';
import { FerrofluidButton, FerrofluidSlider, FerrofluidToggle } from './FerrofluidPrimitives';

export const OnboardingWizard = ({ onComplete }) => {
  const [weight, setWeight] = useState(72);
  const [height, setHeight] = useState(176);
  const [age, setAge] = useState(24);
  const [gender, setGender] = useState('M');
  const [goal, setGoal] = useState('MAINTAIN');

  const previewTarget = computeTargetCalories({ weight, height, age, gender }, goal);

  const handleFinish = (e) => {
    e.preventDefault();
    onComplete({ weight, height, age, gender }, goal);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-2xl"
      style={{ background: 'rgba(7, 9, 16, 0.72)' }}
    >
      <motion.form
        onSubmit={handleFinish}
        initial={{ y: 20, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="liquid-glass-elevated w-full max-w-md rounded-[32px] p-6 flex flex-col gap-4"
      >
        <div>
          <span className="text-[11px] font-mono-tech font-semibold uppercase" style={{ color: 'var(--accent)' }}>
            Initial Calibration
          </span>
          <div className="text-2xl font-extrabold tracking-tight mt-0.5">GigaCalori</div>
        </div>

        <FerrofluidSlider min={40} max={160} step={1} value={weight} onChange={setWeight} label="Weight" unit=" kg" />
        <FerrofluidSlider min={130} max={220} step={1} value={height} onChange={setHeight} label="Height" unit=" cm" />
        <FerrofluidSlider min={14} max={85} step={1} value={age} onChange={setAge} label="Age" unit=" yrs" />

        <FerrofluidToggle
          layoutId="onb-sex"
          value={gender}
          onChange={setGender}
          options={[
            { label: 'Male', value: 'M' },
            { label: 'Female', value: 'F' }
          ]}
        />

        <FerrofluidToggle
          layoutId="onb-goal"
          value={goal}
          onChange={setGoal}
          options={[
            { label: 'Cut', value: 'CUT' },
            { label: 'Maintain', value: 'MAINTAIN' },
            { label: 'Bulk', value: 'BULK' }
          ]}
        />

        <div className="flex items-center justify-between rounded-2xl px-4 py-3 font-mono-tech" style={{ background: 'var(--pill-bg)' }}>
          <span className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>Daily Target</span>
          <span className="text-lg font-bold" style={{ color: 'var(--accent)' }}>{previewTarget.toLocaleString()} kcal</span>
        </div>

        <FerrofluidButton type="submit" className="w-full py-3">
          Initialize Engine
          <ArrowRight className="h-4 w-4" />
        </FerrofluidButton>
      </motion.form>
    </motion.div>
  );
};
