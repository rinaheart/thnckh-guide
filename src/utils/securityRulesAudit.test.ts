import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(process.cwd());
const rules = fs.readFileSync(path.join(rootDir, 'firestore.rules'), 'utf8');
const firebaseTs = fs.readFileSync(path.join(rootDir, 'src/firebase.ts'), 'utf8');
const headersFile = fs.readFileSync(path.join(rootDir, 'public/_headers'), 'utf8');

test('firestore.rules enforces default-deny catch-all and verified Google auth on writes', () => {
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rules, /function isVerifiedUser\(\)\s*\{\s*return isSignedIn\(\) && request\.auth\.token\.email_verified == true;/);
});

test('firestore.rules enforces atomic 15-second per-UID rate limit on comment creation (SEC-01)', () => {
  assert.match(rules, /match \/rateLimits\/\{userId\}/);
  assert.match(rules, /request\.time >= existing\(\)\.lastCommentAt \+ duration\.value\(15, 's'\)/);
  assert.match(rules, /existsAfter\(\/databases\/\$\(database\)\/documents\/rateLimits\/\$\(request\.auth\.uid\)\)/);
  assert.match(rules, /getAfter\(\/databases\/\$\(database\)\/documents\/rateLimits\/\$\(request\.auth\.uid\)\)\.data\.lastCommentAt == request\.time/);
});

test('firestore.rules binds displayName and photoURL to verified Google token claims and trusted CDN host (SEC-04, SEC-07)', () => {
  assert.match(rules, /function isAuthenticDisplayName\(name\)/);
  assert.match(rules, /request\.auth\.token\.name\.trim\(\)/);
  assert.match(rules, /function isAuthenticPhotoUrl\(url\)/);
  assert.match(rules, /request\.auth\.token\.picture/);
  assert.ok(rules.includes('lh[0-9a-zA-Z\\\\-]*\\\\.googleusercontent\\\\.com'));
  assert.match(rules, /incoming\(\)\.displayName == existing\(\)\.displayName/);
  assert.match(rules, /incoming\(\)\.photoURL == existing\(\)\.photoURL/);
});

test('firestore.rules keeps static validators free of DB reads and allow list free of get()/exists()', () => {
  const isValidCommentBlock = rules.match(/function isValidComment\(data\)\s*\{[\s\S]*?\n\s*\}/)?.[0] ?? '';
  assert.ok(isValidCommentBlock.length > 0);
  assert.equal(/isAdmin\(|exists\(|get\(/.test(isValidCommentBlock), false);

  const listBlocks = [...rules.matchAll(/allow list:[\s\S]*?;/g)].map((m) => m[0]);
  assert.ok(listBlocks.length >= 3);
  for (const block of listBlocks) {
    assert.equal(/exists\(|get\(/.test(block), false, `Found DB read inside allow list: ${block}`);
  }
});

test('src/firebase.ts does not log raw user or provider email PII in error handler (SEC-03)', () => {
  assert.equal(firebaseTs.includes('auth.currentUser?.email ??'), false);
  assert.equal(firebaseTs.includes('email: provider.email'), false);
  assert.equal(firebaseTs.includes("console.error('Firestore Error: '"), false);
});

test('public/_headers defines CSP, HSTS, Referrer-Policy, Permissions-Policy, and nosniff (CFG-02)', () => {
  assert.match(headersFile, /Content-Security-Policy:/);
  assert.match(headersFile, /Strict-Transport-Security:/);
  assert.match(headersFile, /X-Content-Type-Options:\s*nosniff/);
  assert.match(headersFile, /Referrer-Policy:/);
  assert.match(headersFile, /Permissions-Policy:/);
  assert.match(headersFile, /img-src[^;]*googleusercontent\.com/);
});
