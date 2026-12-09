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
            setTimeout(onComplete, 260);
          }, 110);
          return 100;
        }

        const calculatedIndex = Math.min(
          Math.floor((next / 100) * BOOT_STEPS.length),
          BOOT_STEPS.length - 1
        );
        setStepIndex(calculatedIndex);
        return next;
      });
    }, 90);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div
      onClick={() => onUserInteraction?.()}
      className={`fixed inset-0 w-full h-full z-50 flex flex-col items-center justify-center p-6 sm:p-8 text-slate-900 transition-opacity duration-300 select-none ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(900px 650px at 15% 15%, rgba(125, 211, 252, 0.52), transparent 60%), radial-gradient(850px 650px at 90% 85%, rgba(167, 139, 250, 0.34), transparent 60%), linear-gradient(155deg, #f0f7ff 0%, #e7f1ff 100%)',
      }}
    >
      <div className="jelly-glass rounded-[36px] px-10 py-9 flex flex-col items-center max-w-xs w-full">
        <LumoLogo size="xl" className="mb-4 sticker-anim-spring" />

        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Lumo</h1>
        <p className="text-xs text-slate-500 mt-0.5 mb-7 font-semibold">by Lynq</p>

        <div className="w-44 h-2 bg-white/60 border border-white/80 rounded-full overflow-hidden mb-3 shadow-inner">
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #38bdf8, #0284c7)',
            }}
          />
        </div>

        <span className="text-xs text-slate-500 font-medium text-center">
          {BOOT_STEPS[stepIndex]}
        </span>
      </div>
    </div>
  );
};
