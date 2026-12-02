import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMENT_MAX_LENGTH,
  buildReactionId,
  formatRelativeTimeVi,
  sanitizeDisplayName,
  sanitizePhotoUrl,
  validateCommentInput,
} from './commentValidation.ts';

test('sanitizeDisplayName strips email addresses to protect PII and enforces 80-char cap', () => {
  assert.equal(sanitizeDisplayName('student@gmail.com'), 'Người dùng Google');
  assert.equal(sanitizeDisplayName('   '), 'Người dùng Google');
  assert.equal(sanitizeDisplayName('  Nguyễn   Văn A  '), 'Nguyễn Văn A');
  assert.equal(sanitizeDisplayName('A'.repeat(120)).length, 80);
});

test('sanitizePhotoUrl permits only https URLs within 500 characters', () => {
  assert.equal(
    sanitizePhotoUrl('https://lh3.googleusercontent.com/a/avatar'),
    'https://lh3.googleusercontent.com/a/avatar'
  );
  assert.equal(sanitizePhotoUrl('http://insecure.example.com/a.png'), '');
  assert.equal(sanitizePhotoUrl('javascript:alert(1)'), '');
  assert.equal(sanitizePhotoUrl(`https://example.com/${'a'.repeat(500)}`), '');
});

test('validateCommentInput enforces blueprint length bounds and sectionTag pattern', () => {
  assert.equal(validateCommentInput('a').valid, false);
  assert.equal(validateCommentInput('   ').valid, false);
  assert.equal(validateCommentInput('x'.repeat(COMMENT_MAX_LENGTH + 1)).valid, false);
  assert.equal(validateCommentInput('Góp ý hợp lệ', 'bad tag!').valid, false);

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

test('formatRelativeTimeVi formats recent and older dates accurately', () => {
  const now = new Date('2026-12-02T12:00:00Z');
  assert.equal(formatRelativeTimeVi(new Date('2026-12-02T11:59:30Z'), now), 'Vừa xong');
  assert.equal(formatRelativeTimeVi(new Date('2026-12-02T11:45:00Z'), now), '15 phút trước');
  assert.equal(formatRelativeTimeVi(new Date('2026-12-02T09:00:00Z'), now), '3 giờ trước');
  assert.equal(formatRelativeTimeVi(new Date('2026-11-30T12:00:00Z'), now), '2 ngày trước');
});
