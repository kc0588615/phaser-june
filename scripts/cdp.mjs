// Headless Chrome over the DevTools Protocol, shared by the game's e2e (scripts/e2e.mjs) and the
// website's (scripts/e2e-site.mjs). No Playwright: the protocol is all either test needs.
//   env: CHROME_PATH (default /usr/bin/google-chrome)
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
// One command that never answers would stall a run for good: waitFor's own limit is only read between answers.
const COMMAND_TIMEOUT_MS = Number(process.env.E2E_COMMAND_TIMEOUT_MS ?? 600_000);

/** The browser, or the tab a command was for, is gone: trying again can't help. */
export class Gone extends Error {}
/** Chrome's code for a command to a tab that has closed. */
const NO_SESSION = -32001;

/** A minimal Chrome DevTools Protocol client over the browser's WebSocket. */
export function connect(url) {
  const ws = new WebSocket(url);
  let nextId = 0;
  const pending = new Map();
  const listeners = [];
  /** Why nothing can be sent any more; null while connected. */
  let ended = null;
  /** Fails these commands. Each gets a handler first, so one that nobody waits for any more can't end the run before its report. */
  const giveUp = (ids, error) => {
    for (const id of ids) {
      const { answer, reject, timer } = pending.get(id);
      pending.delete(id);
      clearTimeout(timer);
      answer.catch(() => {});
      reject(error);
    }
  };
  const end = why => { ended ??= new Gone(why); giveUp([...pending.keys()], ended); };
  ws.onclose = () => end('Chrome is gone: its connection closed');
  ws.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const waiting = message.id && pending.get(message.id);
    if (waiting && message.error?.code === NO_SESSION) {
      giveUp([message.id], new Gone(`${waiting.method}: ${message.error.message}`));
    } else if (waiting) {
      pending.delete(message.id);
      clearTimeout(waiting.timer);
      if (message.error) waiting.reject(new Error(`${waiting.method}: ${message.error.message}`));
      else waiting.resolve(message.result);
    } else {
      // Chrome doesn't answer what a tab still had to do when it closed.
      if (message.method === 'Target.detachedFromTarget') giveUp([...pending].filter(([, { sessionId }]) => sessionId === message.params.sessionId).map(([id]) => id), new Gone('the tab has closed'));
      for (const listener of listeners) listener(message);
    }
  };
  return {
    opened: new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error(`Could not connect to ${url}`)); }),
    send: (method, params = {}, sessionId) => {
      const { promise: answer, resolve, reject } = Promise.withResolvers();
      const id = ++nextId;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`${method}: no answer in ${COMMAND_TIMEOUT_MS / 1000} s`)); }, COMMAND_TIMEOUT_MS);
      pending.set(id, { answer, resolve, reject, method, timer, sessionId });
      if (ended) giveUp([id], ended);
      else ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
      return answer;
    },
    on: listener => listeners.push(listener),
    close: () => { end('the browser was closed'); ws.close(); },
  };
}

export function launchChrome(profileDir) {
  const chrome = spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profileDir}`, '--no-first-run', '--no-default-browser-check',
    '--enable-unsafe-swiftshader', '--mute-audio', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const endpoint = new Promise((resolve, reject) => {
    let output = '';
    chrome.stderr.on('data', chunk => {
      output += chunk;
      const match = output.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolve(match[1]);
    });
    chrome.on('error', reject);
    chrome.on('exit', code => reject(new Error(`Chrome exited early (code ${code})`)));
    setTimeout(() => reject(new Error('Chrome did not start in 20 s')), 20_000).unref(); // or a short script would wait for it at its end
  });
  return { chrome, endpoint };
}

/** Chrome on a fresh profile, connected. `close()` ends it and removes the profile; so does a kill signal. */
export async function startBrowser() {
  const profileDir = mkdtempSync(path.join(os.tmpdir(), 'cc-e2e-'));
  const { chrome, endpoint } = launchChrome(profileDir);
  // A killed run (timeout, Ctrl-C) would otherwise orphan Chrome and slow every later run.
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.once(signal, () => {
      chrome.kill('SIGKILL');
      rmSync(profileDir, { recursive: true, force: true });
      process.exit(130);
    });
  }
  let browser;
  const close = async () => {
    browser?.close();
    chrome.kill();
    await sleep(300);
    rmSync(profileDir, { recursive: true, force: true });
  };
  try {
    browser = connect(await endpoint);
    await browser.opened;
  } catch (error) {
    await close();
    throw error;
  }
  return { browser, close };
}

/** A new tab (in `browserContextId`, a context made with Target.createBrowserContext, when given): `page(method, params)` sends to it; `evaluate(fn, ...args)` runs `fn` in it and returns its JSON value; `waitFor` polls `evaluate`. */
export async function openPage(browser, browserContextId) {
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const page = (method, params) => browser.send(method, params, sessionId);
  const evaluate = async (fn, ...args) => {
    const { result, exceptionDetails } = await page('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  /** Polls `fn` until it returns a truthy value (that value), or throws after `timeoutMs`. */
  const waitFor = async (fn, what, timeoutMs = 30_000, ...args) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const value = await evaluate(fn, ...args).catch(error => { if (error instanceof Gone) throw error; return null; });
      if (value) return value;
      await sleep(250);
    }
    throw new Error(`Timed out waiting for ${what}`);
  };
  return { targetId, sessionId, page, evaluate, waitFor };
}
