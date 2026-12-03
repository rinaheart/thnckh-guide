/**
 * Constants and sanitization/validation helpers synchronized verbatim
 * with `firebase-blueprint.json` and `firestore.rules`.
 */

export const COMMENT_PAGE_PATH = 'guide' as const;
export const COMMENT_MIN_LENGTH = 2;
export const COMMENT_MAX_LENGTH = 1500;
export const COMMENT_COOLDOWN_SECONDS = 15;
export const DISPLAY_NAME_MAX_LENGTH = 80;
export const PHOTO_URL_MAX_LENGTH = 500;
export const SECTION_TAG_MAX_LENGTH = 64;
export const ID_MAX_LENGTH = 128;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const SECTION_TAG_PATTERN = /^[a-zA-Z0-9_-]*$/;
export const TRUSTED_AVATAR_HOST_PATTERN = /^lh[0-9a-z-]*\.googleusercontent\.com$/i;

export type CommentStatus = 'published' | 'pending' | 'hidden';
export type CommentAuthorRole = 'member' | 'admin';

export interface CommentValidationResult {
  valid: boolean;
  sanitizedContent: string;
  sanitizedSectionTag: string;
  error?: string;
}

/**
 * Ensures public display names never leak raw email addresses and strictly match
 * Firebase Auth token claim bounds enforced in `firestore.rules`.
 */
export function sanitizeDisplayName(rawName?: string | null): string {
  const trimmed = (rawName ?? '').trim();
  if (!trimmed || trimmed.includes('@') || trimmed.length > DISPLAY_NAME_MAX_LENGTH) {
    return 'Người dùng Google';
  }
  return trimmed;
}

/**
 * Ensures photoURL is either empty or an https:// URL on Google's trusted avatar CDN
 * within 500 chars (prevents arbitrary external image tracking / untrusted hosts).
 */
export function sanitizePhotoUrl(rawUrl?: string | null): string {
  const cleaned = (rawUrl ?? '').trim();
  if (!cleaned || cleaned.length > PHOTO_URL_MAX_LENGTH || /\s/.test(cleaned)) {
    return '';
  }
  try {
    const parsed = new URL(cleaned);
    if (
      parsed.protocol !== 'https:' ||
      !TRUSTED_AVATAR_HOST_PATTERN.test(parsed.hostname) ||
      parsed.pathname.length <= 1
    ) {
      return '';
    }
    return cleaned;
  } catch {
    return '';
  }
}

/**
 * Validates and normalizes comment content and optional section tag before Firestore write.
 */
export function validateCommentInput(
  rawContent: string,
  rawSectionTag = ''
): CommentValidationResult {
  const sanitizedContent = rawContent.trim();
  const sanitizedSectionTag = rawSectionTag.trim();

  if (sanitizedContent.length < COMMENT_MIN_LENGTH) {
    return {
      valid: false,
      sanitizedContent,
      sanitizedSectionTag,
      error: `Nội dung bình luận cần tối thiểu ${COMMENT_MIN_LENGTH} ký tự.`,
    };
  }

  if (sanitizedContent.length > COMMENT_MAX_LENGTH) {
    return {
      valid: false,
      sanitizedContent: sanitizedContent.slice(0, COMMENT_MAX_LENGTH),
      sanitizedSectionTag,
      error: `Nội dung bình luận không vượt quá ${COMMENT_MAX_LENGTH} ký tự.`,
    };
  }

  if (
    sanitizedSectionTag.length > SECTION_TAG_MAX_LENGTH ||
    !SECTION_TAG_PATTERN.test(sanitizedSectionTag)
  ) {
    return {
      valid: false,
      sanitizedContent,
      sanitizedSectionTag: '',
      error: 'Thẻ mục hướng dẫn không hợp lệ.',
    };
  }

  return {
    valid: true,
    sanitizedContent,
    sanitizedSectionTag,
  };
}

/**
 * Deterministic reaction document ID matching `{commentId}_{userId}` in firestore.rules.
 */
export function buildReactionId(commentId: string, userId: string): string {
  if (
    !ID_PATTERN.test(commentId) ||
    !ID_PATTERN.test(userId) ||
    commentId.length + userId.length + 1 > ID_MAX_LENGTH
  ) {
    throw new Error('Invalid commentId or userId for reaction key.');
  }
  return `${commentId}_${userId}`;
}

export function isQuotaExceededError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return /quota exceeded|resource-exhausted/i.test(msg);
}

/**
 * Formats a Date into concise Vietnamese relative time.
 */
export function formatRelativeTimeVi(date: Date | null, now = new Date()): string {
  if (!date) return 'Vừa xong';
  const diffSec = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} giờ trước`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} ngày trước`;
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}
