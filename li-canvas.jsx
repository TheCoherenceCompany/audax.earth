/* Living Intelligence · living canvas
   The self-organizing node network and the drifting ink wash from the Audax OS
   landing hero (hero-canvas.jsx), lifted into a hook so our own hero can sit on
   it. A slow WebGL wash, and over it a small network of nodes that are born,
   pass signals and die by Game-of-Life rules: close to how a mycelial mat
   behaves, which is why it is here. */
/* The same smoke, computed on the CPU at low resolution for browsers that give the page no
   working WebGL (hardware acceleration off, a blocklisted GPU, a shader the driver rejects).
   A line-for-line port of the fragment shader below; the browser's smoothing scales it up. */
const smkFract = (x) => x - Math.floor(x);
const smkHash = (x, y) => {
  let a = smkFract(x * 0.1031), b = smkFract(y * 0.1031), c = a;
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d;
  return smkFract((a + b) * c);
};
const smkNoise = (x, y) => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10), uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = smkHash(ix, iy), b = smkHash(ix + 1, iy), c = smkHash(ix, iy + 1), d = smkHash(ix + 1, iy + 1);
  const lo = a + (b - a) * ux, hi = c + (d - c) * ux;
  return lo + (hi - lo) * uy;
};
const smkFbm = (x, y) => {
  let v = 0, a = 0.5;
  for (let i = 0; i < 5; i++) { v += a * smkNoise(x, y); const nx = (0.8 * x - 0.6 * y) * 2.03 + 17.3; y = (0.6 * x + 0.8 * y) * 2.03 + 9.1; x = nx; a *= 0.5; }
  return v / 0.96875;
};
const smkSs = (e0, e1, x) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
/* image rows r0..r1 (top down) of a W x H frame into D, which holds just those rows */
const smkSmokeRows = (D, W, H, r0, r1, t) => {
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
/* the same code, run in background threads so it can afford a sharp frame without stalling the page */
const smkWorkerURL = () => {
  const src = 'const smkFract=' + smkFract + ';const smkHash=' + smkHash + ';const smkNoise=' + smkNoise +
    ';const smkFbm=' + smkFbm + ';const smkSs=' + smkSs + ';const smkSmokeRows=' + smkSmokeRows + ';' +
    'onmessage=function(e){var m=e.data,D=new Uint8ClampedArray(m.W*(m.r1-m.r0)*4);smkSmokeRows(D,m.W,m.H,m.r0,m.r1,m.t);postMessage({id:m.id,r0:m.r0,D:D},[D.buffer]);};';
  return URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
};

const useLivingCanvas = (hostRef, washRef, netRef) => {
  React.useEffect(() => {
    const host = hostRef.current, washC = washRef.current, netC = netRef.current;
    if (!host || !washC || !netC) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const m = { px: -999, py: -999 };
    const onMove = (e) => { const r = host.getBoundingClientRect(); m.px = e.clientX - r.left; m.py = e.clientY - r.top; };
    const onLeave = () => { m.px = -999; m.py = -999; };
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);

    /* ---- layer 1: slow wash (WebGL, no pointer) ---- */
    let washRender = null, washResize = null, sc = 1;
    const FALLBACK = 'linear-gradient(180deg,#0E2419,#1F4D2E 40%,#C8DBC9 88%,#FBFAF3)';
    /* Without working WebGL the smoke is drawn on the CPU into a second, low-resolution canvas
       (a canvas that has held a WebGL context cannot give a 2D one, and paints opaque black, so it steps aside).
       host[data-wash] records which path is running: "webgl", or "cpu:<why>". */
    let cpuC = null, cpuB = null, pool = null;
    const fallback = (on, why) => {
      if (!on) { washC.style.display = ''; washC.parentNode.style.background = ''; if (cpuC) cpuC.style.display = 'none'; if (cpuB) cpuB.style.display = 'none'; host.dataset.wash = 'webgl'; return; }
      host.dataset.wash = 'cpu:' + why;
      washC.style.display = 'none';
      if (!cpuC) { cpuC = document.createElement('canvas'); cpuC.className = 'lh-wash'; cpuC.setAttribute('aria-hidden', 'true'); washC.parentNode.insertBefore(cpuC, washC.nextSibling); }
      cpuC.style.display = '';
      const c2 = cpuC.getContext('2d');
      if (!c2) { washRender = null; washResize = null; washC.parentNode.style.background = FALLBACK; return; }
      washC.parentNode.style.background = FALLBACK; // under the canvas until the first frame lands
      if (!pool) {
        try {
          const url = smkWorkerURL(), n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
          pool = []; for (let i = 0; i < n; i++) pool.push(new Worker(url));
        } catch (e) { pool = null; }
      }
      if (pool) {
        /* frames are computed at 1/div of the hero's size, split by rows across the workers. div adapts:
           sharper while a frame comes back fast, softer if the machine struggles. The canvas is only resized
           in the same task that paints the new frame into it, so it never flashes empty */
        let div = 3.5, img = null, busy = false, jobId = 0, pending = 0, tSent = 0, times = [];
        /* each new frame fades in over the one before it, across roughly the time the next one takes,
           so the smoke flows instead of stepping. cpuB holds the outgoing frame underneath */
        if (!cpuB) { cpuB = document.createElement('canvas'); cpuB.className = 'lh-wash'; cpuB.setAttribute('aria-hidden', 'true'); cpuC.parentNode.insertBefore(cpuB, cpuC); }
        cpuB.style.display = '';
        const b2 = cpuB.getContext('2d');
        let fadeAt = 0, fadeDur = 250, alpha = 1;
        const target = () => [Math.max(8, Math.round(cpuC.clientWidth * sc / div)), Math.max(8, Math.round(cpuC.clientHeight * sc / div))];
        const onMsg = (e) => {
          const m = e.data; if (m.id !== jobId || !img) return;
          img.data.set(m.D, m.r0 * img.width * 4);
          if (--pending > 0) return;
          const dt = performance.now() - tSent;
          if (cpuC.width !== img.width || cpuC.height !== img.height) {
            cpuB.width = cpuC.width = img.width; cpuB.height = cpuC.height = img.height;
            c2.putImageData(img, 0, 0); b2.putImageData(img, 0, 0); alpha = 1; cpuC.style.opacity = '1';
          } else {
            /* bake what is on screen now (outgoing frame under the part-faded incoming one) into the back canvas */
            b2.globalAlpha = alpha; b2.drawImage(cpuC, 0, 0); b2.globalAlpha = 1;
            c2.putImageData(img, 0, 0);
            alpha = 0; cpuC.style.opacity = '0'; fadeAt = performance.now(); fadeDur = Math.min(600, Math.max(120, dt));
          }
          busy = false;
          /* resolution follows the average of the last few frames, with a wide dead band so it settles */
          times.push(dt); if (times.length > 6) times.shift();
          if (times.length === 6) {
            const avg = times.reduce((a, b) => a + b, 0) / 6;
            if (avg > 220 && div < 9) { div = Math.min(9, div * 1.25); times = []; }
            else if (avg < 70 && div > 2.5) { div = Math.max(2.5, div / 1.15); times = []; }
          }
        };
        pool.forEach((w) => { w.onmessage = onMsg; });
        washResize = () => { jobId++; busy = false; };
        washRender = (t) => {
          if (alpha < 1) { alpha = Math.min(1, (performance.now() - fadeAt) / fadeDur); cpuC.style.opacity = alpha.toFixed(3); }
          if (busy) return;
          const [W, H] = target();
          if (!img || img.width !== W || img.height !== H) img = c2.createImageData(W, H);
          busy = true; jobId++; pending = 0; tSent = performance.now();
          const step = Math.ceil(H / pool.length);
          pool.forEach((w, i) => { const r0 = i * step, r1 = Math.min(H, r0 + step); if (r0 < r1) { pending++; w.postMessage({ id: jobId, W, H, r0, r1, t }); } });
        };
        return;
      }
      /* no workers: a small frame on the main thread, about 12 a second */
      let img = null, lastDraw = -1;
      washResize = () => {
        cpuC.width = Math.max(8, Math.round(cpuC.clientWidth * sc / 9)); cpuC.height = Math.max(8, Math.round(cpuC.clientHeight * sc / 9));
        img = c2.createImageData(cpuC.width, cpuC.height); lastDraw = -1;
      };
      washResize();
      washRender = (t) => {
        if (lastDraw >= 0 && t - lastDraw < 0.08) return;
        lastDraw = t; const t1 = performance.now();
        smkSmokeRows(img.data, img.width, img.height, 0, img.height, t); c2.putImageData(img, 0, 0);
        if (performance.now() - t1 > 22 && sc > 0.45) { sc = Math.max(0.45, sc * 0.8); washResize(); }
      };
    };
    const initWash = () => {
      const gl = washC.getContext('webgl', { antialias: false, alpha: false });
      if (!gl) return false;
      const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
      const fs = 'precision highp float;uniform float u_time;uniform vec2 u_res;' +
        'float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}' +
        'float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*f*(f*(f*6.-15.)+10.);' +
        'return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}' +
        'const mat2 R=mat2(0.8,0.6,-0.6,0.8);' +
        'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=R*p*2.03+vec2(17.3,9.1);a*=.5;}return v/.96875;}' +
        'void main(){vec2 uv=gl_FragCoord.xy/u_res.xy;' +
        /* scale the smoke to the narrower side, so a phone in portrait gets as many folds across it as a laptop instead of one zoomed-in, washed-out patch */
        'vec2 p=gl_FragCoord.xy/min(u_res.x*0.62,u_res.y)*1.9;' +
        'float t=u_time*0.07;' +
        /* two rounds of domain warping give the smoke its folds and tendrils */
        'vec2 q=vec2(fbm(p+vec2(0.0,t*1.2)),fbm(p+vec2(5.2,1.3-t)));' +
        'vec2 r=vec2(fbm(p+2.2*q+vec2(1.7,9.2)+t),fbm(p+2.2*q+vec2(8.3,2.8)-t*0.8));' +
        'float n=fbm(p+2.4*r);' +
        'float body=clamp(n*1.25+(uv.y-0.35)*0.55+0.12*sin(uv.x*2.0+t*3.0),0.,1.);' +
        'vec3 ink=vec3(0.035,0.095,0.065),forest=vec3(0.095,0.255,0.155),' +
        'sage=vec3(0.36,0.60,0.44),mist=vec3(0.70,0.82,0.72);' +
        'vec3 col=mix(ink,forest,smoothstep(0.10,0.50,body));' +
        'col=mix(col,sage,smoothstep(0.50,0.80,body)*0.85);' +
        'col=mix(col,mist,smoothstep(0.82,1.0,body)*0.55);' +
        /* thin luminous wisps riding the folds, so the smoke has edges and depth instead of one soft haze */
        'float rg=1.0-abs(2.0*fbm(p*1.15+2.0*r+vec2(t*2.0,-t))-1.0);rg=pow(rg,4.0);' +
        'col+=vec3(0.22,0.38,0.28)*rg*smoothstep(0.15,0.8,n)*0.7;' +
        'vec2 c=uv-0.5;col*=1.0-0.35*dot(c,c)*2.2;' +
        'col+=(hash(gl_FragCoord.xy)-0.5)/180.;' +
        'gl_FragColor=vec4(col,1.0);}';
      let ok = true;
      const sh = (type, src) => {
        const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { ok = false; console.warn('[hero] shader failed:', gl.getShaderInfoLog(o)); }
        return o;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      if (ok && !gl.getProgramParameter(prog, gl.LINK_STATUS)) { ok = false; console.warn('[hero] shader link failed:', gl.getProgramInfoLog(prog)); }
      if (!ok) return false;
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const uT = gl.getUniformLocation(prog, 'u_time'), uR = gl.getUniformLocation(prog, 'u_res');
      /* the smoke is all low frequency, so it renders at 1x even on retina and the browser scales it up.
         `sc` drops further if the GPU cannot keep up (see the loop), so it slows down gracefully instead of stuttering */
      /* cap the shaded area near 1.3 megapixels: a big monitor gains nothing visible above that, and a laptop GPU is spared the load */
      sc = Math.min(sc, Math.sqrt(1.3e6 / Math.max(1, washC.clientWidth * washC.clientHeight)));
      washResize = () => {
        washC.width = Math.max(2, Math.round(washC.clientWidth * sc)); washC.height = Math.max(2, Math.round(washC.clientHeight * sc));
        gl.viewport(0, 0, washC.width, washC.height);
      };
      washResize();
      washRender = (t) => { gl.uniform1f(uT, t); gl.uniform2f(uR, washC.width, washC.height); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      fallback(false);
      return true;
    };
    if (!initWash()) fallback(true, washC.getContext('webgl') ? 'shader' : 'no-webgl');
    /* a GPU reset or a tab starved of memory drops the context: draw the smoke on the CPU meanwhile, rebuild when it returns */
    const onLost = (e) => { e.preventDefault(); fallback(true, 'lost'); };
    const onRestored = () => { if (!initWash()) fallback(true, 'shader'); };
    washC.addEventListener('webglcontextlost', onLost);
    washC.addEventListener('webglcontextrestored', onRestored);

    /* reduced motion: one still frame of the smoke, no animation, no network, instead of a flat gradient */
    if (reduce) {
      const still = () => { if (washResize) { washResize(); washRender(18); } };
      still(); window.addEventListener('resize', still);
      return () => {
        if (cpuC) cpuC.remove(); if (cpuB) cpuB.remove(); if (pool) pool.forEach((w) => w.terminate());
        window.removeEventListener('resize', still);
        host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave);
        washC.removeEventListener('webglcontextlost', onLost); washC.removeEventListener('webglcontextrestored', onRestored);
      };
    }

    /* ---- layer 2: Game-of-Life-inspired network (canvas 2D) ---- */
    const ctx = netC.getContext('2d');
    const LINK = 118, MAXN = 95, MINN = 30;
    let W, H, pts = [], pulses = [];
    const node = (x, y, e) => ({ x, y, vx: 0, vy: 0, energy: e == null ? 0.7 : e, age: 0, nb: 0 });
    const netResize = () => { W = netC.clientWidth; H = netC.clientHeight; netC.width = W * DPR; netC.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); };
    netResize();
    for (let i = 0; i < 60; i++) pts.push(node(Math.random() * W, Math.random() * H, 0.5 + Math.random() * 0.5));
    const flow = (x, y, t) => Math.sin(x * 0.004 + t) * Math.cos(y * 0.005 - t * 0.7) * Math.PI;

    const lifeTick = () => {
      const newborns = [];
      for (const p of pts) {
        if (p.nb < 2) p.energy -= 0.32;
        else if (p.nb <= 3) {
          p.energy += 0.24;
          if (p.energy > 0.65 && pts.length + newborns.length < MAXN && Math.random() < 0.10) {
            let best = null, bd = 1e9;
            for (const q of pts) { if (q === p) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < LINK && d < bd) { bd = d; best = q; } }
            if (best) { newborns.push(node((p.x + best.x) / 2, (p.y + best.y) / 2, 0.45)); p.energy -= 0.18; }
          }
        } else p.energy -= 0.28;
        p.energy = Math.max(0, Math.min(1, p.energy));
      }
      pts = pts.filter(p => p.energy > 0.02);
      for (const n of newborns) pts.push(n);
      while (pts.length < MINN) pts.push(node(Math.random() * W, Math.random() * H, 0.4 + Math.random() * 0.3));
      for (let k = 0; k < 6; k++) {
        const a = pts[(Math.random() * pts.length) | 0];
        const cand = [];
        for (const b of pts) { if (b !== a && Math.hypot(b.x - a.x, b.y - a.y) < LINK) cand.push(b); }
        if (cand.length) { const b = cand[(Math.random() * cand.length) | 0]; pulses.push({ a, b, t: 0, sp: 0.02 + Math.random() * 0.02 }); }
      }
    };

    let acc = 0;
    const netRender = (t) => {
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) p.nb = 0;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < LINK) {
          a.nb++; b.nb++;
          const al = 0.5 * (1 - d / LINK) * Math.min(a.energy, b.energy) + 0.05;
          ctx.strokeStyle = 'rgba(255,255,255,' + al + ')'; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (++acc >= 26) { lifeTick(); acc = 0; }
      for (const p of pts) {
        const ang = flow(p.x, p.y, t); p.vx += Math.cos(ang) * 0.05; p.vy += Math.sin(ang) * 0.05;
        if (m.px > -900) { const mdx = m.px - p.x, mdy = m.py - p.y, md = Math.hypot(mdx, mdy); if (md < 190) { p.vx += mdx / md * 0.5; p.vy += mdy / md * 0.5; } }
        p.vx *= 0.93; p.vy *= 0.93; p.x += p.vx; p.y += p.vy; p.age++;
        if (p.x < 0) p.x += W; if (p.x > W) p.x -= W; if (p.y < 0) p.y += H; if (p.y > H) p.y -= H;
      }
      pulses = pulses.filter(pl => {
        if (pts.indexOf(pl.a) < 0 || pts.indexOf(pl.b) < 0) return false;
        pl.t += pl.sp; const x = pl.a.x + (pl.b.x - pl.a.x) * pl.t, y = pl.a.y + (pl.b.y - pl.a.y) * pl.t;
        ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill();
        if (pl.t >= 1) { pl.b.energy = Math.min(1, pl.b.energy + 0.06); pl.a.energy = Math.max(0, pl.a.energy - 0.03); return false; }
        return true;
      });
      for (const p of pts) {
        const r = 1 + p.energy * 3.2, a = Math.min(1, 0.2 + p.energy * 0.75);
        ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
        if (p.age < 22) { const rr = r + (22 - p.age) * 0.9; ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * (1 - p.age / 22)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 7); ctx.stroke(); }
      }
    };

    const onResize = () => { washResize && washResize(); netResize(); };
    window.addEventListener('resize', onResize);

    let raf = 0, running = false; const t0 = performance.now();
    let last = 0, slow = 0, frames = 0;
    const loop = () => {
      const now = performance.now(), t = (now - t0) / 1000;
      /* if the wash is averaging under ~30fps over a second, shade fewer pixels (down to 0.4x) */
      if (washRender && last) {
        const dt = now - last; frames++; if (dt > 34) slow++;
        if (frames >= 40) { if (slow > 24 && sc > 0.4) { sc = Math.max(0.4, sc * 0.75); washResize(); } frames = 0; slow = 0; }
      }
      last = now;
      if (washRender) washRender(t); netRender(t); raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(loop); } };
    const stop = () => { if (running) { running = false; last = 0; cancelAnimationFrame(raf); } };
    const io = new IntersectionObserver((es) => { es[0].isIntersecting ? start() : stop(); }, { threshold: 0 });
    io.observe(host);
    start();

    return () => {
      stop(); io.disconnect(); if (cpuC) cpuC.remove(); if (cpuB) cpuB.remove(); if (pool) pool.forEach((w) => w.terminate());
      window.removeEventListener('resize', onResize);
      washC.removeEventListener('webglcontextlost', onLost);
      washC.removeEventListener('webglcontextrestored', onRestored);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, []);
};

Object.assign(window, { useLivingCanvas });
