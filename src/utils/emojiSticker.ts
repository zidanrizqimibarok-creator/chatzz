/**
 * Emoji Sticker Detector & Classifier
 * Turns any emoji-only message (1 to 3 emojis) into an animated iMessage-style sticker.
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

  // Fallback regex for older environments
  return Array.from(trimmed);
}

/**
 * Check if a grapheme cluster is a valid Emoji (covers ALL emojis including ☺️, ❤️, 👍, flags, etc.)
 */
export function isEmojiGrapheme(grapheme: string): boolean {
  if (!grapheme || /^\s+$/.test(grapheme)) return false;
  // Reject plain ASCII digits/letters/punctuation even if matched by weird sequences unless keycap
  if (/^[a-zA-Z0-9.,!?;:'"()\-_@#$%^&*+=/\\<>[\]{}|~`]+$/.test(grapheme)) {
    return false;
  }
  return EMOJI_BASE_REGEX.test(grapheme) || /\uFE0F|\u20E3/.test(grapheme);
}

/**
 * Determine whether a message should be rendered as an animated iMessage-style Emoji Sticker
 */
export function parseEmojiSticker(text: string): EmojiStickerParseResult {
  if (!text) return { isSticker: false, emojis: [], count: 0 };
  const stripped = text.replace(/\s+/g, '');
  if (!stripped) return { isSticker: false, emojis: [], count: 0 };

  // Ignore special protocol payloads
  if (
    text.startsWith('[AUDIO]:') ||
    text.startsWith('[IMG]:') ||
    text.startsWith('[IMAGE]:') ||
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
 * Pick an expressive animation mood for ANY emoji!
 * Guarantees every single emoji gets a smooth animated sticker treatment.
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
      auraColor: 'rgba(251, 146, 178, 0.35)',
      accentParticle: '✨',
    };
  }
  if (HEART_SET.has(emoji) || HEART_SET.has(normalized)) {
    return {
      mood: 'heartbeat',
      auraColor: 'rgba(244, 63, 94, 0.32)',
      accentParticle: '💗',
    };
  }
  if (LAUGH_SET.has(emoji) || LAUGH_SET.has(normalized)) {
    return {
      mood: 'laugh',
      auraColor: 'rgba(250, 204, 21, 0.35)',
      accentParticle: '✨',
    };
  }
  if (WAVE_SET.has(emoji) || WAVE_SET.has(normalized)) {
    return {
      mood: 'wave',
      auraColor: 'rgba(56, 189, 248, 0.3)',
    };
  }
  if (BURST_SET.has(emoji) || BURST_SET.has(normalized)) {
    return {
      mood: 'burst',
      auraColor: 'rgba(249, 115, 22, 0.32)',
      accentParticle: '✨',
    };
  }
  if (TREMBLE_SET.has(emoji) || TREMBLE_SET.has(normalized)) {
    return {
      mood: 'tremble',
      auraColor: 'rgba(96, 165, 250, 0.28)',
    };
  }

  return {
    mood: 'spring',
    auraColor: 'rgba(148, 163, 184, 0.22)',
  };
}
