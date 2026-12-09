/* Living Intelligence · living canvas
   The self-organizing node network and the drifting ink wash from the Audax OS
   landing hero (hero-canvas.jsx), lifted into a hook so our own hero can sit on
   it. A slow WebGL wash, and over it a small network of nodes that are born,
   pass signals and die by Game-of-Life rules: close to how a mycelial mat
   behaves, which is why it is here. */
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
    /* a canvas that holds a WebGL context paints opaque black over its own CSS background, so the fallback goes on the stage behind it and the canvas steps aside */
    const fallback = (on) => { washC.style.display = on ? 'none' : ''; if (washC.parentNode) washC.parentNode.style.background = on ? FALLBACK : ''; };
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
      washResize = () => {
        washC.width = Math.max(2, Math.round(washC.clientWidth * sc)); washC.height = Math.max(2, Math.round(washC.clientHeight * sc));
        gl.viewport(0, 0, washC.width, washC.height);
      };
      washResize();
      washRender = (t) => { gl.uniform1f(uT, t); gl.uniform2f(uR, washC.width, washC.height); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      fallback(false);
      return true;
    };
    if (!initWash()) { washRender = null; washResize = null; fallback(true); }
    /* a GPU reset or a tab starved of memory drops the context: show the gradient meanwhile, rebuild when it returns */
    const onLost = (e) => { e.preventDefault(); washRender = null; washResize = null; fallback(true); };
    const onRestored = () => { if (!initWash()) { washRender = null; washResize = null; fallback(true); } };
    washC.addEventListener('webglcontextlost', onLost);
    washC.addEventListener('webglcontextrestored', onRestored);

    /* reduced motion: one still frame of the smoke, no animation, no network, instead of a flat gradient */
    if (reduce) {
      const still = () => { if (washResize) { washResize(); washRender(18); } };
      still(); window.addEventListener('resize', still);
      return () => {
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
      stop(); io.disconnect();
      window.removeEventListener('resize', onResize);
      washC.removeEventListener('webglcontextlost', onLost);
      washC.removeEventListener('webglcontextrestored', onRestored);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, []);
};

Object.assign(window, { useLivingCanvas });
