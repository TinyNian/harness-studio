/* Harness Studio for DeepSeek Harness — 客户端总装配器
   由 dsh-plugin/scripts/build-client.mjs 包装进 window.__ModuleLoader__.load({ id: 'dsh-harness-studio', factory })。
   本文件返回 DSH Cordis client 插件定义：{ name, inject, apply }。 */
(function (root) {
  'use strict';

  function createDshHarnessStudioPlugin(requireFn) {
    let reactLib = null;
    try {
      if (typeof requireFn === 'function') reactLib = requireFn('react');
    } catch {}

    return {
      name: 'dsh-harness-studio',
      inject: ['slots', 'layout', 'locale', 'uiWorkspace'],
      apply(ctx) {
        const studio = root.__DSH_HARNESS_STUDIO__;
        if (!studio) {
          console.error('[dsh-harness-studio] 运行时桥接层未初始化');
          return;
        }

        const boot = async () => {
          studio._attachDshContext(ctx, reactLib);
          if (studio.sidebar && typeof studio.sidebar.start === 'function') {
            studio.sidebar.start();
          }
          if (studio.settings && typeof studio.settings.start === 'function') {
            studio.settings.start(ctx, reactLib);
          }

          // 拉取完整初始状态（catalog / config / doctor / runtime / theme）并按 enabledModules 启动全部已选模块
          const res = await studio.refreshState({ reconcile: true });
          const cfg = res?.config || studio.getState()?.config;
          if (cfg && cfg.onboardingCompleted === false) {
            setTimeout(() => {
              const pathname = String(root.location?.pathname || '');
              const onLoginWizard = /^\/onboarding(\/|$)/i.test(pathname);
              if (!onLoginWizard && studio.settings && !studio.settings.isModalOpen()) {
                studio.settings.openModal('modules');
              }
            }, 900);
          }
        };

        if (document.body) {
          boot().catch((err) => console.error('[dsh-harness-studio] 启动失败:', err));
        } else {
          document.addEventListener('DOMContentLoaded', () => {
            boot().catch((err) => console.error('[dsh-harness-studio] 启动失败:', err));
          }, { once: true });
        }

        if (ctx && typeof ctx.effect === 'function') {
          ctx.effect(() => () => {
            studio._dispose();
          }, 'dsh-harness-studio: cleanup');
        }
      },
    };
  }

  root.__DSH_HARNESS_STUDIO_CREATE_PLUGIN__ = createDshHarnessStudioPlugin;
})(typeof window !== 'undefined' ? window : globalThis);
