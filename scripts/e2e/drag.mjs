// One finger (or a mouse) in a straight line, as a player drags: real input events, sent on time without waiting for the page's
// answers. Waited for, a step takes some 150 ms on a slow machine, and no flick is one.
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const WAYS = {
  finger: { method: 'Input.dispatchTouchEvent', down: 'touchStart', move: 'touchMove', up: 'touchEnd', cancel: 'touchCancel' },
  mouse: { method: 'Input.dispatchMouseEvent', down: 'mousePressed', move: 'mouseMoved', up: 'mouseReleased' },
};

/** `px` a step every `ms`, resting `rest` ms before it lifts. `end`: 'up', or 'cancel' when the phone breaks a touch off. */
export async function drag(page, { x, y }, [dx, dy], { px, ms, rest = 0, end = 'up', way = 'finger' }) {
  const { method, ...types } = WAYS[way];
  const send = (step, at) => page(method, way === 'mouse'
    ? { type: types[step], ...at, button: 'left', buttons: step === 'up' ? 0 : 1, clickCount: 1 }
    : { type: types[step], touchPoints: step === 'up' || step === 'cancel' ? [] : [{ ...at, id: 1 }] });
  const steps = Math.max(1, Math.round(Math.hypot(dx, dy) / px)), start = performance.now(), sent = [send('down', { x, y })];
  for (let i = 1; i <= steps; i++) {
    await sleep(Math.max(0, start + i * ms - performance.now()));
    sent.push(send('move', { x: x + (dx * i) / steps, y: y + (dy * i) / steps }));
  }
  await sleep(rest);
  sent.push(send(end, { x: x + dx, y: y + dy }));
  await Promise.all(sent);
}
