import React, { useEffect, useState } from 'react';
import { LumoLogo } from './LumoLogo';

interface Props {
  onComplete: () => void;
  statusText?: string;
}

const BOOT_STEPS = [
  'Menyiapkan ruang obrolan...',
  'Memuat brankas lokal...',
  'Menyinkronkan kontak...',
  'Siap terhubung',
];

export const BootScreen: React.FC<Props> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 25;
        if (next >= 100) {
          clearInterval(interval);
          setStepIndex(BOOT_STEPS.length - 1);
          setTimeout(() => {
            setIsFading(true);
            setTimeout(onComplete, 380);
          }, 160);
          return 100;
        }

        const calculatedIndex = Math.min(
          Math.floor((next / 100) * BOOT_STEPS.length),
          BOOT_STEPS.length - 1
        );
        setStepIndex(calculatedIndex);
        return next;
      });
    }, 110);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div
      className={`absolute inset-0 bg-slate-950 z-50 flex flex-col items-center justify-center p-8 text-white transition-opacity duration-300 select-none ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <LumoLogo size="xl" className="mb-5 shadow-2xl ring-1 ring-white/15" />

      <h1 className="text-2xl font-extrabold tracking-tight text-white">Lumo</h1>
      <p className="text-xs text-slate-400 mt-0.5 mb-7 font-medium">by Lynq</p>

      <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-sky-400 rounded-full transition-all duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>

      <span className="text-xs text-slate-400 font-medium">{BOOT_STEPS[stepIndex]}</span>
    </div>
  );
};
