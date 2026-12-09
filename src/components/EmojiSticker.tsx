import React, { useState } from 'react';
import { getEmojiAnimationMood, StickerAnimationMood } from '../utils/emojiSticker';

interface Props {
  emojis: string[];
  align?: 'left' | 'right' | 'center';
  onReplay?: (emojis: string[]) => void;
}

const MOOD_CLASS: Record<StickerAnimationMood, string> = {
  blush: 'sticker-anim-blush',
  heartbeat: 'sticker-anim-heartbeat',
  laugh: 'sticker-anim-laugh',
  wave: 'sticker-anim-wave',
  fire: 'sticker-anim-fire',
  rocket: 'sticker-anim-rocket',
  party: 'sticker-anim-party',
  sparkle: 'sticker-anim-sparkle',
  tremble: 'sticker-anim-tremble',
  cool: 'sticker-anim-cool',
  kiss: 'sticker-anim-kiss',
  ghost: 'sticker-anim-ghost',
  music: 'sticker-anim-music',
  nature: 'sticker-anim-nature',
  spring: 'sticker-anim-spring',
};

export const EmojiSticker: React.FC<Props> = ({ emojis, align = 'left', onReplay }) => {
  const [replayKey, setReplayKey] = useState(0);

  const count = emojis.length;
  const sizeClass =
    count === 1
      ? 'text-[56px] sm:text-[64px]'
      : count === 2
      ? 'text-[44px] sm:text-[52px]'
      : 'text-[36px] sm:text-[42px]';

  const primaryMood = getEmojiAnimationMood(emojis[0]);

  return (
    <button
      key={replayKey}
      type="button"
      onClick={() => {
        setReplayKey((k) => k + 1);
        onReplay?.(emojis);
      }}
      title="Ketuk untuk memutar efek stiker"
      className={`group/sticker relative inline-flex items-center gap-1.5 py-2 px-3 rounded-[28px] jelly-glass cursor-pointer select-none focus:outline-none sticker-pop-enter ${
        align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start'
      }`}
    >
      {/* Translucent Liquid Jelly Glow */}
      <span
        aria-hidden="true"
        className="absolute inset-1 rounded-full blur-xl pointer-events-none sticker-aura"
        style={{ background: primaryMood.auraColor }}
      />

      {primaryMood.accentParticle && (
        <span
          aria-hidden="true"
          className="absolute -top-1.5 -right-1 text-base pointer-events-none sticker-sparkle select-none"
        >
          {primaryMood.accentParticle}
        </span>
      )}

      {/* Animated Emojis (staggered fast entrance & distinct per-emoji motion) */}
      <span className="relative z-10 inline-flex items-center gap-1">
        {emojis.map((emo, idx) => {
          const { mood } = getEmojiAnimationMood(emo);
          return (
            <span
              key={`${emo}_${idx}`}
              className={`inline-block leading-none drop-shadow-sm transition-transform duration-150 group-active/sticker:scale-90 ${sizeClass} ${MOOD_CLASS[mood]}`}
              style={{
                animationDelay: `${idx * 75}ms`,
              }}
            >
              {emo}
            </span>
          );
        })}
      </span>
    </button>
  );
};
