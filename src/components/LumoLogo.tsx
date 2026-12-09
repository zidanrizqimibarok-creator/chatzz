import React, { useState } from 'react';

export const LUMO_LOGO_URL =
  'https://cdn.phototourl.com/anon/2026-12-09-99cf47c2-9f24-4b94-bce1-d78fe5864b64.png';

interface Props {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<Props['size']>, string> = {
  xs: 'w-7 h-7 rounded-full',
  sm: 'w-9 h-9 rounded-[14px]',
  md: 'w-12 h-12 rounded-[18px]',
  lg: 'w-16 h-16 rounded-[22px]',
  xl: 'w-20 h-20 rounded-[26px]',
};

export const LumoLogo: React.FC<Props> = ({ size = 'sm', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} flex items-center justify-center text-white font-extrabold shrink-0 border border-white/60 shadow-md ${className}`}
        style={{ background: 'linear-gradient(145deg, #38bdf8, #0284c7)' }}
        aria-label="Lumo by Lynq"
      >
        <svg viewBox="0 0 36 36" className="w-3/5 h-3/5" fill="none">
          <path
            d="M11 8v15.5c0 1.4 1.1 2.5 2.5 2.5H25"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24.5" cy="11.5" r="3" fill="#ffffff" />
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
      className={`${SIZE_CLASSES[size]} object-cover bg-white/70 border border-white/80 shadow-sm shrink-0 ${className}`}
    />
  );
};
