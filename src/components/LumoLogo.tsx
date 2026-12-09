import React, { useState } from 'react';

export const LUMO_LOGO_URL =
  'https://cdn.phototourl.com/anon/2026-12-09-99cf47c2-9f24-4b94-bce1-d78fe5864b64.png';

interface Props {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<Props['size']>, string> = {
  xs: 'w-7 h-7 rounded-xl',
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-12 h-12 rounded-2xl',
  lg: 'w-16 h-16 rounded-2xl',
  xl: 'w-20 h-20 rounded-3xl',
};

export const LumoLogo: React.FC<Props> = ({ size = 'sm', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} bg-gradient-to-br from-slate-900 via-sky-900 to-indigo-900 flex items-center justify-center text-white font-extrabold shadow-sm ring-1 ring-white/15 shrink-0 ${className}`}
        aria-label="Lumo by Lynq"
      >
        <svg viewBox="0 0 36 36" className="w-3/5 h-3/5" fill="none">
          <path
            d="M11 8v15.5c0 1.4 1.1 2.5 2.5 2.5H25"
            stroke="url(#lumoGrad)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24.5" cy="11.5" r="3" fill="#38bdf8" />
          <defs>
            <linearGradient id="lumoGrad" x1="11" y1="8" x2="25" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff" />
              <stop offset="1" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  return (
    <img
      src={LUMO_LOGO_URL}
      alt="Lumo by Lynq"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${SIZE_CLASSES[size]} object-cover bg-slate-900 shadow-sm ring-1 ring-black/10 shrink-0 ${className}`}
    />
  );
};
