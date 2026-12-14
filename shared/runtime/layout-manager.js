/* Harness Studio · 公共位置与几何布局管理器
   收口全部 6 个业务模块的默认位置、侧栏锚点间距、安全边距与宽高夹紧，
   并自动叠加当前生效 Theme Pack 的 layoutOverrides。 */
(function (root, factory) {
  'use strict';
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  if (root) {
    root.HarnessLayout = mod;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function (root) {
  'use strict';

  const DEFAULT_METRICS = {
    dockGap: 10,
    dockTop: 18,
    dockBottom: 18,
    viewportPad: 12,
    widgetGap: 14,
    fallbackDockX: 244,
  };

  function clamp(v, min, max) {
    if (max < min) return min;
    return Math.max(min, Math.min(max, v));
  }

  function getLayoutMetrics(moduleId) {
    const T = root && root.HarnessThemes;
    const bus = root && root.HarnessThemeBus;
    let packLayout = null;
    if (bus && typeof bus.getEffective === 'function') {
      const eff = bus.getEffective(moduleId);
      packLayout = eff && eff.layout;
    } else if (T && T.DEFAULT_LAYOUT) {
      packLayout = T.DEFAULT_LAYOUT;
    }
    return Object.assign({}, DEFAULT_METRICS, packLayout || {});
  }

  /**
   * 统一计算主面板浮窗几何（role-manager / daily-session-hub / system-control / tiny-inbox）。
   */
  function resolvePanelGeom(moduleId, opts) {
    const o = opts || {};
    const m = getLayoutMetrics(moduleId);
    const vw = Number(o.vw) || (root && root.innerWidth) || 1280;
    const vh = Number(o.vh) || (root && root.innerHeight) || 800;
    const pad = Number.isFinite(o.viewportPad) ? o.viewportPad : m.viewportPad;
    const dockTop = Number.isFinite(o.dockTop) ? o.dockTop : m.dockTop;
    const dockBottom = Number.isFinite(o.dockBottom) ? o.dockBottom : m.dockBottom;
    const dockGap = Number.isFinite(o.dockGap) ? o.dockGap : m.dockGap;

    const maxW = Math.max(1, vw - pad * 2);
    const maxH = Math.max(1, vh - pad * 2);
    const minW = Math.min(Number(o.minW) || 520, maxW);
    const minH = Math.min(Number(o.minH) || 400, maxH);

    const ratio = Number(o.widthRatio) || 0.46;
    const maxDefW = Number(o.maxDefaultW) || 760;
    const minDefW = Number(o.minDefaultW) || 580;
    const defW = Number.isFinite(o.defaultW)
      ? o.defaultW
      : Math.min(maxDefW, Math.max(minDefW, Math.round(vw * ratio)));
    const defH = Number.isFinite(o.defaultH)
      ? o.defaultH
      : Math.max(minH, vh - dockTop - dockBottom);

    const saved = o.saved || {};
    const w = Math.round(clamp(Number.isFinite(saved.w) ? Number(saved.w) : defW, minW, maxW));
    const h = Math.round(clamp(Number.isFinite(saved.h) ? Number(saved.h) : defH, minH, maxH));

    const anchor = typeof o.getAnchorRect === 'function' ? o.getAnchorRect() : o.anchorRect;
    const dockX = anchor && anchor.right > 0
      ? Math.round(anchor.right + dockGap)
      : m.fallbackDockX;

    const rawX = saved.x != null ? Number(saved.x) : (saved.left != null ? Number(saved.left) : dockX);
    const rawY = saved.y != null ? Number(saved.y) : (saved.top != null ? Number(saved.top) : dockTop);

    const x = Math.round(clamp(Number.isFinite(rawX) ? rawX : dockX, pad, Math.max(pad, vw - w - pad)));
    const y = Math.round(clamp(Number.isFinite(rawY) ? rawY : dockTop, pad, Math.max(pad, vh - h - pad)));

    return { x, y, left: x, top: y, w, h, dockX, dockTop, pad };
  }

  /**
   * 统一计算顶栏挂件浮窗几何（mind-pack / praise-me）。
   */
  function resolveWidgetGeom(moduleId, opts) {
    const o = opts || {};
    const m = getLayoutMetrics(moduleId);
    const vw = Number(o.vw) || (root && root.innerWidth) || 1280;
    const vh = Number(o.vh) || (root && root.innerHeight) || 800;
    const pad = Number.isFinite(o.viewportPad) ? o.viewportPad : Math.max(12, m.viewportPad);
    const gap = Number.isFinite(o.widgetGap) ? o.widgetGap : m.widgetGap;

    const minW = Number(o.minW) || 340;
    const maxW = Math.min(Number(o.maxW) || 560, vw - pad * 2);
    const minH = Number(o.minH) || 400;
    const maxH = Math.max(minH, vh - pad * 2);

    const saved = o.saved || {};
    const w = Math.round(clamp(Number.isFinite(saved.w) ? Number(saved.w) : (Number(o.defaultW) || 408), Math.min(minW, maxW), maxW));
    const hostRect = o.hostRect || null;
    const anchorRect = o.anchorRect || null;
    const baseH = hostRect && hostRect.height ? hostRect.height : (vh - m.dockTop - m.dockBottom);
    const defH = Number.isFinite(o.defaultH) ? o.defaultH : Math.min(Math.max(460, Math.round(baseH * 0.82)), maxH);
    const h = Math.round(clamp((saved.userDragged && Number.isFinite(saved.h)) ? Number(saved.h) : defH, Math.min(minH, maxH), maxH));

    let x = saved.userDragged && Number.isFinite(saved.x) ? Number(saved.x) : null;
    let y = saved.userDragged && Number.isFinite(saved.y) ? Number(saved.y) : null;

    if (x == null || y == null) {
      if (hostRect && hostRect.right > 0) {
        if (hostRect.right + gap + w <= vw - pad) {
          x = Math.round(hostRect.right + gap);
        } else {
          x = Math.round(hostRect.right - w - 12);
        }
        y = Math.round(Math.max(m.dockTop, hostRect.top + 8));
      } else if (anchorRect && anchorRect.right > 0) {
        x = Math.round(anchorRect.right + gap);
        y = Math.round(Math.max(m.dockTop, anchorRect.top - 10));
      } else {
        x = Math.round(vw - w - pad - 12);
        y = m.dockTop;
      }
    }

    x = Math.round(clamp(x, pad, Math.max(pad, vw - w - pad)));
    y = Math.round(clamp(y, pad, Math.max(pad, vh - h - pad)));
    return { x, y, left: x, top: y, w, h };
  }

  return {
    DEFAULT_METRICS,
    clamp,
    getLayoutMetrics,
    resolvePanelGeom,
    resolveWidgetGeom,
  };
});
