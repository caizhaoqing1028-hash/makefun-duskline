// Runs tests/pixels.html in headless Chrome and prints its result; exits 1 on any failure.
// Needs the dev server (node tools/serve.mjs) on BASE.
import { openChrome } from './chrome.mjs';

const BASE = process.env.BASE ?? 'http://localhost:8137';
const chrome = await openChrome(9334);
try {
  await chrome.goto(`${BASE}/tests/pixels.html`, '__testsDone', 120000);
  const r = await chrome.evaluate('window.__testResult');
  console.log(`pixel tests: ${r.passed} passed, ${r.failed.length} failed`);
  for (const f of r.failed) console.log(`  FAIL ${f}`);
  process.exitCode = r.failed.length ? 1 : 0;
} finally {
  chrome.close();
}
