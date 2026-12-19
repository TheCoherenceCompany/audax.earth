/* One worker of the CPU smoke pool (see li-canvas.jsx): renders rows r0..r1 of a frame. */
import { smkSmokeRows } from './smoke.js';

onmessage = (e) => {
  const m = e.data;
  const D = new Uint8ClampedArray(m.W * (m.r1 - m.r0) * 4);
  smkSmokeRows(D, m.W, m.H, m.r0, m.r1, m.t);
  postMessage({ id: m.id, r0: m.r0, D }, [D.buffer]);
};
