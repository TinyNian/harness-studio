/* Harness UI · 会转的结 v0.1（2026-12-13）
   搬自 Her 手机端原型 V7 的 js/osknot.js：一根三叶结的绳绕横轴转，转到正面是品牌标志那三个环。
   转多快跟着状态走，五档和原型一样：闲着 .008、在想 .004、在听 .022、在写 .025、在说 .07（每 1/60 秒转的弧度）。
   画法：从远到近一小段一小段画，每段先在两边擦出一道细缝再画自己，交叉处看得出谁压着谁。
   用法：<canvas class="h-knot" data-state="thinking"></canvas>，颜色跟随 CSS 的 color；然后 HKnot.mount(根节点)。 */
(function (root) {
  'use strict';
  const N = 300, LENGTH = 30, RADIUS = 5.6, PI2 = Math.PI * 2, STEP = 6;
  const SPEED = { idle: 0.008, thinking: 0.004, listening: 0.022, streaming: 0.025, speaking: 0.07, still: 0 };

  class Knot {
    constructor(canvas, o = {}) {
      this.cv = canvas; this.ctx = canvas.getContext('2d');
      this.rot = o.rot || 0; this.amp = 0; this.weight = o.weight || 0.1; this.minW = o.minW || 1.4;
    }
    fit() {
      const dpr = Math.min(3, root.devicePixelRatio || 1), w = this.cv.clientWidth || 60, h = this.cv.clientHeight || 22;
      if (this.cv.width !== Math.round(w * dpr) || this.cv.height !== Math.round(h * dpr)) { this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); }
      this.w = w; this.h = h; this.dpr = dpr;
    }
    frame(dt, speed, amp, color) {
      this.fit(); this.rot += speed * 60 * dt; this.amp += (amp - this.amp) * Math.min(1, dt * 9);
      const ctx = this.ctx, w = this.w, h = this.h, R = RADIUS * (1 + this.amp * 0.42);
      const scale = Math.min(w * 0.425 / LENGTH, h * 0.4 / (RADIUS * 1.42)), cx = w / 2, cy = h / 2, cs = Math.cos(this.rot), sn = Math.sin(this.rot);
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const P = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, px = LENGTH * Math.sin(PI2 * t), py = R * Math.cos(PI2 * 3 * t), lt = t % 0.25, nT = lt / 0.25, bez = 2 * (1 - nT) * nT * -0.0185 + nT * nT * 0.25;
        let tm = lt - bez; const q = Math.min(Math.floor(t / 0.25), 3); if (q === 0 || q === 2) tm = -tm;
        const pz = R * Math.sin(PI2 * 2 * (t - tm));
        P.push([cx + px * scale, cy + (py * cs - pz * sn) * scale, py * sn + pz * cs]);
      }
      const lw = Math.max(this.minW, RADIUS * 2 * scale * this.weight);
      const chunks = [];
      for (let i = 0; i < N; i += STEP) { let z = 0; for (let k = i; k <= i + STEP; k++) z += P[Math.min(N, k)][2]; chunks.push([i, Math.min(N, i + STEP), z]); }
      chunks.sort((a, b) => a[2] - b[2]);
      const run = (a, b) => { ctx.beginPath(); ctx.moveTo(P[a][0], P[a][1]); for (let k = a + 1; k <= b; k++) ctx.lineTo(P[k][0], P[k][1]); ctx.stroke(); };
      ctx.lineJoin = 'round'; ctx.strokeStyle = color;
      chunks.forEach(([a, b]) => {
        ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = 'butt'; ctx.lineWidth = lw * 2.5; run(a, b);
        ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round'; ctx.lineWidth = lw; run(Math.max(0, a - 1), Math.min(N, b + 1));
      });
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  const live = new Set(); let raf = 0, last = 0;
  const still = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(now) {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    live.forEach((k) => {
      if (!k.cv.isConnected) { live.delete(k); return; }
      if (k.cv.clientWidth === 0) return;
      const state = k.cv.getAttribute('data-state') || 'idle';
      const speed = still() ? 0 : (SPEED[state] ?? SPEED.idle);
      const amp = parseFloat(k.cv.getAttribute('data-amp') || '0') || 0;
      k.frame(dt, speed, amp, getComputedStyle(k.cv).color);
    });
    raf = live.size ? root.requestAnimationFrame(tick) : 0;
  }
  function mount(scope) {
    (scope || document).querySelectorAll('canvas.h-knot').forEach((cv) => {
      if (cv.__hKnot) return;
      const k = new Knot(cv, { weight: parseFloat(cv.getAttribute('data-weight') || '0.1') });
      cv.__hKnot = k; live.add(k);
    });
    if (live.size && !raf) { last = 0; raf = root.requestAnimationFrame(tick); }
  }
  root.HKnot = { Knot, mount, SPEED };
})(typeof window !== 'undefined' ? window : globalThis);
