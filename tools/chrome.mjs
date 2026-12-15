// A tiny headless-Chrome driver over the DevTools protocol (Node 22+ WebSocket, no packages):
// open, go to a page, wait for a flag, evaluate, capture a JPEG, close.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openChrome(port = 9333) {
  const profile = mkdtempSync(join(tmpdir(), 'duskline-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1280,720', '--force-device-scale-factor=1', '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  let url = null;
  for (let i = 0; i < 60 && !url; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      url = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl ?? null;
    } catch {
      // Still starting.
    }
    if (!url) await sleep(200);
  }
  if (!url) throw new Error('Chrome did not open a page');
  const ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1;
  const waiting = new Map();
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && waiting.has(msg.id)) {
      waiting.get(msg.id)(msg);
      waiting.delete(msg.id);
    }
  });
  const send = (method, params = {}) => {
    const id = nextId++;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((r) => waiting.set(id, r));
  };
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  return {
    send,
    async evaluate(expression) {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      return r.result?.result?.value;
    },
    async goto(url, flag, timeoutMs = 20000) {
      await send('Page.navigate', { url });
      const until = Date.now() + timeoutMs;
      while (Date.now() < until) {
        await sleep(100);
        if ((await this.evaluate(`window.${flag} === true`)) === true) return;
      }
      throw new Error(`${url}: window.${flag} never became true`);
    },
    async jpeg(quality) {
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality });
      return Buffer.from(r.result.data, 'base64');
    },
    close() {
      ws.close();
      proc.kill();
    },
  };
}
