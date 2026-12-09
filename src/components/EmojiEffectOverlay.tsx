import React, { useMemo } from 'react';
import { CanvasEmojiEffectSpec } from '../utils/emojiSticker';

interface Props {
  effect: CanvasEmojiEffectSpec | null;
}

export const EmojiEffectOverlay: React.FC<Props> = ({ effect }) => {
  const sprites = useMemo(() => {
    if (!effect || effect.particles.length === 0) return [];
    const list = [];
    for (let i = 0; i < 14; i++) {
      const emoji = effect.particles[i % effect.particles.length];
      const leftPct = 8 + ((i * 73) % 84);
      const delay = (i % 5) * 0.12;
      const duration = 1.7 + (i % 4) * 0.35;
      const driftX = (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 8);
      const driftXEnd = -driftX * 1.2;
      const size = 20 + (i % 3) * 8;
      list.push({
        key: `${effect.id}_${i}`,
        emoji,
        leftPct,
        delay,
        duration,
        driftX,
        driftXEnd,
        size,
      });
    }
    return list;
  }, [effect]);

  if (!effect || sprites.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden select-none"
    >
      {sprites.map((item) => (
        <span
          key={item.key}
          className="canvas-emoji-particle absolute bottom-12 leading-none drop-shadow-sm"
          style={
            {
              left: `${item.leftPct}%`,
              fontSize: `${item.size}px`,
              animationDelay: `${item.delay}s`,
              '--duration': `${item.duration}s`,
              '--drift-x': `${item.driftX}px`,
              '--drift-x-end': `${item.driftXEnd}px`,
            } as React.CSSProperties
          }
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
};
