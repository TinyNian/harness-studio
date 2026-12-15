// Node 22+，测试环境提供 jsdom 29 后运行 node --test tests/popover.test.cjs。
const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { buildInjectionSource } = require('../plugin/src/cdp.cjs');
const { script, codeHash } = buildInjectionSource();

function workbench(t) {
  const { window } = new JSDOM('<nav data-testid="sidebar-navigation-items"></nav><main></main><aside id="mind-pack-host"></aside><iframe></iframe>', {
    runScripts: 'outside-only', url: 'https://localhost/', pretendToBeVisual: true,
  });
  t.after(() => window.close());
  const doc = window.document;
  window.__harnessControlRpc = () => {};
  const nav = () => doc.querySelector('nav button');
  const shadow = () => doc.querySelector('#system-control-popover-host').shadowRoot;
  const shell = () => shadow().querySelector('.hc-shell');
  function open() {
    window.eval(script);
    // jsdom 不提供 Canvas 和布局，测试只模拟面板初始边界。
    window.HKnot = null;
    nav().click();
    shell().getBoundingClientRect = () => ({ width: 600, height: 732, left: 244, top: 18 });
  }
  function fire(el, type, x = 800, y = 700, pointerId = 3) {
    const EventClass = type.startsWith('pointer') ? window.PointerEvent : window.MouseEvent;
    el.dispatchEvent(new EventClass(type, {
      bubbles: true, composed: true, cancelable: true, clientX: x, clientY: y, pointerId,
    }));
  }
  return { window, doc, open, nav, shell, fire };
}

test('新文档过早执行不留下成功标记，主文档就绪后只挂一个入口', t => {
  const { window, doc, nav } = workbench(t);
  const head = doc.head;
  head.remove();
  window.eval(script);
  assert.equal(window.__harnessControl, undefined);
  doc.documentElement.prepend(head);
  window.eval(script);
  const first = nav();
  assert.ok(first);
  window.eval(script);
  assert.equal(nav(), first);
  assert.equal(window.__harnessControl.codeHash, codeHash);
  const child = doc.querySelector('iframe').contentWindow;
  child.eval(script);
  assert.equal(child.__harnessControl, undefined);
});

test('指针拖动跨换肤重绘，忽略第二根指针和兼容鼠标事件，取消后停止', t => {
  const { window, open, shell, fire } = workbench(t);
  open();
  const old = shell();
  const grip = old.querySelector('.h-panel__grip');
  fire(grip, 'pointerdown');
  fire(grip, 'mousedown');
  window.dispatchEvent(new window.CustomEvent('harness:palette-change', { detail: { mode: 'night' } }));
  assert.equal(old.isConnected, false);
  fire(window, 'pointermove', 900, 650, 8);
  fire(window, 'mousemove', 900, 650);
  assert.equal(shell().style.width, '600px');
  fire(window, 'pointermove', 900, 650);
  assert.equal(shell().style.width, '700px');
  assert.equal(shell().style.height, '682px');
  fire(window, 'pointercancel');
  fire(window, 'pointermove', 950);
  assert.equal(shell().style.width, '700px');
});

test('宿主先拦截 pointerdown 时，鼠标仍能缩放、外部关闭且重开恢复默认尺寸', t => {
  const { window, doc, open, shell, fire, nav } = workbench(t);
  window.addEventListener('pointerdown', e => e.stopImmediatePropagation(), true);
  open();
  const corner = shell().querySelector('[data-hc-rz="se"]');
  fire(corner, 'pointerdown');
  fire(corner, 'mousedown');
  fire(window, 'mousemove', 880, 640);
  fire(window, 'mouseup', 880, 640);
  assert.equal(shell().style.width, '680px');
  assert.equal(shell().style.height, '672px');
  fire(doc.body, 'pointerdown');
  fire(doc.body, 'mousedown');
  assert.equal(nav().dataset.active, 'false');
  nav().click();
  assert.equal(shell().style.width, '600px');
  assert.equal(shell().style.height, 'auto');
});

test('保留内部、小窗和入口操作，宿主只转发 click 时也能关闭且不吞宿主点击', t => {
  const { doc, open, shell, fire, nav } = workbench(t);
  open();
  fire(shell(), 'pointerdown');
  fire(doc.querySelector('aside'), 'mousedown');
  fire(nav(), 'pointerdown');
  assert.equal(nav().dataset.active, 'true');
  const outside = doc.querySelector('main');
  let clicks = 0;
  outside.onclick = () => clicks++;
  outside.click();
  assert.equal(nav().dataset.active, 'false');
  assert.equal(clicks, 1);
});

test('普通失焦不关闭，焦点移到外部 iframe 后关闭', async t => {
  const { window, doc, open, nav } = workbench(t);
  open();
  const blur = async () => {
    window.dispatchEvent(new window.Event('blur'));
    await new Promise(resolve => window.setTimeout(resolve, 0));
  };
  await blur();
  assert.equal(nav().dataset.active, 'true');
  doc.querySelector('iframe').focus();
  await blur();
  assert.equal(nav().dataset.active, 'false');
});

test('小窗口缩小后手柄仍在可视区，卸载时停止拖动', t => {
  const { open, window, shell, fire } = workbench(t);
  open();
  window.innerWidth = 500;
  window.innerHeight = 400;
  window.dispatchEvent(new window.Event('resize'));
  const el = shell();
  assert.equal(el.style.width, '476px');
  assert.equal(el.style.height, 'auto');
  assert.equal(el.getAttribute('data-auto-height'), '1');
  assert.ok(parseInt(el.style.maxHeight, 10) <= 376, `maxHeight should clamp inside 400px viewport, got ${el.style.maxHeight}`);
  fire(el.querySelector('.hc-rz-se'), 'pointerdown');
  window.__harnessControl.stop();
  window.innerWidth = 1200;
  fire(window, 'pointermove', 900);
  assert.equal(el.style.width, '476px');
});

test('默认按内容自适应高度，手动拖拽高度后保留尺寸，双击顶栏恢复自适应', t => {
  const { window, open, shell, fire } = workbench(t);
  open();
  assert.equal(shell().getAttribute('data-auto-height'), '1');
  assert.equal(shell().style.height, 'auto');
  const corner = shell().querySelector('[data-hc-rz="se"]');
  fire(corner, 'pointerdown');
  fire(window, 'pointermove', 860, 620);
  fire(window, 'pointerup', 860, 620);
  assert.equal(shell().getAttribute('data-auto-height'), null);
  assert.equal(shell().style.height, '652px');
  // 仅拖动标题栏移动位置时，保持已锁定的手动高度
  const bar = shell().querySelector('[data-hc-drag]');
  bar.dispatchEvent(new window.MouseEvent('dblclick', { bubbles: true, composed: true }));
  assert.equal(shell().getAttribute('data-auto-height'), '1');
  assert.equal(shell().style.height, 'auto');
});

test('模态弹窗打开时，外部按下和点击都不关闭面板', t => {
  const { doc, open, shell, fire, nav } = workbench(t);
  open();
  const button = doc.createElement('button');
  button.dataset.act = 'open-alerts';
  shell().append(button);
  button.click();
  assert.ok(shell().querySelector('.h-scrim'));
  fire(doc.body, 'pointerdown');
  doc.body.click();
  assert.equal(nav().dataset.active, 'true');
  shell().querySelector('[data-act="close-modal"]').click();
  doc.body.click();
  assert.equal(nav().dataset.active, 'false');
});

test('新版本替换旧实例后，外部点击只触发一次关闭', t => {
  const { window, doc, open, nav, fire } = workbench(t);
  open();
  let calls = 0;
  window.__mindPack = { close() { calls++; } };
  const old = nav();
  window.eval(script.replace(codeHash, 'test-version'));
  window.HKnot = null;
  assert.equal(old.isConnected, false);
  nav().click();
  fire(doc.body, 'pointerdown');
  fire(doc.body, 'mousedown');
  doc.body.click();
  assert.equal(calls, 1);
});
