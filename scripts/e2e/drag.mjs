// One finger (or a mouse) along straight lines, as a player drags: real input events, sent on time without waiting for the page's
// answers. Waited for, a step takes some 150 ms on a slow machine, and no flick is one.
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const WAYS = {
  finger: { method: 'Input.dispatchTouchEvent', down: 'touchStart', move: 'touchMove', up: 'touchEnd', cancel: 'touchCancel' },
  mouse: { method: 'Input.dispatchMouseEvent', down: 'mousePressed', move: 'mouseMoved', up: 'mouseReleased' },
};

/** Down at a point, then each of `legs` (`[dx, dy]`) in turn, `px` a step every `ms`; none is a tap. It stays down `hold` ms before it
 *  moves and rests `rest` ms before it lifts. `end`: 'up', or 'cancel' when the phone breaks a touch off. `beforeEnd` runs while it is
 *  still down, once the page has had every step. */
export async function dragAlong(page, { x, y }, legs, { px, ms, hold = 0, rest = 0, end = 'up', way = 'finger', beforeEnd = null }) {
  const { method, ...types } = WAYS[way];
  const send = (step, at) => page(method, way === 'mouse'
    ? { type: types[step], ...at, button: 'left', buttons: step === 'up' ? 0 : 1, clickCount: 1 }
    : { type: types[step], touchPoints: step === 'up' || step === 'cancel' ? [] : [{ ...at, id: 1 }] });
  const sent = [send('down', { x, y })];
  await sleep(hold);
  const start = performance.now();
  let at = { x, y }, step = 0;
  for (const [dx, dy] of legs) {
    const from = at, steps = Math.max(1, Math.round(Math.hypot(dx, dy) / px));
    for (let i = 1; i <= steps; i++) {
      await sleep(Math.max(0, start + ++step * ms - performance.now()));
      at = { x: from.x + (dx * i) / steps, y: from.y + (dy * i) / steps };
      sent.push(send('move', at));
    }
  }
  await sleep(rest);
  if (beforeEnd) { await Promise.all(sent); await beforeEnd(); }
  sent.push(send(end, at));
  await Promise.all(sent);
}

/** In one straight line. */
export const drag = (page, from, to, how) => dragAlong(page, from, [to], how);
