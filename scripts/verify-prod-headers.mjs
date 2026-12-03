#!/usr/bin/env node
/**
 * Live HTTP Security Headers verification script for production (CFG-07).
 * Usage:
 *   bun run verify:headers
 *   PROD_URL=https://decuong.tdy.io.vn/ node scripts/verify-prod-headers.mjs
 */

const targetUrl = process.env.PROD_URL || 'https://decuong.tdy.io.vn/';

const res = await fetch(targetUrl, {
  method: 'HEAD',
  redirect: 'follow',
});

if (!res.ok) {
  console.error(`Failed to reach ${targetUrl}: HTTP ${res.status}`);
  process.exit(1);
}

const csp = res.headers.get('content-security-policy') || '';
const hsts = res.headers.get('strict-transport-security') || '';
const nosniff = res.headers.get('x-content-type-options') || '';
const referrer = res.headers.get('referrer-policy') || '';
const permissions = res.headers.get('permissions-policy') || '';

const scriptSrc = csp.match(/script-src[^;]+/)?.[0] || '';

const checks = [
  {
    name: 'Content-Security-Policy present',
    ok: csp.includes("default-src 'self'"),
    value: csp ? 'present' : 'missing',
  },
  {
    name: "CSP script-src has no 'unsafe-inline'",
    ok: scriptSrc.length > 0 && !scriptSrc.includes("'unsafe-inline'"),
    value: scriptSrc || 'missing',
  },
  {
    name: 'CSP img-src restricts external avatars to googleusercontent.com',
    ok: csp.includes('googleusercontent.com'),
    value: csp.match(/img-src[^;]+/)?.[0] || 'missing',
  },
  {
    name: 'Strict-Transport-Security enabled',
    ok: /max-age=\d+/.test(hsts),
    value: hsts || 'missing',
  },
  {
    name: 'X-Content-Type-Options: nosniff',
    ok: nosniff.toLowerCase() === 'nosniff',
    value: nosniff || 'missing',
  },
  {
    name: 'Referrer-Policy: strict-origin-when-cross-origin',
    ok: referrer.toLowerCase() === 'strict-origin-when-cross-origin',
    value: referrer || 'missing',
  },
  {
    name: 'Permissions-Policy present',
    ok: permissions.includes('camera=()') && permissions.includes('microphone=()'),
    value: permissions || 'missing',
  },
];

let failed = 0;
console.log(`Production Security Headers Check — ${targetUrl} (HTTP ${res.status})`);
for (const check of checks) {
  const icon = check.ok ? 'PASS' : 'FAIL';
  console.log(`  [${icon}] ${check.name} -> ${check.value}`);
  if (!check.ok) failed += 1;
}

if (failed > 0) {
  console.error(`\n${failed} header check(s) failed.`);
  process.exit(1);
}

console.log('\nAll production security header checks passed.');
