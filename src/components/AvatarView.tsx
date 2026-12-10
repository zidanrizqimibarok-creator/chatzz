import React, { useState } from 'react';

export const AVATAR_PRESETS = [
  { id: 'robot', icon: 'fa-robot', bg: 'from-sky-400 to-blue-600', label: 'Bot' },
  { id: 'cat', icon: 'fa-cat', bg: 'from-rose-400 to-pink-600', label: 'Kucing' },
  { id: 'gamepad', icon: 'fa-gamepad', bg: 'from-indigo-400 to-violet-600', label: 'Gamer' },
  { id: 'user-ninja', icon: 'fa-user-ninja', bg: 'from-slate-600 to-slate-800', label: 'Ninja' },
  { id: 'rocket', icon: 'fa-rocket', bg: 'from-amber-400 to-orange-600', label: 'Roket' },
  { id: 'skull', icon: 'fa-bolt', bg: 'from-emerald-400 to-teal-600', label: 'Vibe' },
  { id: 'headphones', icon: 'fa-headphones', bg: 'from-cyan-400 to-sky-600', label: 'Musik' },
  { id: 'ghost', icon: 'fa-ghost', bg: 'from-purple-400 to-fuchsia-600', label: 'Hantu' },
];

const AVATAR_TONES = [
  'from-sky-400 to-blue-600',
  'from-indigo-400 to-violet-600',
  'from-emerald-400 to-teal-600',
  'from-amber-400 to-orange-500',
  'from-purple-400 to-fuchsia-600',
  'from-rose-400 to-pink-600',
];

function getToneFromSeed(seed: string): string {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) sum += seed.charCodeAt(i);
  return AVATAR_TONES[sum % AVATAR_TONES.length];
}

interface AvatarViewProps {
  name: string;
  seed?: string;
  avatarUrl?: string;
  avatarId?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showOnlineDot?: boolean;
  isOnline?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarViewProps['size']>, string> = {
  xs: 'w-8 h-8 text-xs',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-2xl',
};

const DOT_CLASSES: Record<NonNullable<AvatarViewProps['size']>, string> = {
  xs: 'w-2.5 h-2.5',
  sm: 'w-3 h-3',
  md: 'w-3 h-3',
  lg: 'w-3.5 h-3.5',
  xl: 'w-4 h-4',
};

export const AvatarView: React.FC<AvatarViewProps> = ({
  name,
  seed,
  avatarUrl,
  avatarId,
  size = 'md',
  showOnlineDot = false,
  isOnline = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const safeName = (name || 'L').trim();
  const initial = safeName.charAt(0).toUpperCase() || 'L';
  const preset = avatarId ? AVATAR_PRESETS.find((a) => a.id === avatarId) : undefined;
  const gradient = preset ? preset.bg : getToneFromSeed(seed || safeName);

  const showPhoto = Boolean(avatarUrl && !imgFailed && (avatarUrl.startsWith('data:image/') || avatarUrl.startsWith('http')));

  return (
    <div className={`relative shrink-0 inline-flex ${className}`}>
      {showPhoto ? (
        <img
          src={avatarUrl}
          alt={safeName}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${SIZE_CLASSES[size]} rounded-full object-cover border border-white/60 shadow-sm bg-slate-200`}
        />
      ) : (
        <div
          className={`${SIZE_CLASSES[size]} rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-semibold border border-white/50 shadow-sm`}
        >
          {preset ? <i className={`fa-solid ${preset.icon}`}></i> : initial}
        </div>
      )}

      {showOnlineDot && (
        <span
          className={`absolute bottom-0 right-0 ${DOT_CLASSES[size]} rounded-full border-2 border-white ${
            isOnline ? 'bg-emerald-500' : 'bg-slate-400'
          }`}
          title={isOnline ? 'Online' : 'Offline'}
        />
      )}
    </div>
  );
};
