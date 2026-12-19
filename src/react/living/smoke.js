/* The hero smoke on the CPU, from li-canvas.jsx, for browsers without working WebGL. */
/* The same smoke, computed on the CPU at low resolution for browsers that give the page no
   working WebGL (hardware acceleration off, a blocklisted GPU, a shader the driver rejects).
   A line-for-line port of the fragment shader below; the browser's smoothing scales it up. */
export const smkFract = (x) => x - Math.floor(x);
export const smkHash = (x, y) => {
  let a = smkFract(x * 0.1031), b = smkFract(y * 0.1031), c = a;
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d;
  return smkFract((a + b) * c);
};
export const smkNoise = (x, y) => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10), uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = smkHash(ix, iy), b = smkHash(ix + 1, iy), c = smkHash(ix, iy + 1), d = smkHash(ix + 1, iy + 1);
  const lo = a + (b - a) * ux, hi = c + (d - c) * ux;
  return lo + (hi - lo) * uy;
};
export const smkFbm = (x, y) => {
  let v = 0, a = 0.5;
  for (let i = 0; i < 5; i++) { v += a * smkNoise(x, y); const nx = (0.8 * x - 0.6 * y) * 2.03 + 17.3; y = (0.6 * x + 0.8 * y) * 2.03 + 9.1; x = nx; a *= 0.5; }
  return v / 0.96875;
};
export const smkSs = (e0, e1, x) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
/* image rows r0..r1 (top down) of a W x H frame into D, which holds just those rows */
export const smkSmokeRows = (D, W, H, r0, r1, t) => {
  const k = 1.9 / Math.min(W * 0.62, H), tt = t * 0.07;
  for (let ir = r0; ir < r1; ir++) {
    const py = H - 1 - ir, fy = py + 0.5, uvy = fy / H, y = fy * k, row = (ir - r0) * W * 4;
    for (let px = 0; px < W; px++) {
      const fx = px + 0.5, uvx = fx / W, x = fx * k;
      const qx = smkFbm(x, y + tt * 1.2), qy = smkFbm(x + 5.2, y + 1.3 - tt);
      const wx = x + 2.2 * qx, wy = y + 2.2 * qy;
      const rx = smkFbm(wx + 1.7 + tt, wy + 9.2 + tt), ry = smkFbm(wx + 8.3 - tt * 0.8, wy + 2.8 - tt * 0.8);
      const n = smkFbm(x + 2.4 * rx, y + 2.4 * ry);
      const body = Math.min(1, Math.max(0, n * 1.25 + (uvy - 0.35) * 0.55 + 0.12 * Math.sin(uvx * 2 + tt * 3)));
      let m = smkSs(0.10, 0.50, body);
      let r = 0.035 + (0.095 - 0.035) * m, g = 0.095 + (0.255 - 0.095) * m, b = 0.065 + (0.155 - 0.065) * m;
      m = smkSs(0.50, 0.80, body) * 0.85; r += (0.36 - r) * m; g += (0.60 - g) * m; b += (0.44 - b) * m;
      m = smkSs(0.82, 1.0, body) * 0.55; r += (0.70 - r) * m; g += (0.82 - g) * m; b += (0.72 - b) * m;
      let rg = 1 - Math.abs(2 * smkFbm(x * 1.15 + 2 * rx + tt * 2, y * 1.15 + 2 * ry - tt) - 1); rg = rg * rg * rg * rg;
      const w = rg * smkSs(0.15, 0.8, n) * 0.7; r += 0.22 * w; g += 0.38 * w; b += 0.28 * w;
      const cx = uvx - 0.5, cy = uvy - 0.5, v = 1 - 0.35 * (cx * cx + cy * cy) * 2.2;
      const o = row + px * 4;
      D[o] = r * v * 255; D[o + 1] = g * v * 255; D[o + 2] = b * v * 255; D[o + 3] = 255;
    }
  }
};
