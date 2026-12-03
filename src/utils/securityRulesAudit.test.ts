import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(process.cwd());
const rules = fs.readFileSync(path.join(rootDir, 'firestore.rules'), 'utf8');
const firebaseTs = fs.readFileSync(path.join(rootDir, 'src/firebase.ts'), 'utf8');
const headersFile = fs.readFileSync(path.join(rootDir, 'public/_headers'), 'utf8');

test('firestore.rules enforces default-deny catch-all and verified Google Sign-In provider on writes (SEC-08)', () => {
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /request\.auth\.token\.firebase\.sign_in_provider == 'google\.com'/);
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
  assert.equal(firebaseTs.includes('auth.currentUser?.tenantId'), false);
});

test('public/_headers defines strict CSP without script unsafe-inline, HSTS, Referrer-Policy, Permissions-Policy, and nosniff (CFG-02)', () => {
  assert.match(headersFile, /Content-Security-Policy:/);
  const scriptSrc = headersFile.match(/script-src[^;]+/)?.[0] ?? '';
  assert.ok(scriptSrc.length > 0);
  assert.equal(scriptSrc.includes("'unsafe-inline'"), false);
  assert.match(headersFile, /Strict-Transport-Security:/);
  assert.match(headersFile, /X-Content-Type-Options:\s*nosniff/);
  assert.match(headersFile, /Referrer-Policy:/);
  assert.match(headersFile, /Permissions-Policy:/);
  assert.match(headersFile, /img-src[^;]*googleusercontent\.com/);
});

test('wrangler.jsonc uses unified Bun frozen-lockfile build command (CFG-01)', () => {
  const wrangler = fs.readFileSync(path.join(rootDir, 'wrangler.jsonc'), 'utf8');
  assert.ok(wrangler.includes('bun install --frozen-lockfile && bun run build'));
});

test('CI workflow enforces high/critical vulnerability gate, pinned toolchains, and Node 24-ready actions (CFG-03, CFG-04, CFG-05, CFG-06)', () => {
  const ciYml = fs.readFileSync(path.join(rootDir, '.github/workflows/ci.yml'), 'utf8');
  assert.equal(ciYml.includes('bun audit || true'), false);
  assert.ok(ciYml.includes('bun audit --audit-level=high'));
  assert.equal(ciYml.includes('actions/setup-java@v4'), false);
  assert.equal(ciYml.includes('actions/checkout@v4'), false);
  assert.equal(ciYml.includes('bun-version: latest'), false);
  assert.match(ciYml, /bun-version:\s*'[0-9]+\.[0-9]+\.[0-9]+'/);
  assert.match(ciYml, /firebase-tools@[0-9]+\.[0-9]+\.[0-9]+/);
});

test('security_spec.md documents Google Sign-In provider constraint (DOC-01)', () => {
  const spec = fs.readFileSync(path.join(rootDir, 'security_spec.md'), 'utf8');
  assert.ok(spec.includes("request.auth.token.firebase.sign_in_provider == 'google.com'"));
});

test('tests/firestore.rules.test.ts covers owner edits, terminal hidden lock, reactions lifecycle, and /users profile rules (TEST-02)', () => {
  const rulesTest = fs.readFileSync(path.join(rootDir, 'tests/firestore.rules.test.ts'), 'utf8');
  assert.ok(rulesTest.includes('locks hidden comments against owner edits'));
  assert.ok(rulesTest.includes('blocks owner from mutating immutable fields'));
  assert.ok(rulesTest.includes('enforces reaction create on published comments'));
  assert.ok(rulesTest.includes('enforces /users/{uid} token-bound create'));
});

test('frontend discussion rendering avoids dangerous HTML/script sinks and defers Firebase SDK load', () => {
  const discussionTsx = fs.readFileSync(
    path.join(rootDir, 'src/components/DiscussionSection.tsx'),
    'utf8'
  );
  const appTsx = fs.readFileSync(path.join(rootDir, 'src/App.tsx'), 'utf8');
  const boundaryTsx = fs.readFileSync(
    path.join(rootDir, 'src/components/FirebaseErrorBoundary.tsx'),
    'utf8'
  );

  assert.equal(discussionTsx.includes('dangerouslySetInnerHTML'), false);
  assert.equal(discussionTsx.includes('innerHTML'), false);
  assert.equal(discussionTsx.includes('document.write'), false);
  assert.equal(discussionTsx.includes('eval('), false);

  assert.ok(appTsx.includes('IntersectionObserver'));
  assert.equal(boundaryTsx.includes("from '../firebase'"), false);
});
