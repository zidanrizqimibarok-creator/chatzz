import React, { useMemo } from 'react';
import { CanvasEmojiEffectSpec } from '../utils/emojiSticker';

interface Props {
  effect: CanvasEmojiEffectSpec | null;
}

export const EmojiEffectOverlay: React.FC<Props> = ({ effect }) => {
  const sprites = useMemo(() => {
    if (!effect || effect.particles.length === 0) return [];
    const list = [];
    const total = effect.pattern === 'burst' ? 16 : 14;
    for (let i = 0; i < total; i++) {
      const emoji = effect.particles[i % effect.particles.length];
      const leftPct = 8 + ((i * 67) % 84);
      const topPct = 20 + ((i * 43) % 55);
      const delay = (i % 5) * 0.055; // Rapid stagger launch
      const duration = 0.92 + (i % 4) * 0.14; // Fast snappy finish (<1.4s)
      const angle = (i / total) * Math.PI * 2;
      const burstDist = 70 + (i % 3) * 45;
      const burstX = Math.round(Math.cos(angle) * burstDist);
      const burstY = Math.round(Math.sin(angle) * burstDist);
      const driftX = (i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 10);
      const driftXEnd = -driftX * 1.25;
      const size = 20 + (i % 3) * 8;
      list.push({
        key: `${effect.id}_${i}`,
        emoji,
        leftPct,
        topPct,
        delay,
        duration,
        driftX,
        driftXEnd,
        burstX,
        burstY,
        size,
      });
    }
    return list;
  }, [effect]);

  if (!effect || sprites.length === 0) return null;

  const patternClass =
    effect.pattern === 'fountain'
      ? 'canvas-particle-fountain bottom-10'
      : effect.pattern === 'rain'
      ? 'canvas-particle-rain top-2'
      : effect.pattern === 'burst'
      ? 'canvas-particle-burst'
      : 'canvas-emoji-particle bottom-10';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden select-none"
    >
      {sprites.map((item) => (
        <span
          key={item.key}
          className={`${patternClass} absolute leading-none drop-shadow-sm`}
          style={
            {
              left: effect.pattern === 'burst' ? `${30 + (item.leftPct % 45)}%` : `${item.leftPct}%`,
              top: effect.pattern === 'burst' ? `${item.topPct}%` : undefined,
              fontSize: `${item.size}px`,
              animationDelay: `${item.delay}s`,
              '--duration': `${item.duration}s`,
              '--drift-x': `${item.driftX}px`,
              '--drift-x-end': `${item.driftXEnd}px`,
              '--burst-x': `${item.burstX}px`,
              '--burst-y': `${item.burstY}px`,
            } as React.CSSProperties
          }
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
};
