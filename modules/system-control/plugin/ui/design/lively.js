/* Harness UI · 跟着鼠标走的柔光 v0.1（2026-12-13）
   只做一件事：鼠标在卡片上移动时，把位置写到卡片的 --mx / --my 上，base.css 用它画一团柔光。
   只有春带彩的 --glow 不透明，别的皮肤下这段脚本跑了也看不出东西。
   用法：HLively.mount(面板根节点)。Shadow DOM 里传 shadowRoot。 */
(function (root) {
  'use strict';
  function mount(scope) {
    const el = scope || document;
    if (el.__hLively) return; el.__hLively = true;
    let raf = 0, last = null;
    el.addEventListener('pointermove', (e) => {
      last = e;
      if (raf) return;
      raf = root.requestAnimationFrame(() => {
        raf = 0;
        const t = last && last.target && last.target.closest ? last.target.closest('.h-card') : null;
        if (!t) return;
        const r = t.getBoundingClientRect();
        t.style.setProperty('--mx', (last.clientX - r.left).toFixed(0) + 'px');
        t.style.setProperty('--my', (last.clientY - r.top).toFixed(0) + 'px');
      });
    }, { passive: true });
  }
  root.HLively = { mount };
})(typeof window !== 'undefined' ? window : globalThis);
