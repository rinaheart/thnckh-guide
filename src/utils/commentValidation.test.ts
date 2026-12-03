import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMENT_COOLDOWN_SECONDS,
  COMMENT_MAX_LENGTH,
  buildReactionId,
  formatRelativeTimeVi,
  isQuotaExceededError,
  sanitizeDisplayName,
  sanitizePhotoUrl,
  validateCommentInput,
} from './commentValidation.ts';

test('sanitizeDisplayName strips email addresses and overlong names to match Firestore token rules', () => {
  assert.equal(sanitizeDisplayName('student@gmail.com'), 'Người dùng Google');
  assert.equal(sanitizeDisplayName('User <a@b.com>'), 'Người dùng Google');
  assert.equal(sanitizeDisplayName('   '), 'Người dùng Google');
  assert.equal(sanitizeDisplayName('  Nguyễn Văn A  '), 'Nguyễn Văn A');
  assert.equal(sanitizeDisplayName('A'.repeat(120)), 'Người dùng Google');
});

test('sanitizePhotoUrl permits ONLY trusted Google avatar CDN https URLs within 500 chars', () => {
  assert.equal(
    sanitizePhotoUrl('https://lh3.googleusercontent.com/a/avatar-id=s96-c'),
    'https://lh3.googleusercontent.com/a/avatar-id=s96-c'
  );
  // Blocks arbitrary third-party tracking hosts and unsafe URI schemes (SEC-07 / XSS)
  assert.equal(sanitizePhotoUrl('https://evil-tracker.example.com/pixel.png'), '');
  assert.equal(sanitizePhotoUrl('https://googleusercontent.com.evil.com/a.png'), '');
  assert.equal(sanitizePhotoUrl('https://lh3.googleusercontent.com/'), '');
  assert.equal(sanitizePhotoUrl('http://lh3.googleusercontent.com/a/avatar'), '');
  assert.equal(sanitizePhotoUrl('javascript:alert(1)'), '');
  assert.equal(sanitizePhotoUrl('   javascript:alert(1)  '), '');
  assert.equal(sanitizePhotoUrl('data:image/svg+xml,<svg onload=alert(1)>'), '');
  assert.equal(sanitizePhotoUrl('https://lh3.googleusercontent.com/a/avatar\nmalicious'), '');
  assert.equal(
    sanitizePhotoUrl(`https://lh3.googleusercontent.com/${'a'.repeat(500)}`),
    ''
  );
});

test('validateCommentInput enforces blueprint length bounds, sectionTag allowlist, and keeps raw text inert', () => {
  assert.equal(COMMENT_COOLDOWN_SECONDS, 15);
  assert.equal(validateCommentInput('a').valid, false);
  assert.equal(validateCommentInput('   ').valid, false);
  assert.equal(validateCommentInput('x'.repeat(COMMENT_MAX_LENGTH + 1)).valid, false);
  assert.equal(validateCommentInput('Góp ý hợp lệ', 'bad tag!').valid, false);
  assert.equal(validateCommentInput('Góp ý hợp lệ', '<script>').valid, false);

  const ok = validateCommentInput('  Mục 2.2 trình bày rất dễ hiểu.  ', 'sec-2-2');
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitizedContent, 'Mục 2.2 trình bày rất dễ hiểu.');
  assert.equal(ok.sanitizedSectionTag, 'sec-2-2');
});

test('buildReactionId creates deterministic safe key and rejects invalid IDs', () => {
  assert.equal(buildReactionId('cmt123', 'uid_456'), 'cmt123_uid_456');
  assert.throws(() => buildReactionId('bad/id', 'uid_456'));
  assert.throws(() => buildReactionId('cmt123', 'a'.repeat(130)));
});

test('isQuotaExceededError identifies Firestore quota and resource-exhausted errors accurately', () => {
  assert.equal(isQuotaExceededError(new Error('Quota exceeded for free tier')), true);
  assert.equal(isQuotaExceededError(new Error('resource-exhausted')), true);
  assert.equal(isQuotaExceededError(new Error('permission-denied')), false);
});

test('formatRelativeTimeVi formats recent and older dates accurately', () => {
  const now = new Date('2026-12-02T12:00:00Z');
  assert.equal(formatRelativeTimeVi(new Date('2026-12-02T11:59:30Z'), now), 'Vừa xong');
  assert.equal(formatRelativeTimeVi(new Date('2026-12-02T11:45:00Z'), now), '15 phút trước');
  assert.equal(formatRelativeTimeVi(new Date('2026-12-02T09:00:00Z'), now), '3 giờ trước');
  assert.equal(formatRelativeTimeVi(new Date('2026-11-30T12:00:00Z'), now), '2 ngày trước');
});
