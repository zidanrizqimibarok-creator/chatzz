import React, { useEffect, useState } from 'react';
import { LumoLogo } from './LumoLogo';

interface Props {
  onComplete: () => void;
  onUserInteraction?: () => void;
  statusText?: string;
}

const BOOT_STEPS = [
  'Menyiapkan ruang obrolan...',
  'Memverifikasi brankas lokal...',
  'Menyinkronkan koneksi...',
  'Siap digunakan',
];

export const BootScreen: React.FC<Props> = ({ onComplete, onUserInteraction }) => {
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
            setTimeout(onComplete, 240);
          }, 100);
          return 100;
        }

        const calculatedIndex = Math.min(
          Math.floor((next / 100) * BOOT_STEPS.length),
          BOOT_STEPS.length - 1
        );
        setStepIndex(calculatedIndex);
        return next;
      });
    }, 85);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div
      onClick={() => onUserInteraction?.()}
      className={`fixed inset-0 w-full h-full z-50 flex flex-col items-center justify-center p-6 sm:p-8 lumo-overlay-bg transition-opacity duration-300 select-none ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="jelly-glass rounded-[36px] px-10 py-9 flex flex-col items-center max-w-xs w-full">
        <LumoLogo size="xl" className="mb-4 sticker-anim-spring" />

        <h1 className="text-2xl font-extrabold tracking-tight">Lumo</h1>
        <p className="text-xs opacity-60 mt-0.5 mb-7 font-semibold">by Lynq</p>

        <div className="w-44 h-2 bg-slate-400/20 rounded-full overflow-hidden mb-3 shadow-inner">
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #38bdf8, #0284c7)',
            }}
          />
        </div>

        <span className="text-xs opacity-70 font-medium text-center">
          {BOOT_STEPS[stepIndex]}
        </span>
      </div>
    </div>
  );
};
