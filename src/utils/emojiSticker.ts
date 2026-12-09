/**
 * Lumo Liquid Jelly Emoji Sticker & Canvas Effect Detector
 * Automatically turns 1–3 keyboard emojis into animated Liquid Jelly stickers
 * and launches floating particle effects whenever expressive emojis are typed.
 */

export type StickerAnimationMood =
  | 'blush'
  | 'heartbeat'
  | 'laugh'
  | 'wave'
  | 'burst'
  | 'tremble'
  | 'spring';

export interface EmojiStickerParseResult {
  isSticker: boolean;
  emojis: string[];
  count: number;
}

export interface CanvasEmojiEffectSpec {
  id: string;
  particles: string[];
  tint: string;
}

const EMOJI_BASE_REGEX = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;

/**
 * Split string into visual grapheme clusters safely (supports ZWJ, skin tones, variation selectors like ☺️)
 */
export function splitGraphemes(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (typeof Intl !== 'undefined' && (Intl as any).Segmenter) {
    const segmenter = new (Intl as any).Segmenter('en', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(trimmed), (s: any) => s.segment);
  }

  return Array.from(trimmed);
}

/**
 * Check if a grapheme cluster is a valid Emoji
 */
export function isEmojiGrapheme(grapheme: string): boolean {
  if (!grapheme || /^\s+$/.test(grapheme)) return false;
  if (/^[a-zA-Z0-9.,!?;:'"()\-_@#$%^&*+=/\\<>[\]{}|~`]+$/.test(grapheme)) {
    return false;
  }
  return EMOJI_BASE_REGEX.test(grapheme) || /\uFE0F|\u20E3/.test(grapheme);
}

/**
 * Determine whether a message should be rendered as a Lumo Animated Jelly Sticker (1–3 emojis)
 */
export function parseEmojiSticker(text: string): EmojiStickerParseResult {
  if (!text) return { isSticker: false, emojis: [], count: 0 };
  const stripped = text.replace(/\s+/g, '');
  if (!stripped) return { isSticker: false, emojis: [], count: 0 };

  if (
    text.startsWith('[AUDIO]:') ||
    text.startsWith('[POLL]:') ||
    text.startsWith('[CONTACT]:') ||
    text.startsWith('[BC]:') ||
    text.startsWith('[Auto-Reply]')
  ) {
    return { isSticker: false, emojis: [], count: 0 };
  }

  const graphemes = splitGraphemes(stripped);
  if (graphemes.length === 0 || graphemes.length > 3) {
    return { isSticker: false, emojis: [], count: 0 };
  }

  const allEmojis = graphemes.every((g) => isEmojiGrapheme(g));
  if (!allEmojis) {
    return { isSticker: false, emojis: [], count: 0 };
  }

  return {
    isSticker: true,
    emojis: graphemes,
    count: graphemes.length,
  };
}

/**
 * Extract all emoji graphemes inside any normal text message (so mixed text+emoji also triggers subtle canvas effects!)
 */
export function extractEmojisFromText(text: string): string[] {
  if (
    !text ||
    text.startsWith('[AUDIO]:') ||
    text.startsWith('[POLL]:') ||
    text.startsWith('[CONTACT]:')
  ) {
    return [];
  }
  return splitGraphemes(text).filter((g) => isEmojiGrapheme(g));
}

const BLUSH_SET = new Set([
  '☺', '☺️', '😊', '🥰', '😍', '😘', '😗', '😙', '😚', '🤗', '😌', '😇', '🥹', '🫶', '💕',
]);
const HEART_SET = new Set([
  '❤', '❤️', '🩷', '🧡', '💛', '💚', '💙', '🩵', '💜', '🖤', '🩶', '🤍', '🤎', '💖', '💗', '💓', '💞', '💘', '💝', '💋',
]);
const LAUGH_SET = new Set([
  '😂', '🤣', '😆', '😹', '😜', '🤪', '😝', '😛', '🤭', '😁', '😄', '😃', '😀',
]);
const WAVE_SET = new Set([
  '👋', '🤚', '🖐', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌', '✌️', '🤞', '🤟', '🤘', '🤙', '👍', '👎', '👏', '🙌', '🙏', '🤝', '🫡',
]);
const BURST_SET = new Set([
  '🔥', '⚡', '💥', '✨', '🌟', '⭐', '💫', '🎉', '🎊', '🥳', '🚀', '💯', '🏆', '👑', '💎', '🪩',
]);
const TREMBLE_SET = new Set([
  '😭', '😢', '😥', '😰', '😨', '😱', '🥺', '😔', '😞', '💔', '🥶', '🫨',
]);

/**
 * Pick an expressive animation mood for ANY emoji typed on keyboard!
 */
export function getEmojiAnimationMood(emoji: string): {
  mood: StickerAnimationMood;
  auraColor: string;
  accentParticle?: string;
} {
  const normalized = emoji.replace(/\uFE0F/g, '');

  if (BLUSH_SET.has(emoji) || BLUSH_SET.has(normalized)) {
    return {
      mood: 'blush',
      auraColor: 'rgba(251, 146, 178, 0.36)',
      accentParticle: '✨',
    };
  }
  if (HEART_SET.has(emoji) || HEART_SET.has(normalized)) {
    return {
      mood: 'heartbeat',
      auraColor: 'rgba(244, 63, 94, 0.36)',
      accentParticle: '💗',
    };
  }
  if (LAUGH_SET.has(emoji) || LAUGH_SET.has(normalized)) {
    return {
      mood: 'laugh',
      auraColor: 'rgba(250, 204, 21, 0.38)',
      accentParticle: '✨',
    };
  }
  if (WAVE_SET.has(emoji) || WAVE_SET.has(normalized)) {
    return {
      mood: 'wave',
      auraColor: 'rgba(56, 189, 248, 0.34)',
      accentParticle: '🫧',
    };
  }
  if (BURST_SET.has(emoji) || BURST_SET.has(normalized)) {
    return {
      mood: 'burst',
      auraColor: 'rgba(249, 115, 22, 0.34)',
      accentParticle: '✨',
    };
  }
  if (TREMBLE_SET.has(emoji) || TREMBLE_SET.has(normalized)) {
    return {
      mood: 'tremble',
      auraColor: 'rgba(96, 165, 250, 0.32)',
    };
  }

  return {
    mood: 'spring',
    auraColor: 'rgba(56, 189, 248, 0.25)',
  };
}

/**
 * Detect full-canvas floating emoji particle effect directly from normal keyboard emojis in a message
 */
export function detectCanvasEmojiEffect(text: string): CanvasEmojiEffectSpec | null {
  const found = extractEmojisFromText(text);
  if (found.length === 0) return null;

  const primary = found[0];
  const { mood, auraColor, accentParticle } = getEmojiAnimationMood(primary);

  const unique = Array.from(new Set(found.slice(0, 3)));
  if (accentParticle && !unique.includes(accentParticle)) {
    unique.push(accentParticle);
  }
  if (mood === 'burst' && !unique.includes('🎉')) unique.push('✨');
  if (mood === 'heartbeat' && !unique.includes('💖')) unique.push('💖');

  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    particles: unique,
    tint: auraColor,
  };
}
