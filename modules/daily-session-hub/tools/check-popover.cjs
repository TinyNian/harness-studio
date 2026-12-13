// Node 22+，仅此测试需要 jsdom 29。运行 node tools/check-popover.cjs。
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { buildInjectionSource } = require('../plugin/src/cdp.cjs');

async function check() {
  const { window } = new JSDOM('<nav data-testid="sidebar-navigation-items"></nav>', {
    runScripts: 'outside-only', url: 'https://example.test/', pretendToBeVisual: true,
  });
  const { document } = window;
  const { script, codeHash } = buildInjectionSource();
  const fire = (el, type, x = 0, y = 0, pointerId = 1) => {
    const Event = type.startsWith('mouse') ? window.MouseEvent : window.PointerEvent;
    el.dispatchEvent(new Event(type, {
      bubbles: true, composed: true, cancelable: true, clientX: x, clientY: y, pointerId,
    }));
  };
  const host = () => document.getElementById('daily-session-hub-popover-host');
  const shell = () => host().shadowRoot.querySelector('[data-shell]');
  const grip = () => shell().querySelector('[data-resize="se"]');
  const size = () => [shell().style.width, shell().style.height];
  // jsdom 不排版，用插件写入的实际定位尺寸模拟布局测量。
  function measure() {
    const el = shell();
    el.getBoundingClientRect = () => Object.fromEntries(
      ['left', 'top', 'width', 'height'].map(key => [key, parseFloat(el.style[key])]),
    );
  }
  try {
    let blockPointer = false;
    window.addEventListener('pointerdown', e => {
      if (blockPointer) e.stopImmediatePropagation();
    }, true);
    for (const type of ['pointerdown', 'pointermove', 'pointerup']) {
      document.addEventListener(type, e => e.stopPropagation(), true);
    }
    window.eval(script);
    document.querySelector('.dsh-nav-item').click();
    assert.deepEqual(size(), ['640px', '660px']);
    measure();
    fire(grip(), 'pointerdown', 800, 650);
    shell().querySelector('button').dispatchEvent(new window.FocusEvent('blur', { composed: true }));
    fire(document.body, 'pointermove', 740, 610);
    assert.deepEqual(size(), ['580px', '620px']);
    fire(document.body, 'pointerup', 740, 610, 2);
    // 等待打开时的异步刷新，确认手柄没有中途被替换。
    await new Promise(resolve => setImmediate(resolve));
    fire(document.body, 'pointermove', 730, 600);
    fire(document.body, 'pointerup', 730, 600);
    assert.deepEqual(size(), ['570px', '610px']);
    measure();
    fire(grip(), 'pointerdown');
    fire(grip(), 'pointercancel');
    fire(document.body, 'pointermove', 100, 100);
    assert.deepEqual(size(), ['570px', '610px']);
    fire(grip(), 'pointerdown');
    window.dispatchEvent(new window.FocusEvent('blur'));
    fire(document.body, 'pointermove', 100, 100);
    assert.deepEqual(size(), ['570px', '610px']);

    blockPointer = true;
    fire(grip(), 'pointerdown');
    fire(grip(), 'mousedown');
    fire(document.body, 'mousemove', 50, 30);
    fire(document.body, 'mouseup');
    assert.deepEqual(size(), ['620px', '640px']);
    for (const id of ['mind-pack-host', 'praise-me-host']) {
      const child = document.createElement('div');
      child.id = id;
      document.body.append(child);
      fire(child, 'mousedown');
      fire(child, 'click');
    }
    fire(shell(), 'click');
    assert.equal(shell().hidden, false);
    fire(document.body, 'pointerdown');
    fire(document.body, 'mousedown');
    assert.equal(shell().hidden, true);
    window.__dailySessionHub.open();
    fire(host(), 'click');
    assert.equal(shell().hidden, true);

    blockPointer = false;
    window.__dailySessionHub.open();
    await new Promise(resolve => setImmediate(resolve));
    measure();
    fire(grip(), 'pointerdown');
    const oldShell = shell();
    window.eval(script.replace(codeHash, 'test-reload'));
    fire(document.body, 'pointermove', 100, 100);
    assert.equal(oldShell.style.width, '620px');
    let requests = 0;
    window.__dailySessionHubRpc = () => requests++;
    window.dispatchEvent(new window.FocusEvent('focus'));
    assert.equal(requests, 0);
    delete window.__dailySessionHubRpc;
    assert.equal(document.querySelectorAll('.dsh-nav-item').length, 1);
    document.querySelector('.dsh-nav-item').click();
    assert.equal(shell().hidden, false);
    fire(document.body, 'pointerdown');
    assert.equal(shell().hidden, true);
    console.log('浮窗缩放、取消、刷新、外部关闭及重新注入通过');
  } finally {
    window.close();
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
