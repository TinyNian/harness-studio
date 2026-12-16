/**
 * dsh-harness-studio — DeepSeek Harness Client Bundle
 * 由 dsh-plugin/scripts/build-client.mjs 自动生成，请勿手改！
 * buildHash: 7cb7a123821d
 * modules(7/7): harness-theme.js, mind-pack.js, praise-me.js, role-manager.js, daily-session-hub.js, system-control.js, tiny-inbox.js
 * pending: (none)
 */
window.__ModuleLoader__.load({
  id: 'dsh-harness-studio',
  factory: function (require) {
    'use strict';

/* ===== [DATA] shared-css & bundled-theme-css ===== */
window.__DSH_HARNESS_STUDIO_SHARED_CSS__ = {"designCss":"/* shared/design/tokens.css */\n/* Harness UI · tokens v0.8.2（2026-12-13）\n   取值来源：Her 手机端原型 V7；推导方法照 CA Design System（少数槽位 + color-mix）。\n   挂在 :root、:host、.h-root 三处：普通页面、Shadow DOM、局部容器都能用。\n   换肤只改一个属性 data-palette：her（素白，默认）/ spring（春带彩）/ night（暗夜）。\n   「自动」由脚本按宿主明暗解析成 her 或 night 再写到属性上，这个文件不处理。\n   v0.2：晴空和淡苔换成春带彩；玻璃红的边线改成均匀一圈，不再用上下偏移的内阴影。\n   v0.3：状态色和分类色每套皮肤各配一组，取值在 OKLCH 里定（明度 L、彩度 C、色相 H）：\n     素白  五个分类色明度都是 0.56，彩度 0.10 上下。压低彩度，像矿物颜料。\n     春带彩 彩度 0.11 到 0.15，明度错开：紫和蓝深，黄浅。蓝、绿、红的色相都朝紫偏。\n     暗夜  和素白同一组色相，明度提到 0.64，彩度不变。\n   v0.7：阴影里不再放上下偏移的内高光（inset 0 1px 0 白 这一类）。边线只有均匀一圈这一种，高光都画在面里面。春带彩的紫降了彩度。\n   分类色按固定顺序取：紫、绿、黄、蓝、红。三套都按红绿色觉障碍模拟检查过相邻两色。\n   状态色和分类色的色相错开，免得一条绿色进度条被读成「正常」。 */\n\n:root, :host, .h-root {\n  /* ── 八个基础槽位 ── */\n  --paper: #fafafb;            /* 底 */\n  --ink: #1b1d22;              /* 文字，也是墨色主按钮的底 */\n  --acc: #23262d;              /* 强调：开关、勾选、焦点环、链接 */\n  --her: #E2373A;              /* 品牌红，各套主题不变 */\n  --danger: #e63839;   /* 破坏性操作、报错      L .61  C .21  H 26 */\n  --success: #0ea361;   /* 完成、在线、正常      L .63  C .15  H 156 */\n  --info: #2580e2;   /* 进行中、提示          L .60  C .17  H 254 */\n  --warning: #e39420;   /* 待处理、告警          L .73  C .15  H 70 */\n\n  /* ── 材质量 ── */\n  --glass: 255, 255, 255;      /* 玻璃底色 */\n  --shade: 74, 80, 92;         /* 阴影色 */\n  --hi: 1;                     /* 白色高光的强度，暗夜降到 .2 */\n  --hero: linear-gradient(180deg, #e8ebf0 0%, #eef0f4 100%);   /* 面板顶部色块 */\n  --aura: none;                /* 外壳里垫的彩色柔光，只有春带彩有 */\n  --grain-o: 0;                /* 磨砂颗粒的浓度，只有春带彩有 */\n  --shell-g1: .92; --shell-g2: .86; --shell-blur: 20px;        /* 外壳的透明度和模糊量 */\n\n  /* ── 由槽位推导 ── */\n  --ink-2: color-mix(in srgb, var(--ink) 74%, transparent);\n  --ink-3: color-mix(in srgb, var(--ink) 56%, transparent);\n  --ink-4: color-mix(in srgb, var(--ink) 36%, transparent);\n  --line: color-mix(in srgb, var(--ink) 10%, transparent);\n  --line-2: color-mix(in srgb, var(--ink) 16%, transparent);\n  --fill-1: color-mix(in srgb, var(--ink) 4%, transparent);    /* 悬停底、卡内分块 */\n  --fill-2: color-mix(in srgb, var(--ink) 7%, transparent);    /* 次要按钮、分段器轨道 */\n  --fill-3: color-mix(in srgb, var(--ink) 11%, transparent);   /* 按下 */\n  --on-ink: var(--paper);      /* 墨底上的字 */\n  --on-her: #fff;\n  --ink-bg: var(--ink);        /* 墨色按钮的底，春带彩换成带紫的渐变 */\n\n  --acc-soft: color-mix(in srgb, var(--acc) 12%, transparent);\n  --her-soft: color-mix(in srgb, var(--her) 12%, transparent);\n  --danger-soft: color-mix(in srgb, var(--danger) 12%, transparent);\n  --success-soft: color-mix(in srgb, var(--success) 14%, transparent);\n  --info-soft: color-mix(in srgb, var(--info) 12%, transparent);\n  --warning-soft: color-mix(in srgb, var(--warning) 16%, transparent);\n  --her-text: color-mix(in oklab, var(--her) 72%, var(--ink));\n  --danger-text: color-mix(in oklab, var(--danger) 68%, var(--ink));\n  --success-text: color-mix(in oklab, var(--success) 58%, var(--ink));\n  --info-text: color-mix(in oklab, var(--info) 68%, var(--ink));\n  --warning-text: color-mix(in oklab, var(--warning) 56%, var(--ink));\n\n  /* 分类色：只给图表、进度条、卡片色调用，不给文字。按这个顺序取，不跳着用 */\n  --tone-violet: #8567de;   /* L .60  C .175  H 292 */\n  --tone-jade: #07af81;   /* L .67  C .14   H 166 */\n  --tone-amber: #e6a826;   /* L .77  C .15   H 80   对白底 2.0:1，旁边要有文字 */\n  --tone-azure: #358ae9;   /* L .63  C .165  H 254 */\n  --tone-rose: #e5557a;   /* L .65  C .18   H 8 */\n\n  /* ── 面 ── */\n  --surface: linear-gradient(180deg, rgba(var(--glass), .9), rgba(var(--glass), .68));  /* 卡片 */\n  --raise: rgba(255, 255, 255, .96);                 /* 浮起的小面：分段器选中项、图标按钮 */\n  --field: rgba(var(--glass), .72);                  /* 输入框 */\n  --scrim: color-mix(in srgb, var(--ink) 26%, transparent);\n  --bubble: color-mix(in srgb, var(--ink) 4%, var(--paper));     /* 自己发的那一侧气泡的底色，只给自己那侧用。对方的发言、记录卡片用 --surface 的白底 */\n  --bubble-rim: rgba(255, 255, 255, calc(.94 * var(--hi)));       /* 气泡底色外沿的一圈白边 */\n  --sh-bubble: 0 0 0 1px rgba(var(--shade), .17), 0 6px 16px -10px rgba(var(--shade), .4);   /* 白边外面一道看得清的细线，再加一层贴身的小投影。线太淡、投影太散，气泡的边就会发虚 */\n  --glow: transparent;                               /* 卡片上跟着鼠标走的柔光，只有春带彩有 */\n  --sheen: none;                                     /* 墨色按钮悬停时扫过的一道光，只有春带彩有 */\n\n  /* ── 小件上的细节：素白和暗夜都是最朴素的取值，春带彩在这里加东西 ── */\n  --on-bg: var(--acc);          /* 开关打开、复选框勾上以后的底 */\n  --ribbon: var(--acc);         /* 一条细色带：导航选中项的竖条、进行中的进度条。春带彩是紫、金、蓝三色 */\n  --edge-ink: none;             /* 墨色按钮和选中胶囊外面的一圈镶边 */\n  --edge-card: none;            /* 卡片外面的一圈折光边线 */\n  --bar-gloss: linear-gradient(transparent, transparent), linear-gradient(180deg, rgba(255, 255, 255, .34), rgba(255, 255, 255, 0) 58%);   /* 进度条填充上的高光。第一层留给春带彩的流光 */\n  --tile-gloss: none;           /* 图标底块上的高光 */\n  --tile-ring: 0%;              /* 图标底块一圈同色细边的浓度 */\n  --tile-hover: none;           /* 卡片悬停时图标底块的小动作 */\n  --badge-ring: 14%;   /* 灰色徽章一圈细边的浓度 */\n  --sep: var(--line);           /* 分隔线 */\n  --halo-a: 24%; --halo-stop: 96%; --halo-size: 170px;   /* 色调卡角上那团光晕的浓度、收边位置和大小。颜色默认跟 --tone，写了 --halo-c 就用它 */\n  --iris: none;                 /* 玻璃边线上晕彩的慢转，只有春带彩有 */\n  --bar-c: var(--ink);          /* 进度条没写 --c 时的颜色，春带彩是三色带 */\n  --bar-flow: none;             /* 进度条上流过的一道光，只有春带彩有 */\n  --aura-o: 1;                  /* 整页应用里柔光的浓度 */\n  --veil: none;                 /* 铺满整个底的一层朦胧彩色，只有春带彩有 */\n  --veil-o: 1;                  /* 整页应用里这层朦胧的浓度 */\n  --badge-a1: 8%; --badge-a2: 19%; --badge-edge: 24%; --badge-sh: 0%;   /* 彩色徽章：顶部和底部的底色浓度、细边浓度、底下那点同色影子的浓度 */\n  --icon-fill: .14;             /* 图标填充层的浓度；颜色写在 --icon-tint 上，默认和线同色 */\n  --rule: var(--line);          /* 整页应用顶栏下面那条线 */\n  --kpi-family: var(--sans); --kpi-weight: 600; --kpi-size: var(--fs-kpi); --kpi-track: -.01em;   /* 大数字 */\n\n  /* ── 玻璃：渐变白底 + 模糊 + 渐变描边 + 阴影 ── */\n  --edge: linear-gradient(128deg,\n      rgba(255, 255, 255, calc(.95 * var(--hi))), rgba(255, 255, 255, calc(.34 * var(--hi))) 22%,\n      rgba(255, 255, 255, calc(.05 * var(--hi))) 44%, rgba(255, 255, 255, calc(.05 * var(--hi))) 58%,\n      rgba(255, 255, 255, calc(.3 * var(--hi))) 80%, rgba(255, 255, 255, calc(.8 * var(--hi))));\n  --sh-glass: 0 16px 36px -18px rgba(var(--shade), .42), 0 3px 9px -3px rgba(var(--shade), .12);\n\n  /* ── 阴影：边线都写在第一层，不用 border ── */\n  --sh-shell: 0 0 0 1px rgba(var(--shade), .16), 0 36px 80px -30px rgba(var(--shade), .6), 0 10px 24px -12px rgba(var(--shade), .24);\n  --sh-card: 0 0 0 1px var(--line), 0 12px 26px -20px rgba(var(--shade), .5), 0 1px 3px -1px rgba(var(--shade), .1);\n  --sh-pop: 0 0 0 1px var(--line-2), 0 22px 48px -22px rgba(var(--shade), .58), 0 4px 12px -6px rgba(var(--shade), .2);\n  --sh-ctl: 0 0 0 1px var(--line), 0 1px 2px rgba(var(--shade), .1), 0 5px 10px -7px rgba(var(--shade), .35);   /* 只给白色的小面用：图标按钮、分段器选中项。彩色实底按钮用 --sh-ink */\n  --sh-ink: 0 1px 2px rgba(var(--shade), .28), 0 6px 12px -8px rgba(var(--shade), .6);   /* 墨色和彩色实底按钮的投影 */\n\n  /* ── 玻璃红：顶部照进来的光、底边透出去的暖光、红的本色，三层。\n     边线是 --edge-gr 画的均匀一圈（上亮下暗），阴影里不再放上下偏移的内阴影，免得边线和红的本体看着错开一个像素 ── */\n  --gr: radial-gradient(120% 90% at 50% -30%, rgba(255, 255, 255, .36), rgba(255, 255, 255, 0) 62%),\n        radial-gradient(96% 78% at 50% 132%, rgba(255, 186, 170, .6), rgba(255, 186, 170, 0) 62%),\n        linear-gradient(180deg, rgba(230, 52, 56, .9), rgba(214, 36, 42, .95));\n  --edge-gr: linear-gradient(180deg, rgba(176, 24, 32, .5), rgba(150, 14, 22, .72));   /* 比本色深的一圈细边，把边缘收干净。顶上的亮光由 --gr 第一层给 */\n  --sh-gr: 0 8px 16px -8px rgba(226, 55, 58, .5), 0 1px 3px -1px rgba(150, 16, 24, .25), inset 0 0 9px rgba(255, 150, 138, .3);\n\n  /* ── 字 ── */\n  --sans: \"MiSans\", -apple-system, BlinkMacSystemFont, \"PingFang SC\", \"HarmonyOS Sans SC\", \"Hiragino Sans GB\", sans-serif;\n  --serif: \"Noto Serif SC\", \"Songti SC\", \"STSong\", serif;\n  --num: \"EB Garamond\", \"Noto Serif SC\", serif;\n  --mono: \"SF Mono\", \"JetBrains Mono\", ui-monospace, Menlo, monospace;\n  --fs-page: 22px;     /* 整页应用的页标题，浮窗面板里不用 */\n  --fs-kpi: 26px;      /* 首页大数字 */\n  --fs-h: 16px;        /* 卡片主标题 */\n  --fs-title: 15px;    /* 顶栏标题 */\n  --fs-body: 13.5px;   /* 正文 */\n  --fs-sm: 12.5px;     /* 说明、按钮、分段器 */\n  --fs-xs: 11.5px;     /* 徽章、代码 */\n  --lh-body: 1.6;\n  --lh-tight: 1.35;\n\n  /* ── 尺寸 ── */\n  --h-sm: 26px; --h-md: 30px; --h-lg: 36px;          /* 控件高 */\n  --h-bar: 52px;                                      /* 顶栏高 */\n  --r-shell: 22px; --r-card: 18px; --r-block: 14px; --r-sm: 10px; --r-xs: 6px; --r-pill: 999px;\n  --s-1: 4px; --s-2: 6px; --s-3: 8px; --s-4: 12px; --s-5: 16px; --s-6: 22px;\n\n  /* ── 动 ── */\n  --out: cubic-bezier(.22, 1, .36, 1);       /* 进场、展开、位移 */\n  --in: cubic-bezier(.5, 0, .75, 0);         /* 离场 */\n  --spring: cubic-bezier(.3, 1.36, .5, 1);   /* 回弹，只给被点按的控件和活件 */\n  --t1: .16s; --t2: .24s; --t3: .36s; --tsp: .42s;\n  --drift: none;                             /* 外壳里柔光的慢漂，只有春带彩有 */\n  --pick: none;                              /* 选中项落定时的一下回弹，只有春带彩有 */\n\n  /* ── 层 ── */\n  --z-panel: 2147483000; --z-pack: 2147483020; --z-bear: 2147483030; --z-orb: 2147483040; --z-toast: 2147483500;\n\n  color-scheme: light;\n}\n\n/* ── 春带彩：底子和素白一样白净，在玻璃上做紫、黄、绿的流光晕彩。\n   流光落在三处：外壳顶部一片会慢慢游走的光，玻璃边线上很淡的一点虹彩，色调卡角上一片紫色柔光。主按钮、开关这类高亮的小件统一用紫。\n   面板下半部分和正文区保持白净，不铺颜色。 ── */\n[data-palette=\"spring\"] {\n  --paper: #fbfbfd;\n  --ink: #241c3d;              /* 带紫的深墨 */\n  --acc: #7563c0;              /* 淡一档的紫            L .56  C .14  H 290 */\n  --danger: #e44061;           /* 报错还是红           L .62  C .20  H 14 */\n  --success: #16a56e;          /* 翠绿                 L .64  C .14  H 160 */\n  --info: #7b69c6;             /* 进行中用紫，不用蓝   L .58  C .14  H 290 */\n  --warning: #e3b831;          /* 黄                   L .80  C .15  H 90 */\n  --success-text: #016c46; --info-text: #5641a1; --warning-text: #7d5e07; --danger-text: #ae2749;   /* 徽章上的字单独定，免得和带紫的墨混出脏色 */\n  --shade: 104, 98, 160;\n  --hero: radial-gradient(48% 130% at 10% -24%, rgba(168, 140, 255, .15), rgba(168, 140, 255, 0) 72%),\n          radial-gradient(40% 120% at 52% -36%, rgba(255, 206, 120, .12), rgba(255, 206, 120, 0) 72%),\n          radial-gradient(48% 130% at 94% -20%, rgba(108, 204, 160, .15), rgba(108, 204, 160, 0) 72%),\n          linear-gradient(180deg, #f7f6fb 0%, #fafbfb 100%);\n  --aura: radial-gradient(closest-side, rgba(156, 122, 255, .54), rgba(156, 122, 255, 0)),\n          radial-gradient(closest-side, rgba(255, 198, 100, .46), rgba(255, 198, 100, 0)),\n          radial-gradient(closest-side, rgba(96, 204, 156, .5), rgba(96, 204, 156, 0)),\n          radial-gradient(closest-side, rgba(156, 122, 255, .2), rgba(156, 122, 255, 0)),\n          radial-gradient(closest-side, rgba(96, 204, 156, .18), rgba(96, 204, 156, 0));\n  /* 铺满整个底的一层朦胧：紫、黄、翠三种颜色，浓度一成上下。侧栏、正文区、面板下半截都在它上面，不是纯白 */\n  --veil: radial-gradient(62% 54% at 0% 0%, rgba(160, 128, 255, .17), rgba(160, 128, 255, 0) 72%),\n          radial-gradient(52% 44% at 56% 0%, rgba(255, 204, 120, .14), rgba(255, 204, 120, 0) 72%),\n          radial-gradient(58% 52% at 100% 6%, rgba(104, 204, 160, .16), rgba(104, 204, 160, 0) 72%),\n          radial-gradient(62% 58% at 100% 100%, rgba(160, 128, 255, .12), rgba(160, 128, 255, 0) 72%),\n          radial-gradient(62% 60% at 0% 100%, rgba(104, 204, 160, .15), rgba(104, 204, 160, 0) 72%),\n          radial-gradient(46% 42% at 44% 64%, rgba(255, 204, 120, .09), rgba(255, 204, 120, 0) 72%);\n  --aura-o: .2; --veil-o: .5;   /* 整页应用的侧栏是透的，朦胧会全透出来，所以这里压到一半 */\n  --grain-o: .45;\n  --shell-g1: .46; --shell-g2: .84; --shell-blur: 28px;\n  /* 主按钮：淡紫色的玻璃。比最早的浓紫亮一档、彩度降到 0.13 上下，不压成灰紫。顶上的光和底边透出的浅紫都在面里面，边上不留线 */\n  --ink-bg: radial-gradient(120% 90% at 50% -30%, rgba(255, 255, 255, .3), rgba(255, 255, 255, 0) 62%),\n            radial-gradient(96% 78% at 50% 132%, rgba(220, 208, 255, .55), rgba(220, 208, 255, 0) 62%),\n            linear-gradient(180deg, #9785de 0%, #7f6acc 100%);\n  --tone-violet: #8c77d6;      /* L .63  C .14   H 292 */\n  --tone-jade: #38c085;        /* 翠绿   L .72  C .145  H 160 */\n  --tone-amber: #e7c03a;       /* L .82  C .15   H 92   对白底 1.7:1，只做点缀和分段，旁边要有文字 */\n  --tone-azure: #0c7e65;       /* 这一格在春带彩里是深一档的绿，不用蓝   L .53  C .10  H 172 */\n  --tone-rose: #d294db;        /* 这一格在春带彩里是浅一档的紫   L .75  C .12  H 322 */\n  --surface: linear-gradient(180deg, rgba(255, 255, 255, .84), rgba(255, 255, 255, .64));\n  --raise: rgba(255, 255, 255, .94);\n  --field: rgba(255, 255, 255, .68);\n  --glow: rgba(158, 145, 228, .2);\n  --sheen: linear-gradient(105deg, rgba(255, 255, 255, 0) 38%, rgba(255, 255, 255, .42) 50%, rgba(255, 255, 255, 0) 62%);\n  /* 玻璃边线：以白色高光为主，里面带很淡的一点紫、绿、黄，慢慢转。彩色淡到近看才分得出，免得像塑料 */\n  --edge: conic-gradient(from var(--ang, 110deg), rgba(255, 255, 255, .96), rgba(196, 180, 255, .5) 12%, rgba(150, 220, 186, .46) 27%,\n      rgba(255, 255, 255, .5) 41%, rgba(255, 228, 176, .5) 57%, rgba(255, 204, 228, .36) 71%, rgba(196, 180, 255, .46) 87%, rgba(255, 255, 255, .96));\n  --edge-card: conic-gradient(from var(--ang, 110deg), rgba(255, 255, 255, .92), rgba(196, 180, 255, .2) 12%, rgba(150, 220, 186, .18) 27%,\n      rgba(255, 255, 255, .16) 41%, rgba(255, 228, 176, .2) 57%, rgba(255, 204, 228, .14) 71%, rgba(196, 180, 255, .18) 87%, rgba(255, 255, 255, .92));\n  --edge-ink: linear-gradient(180deg, rgba(86, 69, 151, .38), rgba(86, 69, 151, .58));   /* 比本色深的一圈细边 */\n  --sh-shell: 0 0 0 1px rgba(var(--shade), .13), 0 40px 84px -32px rgba(var(--shade), .6), 0 10px 26px -12px rgba(var(--shade), .22);\n  --sh-ctl: 0 0 0 1px rgba(116, 102, 181, .16), 0 1px 2px rgba(var(--shade), .1), 0 6px 12px -8px rgba(116, 102, 181, .42);\n  --sh-ink: 0 1px 2px rgba(116, 102, 181, .3), 0 6px 12px -8px rgba(116, 102, 181, .55);\n  --on-bg: linear-gradient(180deg, #9482db 0%, #7c67c8 100%);\n  --ribbon: linear-gradient(90deg, #a698e4, #806fcd);\n  /* 进度条里一层深浅起伏，往前流。亮的一段和暗的一段交替，两个周期首尾相接，循环时看不出接缝 */\n  --bar-gloss: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, .58) 14%, rgba(255, 255, 255, 0) 30%, rgba(20, 0, 60, .14) 40%, rgba(255, 255, 255, 0) 50%, rgba(255, 255, 255, .58) 64%, rgba(255, 255, 255, 0) 80%, rgba(20, 0, 60, .14) 90%, rgba(255, 255, 255, 0) 100%), linear-gradient(180deg, rgba(255, 255, 255, .34), rgba(255, 255, 255, 0) 58%);\n  --bubble: linear-gradient(180deg, #fdfcff 0%, #f6f4fd 100%);   /* 春带彩里自己的气泡接近白，只在下半截带一点紫。气泡会很大，紫一多就闷 */\n  --sh-bubble: 0 0 0 1px rgba(116, 102, 181, .22), 0 6px 16px -10px rgba(116, 102, 181, .42);\n  --halo-c: #9e91e4; --halo-a: 17%; --halo-stop: 100%; --halo-size: 280px;   /* 色调卡角上只留一片没有轮廓的紫色柔光 */\n  --bar-c: var(--ribbon);\n  --icon-tint: #9588da; --icon-fill: .2;\n  --badge-ring: 16%;\n  --badge-a1: 2%; --badge-a2: 14%; --badge-edge: 32%; --badge-sh: 46%;   /* 徽章更通透：上面几乎是白，细边更清楚，底下一点同色的影子 */\n  --tile-hover: scale(1.07) rotate(-5deg);\n  --sep: linear-gradient(90deg, transparent, var(--line-2) 16%, var(--line-2) 84%, transparent);\n  --rule: linear-gradient(90deg, rgba(138, 111, 224, .5), rgba(240, 192, 96, .46) 38%, rgba(96, 196, 150, .46) 70%, rgba(96, 196, 150, 0));\n  --kpi-family: var(--num); --kpi-weight: 400; --kpi-size: 32px; --kpi-track: 0;\n  --drift: h-drift 24s ease-in-out infinite alternate;\n  --iris: h-iris 18s linear infinite;\n  --bar-flow: h-flow 3.2s linear infinite;\n  --pick: h-pick .42s cubic-bezier(.3, 1.36, .5, 1);\n}\n\n/* ── 暗夜：换底色、玻璃底色、阴影色，高光降到两成，状态色提亮 ── */\n[data-palette=\"night\"] {\n  --paper: #141619; --ink: #e7e8ec; --acc: #dfe1e6;\n  --danger: #fe6c64; --success: #53d08b; --info: #71b1fe; --warning: #f8b74f;   /* 明度 .71 到 .82，彩度 .13 到 .18 */\n  --glass: 32, 35, 42; --shade: 0, 0, 0; --hi: .22;\n  --shell-g1: .86; --shell-g2: .94; --shell-blur: 24px;\n  --hero: linear-gradient(180deg, #1f2227 0%, #17191d 100%);\n  --ink-2: color-mix(in srgb, var(--ink) 83%, transparent);\n  --ink-3: color-mix(in srgb, var(--ink) 71%, transparent);\n  --ink-4: color-mix(in srgb, var(--ink) 46%, transparent);\n  --fill-1: color-mix(in srgb, var(--ink) 5%, transparent);\n  --fill-2: color-mix(in srgb, var(--ink) 9%, transparent);\n  --fill-3: color-mix(in srgb, var(--ink) 14%, transparent);\n  --tone-violet: #a18bf3; --tone-jade: #34b88c; --tone-amber: #c8942d; --tone-azure: #5ca1f3; --tone-rose: #ea728d;   /* 明度都是 .70，彩度 .13 到 .15 */\n  --raise: rgba(255, 255, 255, .13);\n  --field: rgba(255, 255, 255, .05);\n  --scrim: rgba(0, 0, 0, .5);\n  --bubble: rgba(255, 255, 255, .1); --sh-bubble: 0 0 0 1px rgba(0, 0, 0, .42), 0 8px 18px -10px rgba(0, 0, 0, .6);\n  --sh-shell: 0 0 0 1px rgba(255, 255, 255, .1), 0 36px 80px -30px rgba(0, 0, 0, .8), 0 10px 24px -12px rgba(0, 0, 0, .5);\n  --sh-card: 0 0 0 1px var(--line), 0 12px 26px -20px rgba(0, 0, 0, .7);\n  --sh-ctl: 0 0 0 1px var(--line-2), 0 1px 2px rgba(0, 0, 0, .3);\n  color-scheme: dark;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  :root, :host, .h-root, [data-palette=\"spring\"] { --spring: var(--out); --t3: .2s; --tsp: .2s; --drift: none; --pick: none; --tile-hover: none; --iris: none; --bar-flow: none; }\n}\n\n\n/* shared/design/layout.css */\n/* Harness Studio · 公共布局与默认位置参数基座 v1.0\n   所有模块共享此层默认位置、锚点偏移、边距与结构尺寸参数。\n   微调这里的公共值时，全部主题与全部模块同步更新；\n   每套 Theme Pack 可在各自的 tokens.css 中覆写局部参数（硬约束：不得隐藏或减少功能）。 */\n\n:root, :host, .h-root {\n  /* ── 浮窗与挂件默认位置参数（与 shared/runtime/layout-manager.js 保持一一对应） ── */\n  --hs-dock-gap: 10px;         /* 主面板相对左侧栏导航按钮右缘的默认间距 */\n  --hs-dock-top: 18px;         /* 主面板默认顶边距 */\n  --hs-dock-bottom: 18px;      /* 主面板默认底边距 */\n  --hs-viewport-pad: 12px;     /* 面板拖动与缩放时的视口安全夹紧边距 */\n  --hs-widget-gap: 14px;       /* 顶栏挂件（思维行囊 / 超级小熊）弹出间距 */\n\n  /* ── 结构尺寸与留白默认参数 ── */\n  --hs-panel-pad: var(--s-5);  /* 面板内容区内边距 */\n  --hs-panel-gap: var(--s-4);  /* 面板内容区块间距 */\n  --hs-card-pad: 16px;         /* 卡片内边距 */\n  --hs-grid-gap: var(--s-4);   /* 卡片网格间距 */\n  --hs-side-w: var(--side-w, 220px);\n  --hs-split-w: var(--split-w, 280px);\n  --hs-drawer-w: var(--drawer-w, 400px);\n\n  /* ── 纯 DOM 自绘下拉层叠与最大高度 ── */\n  --hs-dd-max-h: 240px;\n  --hs-dd-z: 80;\n}\n\n\n/* shared/design/base.css */\n/* Harness UI · 基础件 v0.8（2026-12-13）\n   依赖 tokens.css。类名统一 h- 前缀，修饰用 --，状态用 is-。\n   边线都写在阴影第一层或用渐变描边，不用 border。控件一律胶囊形，容器用 14 / 18 / 22。\n   高光画在面里面（渐变），不画成边上的一条线：阴影里不写上下偏移的内高光。 */\n\n/* ═══ 根 ═══ */\n.h-root { font: 400 var(--fs-body)/var(--lh-body) var(--sans); color: var(--ink); -webkit-font-smoothing: antialiased; font-variant-numeric: tabular-nums; }\n.h-root *, .h-root *::before, .h-root *::after { box-sizing: border-box; }\n.h-root button, .h-root input, .h-root textarea { font-family: inherit; }\n.h-i { flex: none; display: inline-block; vertical-align: -3px; }\n.h-link { color: var(--ink); text-decoration: underline; text-decoration-color: var(--ink-4); text-underline-offset: 3px; cursor: pointer; }\n.h-link:hover { text-decoration-color: var(--ink); }\n.h-sep { height: 1px; border: 0; margin: 0; background: var(--sep); }\n\n/* ═══ 玻璃：四档 ═══ */\n.h-glass { isolation: isolate; position: relative; --g1: .62; --g2: .36; --blur: 14px;\n  background: linear-gradient(180deg, rgba(var(--glass), var(--g1)), rgba(var(--glass), var(--g2)));\n  -webkit-backdrop-filter: blur(var(--blur)) saturate(1.35); backdrop-filter: blur(var(--blur)) saturate(1.35); box-shadow: var(--sh-glass); }\n.h-glass::before { content: \"\"; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none; background: var(--edge); animation: var(--iris);\n  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }\n.h-glass--shell { --g1: var(--shell-g1); --g2: var(--shell-g2); --blur: var(--shell-blur); border-radius: var(--r-shell); box-shadow: var(--sh-shell);   /* 浮窗外壳 */\n  /* 白玻璃在上，彩色柔光垫在下面；素白和暗夜的 --aura 是 none，只剩第一层 */\n  background: linear-gradient(180deg, rgba(var(--glass), var(--g1)), rgba(var(--glass), var(--g2))), var(--aura);\n  background-repeat: no-repeat;\n  background-size: 100% 100%, 66% 74%, 54% 58%, 66% 78%, 58% 62%, 52% 56%;\n  background-position: 0 0, -10% -18%, 58% -34%, 112% 2%, 86% 116%, -10% 110%;\n  animation: var(--drift); }\n/* 磨砂颗粒：压在玻璃底色上面、内容下面 */\n.h-glass--shell::after { content: \"\"; position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; background: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\"); mix-blend-mode: soft-light; opacity: var(--grain-o); }\n.h-glass--bar { --g1: .62; --g2: .36; }                                                                               /* 顶栏、浮动输入条 */\n.h-glass--pop { --g1: .96; --g2: .92; --blur: 24px; box-shadow: var(--sh-pop); }                                      /* 菜单、弹窗 */\n[data-palette=\"night\"] .h-glass--pop,\n[data-palette=\"night\"].h-glass--pop { --g1: .96; --g2: .94; --blur: 26px; }\n\n/* ═══ 按钮 ═══ */\n.h-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: var(--h-md); padding: 0 13px; border: 0; border-radius: var(--r-pill);\n  font: 500 var(--fs-sm)/1 var(--sans); letter-spacing: .01em; color: var(--ink); background: transparent; cursor: pointer; white-space: nowrap; user-select: none; position: relative;\n  transition: transform var(--tsp) var(--spring), background var(--t1), color var(--t1), box-shadow var(--t1), opacity var(--t1), filter var(--t1); }\n.h-btn:active { transform: scale(.96); transition-duration: .08s; }\n.h-btn:focus-visible, .h-ibtn:focus-visible, .h-chip:focus-visible, .h-seg > button:focus-visible, .h-switch:focus-visible, .h-check:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; }\n.h-btn:disabled, .h-btn[aria-disabled=\"true\"] { opacity: .42; pointer-events: none; box-shadow: none; }\n.h-btn--sm { height: var(--h-sm); padding: 0 10px; font-size: 12px; gap: 5px; }\n.h-btn--lg { height: var(--h-lg); padding: 0 18px; font-size: var(--fs-body); font-weight: 600; gap: 7px; }\n/* 墨色实底：常规主按钮 */\n.h-btn--ink { background: var(--ink-bg); color: var(--on-ink); box-shadow: var(--sh-ink); }\n.h-btn--ink:hover { filter: brightness(1.12); }\n/* 悬停时扫过的一道光。素白和暗夜的 --sheen 是 none */\n.h-btn--ink::after { content: \"\"; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: var(--sheen) no-repeat 130% 0 / 260% 100%; transition: background-position .7s var(--out); }\n.h-btn--ink:hover::after { background-position: -30% 0; }\n/* 墨色按钮和选中胶囊的镶边：1px 一圈。素白和暗夜的 --edge-ink 是 none，看不见 */\n.h-btn--ink::before, .h-chip.is-on::before { content: \"\"; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none; background: var(--edge-ink);\n  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }\n/* 浅底：次要 */\n.h-btn--soft { background: var(--fill-2); }\n.h-btn--soft:hover { background: var(--fill-3); }\n/* 无底：最弱 */\n.h-btn--ghost { color: var(--ink-2); }\n.h-btn--ghost:hover { background: var(--fill-1); color: var(--ink); }\n/* 危险：浅红底红字 */\n.h-btn--danger { background: var(--danger-soft); color: var(--danger-text); }\n.h-btn--danger:hover { background: color-mix(in srgb, var(--danger) 20%, transparent); }\n/* 玻璃红：一屏只出现一次的那个动作 */\n.h-btn--her { background: var(--gr); color: var(--on-her); font-weight: 600; box-shadow: var(--sh-gr); text-shadow: 0 1px 0 rgba(150, 16, 24, .22);\n  -webkit-backdrop-filter: blur(10px) saturate(1.6); backdrop-filter: blur(10px) saturate(1.6); }\n.h-btn--her:hover { filter: brightness(1.07) saturate(1.06); }\n/* 玻璃红的边线：1px 均匀一圈，上亮下暗。用在按钮、发送钮、圆标三处 */\n.h-btn--her::before, .h-send::before, .h-mark:not(.h-mark--plain)::before { content: \"\"; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none; background: var(--edge-gr);\n  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }\n.h-btn.is-busy { pointer-events: none; }\n/* 按钮里放不下结，用小转圈 */\n.h-spin { width: 12px; height: 12px; border-radius: 50%; border: 1.6px solid currentColor; border-right-color: transparent; animation: h-spin .7s linear infinite; flex: none; }\n\n/* 图标按钮：圆形 */\n.h-ibtn { width: var(--h-md); height: var(--h-md); display: inline-grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: var(--raise); color: var(--ink-2);\n  box-shadow: var(--sh-ctl); cursor: pointer; position: relative; transition: transform var(--tsp) var(--spring), color var(--t1), background var(--t1); }\n.h-ibtn:hover { color: var(--ink); }\n.h-ibtn:active { transform: scale(.94); transition-duration: .08s; }\n.h-ibtn--sm { width: var(--h-sm); height: var(--h-sm); }\n.h-ibtn--ghost { background: transparent; box-shadow: none; }\n.h-ibtn--ghost:hover { background: var(--fill-2); }\n/* 数字角标：墨底，四套皮肤都读得出 */\n.h-n { position: absolute; top: -4px; right: -5px; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 8px; background: var(--ink-bg); color: var(--on-ink);\n  font: 600 10.5px/16px var(--sans); text-align: center; box-shadow: 0 0 0 2px var(--paper); }\n\n/* ═══ 选择 ═══ */\n/* 分段器：换视图。白玻璃浮起 */\n.h-seg { display: inline-flex; padding: 3px; gap: 2px; border-radius: var(--r-pill); background: var(--fill-2); }\n.h-seg > button { display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 12px; border: 0; border-radius: var(--r-pill); background: transparent; color: var(--ink-3);\n  font: 500 var(--fs-sm)/1 var(--sans); cursor: pointer; white-space: nowrap; transition: color var(--t1), background var(--t1), box-shadow var(--t1); }\n.h-seg > button:hover { color: var(--ink); }\n.h-seg > .is-on { background: var(--raise); color: var(--ink); box-shadow: var(--sh-ctl); animation: var(--pick); }\n.h-seg--sm > button { height: 20px; padding: 0 9px; font-size: 12px; }\n.h-seg em { font-style: normal; color: var(--ink-4); font-weight: 400; }\n/* 筛选胶囊：筛列表。墨色实底 */\n.h-chips { display: flex; flex-wrap: wrap; gap: 6px; }\n.h-chip { position: relative; display: inline-flex; align-items: center; gap: 5px; height: var(--h-sm); padding: 0 11px; border: 0; border-radius: var(--r-pill); background: transparent; box-shadow: inset 0 0 0 1px var(--line-2);\n  color: var(--ink-2); font: 500 12px/1 var(--sans); cursor: pointer; white-space: nowrap; transition: background var(--t1), color var(--t1), box-shadow var(--t1); }\n.h-chip:hover { background: var(--fill-1); color: var(--ink); }\n.h-chip.is-on { background: var(--ink-bg); color: var(--on-ink); box-shadow: none; animation: var(--pick); }\n.h-chip em { font-style: normal; opacity: .6; font-weight: 400; }\n/* 开关 */\n.h-switch { width: 34px; height: 20px; padding: 0; border: 0; border-radius: 10px; background: color-mix(in srgb, var(--ink) 20%, transparent); position: relative; cursor: pointer; flex: none; transition: background var(--t2); }\n.h-switch::after { content: \"\"; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, .25); transition: transform var(--tsp) var(--spring), width var(--t1) var(--out), background var(--t2); }\n.h-switch:active::after { width: 20px; }\n.h-switch[aria-checked=\"true\"]:active::after { transform: translateX(10px); }\n.h-switch[aria-checked=\"true\"] { background: var(--on-bg); }\n.h-switch[aria-checked=\"true\"]::after { transform: translateX(14px); background: var(--on-ink); }\n/* 复选框 */\n.h-check { appearance: none; -webkit-appearance: none; width: 16px; height: 16px; margin: 0; border-radius: 5px; background: var(--field); box-shadow: inset 0 0 0 1.5px var(--line-2);\n  display: inline-grid; place-items: center; cursor: pointer; vertical-align: -3px; flex: none; transition: background var(--t1), box-shadow var(--t1); }\n.h-check:checked { background: var(--on-bg); box-shadow: none; }\n.h-check:checked::after { content: \"\"; width: 9px; height: 5px; border-left: 1.8px solid var(--on-ink); border-bottom: 1.8px solid var(--on-ink); transform: translateY(-1px) rotate(-45deg); }\n.h-option { display: inline-flex; align-items: center; gap: 8px; font-size: var(--fs-body); cursor: pointer; }\n/* 下拉框：长得和输入框一样，点开是菜单 */\n.h-select { display: inline-flex; align-items: center; gap: 8px; height: var(--h-md); padding: 0 9px 0 12px; border: 0; border-radius: var(--r-pill); background: var(--field); box-shadow: inset 0 0 0 1px var(--line-2);\n  color: var(--ink); font: 400 var(--fs-body)/1 var(--sans); cursor: pointer; transition: box-shadow var(--t1); }\n.h-select:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 28%, transparent); }\n.h-select > .h-i { color: var(--ink-3); margin-left: auto; transition: transform var(--t2) var(--out); }\n.h-select[aria-expanded=\"true\"] { box-shadow: inset 0 0 0 1.5px var(--acc), 0 0 0 3px var(--acc-soft); }\n.h-select[aria-expanded=\"true\"] > .h-i { transform: rotate(180deg); }\n\n/* ═══ 输入 ═══ */\n.h-input { display: block; width: 100%; height: var(--h-md); padding: 0 12px; border: 0; border-radius: var(--r-pill); background: var(--field); box-shadow: inset 0 0 0 1px var(--line-2);\n  color: var(--ink); font: 400 var(--fs-body)/1.2 var(--sans); outline: 0; transition: box-shadow var(--t1), background var(--t1); }\n.h-input::placeholder { color: var(--ink-4); }\n.h-input:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 28%, transparent); }\n.h-input:focus { box-shadow: inset 0 0 0 1.5px var(--acc), 0 0 0 3px var(--acc-soft); }\n.h-input--lg { height: var(--h-lg); padding: 0 14px; }\n.h-input.is-invalid { box-shadow: inset 0 0 0 1.5px var(--danger), 0 0 0 3px var(--danger-soft); }\n.h-input:disabled { opacity: .5; pointer-events: none; }\ntextarea.h-input { height: auto; min-height: 72px; padding: 8px 12px; border-radius: var(--r-block); line-height: 1.6; resize: vertical; }\n.h-search { position: relative; display: block; }\n.h-search > .h-i { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--ink-3); pointer-events: none; }\n.h-search > .h-input { padding-left: 32px; }\n/* 浮动输入条：玻璃胶囊，压在内容上面 */\n.h-composer { display: flex; align-items: flex-end; gap: 6px; padding: 5px; border-radius: 20px; }\n.h-composer > textarea { flex: 1; min-height: 30px; max-height: 120px; padding: 6px 8px; border: 0; outline: 0; resize: none; background: transparent; color: var(--ink); font: 400 var(--fs-body)/1.5 var(--sans); }\n.h-composer > textarea::placeholder { color: var(--ink-4); }\n.h-send { position: relative; width: 30px; height: 30px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: var(--gr); color: #fff; box-shadow: var(--sh-gr); cursor: pointer; flex: none; transition: transform var(--tsp) var(--spring), filter var(--t1); }\n.h-send:hover { filter: brightness(1.07); }\n.h-send:active { transform: scale(.92); }\n/* 表单字段：标签、输入、帮助文字、报错文字 */\n.h-field { display: grid; gap: 5px; }\n.h-label { font: 500 var(--fs-sm)/1.4 var(--sans); color: var(--ink-2); }\n.h-label > i { font-style: normal; color: var(--danger-text); margin-left: 2px; }\n.h-help { font-size: var(--fs-xs); line-height: 1.5; color: var(--ink-3); }\n.h-help.is-error { color: var(--danger-text); }\n\n/* ═══ 陈列 ═══ */\n/* 徽章：颜色按含义取 */\n.h-badge { display: inline-flex; align-items: center; gap: 5px; height: 20px; padding: 0 8px; border-radius: var(--r-pill); background: var(--fill-2); color: var(--ink-2);\n  font: 500 var(--fs-xs)/1 var(--sans); white-space: nowrap; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor var(--badge-ring), transparent); }\n.h-badge--info, .h-badge--success, .h-badge--warning, .h-badge--danger {\n  background: linear-gradient(180deg, color-mix(in srgb, var(--b) var(--badge-a1), transparent), color-mix(in srgb, var(--b) var(--badge-a2), transparent));\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--b) var(--badge-edge), transparent), 0 2px 4px -2px color-mix(in srgb, var(--b) var(--badge-sh), transparent); }\n.h-badge--info { --b: var(--info); color: var(--info-text); }\n.h-badge--success { --b: var(--success); color: var(--success-text); }\n.h-badge--warning { --b: var(--warning); color: var(--warning-text); }\n.h-badge--danger { --b: var(--danger); color: var(--danger-text); }\n.h-count { display: inline-block; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background: var(--fill-3); color: var(--ink-2); font: 600 11px/18px var(--sans); text-align: center; }\n/* 编号方块：需求号、测试号 */\n.h-id { display: inline-block; height: 18px; padding: 0 6px; border-radius: var(--r-xs); background: var(--fill-2); color: var(--ink-3); font: 500 11px/18px var(--mono); white-space: nowrap; }\n/* 状态点 */\n.h-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; position: relative; flex: none; color: var(--ink-4);\n  background: radial-gradient(circle at 34% 30%, color-mix(in srgb, currentColor 42%, #fff) 0, currentColor 64%); }\n.h-dot--on { color: var(--success); }\n.h-dot--info { color: var(--info); }\n.h-dot--warn { color: var(--warning); }\n.h-dot--bad { color: var(--danger); }\n.h-dot--live::after { content: \"\"; position: absolute; inset: 0; border-radius: 50%; background: currentColor; animation: h-ping 1.8s var(--out) infinite; }\n/* 头像 */\n.h-av { width: 30px; height: 30px; border-radius: 50%; background: var(--fill-3); color: var(--ink-2); display: inline-grid; place-items: center; font: 600 12px/1 var(--sans); position: relative; flex: none; box-shadow: 0 0 0 1px var(--line); }\n.h-av > img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block; }\n.h-av--sm { width: 24px; height: 24px; font-size: 10.5px; }\n.h-av--lg { width: 46px; height: 46px; font-size: 16px; }\n.h-av > .h-dot { position: absolute; right: -1px; bottom: -1px; box-shadow: 0 0 0 2px var(--paper); }\n/* 圆标：主面板用玻璃红，挂件用白玻璃 */\n.h-mark { position: relative; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--gr); color: #fff; box-shadow: var(--sh-gr); flex: none; }\n.h-mark--plain { background: var(--raise); color: var(--ink); box-shadow: var(--sh-ctl); }\n/* 代码 */\n.h-code { font: 500 11.5px/1.5 var(--mono); padding: 1px 6px; border-radius: var(--r-xs); background: var(--fill-2); color: var(--ink-2); }\n.h-pre { margin: 0; padding: 12px 14px; border-radius: var(--r-block); background: var(--fill-1); box-shadow: inset 0 0 0 1px var(--line); color: var(--ink-2); font: 400 12px/1.65 var(--mono); overflow: auto; white-space: pre; }\n/* 统计行 */\n.h-stats { display: flex; flex-wrap: wrap; gap: 3px 16px; font-size: var(--fs-sm); color: var(--ink-3); }\n.h-stats b { color: var(--ink); font-weight: 600; margin: 0 2px; }\n/* 进度条：一种轨道，颜色只取状态色和分类色 */\n.h-bar { display: flex; gap: 2px; height: 8px; border-radius: 4px; background: var(--fill-2); overflow: hidden; }\n.h-bar > i { display: block; height: 100%; width: var(--v, 0%); border-radius: 4px; background: var(--bar-gloss), var(--c, var(--bar-c)); background-size: 200% 100%, auto, auto; background-position: 100% 0, 0 0, 0 0; animation: var(--bar-flow); transition: width var(--t3) var(--out); }\n.h-bar--busy > i { width: 36%; background: var(--bar-gloss), var(--c, var(--ribbon)); background-size: 200% 100%, auto, auto; animation: h-indet 1.3s var(--out) infinite; }\n\n/* ═══ 对话 ═══\n   气泡的做法取自 Antigravity 麻薯主题里用户气泡的那一套：底色，贴着底色外沿一圈 1px 的白边，\n   白边外面一道很淡的线，再加一片柔影。白边是均匀的一圈，写在内阴影里，不用 border。\n   三个角是大圆角，靠说话人那一侧的下角是小圆角。 */\n.h-chat { display: grid; gap: var(--s-4); align-content: start; }\n/* 一轮：头像（可选）加一摞气泡。自己发的加 --me，整轮靠右 */\n.h-turn { display: flex; align-items: flex-start; gap: var(--s-3); max-width: 100%; }\n.h-turn--me { flex-direction: row-reverse; }\n.h-turn__col { display: grid; gap: var(--s-1); justify-items: start; min-width: 0; max-width: min(78%, 560px); }\n.h-turn--me > .h-turn__col { justify-items: end; }\n.h-turn__who { padding: 0 var(--s-2); font-size: var(--fs-xs); color: var(--ink-3); }\n.h-bubble { position: relative; max-width: 100%; padding: var(--s-3) var(--s-4); border-radius: var(--r-card) var(--r-card) var(--r-card) var(--r-xs);\n  background: var(--surface); color: var(--ink); font-size: var(--fs-body); line-height: var(--lh-body); overflow-wrap: anywhere;\n  box-shadow: inset 0 0 0 1px var(--bubble-rim), var(--sh-bubble); }\n.h-bubble > p { margin: 0; }\n.h-bubble > p + p { margin-top: var(--s-2); }\n/* 自己发的：带底色，小圆角换到右下 */\n.h-bubble--me { border-radius: var(--r-card) var(--r-card) var(--r-xs) var(--r-card); background: var(--bubble); }\n/* 同一个人连着发的几条：中间的那一侧都收成小圆角 */\n.h-bubble + .h-bubble { border-top-left-radius: var(--r-xs); }\n.h-bubble--me + .h-bubble--me { border-top-left-radius: var(--r-card); border-top-right-radius: var(--r-xs); }\n/* 气泡里引用的一段话 */\n.h-bubble__quote { margin: 0 0 var(--s-2); padding: var(--s-2) var(--s-3); border-radius: var(--r-sm); background: var(--fill-1); font-size: var(--fs-sm); color: var(--ink-2); }\n/* 气泡下面的时间和状态 */\n.h-bubble__meta { display: flex; align-items: center; gap: var(--s-2); padding: 0 var(--s-2); font-size: var(--fs-xs); color: var(--ink-4); }\n\n/* ═══ 容器 ═══ */\n.h-card { position: relative; padding: 16px; border-radius: var(--r-card); box-shadow: var(--sh-card);\n  /* 第一层是跟着鼠标走的柔光，位置由 lively.js 写到 --mx / --my 上；素白和暗夜的 --glow 是透明的 */\n  background: radial-gradient(260px circle at var(--mx, 50%) var(--my, -60px), color-mix(in srgb, var(--glow) calc(var(--ga, 0) * 100%), transparent), transparent 72%), var(--surface);\n  transition: --ga var(--t2) var(--out); }\n.h-card:hover { --ga: 1; }\n/* 卡片的折光边线：1px 一圈。素白和暗夜的 --edge-card 是 none，看不见 */\n.h-card::before { content: \"\"; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none; background: var(--edge-card); animation: var(--iris);\n  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }\n.h-card__title { margin: 0; font: 600 var(--fs-h)/var(--lh-tight) var(--sans); text-wrap: balance; }\n.h-card__desc { margin: 3px 0 0; font-size: var(--fs-sm); line-height: 1.55; color: var(--ink-3); text-wrap: pretty; }\n/* 状态卡：角上一团色调光晕 */\n.h-card--tone { overflow: hidden; --tone: var(--tone-violet); }\n.h-card--tone::after { content: \"\"; position: absolute; right: calc(var(--halo-size) * -.27); top: calc(var(--halo-size) * -.27); width: var(--halo-size); height: var(--halo-size); border-radius: 50%; pointer-events: none;\n  background: radial-gradient(closest-side, color-mix(in srgb, var(--halo-c, var(--tone)) var(--halo-a), transparent), transparent var(--halo-stop)); transition: transform var(--t3) var(--out); }\n.h-card--link { cursor: pointer; transition: transform var(--t2) var(--out), box-shadow var(--t2), --ga var(--t2) var(--out); }\n.h-card--link:hover { transform: translateY(-2px); box-shadow: 0 0 0 1px var(--line-2), 0 18px 32px -20px rgba(var(--shade), .6); }\n.h-card--link:hover::after { transform: scale(1.25); }\n.h-card--link:hover .h-tile { transform: var(--tile-hover); }\n.h-tile { width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; flex: none;\n  /* 一小块彩色玻璃：左上一片高光，底色上浅下深，一圈同色细边，底下一点同色的投影。图标比底色深一档，填充层用本色 */\n  --icon-tint: var(--tone, var(--ink)); --icon-fill: .26;\n  color: color-mix(in oklab, var(--tone, var(--ink)) 72%, var(--ink));\n  background: radial-gradient(130% 90% at 28% -12%, rgba(255, 255, 255, calc(.9 * var(--hi))), rgba(255, 255, 255, 0) 58%),\n              linear-gradient(180deg, color-mix(in srgb, var(--tone, var(--ink)) 10%, transparent), color-mix(in srgb, var(--tone, var(--ink)) 24%, transparent));\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tone, var(--ink)) 20%, transparent), 0 5px 9px -6px color-mix(in srgb, var(--tone, var(--ink)) 60%, transparent);\n  transition: transform var(--tsp) var(--spring); }\n/* 大数字 */\n.h-kpi__label { font-size: var(--fs-sm); color: var(--ink-3); }\n.h-kpi__num { font: var(--kpi-weight) var(--kpi-size)/1.2 var(--kpi-family); letter-spacing: var(--kpi-track); font-variant-numeric: lining-nums tabular-nums; color: var(--ink); }\n.h-kpi__num small { font-family: var(--sans); font-size: var(--fs-sm); font-weight: 400; color: var(--ink-3); margin-left: 3px; letter-spacing: 0; }\n.h-kpi__note { font-size: var(--fs-xs); color: var(--ink-3); }\n/* 卡内分块：不描边不投影，免得卡片套卡片 */\n.h-block { padding: 10px 12px; border-radius: var(--r-block); background: var(--fill-1); }\n/* 列表组和行 */\n.h-group { border-radius: var(--r-block); background: var(--surface); box-shadow: var(--sh-card); overflow: hidden; }\n.h-row { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 6px 12px; position: relative; }\n.h-row + .h-row { box-shadow: inset 0 1px 0 var(--line); }\n.h-row--link { cursor: pointer; transition: background var(--t1); }\n.h-row--link:hover { background: var(--fill-1); }\n.h-row__main { flex: 1; min-width: 0; }\n.h-row__title { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.h-row__sub { font-size: var(--fs-xs); color: var(--ink-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n/* 折叠条 */\n.h-fold { display: flex; align-items: center; gap: 8px; width: 100%; height: var(--h-lg); padding: 0 12px; border: 0; border-radius: var(--r-block); background: var(--fill-1); color: var(--ink-2);\n  font: 500 var(--fs-sm)/1 var(--sans); cursor: pointer; transition: background var(--t1); }\n.h-fold:hover { background: var(--fill-2); }\n.h-fold > .h-i:last-child { margin-left: auto; color: var(--ink-3); transition: transform var(--t2) var(--out); }\n.h-fold[aria-expanded=\"true\"] > .h-i:last-child { transform: rotate(180deg); }\n\n/* ═══ 浮层 ═══ */\n.h-menu { display: grid; gap: 1px; min-width: 176px; padding: 5px; border-radius: var(--r-block); transform-origin: top right; animation: h-pop-in var(--t2) var(--out); }\n.h-menu__item { display: flex; align-items: center; gap: 8px; width: 100%; height: 30px; padding: 0 9px; border: 0; border-radius: 9px; background: transparent; color: var(--ink);\n  font: 400 var(--fs-body)/1 var(--sans); text-align: left; cursor: pointer; transition: background var(--t1); }\n.h-menu__item:hover { background: var(--fill-2); }\n.h-menu__item > .h-i { color: var(--ink-3); }\n.h-menu__item.is-danger, .h-menu__item.is-danger > .h-i { color: var(--danger-text); }\n.h-menu__item.is-danger:hover { background: var(--danger-soft); }\n.h-menu__note { margin-left: auto; padding-left: 14px; font-size: var(--fs-xs); color: var(--ink-4); }\n.h-menu__cap { padding: 6px 9px 3px; font: 500 11px/1.4 var(--sans); color: var(--ink-4); }\n.h-menu__sep { height: 1px; margin: 4px 6px; background: var(--line); }\n.h-tip { display: inline-block; padding: 5px 9px; border-radius: 8px; background: color-mix(in srgb, var(--ink) 94%, transparent); color: var(--on-ink); font: 400 var(--fs-xs)/1.4 var(--sans); box-shadow: 0 6px 16px -8px rgba(var(--shade), .6); }\n.h-toast { display: inline-flex; align-items: center; gap: 10px; min-height: 36px; padding: 0 14px; border-radius: var(--r-pill); background: color-mix(in srgb, var(--ink) 94%, transparent); color: var(--on-ink);\n  font: 400 var(--fs-sm)/1.3 var(--sans); box-shadow: 0 14px 30px -14px rgba(var(--shade), .7); }\n.h-toast > button { height: 24px; margin-right: -8px; padding: 0 10px; border: 0; border-radius: var(--r-pill); background: color-mix(in srgb, var(--on-ink) 16%, transparent); color: inherit; font: 600 12px/1 var(--sans); cursor: pointer; }\n.h-toast.is-error > .h-dot { background: var(--danger); }\n/* 弹窗：遮罩限定在面板里，弹窗按面板居中 */\n.h-scrim { position: absolute; inset: 0; z-index: 5; display: grid; place-items: center; border-radius: inherit; background: var(--scrim); animation: h-fade var(--t2) var(--out); }\n.h-dialog { display: grid; gap: 12px; width: min(420px, calc(100% - 32px)); padding: 18px; border-radius: var(--r-card); transform-origin: center; animation: h-pop-in var(--t2) var(--out); }\n.h-dialog__head { display: flex; align-items: flex-start; gap: 10px; }\n.h-dialog__title { margin: 0; flex: 1; font: 600 var(--fs-h)/1.35 var(--sans); }\n.h-dialog__desc { margin: 2px 0 0; font-size: var(--fs-sm); color: var(--ink-3); }\n.h-dialog__foot { display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px; }\n/* 确认条：一句话加两个按钮，在原位置展开 */\n.h-confirm { display: flex; align-items: center; gap: 8px; padding: 7px 7px 7px 12px; border-radius: var(--r-block); background: var(--fill-1); box-shadow: inset 0 0 0 1px var(--line); font-size: var(--fs-sm); color: var(--ink-2); }\n.h-confirm > span { flex: 1; }\n\n/* ═══ 反馈 ═══ */\n.h-empty { display: grid; justify-items: center; gap: 8px; padding: 28px 16px; text-align: center; color: var(--ink-3); font-size: var(--fs-body); }\n.h-empty__line { margin: 0; color: var(--ink-2); font-size: 14.5px; text-wrap: balance; }\n.h-empty--serif .h-empty__line { font: 500 15px/1.8 var(--serif); letter-spacing: .01em; }\n.h-knot { display: block; width: 64px; height: 24px; color: var(--her); }\n.h-wait { display: inline-flex; align-items: center; gap: 10px; color: var(--ink-3); font-size: var(--fs-sm); }\n/* 步骤条：带序号，已完成、当前、未到三态 */\n.h-steps { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 4px; }\n.h-step { display: inline-flex; align-items: center; gap: 7px; color: var(--ink-3); font: 500 var(--fs-sm)/1 var(--sans); }\n.h-step:not(:last-child)::after { content: \"\"; width: 20px; height: 1.5px; margin: 0 4px; border-radius: 1px; background: var(--line-2); }\n.h-step__n { width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; font: 600 11px/1 var(--sans); box-shadow: inset 0 0 0 1.5px var(--line-2); }\n.h-step.is-on { color: var(--ink); }\n.h-step.is-on > .h-step__n { background: var(--ink); color: var(--on-ink); box-shadow: none; }\n.h-step.is-done > .h-step__n { background: var(--fill-3); color: var(--ink); box-shadow: none; }\n.h-step.is-done:not(:last-child)::after { background: var(--ink-3); }\n\n/* ═══ 滚动条：细条，悬停才显 ═══ */\n.h-scroll { overflow: auto; scrollbar-width: thin; scrollbar-color: transparent transparent; }\n.h-scroll:hover { scrollbar-color: var(--line-2) transparent; }\n\n/* ═══ 动画 ═══ */\n/* --ga 注册成数字才能过渡。写在 Shadow DOM 里的 @property 不生效，那时柔光直接出现，不影响别的 */\n@property --ga { syntax: \"<number>\"; inherits: false; initial-value: 0; }\n/* --ang 起点和终点差一整圈。没注册成角度的地方（比如 Shadow DOM 里）动画会直接跳到终点，看上去就是不动 */\n@property --ang { syntax: \"<angle>\"; inherits: true; initial-value: 110deg; }\n@keyframes h-iris { from { --ang: 110deg; } to { --ang: 470deg; } }\n@keyframes h-flow { from { background-position: 100% 0, 0 0, 0 0; } to { background-position: 0% 0, 0 0, 0 0; } }\n@keyframes h-drift { to { background-position: 0 0, 26% -8%, 24% -20%, 80% -12%, 58% 94%, 14% 86%; } }\n@keyframes h-pick { from { transform: scale(.88); } }\n@keyframes h-spin { to { transform: rotate(360deg); } }\n@keyframes h-ping { from { transform: scale(1); opacity: .55; } to { transform: scale(3.2); opacity: 0; } }\n@keyframes h-indet { from { transform: translateX(-110%); } to { transform: translateX(290%); } }\n@keyframes h-pop-in { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: scale(1); } }\n@keyframes h-fade { from { opacity: 0; } to { opacity: 1; } }\n@keyframes h-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }\n@media (prefers-reduced-motion: reduce) { .h-dot--live::after, .h-bar--busy > i { animation: none; } }\n\n/* ═══ 纯 DOM 自绘下拉组件（Electron Shadow DOM 禁用原生 <select>） ═══ */\n.h-dd { position: relative; display: inline-block; width: 100%; min-width: 0; }\n.h-dd--inline { width: auto; min-width: 96px; }\n.h-dd__trigger {\n  display: flex; align-items: center; justify-content: space-between; gap: var(--s-2);\n  width: 100%; height: var(--h-md); padding: 0 var(--s-3); border: 0;\n  border-radius: var(--r-sm); background: var(--field); color: var(--ink);\n  box-shadow: inset 0 0 0 1px var(--line-2);\n  font: 500 var(--fs-sm)/1 var(--sans); text-align: left; white-space: nowrap;\n  cursor: pointer; transition: background var(--t1), box-shadow var(--t1), color var(--t1);\n}\n.h-dd--sm .h-dd__trigger { height: var(--h-sm); padding: 0 8px; font-size: var(--fs-xs); }\n.h-dd__trigger:hover { background: var(--raise); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 28%, transparent); }\n.h-dd__trigger:focus-visible { outline: none; box-shadow: inset 0 0 0 1.5px var(--line-2), 0 0 0 2.5px var(--acc-soft); }\n.h-dd.is-open > .h-dd__trigger { background: var(--raise); box-shadow: inset 0 0 0 1.5px var(--line-2), 0 0 0 2.5px var(--acc-soft); }\n.h-dd__trigger:disabled { opacity: .5; pointer-events: none; }\n.h-dd__label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.h-dd__chev { flex: none; width: 14px; height: 14px; color: var(--ink-3); display: inline-flex; align-items: center; justify-content: center; transition: transform var(--t1) var(--out); }\n.h-dd.is-open > .h-dd__trigger .h-dd__chev { transform: rotate(180deg); }\n.h-dd__list {\n  position: absolute; left: 0; right: 0; top: calc(100% + 4px); z-index: var(--hs-dd-z, 80);\n  min-width: 100%; max-height: var(--hs-dd-max-h, 240px); overflow-y: auto;\n  padding: 4px; border-radius: var(--r-sm);\n  background: linear-gradient(180deg, rgba(var(--glass), .96), rgba(var(--glass), .93));\n  -webkit-backdrop-filter: blur(22px) saturate(1.35); backdrop-filter: blur(22px) saturate(1.35);\n  color: var(--ink);\n  box-shadow: inset 0 0 0 1px var(--line-2), 0 14px 30px -12px rgba(var(--shade), .38);\n  display: flex; flex-direction: column; gap: 1px;\n  scrollbar-width: thin; scrollbar-color: var(--line-2) transparent;\n}\n.h-dd--flow .h-dd__list { position: static; margin-top: 4px; box-shadow: inset 0 0 0 1px var(--line-2), 0 8px 20px -10px rgba(var(--shade), .24); }\n.h-dd--up .h-dd__list { top: auto; bottom: calc(100% + 4px); }\n.h-dd__grp { padding: 5px 8px 2px; font-size: 11px; font-weight: 600; color: var(--ink-3); letter-spacing: .02em; user-select: none; }\n.h-dd__opt {\n  display: flex; align-items: center; justify-content: space-between; gap: var(--s-2);\n  width: 100%; min-height: 27px; padding: 3px 8px; border: 0; border-radius: var(--r-xs);\n  background: transparent; color: var(--ink-2); font: 400 var(--fs-sm)/1.3 var(--sans);\n  text-align: left; cursor: pointer; transition: background var(--t1), color var(--t1);\n}\n.h-dd__opt:hover { background: var(--fill-2); color: var(--ink); }\n.h-dd__opt.is-on { background: var(--fill-2); color: var(--ink); font-weight: 600; }\n.h-dd__opt-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.h-dd__opt-sub { font-size: 11px; color: var(--ink-3); font-weight: 400; margin-left: 4px; }\n.h-dd__swatch { width: 10px; height: 10px; border-radius: 50%; flex: none; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .16); }\n.h-dd__chk { flex: none; display: inline-flex; align-items: center; color: var(--acc); font-size: 12px; font-weight: 700; }\n\n/* 统一模块内极简皮肤选择器（5 等分微缩色窗 + 严丝合缝左右对齐，自适应各主题圆角语言） */\n.h-sk {\n  display: flex; flex-direction: column; gap: 8px;\n  width: 100%; min-width: 224px; padding: 2px 0; box-sizing: border-box;\n}\n.h-sk__hd {\n  display: flex; align-items: center; justify-content: space-between; gap: 8px;\n  width: 100%; min-height: 20px;\n}\n.h-sk__title { font: 500 12px/1.2 var(--sans); color: var(--ink-2); white-space: nowrap; flex: none; }\n.h-sk__acts { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; flex: none; }\n.h-sk__status { font: 400 11px/1.2 var(--sans); color: var(--ink-3); white-space: nowrap; }\n.h-sk__sep { font-size: 11px; color: var(--ink-4); line-height: 1; user-select: none; }\n[data-hskin-picker] button.h-sk__reset,\n[data-hskin-picker] button.h-sk__link {\n  display: inline-flex; align-items: center; justify-content: center;\n  width: auto; height: 20px; padding: 0 4px; margin: 0; border: 0;\n  border-radius: var(--r-xs); background: transparent; white-space: nowrap; flex: none;\n  font: 500 11px/1 var(--sans); cursor: pointer; transition: background var(--t1), color var(--t1);\n}\n[data-hskin-picker] button.h-sk__reset { color: var(--acc); }\n[data-hskin-picker] button.h-sk__reset:hover { background: var(--acc-soft); }\n[data-hskin-picker] button.h-sk__link { color: var(--ink-3); padding-right: 0; }\n[data-hskin-picker] button.h-sk__link:hover { color: var(--ink); background: transparent; }\n\n.h-sk__grid {\n  display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px;\n  width: 100%;\n}\n[data-hskin-picker] button.h-sk__card {\n  display: flex; flex-direction: column; align-items: center; gap: 4px;\n  width: 100%; height: auto; min-height: 0; padding: 0; margin: 0;\n  border: 0; border-radius: var(--r-xs); background: transparent; color: var(--ink-3);\n  font: 500 10.5px/1.15 var(--sans); text-align: center; white-space: nowrap;\n  cursor: pointer; transition: color var(--t1);\n}\n[data-hskin-picker] button.h-sk__card:hover { color: var(--ink); background: transparent; }\n[data-hskin-picker] button.h-sk__card:focus-visible { outline: none; color: var(--ink); }\n[data-hskin-picker] button.h-sk__card.is-follow { color: var(--ink); }\n[data-hskin-picker] button.h-sk__card.is-on { color: var(--ink); font-weight: 600; }\n\n.h-sk__swatch {\n  position: relative; display: block; width: 100%; height: 22px;\n  border-radius: var(--r-xs);\n  box-shadow: inset 0 0 0 1px var(--line-2);\n  transition: box-shadow var(--t1), transform var(--t1);\n  overflow: hidden;\n}\n.h-sk__bar {\n  position: absolute; left: 4px; bottom: 4px; width: 14px; height: 3.5px;\n  border-radius: 999px; opacity: .92;\n}\n[data-hskin-picker] button.h-sk__card:hover .h-sk__swatch {\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 40%, transparent);\n}\n[data-hskin-picker] button.h-sk__card.is-follow .h-sk__swatch {\n  box-shadow: inset 0 0 0 1.5px var(--ink);\n}\n[data-hskin-picker] button.h-sk__card.is-on .h-sk__swatch {\n  box-shadow: inset 0 0 0 2px var(--acc);\n}\n.h-sk__name { display: block; width: 100%; overflow: hidden; text-overflow: ellipsis; }\n\n.h-sk__sub {\n  display: flex; align-items: center; justify-content: space-between; gap: 8px;\n  width: 100%; padding-top: 8px; border-top: 1px solid var(--line);\n}\n.h-sk__lbl { font: 500 12px/1 var(--sans); color: var(--ink-2); white-space: nowrap; flex: none; }\n.h-sk__dots { display: inline-flex; align-items: center; gap: 6px; }\n[data-hskin-picker] button.h-sk__vbtn {\n  display: inline-flex; align-items: center; justify-content: center;\n  width: 16px; height: 16px; padding: 0; margin: 0; border: 0; border-radius: 50%;\n  cursor: pointer; flex: none;\n  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .16);\n  transition: transform var(--t1), box-shadow var(--t1);\n}\n[data-hskin-picker] button.h-sk__vbtn:hover { transform: scale(1.1); }\n[data-hskin-picker] button.h-sk__vbtn.is-on {\n  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .16), 0 0 0 1.5px var(--raise), 0 0 0 3px var(--ink);\n}\n.h-sk__seg {\n  display: inline-flex; align-items: center; gap: 2px; padding: 2px; margin-left: auto;\n  border-radius: var(--r-sm); flex: none;\n  background: var(--fill-1); box-shadow: inset 0 0 0 1px var(--line);\n}\n[data-hskin-picker] .h-sk__seg > button {\n  display: inline-flex; align-items: center; justify-content: center;\n  width: auto; height: 22px; padding: 0 8px; margin: 0; border: 0; border-radius: var(--r-xs);\n  background: transparent; color: var(--ink-3); font: 500 11.5px/1 var(--sans);\n  white-space: nowrap; cursor: pointer; transition: background var(--t1), color var(--t1);\n}\n[data-hskin-picker] .h-sk__seg > button:hover { color: var(--ink); background: transparent; }\n[data-hskin-picker] .h-sk__seg > button.is-on {\n  background: var(--raise); color: var(--ink); font-weight: 600;\n  box-shadow: 0 1px 2px rgba(var(--shade), .1);\n}\n\n\n/* shared/design/patterns.css */\n/* Harness UI · 组合件 v0.3（2026-12-13）\n   依赖 tokens.css 和 base.css。这一层讲「几个基础件怎么拼成一块界面」。\n   第一批是整页应用的骨架：外壳、侧栏、顶栏、页头、分区、两栏、卡片网格，再加列表行的几种扩展。\n   第二批是浮窗面板：骨架、顶栏、二级页头部、抽屉、表格、时间线、选中条，在文件后半部分。\n   这里的类只管排布和间距，颜色、圆角、阴影全部来自 tokens 和基础件。 */\n\n/* ═══ 外壳：左边侧栏，右边顶栏加内容 ═══ */\n.h-app { position: relative; isolation: isolate; display: grid; grid-template-columns: var(--side-w, 220px) minmax(0, 1fr); height: 100dvh; min-height: 0; background: var(--paper); color: var(--ink); overflow: hidden; }\n/* 整个底上的一层朦胧彩色，浓度由 --veil-o 管。素白和暗夜的 --veil 是 none */\n.h-app::before { content: \"\"; position: absolute; inset: 0; z-index: -2; pointer-events: none; background: var(--veil); opacity: var(--veil-o); }\n/* 顶上另有一片会慢慢游走的光，往下很快淡掉。素白和暗夜的 --aura 是 none */\n.h-app::after { content: \"\"; position: absolute; inset: 0; z-index: -1; pointer-events: none; background: var(--aura); background-repeat: no-repeat;\n  background-size: 46% 62%, 36% 48%, 46% 64%, 40% 52%, 34% 46%; background-position: -8% -16%, 56% -32%, 108% -4%, 86% 114%, -6% 110%;\n  opacity: var(--aura-o); -webkit-mask: linear-gradient(#000 0, rgba(0, 0, 0, .5) 16%, transparent 38%); mask: linear-gradient(#000 0, rgba(0, 0, 0, .5) 16%, transparent 38%); }\n.h-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }\n\n/* ═══ 侧栏 ═══ */\n.h-side { display: flex; flex-direction: column; min-height: 0; padding: 0 var(--s-4) var(--s-4); background: color-mix(in srgb, var(--ink) 2.5%, transparent); box-shadow: inset -1px 0 0 var(--line); }\n.h-side__brand { display: flex; align-items: center; gap: var(--s-3); height: var(--h-bar); flex: none; padding: 0 var(--s-2); font: 600 var(--fs-title)/1 var(--sans); }\n.h-side__brand > .h-knot { width: 40px; height: 16px; }\n.h-side__body { flex: 1; min-height: 0; overflow: auto; display: grid; align-content: start; gap: var(--s-1); padding-top: var(--s-2); scrollbar-width: none; }\n.h-side__foot { flex: none; display: grid; gap: var(--s-1); padding-top: var(--s-3); }\n.h-side__label { padding: var(--s-4) var(--s-3) var(--s-1); font: 500 var(--fs-xs)/1.4 var(--sans); letter-spacing: .04em; color: var(--ink-4); }\n.h-side .h-sep { margin: var(--s-3) var(--s-3); }\n/* 导航项：图标或分类色点，名字，右边可以带计数 */\n.h-nav { position: relative; display: flex; align-items: center; gap: var(--s-3); width: 100%; height: var(--h-md); padding: 0 var(--s-3); border: 0; border-radius: var(--r-sm); background: transparent;\n  color: var(--ink-2); font: 500 var(--fs-body)/1 var(--sans); text-align: left; text-decoration: none; cursor: pointer; transition: background var(--t1), color var(--t1), box-shadow var(--t1); }\n.h-nav > .h-i { color: var(--ink-3); transition: color var(--t1); }\n.h-nav > .h-dot { width: 8px; height: 8px; margin: 0 var(--s-1); }\n.h-nav > span:not(.h-dot):not(.h-count) { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.h-nav > .h-count { background: transparent; color: var(--ink-4); font-weight: 500; }\n.h-nav:hover { background: var(--fill-1); color: var(--ink); }\n.h-nav:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; }\n.h-nav.is-on { background: var(--raise); color: var(--ink); font-weight: 600; box-shadow: var(--sh-ctl); animation: var(--pick); }\n.h-nav.is-on > .h-i { color: var(--ink); }\n.h-nav.is-on > .h-count { color: var(--ink-3); }\n/* 选中项只靠浮起的白底表示，不再加竖线或色带 */\n\n/* ═══ 顶栏 ═══ */\n.h-top { position: relative; display: flex; align-items: center; gap: var(--s-3); height: var(--h-bar); flex: none; padding: 0 var(--s-6); }\n.h-top::after { content: \"\"; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: var(--rule); }\n.h-top__gap { flex: 1; }\n.h-top__menu { display: none; }   /* 打开侧栏的按钮，只在窄屏出现 */\n.h-top .h-search { width: min(240px, 32%); }\n.h-crumb { display: flex; align-items: center; gap: var(--s-2); min-width: 0; font-size: var(--fs-sm); color: var(--ink-3); white-space: nowrap; }\n.h-crumb > b { color: var(--ink); font-weight: 600; }\n.h-crumb > .h-i { color: var(--ink-4); }\n\n/* ═══ 内容区 ═══ */\n.h-page { flex: 1; min-height: 0; overflow: auto; }\n.h-page__in { width: min(1120px, 100%); margin: 0 auto; padding: var(--s-6) var(--s-6) 40px; display: grid; gap: var(--s-6); align-content: start; }\n/* 页头：标题、一行说明、右边放这一页的主要操作 */\n.h-pagehead { display: flex; align-items: flex-end; gap: var(--s-4); }\n.h-pagehead__title { margin: 0; font: 600 var(--fs-page)/1.3 var(--sans); letter-spacing: -.01em; text-wrap: balance; }\n.h-pagehead__desc { margin: 2px 0 0; font-size: var(--fs-sm); color: var(--ink-3); }\n.h-pagehead__acts { margin-left: auto; display: flex; align-items: center; gap: var(--s-3); flex: none; }\n/* 分区：一行小标题，下面放列表组或卡片 */\n.h-sec { display: grid; gap: var(--s-3); min-width: 0; }\n.h-sec__head { display: flex; align-items: center; gap: var(--s-3); min-height: var(--h-md); padding-left: 2px; }\n.h-sec__title { margin: 0; font: 600 var(--fs-title)/1.3 var(--sans); }\n.h-sec__acts { margin-left: auto; display: flex; align-items: center; gap: var(--s-2); }\n/* 两栏：左边主要内容，右边摘要 */\n.h-cols { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: var(--s-6); align-items: start; }\n.h-cols__main, .h-cols__side { display: grid; gap: var(--s-6); min-width: 0; align-content: start; }\n.h-cols__side { gap: var(--s-4); }\n/* 卡片网格 */\n.h-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: var(--s-4); }\n/* 卡片里的东西竖着排：卡头一行，下面每块之间隔 12px */\n.h-card--stack { display: grid; gap: var(--s-4); align-content: start; }\n.h-card__head { display: flex; align-items: center; gap: var(--s-3); }\n.h-card__head > .h-i { color: var(--ink-3); }\n/* 卡头里的标题是小标题，用正文字号；卡片正文里的标题才用 16 */\n.h-card__head > .h-card__title, .h-card__head > .h-kpi__label { flex: 1; min-width: 0; }\n.h-card__head > .h-card__title { font-size: var(--fs-body); }\n.h-card--stack > .h-kpi__num + .h-bar { margin-top: calc(var(--s-1) * -1); }\n\n/* ═══ 列表行的扩展 ═══ */\n/* 两行的行：标题一行，下面一行元信息 */\n.h-row--lg { min-height: var(--h-bar); padding: var(--s-3) var(--s-5); gap: var(--s-4); }\n.h-row__meta { display: flex; align-items: center; flex-wrap: wrap; gap: 3px 6px; margin-top: 2px; font-size: var(--fs-xs); line-height: 1.5; color: var(--ink-3); }\n.h-row__meta > .h-dot { width: 6px; height: 6px; }\n/* 行首的小图标位：16 见方，和复选框一样宽，两种行的标题左边对得齐。颜色很淡，不抢标题 */\n.h-row__lead { display: grid; place-items: center; width: 16px; height: 16px; flex: none; color: var(--ink-4); }\n/* 行内操作：平时收着，鼠标移到这一行或键盘聚焦到里面才出现 */\n.h-row__acts { display: flex; align-items: center; gap: 2px; flex: none; opacity: 0; transition: opacity var(--t1); }\n.h-row:hover > .h-row__acts, .h-row:focus-within > .h-row__acts { opacity: 1; }\n@media (hover: none) { .h-row__acts { opacity: 1; } }\n.h-row.is-done .h-row__title { text-decoration: line-through; color: var(--ink-3); }\n/* 分类色的圆点：颜色写在 --tone 上，只表示类别，不表示状态 */\n.h-dot--tone { color: var(--tone, var(--ink-4)); }\n\n/* ═══ 整页上的弹窗：遮罩铺满外壳，中间放 .h-dialog.h-glass.h-glass--pop ═══ */\n.h-scrim--page { position: fixed; z-index: 20; border-radius: 0; -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }\n.h-toasts { position: fixed; left: 50%; bottom: var(--s-6); z-index: 30; transform: translateX(-50%); display: grid; gap: var(--s-3); justify-items: center; pointer-events: none; }\n\n/* ═══ 窄屏 ═══ */\n@media (max-width: 960px) { .h-cols { grid-template-columns: 1fr; } .h-cols__side { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); } }\n@media (max-width: 720px) {\n  .h-app { grid-template-columns: 1fr; }\n  .h-side { display: none; }\n  .h-side.is-open { display: flex; position: fixed; inset: 0 auto 0 0; z-index: 25; width: 232px; background: var(--paper); box-shadow: var(--sh-pop); }\n  .h-top { padding: 0 var(--s-4); } .h-top__menu { display: inline-grid; } .h-crumb { display: none; } .h-top .h-search { flex: 1; width: auto; }\n  .h-page__in { padding: var(--s-5) var(--s-4) 32px; } .h-pagehead { flex-wrap: wrap; align-items: flex-start; }\n}\n\n/* ═══ 行和分块写成 button 的时候：去掉浏览器自带的按钮样子，左对齐 ═══ */\nbutton.h-row, button.h-row__main, button.h-block { border: 0; font: inherit; color: inherit; text-align: left; cursor: pointer; }\nbutton.h-row, button.h-row__main { background: none; }\nbutton.h-row { width: 100%; }\nbutton.h-row__main { padding: 0; }\nbutton.h-block { width: 100%; transition: background var(--t1); }\nbutton.h-block:hover, button.h-row:hover { background: var(--fill-2); }\nbutton.h-row:focus-visible, button.h-row__main:focus-visible, button.h-block:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; border-radius: var(--r-xs); }\nspan.h-row__title, span.h-row__sub { display: block; }\n/* 说明文字开头带一个色点 */\n.h-pagehead__desc > .h-dot, .h-card__desc > .h-dot { margin-right: var(--s-2); vertical-align: 1px; }\n/* 页头开头放返回按钮时，和标题那一行对齐 */\n.h-pagehead > .h-ibtn:first-child { align-self: flex-start; }\n/* 一排里把后面的东西推到右边 */\n.h-gap { flex: 1; min-width: 0; }\n\n/* ═══════════ 浮窗面板（组合件第二批，2026-12-13） ═══════════\n   七个插件都是浮在 Anti-Gravity 上面的面板。最外层写 class=\"h-root h-glass h-glass--shell h-panel\"。\n   弹窗、抽屉、遮罩都限定在面板里面，按面板居中，不按整个窗口居中。 */\n\n/* ── 骨架：顶栏、内容区、可选的底栏 ── */\n.h-panel { position: relative; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; min-width: 0; min-height: 0; overflow: hidden; color: var(--ink); }\n.h-panel[data-auto-height=\"1\"] { display: flex; flex-direction: column; height: auto; }\n.h-panel[data-auto-height=\"1\"] > .h-panel__bar,\n.h-panel[data-auto-height=\"1\"] > .h-panel__foot { flex: none; }\n.h-panel[data-auto-height=\"1\"] > .h-panel__body { flex: 0 1 auto; min-height: 0; }\n/* 顶栏：左边圆标加标题，中间放换视图的分段器（有才放），右边一排图标按钮。\n   右边的顺序固定：告警胶囊（可选）、设置、小熊、行囊、关闭 */\n.h-panel__bar { position: relative; display: flex; align-items: center; gap: var(--s-3); height: var(--h-bar); padding: 0 var(--s-4); }\n.h-panel__bar::after { content: \"\"; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: var(--rule); }\n.h-panel__id { display: flex; align-items: center; gap: var(--s-3); min-width: 0; }\n.h-panel__title { font: 600 var(--fs-title)/1.3 var(--sans); white-space: nowrap; }\n.h-panel__sub { display: flex; align-items: center; gap: var(--s-2); font-size: var(--fs-xs); line-height: 1.3; color: var(--ink-3); white-space: nowrap; }\n.h-panel__mid { flex: 1; min-width: 0; display: flex; justify-content: center; }\n.h-panel__acts { display: flex; align-items: center; gap: var(--s-2); margin-left: auto; flex: none; }\n.h-panel__body { min-height: 0; overflow: auto; padding: var(--s-5); display: grid; gap: var(--s-4); align-content: start; scrollbar-width: thin; scrollbar-color: transparent transparent; }\n.h-panel__body:hover { scrollbar-color: var(--line-2) transparent; }\n/* 底栏：放输入条或选中条 */\n.h-panel__foot { padding: 0 var(--s-5) var(--s-5); }\n/* 缩放手柄：右下角两道斜线，七家统一成这一种 */\n.h-panel__grip { position: absolute; right: 4px; bottom: 4px; z-index: 3; width: 12px; height: 12px; cursor: nwse-resize;\n  background: linear-gradient(135deg, transparent 0 46%, var(--ink-4) 46% 54%, transparent 54% 68%, var(--ink-4) 68% 76%, transparent 76%); opacity: .7; }\n/* 顶栏上的告警胶囊：一个能点的徽章 */\nbutton.h-badge { border: 0; height: 24px; padding: 0 var(--s-3); font-family: inherit; cursor: pointer; }\n\n/* ── 二级页头部：左边返回，中间标题，右边这一页的动作。七家统一成这一种 ── */\n.h-subhead { display: flex; align-items: center; gap: var(--s-3); min-height: var(--h-md); }\n.h-subhead__title { margin: 0; font: 600 var(--fs-h)/1.3 var(--sans); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.h-subhead__desc { font-size: var(--fs-sm); color: var(--ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.h-subhead__acts { margin-left: auto; display: flex; align-items: center; gap: var(--s-2); flex: none; }\n/* 工具行：分段器、筛选胶囊、搜索排一行。一屏最多一组分段器加一排筛选胶囊 */\n.h-toolbar { display: flex; align-items: center; gap: var(--s-3); flex-wrap: wrap; }\n.h-toolbar > .h-search { flex: 1; min-width: 160px; }\n\n/* ── 面板里的两列卡片，和卡片的底部一行 ── */\n.h-grid--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n.h-card__foot { display: flex; align-items: center; gap: var(--s-2); }\n.h-card__tags { display: flex; flex-wrap: wrap; gap: var(--s-2); }\n\n/* ── 宽面板：左边列表，右边详情。二级页在右边切换 ── */\n.h-split { display: grid; grid-template-columns: var(--split-w, 280px) minmax(0, 1fr); min-height: 0; }\n.h-split__list { min-height: 0; overflow: auto; padding: var(--s-3); box-shadow: inset -1px 0 0 var(--line); }\n.h-split__detail { min-height: 0; overflow: auto; padding: var(--s-5); display: grid; gap: var(--s-4); align-content: start; }\n\n/* ── 抽屉：从面板右边滑进来，不超出面板。关闭用右上角的关闭图标 ── */\n.h-drawer-scrim { position: absolute; inset: 0; z-index: 6; border-radius: inherit; background: color-mix(in srgb, var(--ink) 16%, transparent); animation: h-fade var(--t2) var(--out); }\n.h-drawer { position: absolute; top: var(--s-3); right: var(--s-3); bottom: var(--s-3); z-index: 7; width: min(var(--drawer-w, 400px), calc(100% - 56px));\n  display: grid; grid-template-rows: auto minmax(0, 1fr) auto; border-radius: var(--r-card); animation: h-slide-in var(--t3) var(--out); }\n.h-drawer__head { display: flex; align-items: flex-start; gap: var(--s-3); padding: var(--s-5) var(--s-4) var(--s-3) var(--s-5); }\n.h-drawer__head > div { flex: 1; min-width: 0; }\n.h-drawer__body { min-height: 0; overflow: auto; padding: var(--s-2) var(--s-5) var(--s-5); display: grid; gap: var(--s-4); align-content: start; }\n.h-drawer__foot { display: flex; justify-content: flex-end; gap: var(--s-3); padding: var(--s-4) var(--s-5) var(--s-5); }\n@keyframes h-slide-in { from { transform: translateX(24px); opacity: 0; } }\n\n/* ── 表格：表头浅底，行间一条线 ── */\n.h-table { width: 100%; border-collapse: separate; border-spacing: 0; border-radius: var(--r-block); background: var(--surface); box-shadow: var(--sh-card); overflow: hidden; font-size: var(--fs-sm); }\n.h-table th { padding: var(--s-3) var(--s-4); text-align: left; font: 500 var(--fs-xs)/1.4 var(--sans); color: var(--ink-3); background: var(--fill-1); white-space: nowrap; }\n.h-table td { padding: var(--s-3) var(--s-4); box-shadow: inset 0 1px 0 var(--line); vertical-align: middle; }\n.h-table tbody tr { transition: background var(--t1); }\n.h-table tbody tr:hover { background: var(--fill-1); }\n.h-table .is-num { text-align: right; font-variant-numeric: tabular-nums; }\n.h-table .is-dim { color: var(--ink-3); }\n\n/* ── 时间线：一条竖线，一个节点，右边是时间和内容 ── */\n.h-timeline { display: grid; }\n.h-tl { position: relative; display: grid; grid-template-columns: 16px minmax(0, 1fr); gap: 0 var(--s-4); padding-bottom: var(--s-5); }\n.h-tl::before { content: \"\"; position: absolute; left: 7.5px; top: 16px; bottom: -4px; width: 1px; background: var(--line-2); }\n.h-tl:last-child { padding-bottom: 0; }\n.h-tl:last-child::before { display: none; }\n.h-tl > .h-dot { justify-self: center; margin-top: 7px; }\n.h-tl__time { font-size: var(--fs-xs); line-height: 1.6; color: var(--ink-3); }\n.h-tl__title { font-weight: 500; }\n.h-tl__body { margin-top: var(--s-1); font-size: var(--fs-sm); line-height: 1.6; color: var(--ink-2); }\n\n/* ── 选中条：多选的时候浮在底部，放已选数量和批量动作。配 .h-glass.h-glass--bar ── */\n.h-selbar { display: flex; align-items: center; gap: var(--s-3); width: fit-content; max-width: 100%; margin: 0 auto; padding: var(--s-2) var(--s-2) var(--s-2) var(--s-5); border-radius: var(--r-pill); font-size: var(--fs-sm); }\n.h-selbar > b { font-weight: 600; margin-right: var(--s-2); }\n","themeCss":"/* shared/themes/suite/tokens.css */\n/* Harness Studio Theme Pack · 套件系列（suite: her / spring / night / auto）\n   核心色彩与材质 Token 定义在 shared/design/tokens.css，此处声明套件布局默认值。 */\n[data-theme-family=\"suite\"] {\n  --hs-dock-gap: 10px;\n  --hs-dock-top: 18px;\n  --hs-dock-bottom: 18px;\n  --hs-card-pad: 16px;\n}\n\n\n/* shared/themes/archive/tokens.css */\n/* Harness Studio Theme Pack · 档案（Archive / 原 Harness OS）\n   作用范围：全部 6 个业务模块浮窗、独立网页端与引导中心。\n   特征：黑白高对比分层、0px 锐利直角、1px 边框、斜切角主操作/输入区、等宽数字与信号橙点缀。 */\n\n@keyframes hs-archive-wipe {\n  from { background-size: 0 100%; }\n}\n\n:host([data-theme-family=\"archive\"]),\n[data-theme-family=\"archive\"] {\n  --arch-acc: #ff6b00;\n  --arch-acc-ink: #c24e00;\n  --arch-send-ink: #ffffff;\n  --arch-edge: #09090b;\n\n  --mono: \"JetBrains Mono\", \"SF Mono\", ui-monospace, Menlo, monospace;\n\n  /* ── 公共颜色槽位覆写（浅色） ── */\n  --paper: #ffffff;\n  --ink: #09090b;\n  --ink-2: #52525b;\n  --ink-3: #71717a;\n  --ink-4: #a1a1aa;\n  --acc: var(--arch-acc);\n  --on-ink: #ffffff;\n  --on-her: #ffffff;\n  --ink-bg: #09090b;\n  --on-bg: var(--arch-acc);\n  --bar-c: #09090b;\n  --ribbon: var(--arch-acc);\n\n  --line: #e4e4e7;\n  --line-2: #d4d4d8;\n  --rule: #e4e4e7;\n  --sep: #e4e4e7;\n  --fill-1: #f7f7f8;\n  --fill-2: #f2f3f5;\n  --fill-3: #e4e4e7;\n  --surface: #ffffff;\n  --raise: #ffffff;\n  --field: #ffffff;\n  --scrim: rgba(9, 9, 11, .34);\n  --bubble: #09090b;\n  --bubble-rim: transparent;\n  --hero: linear-gradient(180deg, #f6f7f9 0%, #ffffff 100%);\n\n  --acc-soft: color-mix(in srgb, var(--arch-acc) 14%, transparent);\n  --info: #09090b;\n  --info-soft: #f2f3f5;\n  --info-text: #09090b;\n  --warning: var(--arch-acc);\n  --warning-soft: color-mix(in srgb, var(--arch-acc) 14%, transparent);\n  --warning-text: var(--arch-acc-ink);\n  --danger: #dc2626;\n  --danger-soft: rgba(220, 38, 38, .12);\n  --danger-text: #b91c1c;\n  --success: #16a34a;\n  --success-soft: rgba(22, 163, 74, .12);\n  --success-text: #15803d;\n\n  /* ── 布局与几何覆写：0px 锐利直角 + 紧凑工业间距 ── */\n  --hs-dock-gap: 8px;\n  --h-bar: 46px;\n  --hs-card-pad: 14px;\n  --r-shell: 0px;\n  --r-card: 0px;\n  --r-block: 0px;\n  --r-sm: 0px;\n  --r-xs: 0px;\n  --r-pill: 0px;\n\n  /* ── 材质清零（去玻璃模糊与炫彩） ── */\n  --aura: none;\n  --veil: none;\n  --grain-o: 0;\n  --sheen: none;\n  --glow: transparent;\n  --iris: none;\n  --drift: none;\n  --pick: none;\n  --bar-flow: none;\n  --edge: none;\n  --edge-ink: none;\n  --edge-card: none;\n  --edge-gr: none;\n  --sh-glass: 0 0 0 1px var(--arch-edge);\n  --sh-shell: 0 0 0 1px var(--arch-edge), 0 22px 44px -22px rgba(0, 0, 0, .42);\n  --sh-card: inset 0 0 0 1px var(--line);\n  --sh-pop: 0 0 0 1px var(--arch-edge), 0 16px 34px -14px rgba(0, 0, 0, .32);\n  --sh-ctl: inset 0 0 0 1px var(--line-2);\n  --sh-ink: none;\n  --sh-bubble: inset 0 0 0 1px var(--line);\n  --gr: var(--arch-acc);\n  --sh-gr: none;\n  --kpi-family: var(--mono);\n  --kpi-weight: 700;\n  color-scheme: light;\n}\n\n/* ── 档案 · 深色模式 ── */\n:host([data-theme-family=\"archive\"][data-theme-mode=\"dark\"]),\n[data-theme-family=\"archive\"][data-theme-mode=\"dark\"] {\n  --arch-edge: #3f3f46;\n  --arch-acc-ink: #ff8a3c;\n  --paper: #0b0b0d;\n  --ink: #f4f4f5;\n  --ink-2: #a1a1aa;\n  --ink-3: #71717a;\n  --ink-4: #52525b;\n  --on-ink: #0b0b0d;\n  --ink-bg: #f4f4f5;\n  --bar-c: #f4f4f5;\n\n  --line: #26262b;\n  --line-2: #34343b;\n  --rule: #26262b;\n  --sep: #26262b;\n  --fill-1: #111114;\n  --fill-2: #141418;\n  --fill-3: #1c1c21;\n  --surface: #111114;\n  --raise: #141418;\n  --field: #0b0b0d;\n  --scrim: rgba(0, 0, 0, .62);\n  --bubble: #f4f4f5;\n  --hero: linear-gradient(180deg, #141418 0%, #0b0b0d 100%);\n\n  --info: #f4f4f5;\n  --info-soft: #1b1b20;\n  --info-text: #f4f4f5;\n  --warning-text: var(--arch-acc-ink);\n  --danger: #f87171;\n  --danger-soft: rgba(248, 113, 113, .16);\n  --danger-text: #fca5a5;\n  --success: #4ade80;\n  --success-soft: rgba(74, 222, 128, .14);\n  --success-text: #86efac;\n\n  --sh-shell: 0 0 0 1px var(--arch-edge), 0 24px 50px -20px rgba(0, 0, 0, .82);\n  --sh-pop: 0 0 0 1px var(--arch-edge), 0 18px 38px -14px rgba(0, 0, 0, .8);\n  color-scheme: dark;\n}\n\n/* ── 公共组件档案风覆盖（适配全部 6 个模块与独立网页端） ── */\n[data-theme-family=\"archive\"].h-glass,\n[data-theme-family=\"archive\"] .h-glass,\n[data-theme-family=\"archive\"].h-glass--shell,\n[data-theme-family=\"archive\"] .h-glass--shell {\n  background: var(--paper);\n  backdrop-filter: none;\n  -webkit-backdrop-filter: none;\n  border-radius: 0;\n  box-shadow: var(--sh-shell);\n}\n[data-theme-family=\"archive\"].h-glass::before,\n[data-theme-family=\"archive\"] .h-glass::before,\n[data-theme-family=\"archive\"].h-glass--shell::after,\n[data-theme-family=\"archive\"] .h-glass--shell::after {\n  display: none;\n}\n\n[data-theme-family=\"archive\"] .h-btn,\n[data-theme-family=\"archive\"] .h-ibtn,\n[data-theme-family=\"archive\"] .h-seg,\n[data-theme-family=\"archive\"] .h-seg > button,\n[data-theme-family=\"archive\"] .h-chip,\n[data-theme-family=\"archive\"] .h-switch,\n[data-theme-family=\"archive\"] .h-switch::after,\n[data-theme-family=\"archive\"] .h-check,\n[data-theme-family=\"archive\"] .h-input,\n[data-theme-family=\"archive\"] .h-badge,\n[data-theme-family=\"archive\"] .h-card,\n[data-theme-family=\"archive\"] .h-group,\n[data-theme-family=\"archive\"] .h-block,\n[data-theme-family=\"archive\"] .h-menu,\n[data-theme-family=\"archive\"] .h-menu__item,\n[data-theme-family=\"archive\"] .h-dd__trigger,\n[data-theme-family=\"archive\"] .h-dd__list,\n[data-theme-family=\"archive\"] .h-dd__opt,\n[data-theme-family=\"archive\"] .h-mark,\n[data-theme-family=\"archive\"] .h-tile,\n[data-theme-family=\"archive\"] .h-send,\n[data-theme-family=\"archive\"] .h-toast,\n[data-theme-family=\"archive\"] .h-dialog,\n[data-theme-family=\"archive\"] .h-drawer {\n  border-radius: 0;\n}\n\n[data-theme-family=\"archive\"] .h-dd__list,\n.ti-pop.pop[data-theme-family=\"archive\"] .menu,\n.ti-pop.pop[data-theme-family=\"archive\"] .tools,\n.ti-pop.pop[data-theme-family=\"archive\"] .peek {\n  background: var(--paper);\n  backdrop-filter: none;\n  -webkit-backdrop-filter: none;\n  border-radius: 0;\n  box-shadow: var(--sh-pop);\n}\n[data-theme-family=\"archive\"] .h-seg,\n[data-theme-family=\"archive\"] .h-sk__seg {\n  padding: 0;\n  gap: 0;\n  background: transparent;\n  box-shadow: inset 0 0 0 1px var(--line-2);\n  border-radius: 0;\n}\n[data-theme-family=\"archive\"] .h-seg > .is-on,\n[data-theme-family=\"archive\"] .h-sk__seg > button.is-on {\n  background: var(--ink-bg);\n  color: var(--on-ink);\n  box-shadow: none;\n  border-radius: 0;\n}\n[data-theme-family=\"archive\"] .h-sk__swatch,\n[data-theme-family=\"archive\"] .h-sk__bar {\n  border-radius: 0;\n}\n[data-theme-family=\"archive\"] .h-ibtn {\n  background: transparent;\n  box-shadow: inset 0 0 0 1px var(--line);\n}\n[data-theme-family=\"archive\"] .h-ibtn:hover {\n  background: var(--fill-2);\n  box-shadow: inset 0 0 0 1px var(--ink);\n}\n[data-theme-family=\"archive\"] .h-btn--her,\n[data-theme-family=\"archive\"] .h-send {\n  background: var(--arch-acc);\n  color: var(--arch-send-ink);\n  box-shadow: none;\n  text-shadow: none;\n  backdrop-filter: none;\n  -webkit-backdrop-filter: none;\n}\n[data-theme-family=\"archive\"] .h-menu__item:hover,\n[data-theme-family=\"archive\"] .h-dd__opt:hover,\n[data-theme-family=\"archive\"] .h-dd__opt.is-on {\n  background: var(--ink-bg);\n  color: var(--on-ink);\n}\n[data-theme-family=\"archive\"] .h-dd__opt:hover .h-dd__chk,\n[data-theme-family=\"archive\"] .h-dd__opt.is-on .h-dd__chk,\n[data-theme-family=\"archive\"] .h-dd__opt:hover .h-dd__opt-sub,\n[data-theme-family=\"archive\"] .h-dd__opt.is-on .h-dd__opt-sub,\n[data-theme-family=\"archive\"] .h-menu__item:hover > .h-i {\n  color: inherit;\n}\n[data-theme-family=\"archive\"] .h-panel__title {\n  letter-spacing: .06em;\n  font-weight: 700;\n}\n[data-theme-family=\"archive\"] .h-bubble--me {\n  background: var(--ink-bg);\n  color: var(--on-ink);\n  box-shadow: none;\n  clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%);\n}\n[data-theme-family=\"archive\"] .h-composer {\n  border-radius: 0;\n  background: var(--paper);\n  box-shadow: inset 0 0 0 1px var(--ink);\n}\n\n/* ── 团队通讯（Tiny Inbox）档案风细节增强 ── */\n.ti-pop.pop[data-theme-family=\"archive\"] {\n  background: var(--paper);\n  backdrop-filter: none;\n  -webkit-backdrop-filter: none;\n  border-radius: 0;\n  box-shadow: var(--sh-shell);\n}\n.ti-pop.pop[data-theme-family=\"archive\"]::before,\n.ti-pop.pop[data-theme-family=\"archive\"]::after { display: none; }\n.ti-pop.pop[data-theme-family=\"archive\"] .av,\n.ti-pop.pop[data-theme-family=\"archive\"] .ibtn,\n.ti-pop.pop[data-theme-family=\"archive\"] .btn,\n.ti-pop.pop[data-theme-family=\"archive\"] .pill,\n.ti-pop.pop[data-theme-family=\"archive\"] .row,\n.ti-pop.pop[data-theme-family=\"archive\"] .today,\n.ti-pop.pop[data-theme-family=\"archive\"] .shot,\n.ti-pop.pop[data-theme-family=\"archive\"] .video,\n.ti-pop.pop[data-theme-family=\"archive\"] .file,\n.ti-pop.pop[data-theme-family=\"archive\"] .card,\n.ti-pop.pop[data-theme-family=\"archive\"] .tools,\n.ti-pop.pop[data-theme-family=\"archive\"] .menu,\n.ti-pop.pop[data-theme-family=\"archive\"] .menu button,\n.ti-pop.pop[data-theme-family=\"archive\"] .toast,\n.ti-pop.pop[data-theme-family=\"archive\"] .home-card,\n.ti-pop.pop[data-theme-family=\"archive\"] .todo,\n.ti-pop.pop[data-theme-family=\"archive\"] .todo-check,\n.ti-pop.pop[data-theme-family=\"archive\"] .side-head .search,\n.ti-pop.pop[data-theme-family=\"archive\"] .today-n,\n.ti-pop.pop[data-theme-family=\"archive\"] .row-count.n,\n.ti-pop.pop[data-theme-family=\"archive\"] .form,\n.ti-pop.pop[data-theme-family=\"archive\"] .form input,\n.ti-pop.pop[data-theme-family=\"archive\"] .form textarea,\n.ti-pop.pop[data-theme-family=\"archive\"] .pickbar { border-radius: 0; }\n.ti-pop.pop[data-theme-family=\"archive\"] .side { background: var(--fill-2); box-shadow: inset -1px 0 0 var(--line); }\n.ti-pop.pop[data-theme-family=\"archive\"] .side-title { font-size: 14px; font-weight: 700; letter-spacing: .14em; }\n.ti-pop.pop[data-theme-family=\"archive\"] .row time,\n.ti-pop.pop[data-theme-family=\"archive\"] .row-count,\n.ti-pop.pop[data-theme-family=\"archive\"] .today-n,\n.ti-pop.pop[data-theme-family=\"archive\"] .msg-meta time,\n.ti-pop.pop[data-theme-family=\"archive\"] .day span,\n.ti-pop.pop[data-theme-family=\"archive\"] .pulse-axis,\n.ti-pop.pop[data-theme-family=\"archive\"] .home-date { font-family: var(--mono); letter-spacing: .02em; }\n.ti-pop.pop[data-theme-family=\"archive\"] .today-n,\n.ti-pop.pop[data-theme-family=\"archive\"] .row-count.n { background: var(--arch-acc); color: var(--arch-send-ink); }\n.ti-pop.pop[data-theme-family=\"archive\"] .row.sel,\n.ti-pop.pop[data-theme-family=\"archive\"] .today.sel {\n  background: linear-gradient(var(--ink-bg), var(--ink-bg)) left / 100% 100% no-repeat;\n  color: var(--on-ink);\n  box-shadow: none;\n  animation: hs-archive-wipe .22s cubic-bezier(.3, 0, .2, 1);\n}\n.ti-pop.pop[data-theme-family=\"archive\"] .row.sel time,\n.ti-pop.pop[data-theme-family=\"archive\"] .row.sel .row-prev,\n.ti-pop.pop[data-theme-family=\"archive\"] .row.sel .row-count.m,\n.ti-pop.pop[data-theme-family=\"archive\"] .today.sel .row-prev { color: color-mix(in srgb, var(--on-ink) 64%, transparent); }\n.ti-pop.pop[data-theme-family=\"archive\"] .bubble,\n.ti-pop.pop[data-theme-family=\"archive\"] .msg.cont .bubble { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1px var(--line); border-radius: 0; }\n.ti-pop.pop[data-theme-family=\"archive\"] .msg.xn .bubble { background: var(--fill-2); color: var(--ink); box-shadow: none; border-radius: 0; }\n.ti-pop.pop[data-theme-family=\"archive\"] .msg.out .bubble {\n  background: var(--ink-bg); color: var(--on-ink); box-shadow: none; border-radius: 0;\n  clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); padding-right: 15px;\n}\n.ti-pop.pop[data-theme-family=\"archive\"] .cbox,\n.ti-pop.pop[data-theme-family=\"archive\"] .cbox:focus-within {\n  position: relative; border-radius: 0; background: var(--ink); box-shadow: none;\n  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));\n}\n.ti-pop.pop[data-theme-family=\"archive\"] .cbox::before {\n  content: \"\"; position: absolute; inset: 1px; background: var(--paper); pointer-events: none;\n  clip-path: polygon(0 0, calc(100% - 11.6px) 0, 100% 11.6px, 100% 100%, 11.6px 100%, 0 calc(100% - 11.6px));\n}\n.ti-pop.pop[data-theme-family=\"archive\"] .cbox > * { position: relative; }\n.ti-pop.pop[data-theme-family=\"archive\"] .send { width: auto; height: 26px; padding: 0 9px; border-radius: 0; display: inline-flex; align-items: center; gap: 4px; background: var(--line-2); color: var(--paper); margin-right: 4px; }\n.ti-pop.pop[data-theme-family=\"archive\"] .send::before { content: \"SEND\"; font: 600 10.5px/1 var(--mono); letter-spacing: .14em; }\n.ti-pop.pop[data-theme-family=\"archive\"] .cbox.has .send { background: var(--arch-acc); color: var(--arch-send-ink); box-shadow: none; }\n.ti-pop.pop[data-theme-family=\"archive\"] .pulse-bars { gap: 0; border-bottom: 1px solid var(--ink); height: 44px; }\n.ti-pop.pop[data-theme-family=\"archive\"] .pulse-bars i { background: linear-gradient(var(--ink), var(--ink)) center / 1px 100% no-repeat; border-radius: 0; min-height: 4px; }\n.ti-pop.pop[data-theme-family=\"archive\"] .home-card h3 { padding-bottom: var(--s-2); border-bottom: 1px solid var(--ink); font-size: 12.5px; font-weight: 700; letter-spacing: .08em; }\n\n\n/* shared/themes/mochi/tokens.css */\n/* Harness Studio Theme Pack · 麻薯（Mochi / 原 Tiny Mochi）\n   作用范围：全部 6 个业务模块浮窗、独立网页端与引导中心。\n   完整支持 4 套子配色（cloud 晴空云朵 / peach 白桃奶冻 / sesame 黑白芝麻 / candy 液态玻璃糖）× 浅/深色 × 3 档毛玻璃厚度。 */\n\n/* ── 默认基座：白桃奶冻浅色（peach） ── */\n:host([data-theme-family=\"mochi\"]),\n[data-theme-family=\"mochi\"] {\n  --m-acc: #ff7e6b;\n  --m-acc2: #ffa091;\n  --m-deep: #c84a38;\n  --m-acc-rgb: 255, 126, 107;\n  --m-soft: rgba(var(--m-acc-rgb), .16);\n  --m-glass: rgba(255, 248, 243, .76);\n  --m-card: rgba(255, 255, 255, .78);\n  --m-card-2: rgba(255, 255, 255, .42);\n  --m-hair: rgba(255, 255, 255, .86);\n  --m-shade: 140, 70, 50;\n  --m-blur-px: 28px;\n  --m-sat: 178%;\n  --m-blur: blur(var(--m-blur-px)) saturate(var(--m-sat));\n  --m-solid-edge: inset 0 1px 0 rgba(255, 255, 255, .40);\n  --m-on-ink: #ffffff;\n  --m-orb: radial-gradient(circle at 12% 8%, rgba(255, 174, 146, .24) 0%, transparent 50%),\n           radial-gradient(circle at 88% 90%, rgba(255, 206, 152, .22) 0%, transparent 50%);\n\n  --spring: linear(0, .26 6%, .62 13%, .96 22%, 1.17 31%, 1.2 39%, 1.1 50%, .99 62%, .97 73%, 1);\n  --paper: #fdf4ee;\n  --ink: #3c2a26;\n  --ink-2: #644b45;\n  --ink-3: #8e736c;\n  --ink-4: rgba(var(--m-shade), .38);\n  --acc: var(--m-acc);\n  --on-ink: var(--m-on-ink);\n  --on-her: var(--m-on-ink);\n  --ink-bg: linear-gradient(180deg, var(--m-acc2), var(--m-acc));\n  --on-bg: linear-gradient(180deg, var(--m-acc2), var(--m-acc));\n  --bar-c: linear-gradient(90deg, var(--m-acc2), var(--m-acc));\n  --ribbon: linear-gradient(90deg, var(--m-acc2), var(--m-acc));\n\n  --line: rgba(var(--m-shade), .12);\n  --line-2: rgba(var(--m-shade), .20);\n  --rule: rgba(var(--m-shade), .12);\n  --sep: rgba(var(--m-shade), .12);\n  --fill-1: rgba(255, 255, 255, .44);\n  --fill-2: rgba(255, 255, 255, .64);\n  --fill-3: rgba(255, 255, 255, .80);\n  --surface: var(--m-card);\n  --raise: rgba(255, 255, 255, .90);\n  --field: var(--m-card);\n  --scrim: rgba(56, 36, 30, .14);\n  --bubble: linear-gradient(180deg, var(--m-acc2), var(--m-acc));\n  --bubble-rim: var(--m-hair);\n  --hero: linear-gradient(180deg, rgba(255, 255, 255, .62), rgba(255, 255, 255, .36));\n\n  --acc-soft: var(--m-soft);\n  --info: var(--m-acc);\n  --info-soft: var(--m-soft);\n  --info-text: var(--m-deep);\n  --warning: #d97706;\n  --warning-soft: rgba(217, 119, 6, .14);\n  --warning-text: #b45309;\n  --danger: #e14949;\n  --danger-soft: rgba(225, 73, 73, .14);\n  --danger-text: #c23030;\n  --success: #16a36b;\n  --success-soft: rgba(22, 163, 107, .14);\n  --success-text: #0f7a50;\n\n  /* ── 布局与圆角覆写：大圆角果冻感 + 更宽松的呼吸感 ── */\n  --hs-dock-gap: 12px;\n  --hs-card-pad: 18px;\n  --hs-grid-gap: 14px;\n  --r-shell: 24px;\n  --r-card: 20px;\n  --r-block: 16px;\n  --r-sm: 12px;\n  --r-xs: 8px;\n  --r-pill: 999px;\n\n  --aura: none;\n  --veil: var(--m-orb);\n  --veil-o: 1;\n  --grain-o: 0;\n  --edge: none;\n  --edge-ink: none;\n  --edge-card: none;\n  --sh-shell: inset 0 0 0 1px var(--m-hair), 0 28px 60px -24px rgba(var(--m-shade), .46), 0 2px 10px rgba(var(--m-shade), .09);\n  --sh-card: inset 0 1px 0 var(--m-hair), 0 1px 2px rgba(var(--m-shade), .07), 0 12px 22px -18px rgba(var(--m-shade), .46);\n  --sh-pop: inset 0 0 0 1px var(--m-hair), 0 18px 36px -16px rgba(var(--m-shade), .46);\n  --sh-ctl: inset 0 1px 0 var(--m-hair), 0 1px 2px rgba(var(--m-shade), .08), 0 8px 16px -10px rgba(var(--m-shade), .34);\n  --sh-ink: var(--m-solid-edge), 0 6px 14px -8px var(--m-acc);\n  --sh-bubble: inset 0 1px 0 var(--m-hair), 0 2px 8px -4px rgba(var(--m-shade), .18);\n  --gr: linear-gradient(180deg, var(--m-acc2), var(--m-acc));\n  --edge-gr: none;\n  --sh-gr: var(--sh-ink);\n  color-scheme: light;\n}\n\n/* ── 毛玻璃三档厚度 ── */\n[data-theme-family=\"mochi\"][data-theme-frost=\"soft\"] { --m-blur-px: 18px; }\n[data-theme-family=\"mochi\"][data-theme-frost=\"medium\"] { --m-blur-px: 28px; }\n[data-theme-family=\"mochi\"][data-theme-frost=\"deep\"] { --m-blur-px: 38px; }\n\n/* ── 配色 1：晴空云朵（cloud） ── */\n:host([data-theme-family=\"mochi\"][data-theme-variant=\"cloud\"]),\n[data-theme-family=\"mochi\"][data-theme-variant=\"cloud\"] {\n  --m-acc: #318eff;\n  --m-acc2: #62abff;\n  --m-deep: #1466d8;\n  --m-acc-rgb: 49, 142, 255;\n  --m-glass: rgba(242, 249, 255, .74);\n  --m-shade: 40, 70, 120;\n  --m-sat: 196%;\n  --m-orb: radial-gradient(circle at 10% 8%, rgba(116, 188, 255, .28) 0%, transparent 50%),\n           radial-gradient(circle at 90% 90%, rgba(108, 226, 210, .24) 0%, transparent 50%);\n  --spring: linear(0, .3 7%, .68 15%, .98 25%, 1.12 34%, 1.1 44%, 1.03 56%, .99 70%, 1);\n  --paper: #eef6fd;\n  --ink: #182334;\n  --ink-2: #3f5069;\n  --ink-3: #657a96;\n}\n\n/* ── 配色 3：黑白芝麻（sesame） ── */\n:host([data-theme-family=\"mochi\"][data-theme-variant=\"sesame\"]),\n[data-theme-family=\"mochi\"][data-theme-variant=\"sesame\"] {\n  --m-acc: #222226;\n  --m-acc2: #35353b;\n  --m-deep: #222226;\n  --m-acc-rgb: 34, 34, 38;\n  --m-soft: rgba(34, 34, 38, .08);\n  --m-glass: rgba(246, 247, 250, .78);\n  --m-shade: 40, 40, 46;\n  --m-sat: 136%;\n  --m-solid-edge: inset 0 0 0 1px rgba(255, 255, 255, .08);\n  --m-orb: radial-gradient(circle at 12% 10%, rgba(255, 255, 255, .72) 0%, transparent 52%),\n           radial-gradient(circle at 88% 88%, rgba(182, 186, 198, .32) 0%, transparent 50%);\n  --paper: #f1f2f5;\n  --ink: #17171a;\n  --ink-2: #45454b;\n  --ink-3: #72727b;\n}\n\n/* ── 配色 4：液态糖果（candy） ── */\n:host([data-theme-family=\"mochi\"][data-theme-variant=\"candy\"]),\n[data-theme-family=\"mochi\"][data-theme-variant=\"candy\"] {\n  --m-acc: #7364ff;\n  --m-acc2: #54d2ff;\n  --m-deep: #4e3fd4;\n  --m-acc-rgb: 115, 100, 255;\n  --m-soft: rgba(115, 100, 255, .15);\n  --m-glass: rgba(248, 249, 255, .66);\n  --m-card: linear-gradient(155deg, rgba(255, 255, 255, .78) 0%, rgba(244, 249, 255, .62) 100%);\n  --m-hair: rgba(255, 255, 255, .92);\n  --m-shade: 52, 42, 118;\n  --m-sat: 210%;\n  --m-orb: radial-gradient(circle at 10% 8%, rgba(188, 182, 255, .36) 0%, transparent 50%),\n           radial-gradient(circle at 90% 16%, rgba(140, 224, 255, .34) 0%, transparent 48%),\n           radial-gradient(circle at 85% 92%, rgba(255, 198, 232, .28) 0%, transparent 48%);\n  --r-shell: 26px;\n  --r-card: 22px;\n  --paper: #f1f3ff;\n  --ink: #1f1c33;\n  --ink-2: #484269;\n  --ink-3: #6e688e;\n  --sh-shell: inset 0 1.5px 1px rgba(255, 255, 255, .86), inset 0 -1.5px 1px rgba(132, 224, 255, .32), 0 28px 66px -20px rgba(48, 38, 116, .34);\n  --sh-card: inset 0 1.5px 1px rgba(255, 255, 255, .82), inset 0 -1px 1px rgba(132, 224, 255, .22), 0 12px 26px -14px rgba(52, 42, 118, .22);\n}\n\n/* ── 麻薯 · 深色基座 ── */\n:host([data-theme-family=\"mochi\"][data-theme-mode=\"dark\"]),\n[data-theme-family=\"mochi\"][data-theme-mode=\"dark\"] {\n  --m-glass: rgba(34, 26, 25, .80);\n  --m-card: rgba(255, 255, 255, .09);\n  --m-card-2: rgba(255, 255, 255, .05);\n  --m-hair: rgba(255, 238, 232, .14);\n  --m-shade: 0, 0, 0;\n  --m-deep: #ffb0a2;\n  --m-soft: rgba(var(--m-acc-rgb), .22);\n  --m-solid-edge: inset 0 1px 0 rgba(255, 255, 255, .20);\n  --m-orb: radial-gradient(circle at 12% 10%, rgba(142, 64, 50, .28) 0%, transparent 50%),\n           radial-gradient(circle at 88% 90%, rgba(122, 50, 76, .24) 0%, transparent 50%);\n\n  --paper: #1d1615;\n  --ink: #fbf1ed;\n  --ink-2: #d6c1bb;\n  --ink-3: #a28983;\n  --ink-4: rgba(255, 255, 255, .26);\n  --line: rgba(255, 232, 224, .11);\n  --line-2: rgba(255, 232, 224, .20);\n  --rule: rgba(255, 232, 224, .11);\n  --sep: rgba(255, 232, 224, .11);\n  --fill-1: rgba(255, 255, 255, .06);\n  --fill-2: rgba(255, 255, 255, .10);\n  --fill-3: rgba(255, 255, 255, .16);\n  --raise: rgba(54, 42, 40, .94);\n  --field: rgba(255, 255, 255, .07);\n  --scrim: rgba(8, 6, 14, .48);\n  --hero: linear-gradient(180deg, rgba(64, 48, 44, .68), rgba(40, 30, 28, .48));\n  --danger-text: #ff8c85;\n  --success-text: #6ee7b7;\n  --warning-text: #fcd34d;\n  --sh-shell: inset 0 0 0 1px var(--m-hair), 0 30px 64px -22px rgba(0, 0, 0, .78);\n  color-scheme: dark;\n}\n\n/* ── 麻薯 · 晴空云朵深色 ── */\n:host([data-theme-family=\"mochi\"][data-theme-variant=\"cloud\"][data-theme-mode=\"dark\"]),\n[data-theme-family=\"mochi\"][data-theme-variant=\"cloud\"][data-theme-mode=\"dark\"] {\n  --m-glass: rgba(22, 31, 46, .80);\n  --m-hair: rgba(218, 236, 255, .14);\n  --m-deep: #8cc2ff;\n  --m-orb: radial-gradient(circle at 12% 10%, rgba(38, 92, 160, .34) 0%, transparent 50%),\n           radial-gradient(circle at 88% 90%, rgba(22, 104, 118, .28) 0%, transparent 50%);\n  --paper: #121a26;\n  --ink: #eff6fd;\n  --ink-2: #bfcfe4;\n  --ink-3: #8096b2;\n  --line: rgba(218, 236, 255, .11);\n  --line-2: rgba(218, 236, 255, .20);\n  --raise: rgba(34, 46, 64, .94);\n  --hero: linear-gradient(180deg, rgba(40, 56, 82, .68), rgba(24, 34, 50, .48));\n}\n\n/* ── 麻薯 · 黑白芝麻深色 ── */\n:host([data-theme-family=\"mochi\"][data-theme-variant=\"sesame\"][data-theme-mode=\"dark\"]),\n[data-theme-family=\"mochi\"][data-theme-variant=\"sesame\"][data-theme-mode=\"dark\"] {\n  --m-acc: #f1f1f3;\n  --m-acc2: #ffffff;\n  --m-deep: #f1f1f3;\n  --m-acc-rgb: 241, 241, 243;\n  --m-soft: rgba(255, 255, 255, .12);\n  --m-on-ink: #18181a;\n  --m-glass: rgba(24, 24, 28, .82);\n  --m-hair: rgba(255, 255, 255, .14);\n  --m-solid-edge: inset 0 0 0 1px rgba(255, 255, 255, .18);\n  --m-orb: radial-gradient(circle at 12% 10%, rgba(96, 96, 110, .26) 0%, transparent 50%),\n           radial-gradient(circle at 88% 90%, rgba(62, 62, 74, .24) 0%, transparent 50%);\n  --paper: #141418;\n  --ink: #f5f5f7;\n  --ink-2: #c8c8cf;\n  --ink-3: #8a8a93;\n  --line: rgba(255, 255, 255, .10);\n  --line-2: rgba(255, 255, 255, .18);\n  --raise: rgba(42, 42, 48, .94);\n  --hero: linear-gradient(180deg, rgba(44, 44, 52, .68), rgba(24, 24, 28, .48));\n}\n\n/* ── 麻薯 · 液态糖果深色 ── */\n:host([data-theme-family=\"mochi\"][data-theme-variant=\"candy\"][data-theme-mode=\"dark\"]),\n[data-theme-family=\"mochi\"][data-theme-variant=\"candy\"][data-theme-mode=\"dark\"] {\n  --m-acc: #8f82ff;\n  --m-acc2: #6ce0ff;\n  --m-deep: #b8b0ff;\n  --m-acc-rgb: 143, 130, 255;\n  --m-glass: rgba(24, 22, 44, .78);\n  --m-card: linear-gradient(155deg, rgba(54, 48, 92, .58) 0%, rgba(34, 31, 62, .42) 100%);\n  --m-hair: rgba(224, 220, 255, .20);\n  --m-orb: radial-gradient(circle at 10% 8%, rgba(96, 74, 198, .34) 0%, transparent 50%),\n           radial-gradient(circle at 90% 20%, rgba(38, 132, 188, .28) 0%, transparent 48%),\n           radial-gradient(circle at 85% 92%, rgba(136, 62, 132, .24) 0%, transparent 48%);\n  --paper: #141324;\n  --ink: #f3f1fc;\n  --ink-2: #c9c3e6;\n  --ink-3: #8e88b0;\n  --line: rgba(232, 228, 255, .11);\n  --line-2: rgba(232, 228, 255, .20);\n  --raise: rgba(46, 42, 80, .94);\n  --hero: linear-gradient(180deg, rgba(54, 48, 92, .68), rgba(28, 25, 52, .48));\n  --sh-shell: inset 0 1.5px 1px rgba(255, 255, 255, .24), inset 0 -1px 1px rgba(108, 224, 255, .18), 0 30px 68px -18px rgba(4, 3, 14, .76);\n}\n\n/* ── 公共组件麻薯风毛玻璃与 Q 弹手感覆盖 ── */\n[data-theme-family=\"mochi\"].h-glass--shell,\n[data-theme-family=\"mochi\"] .h-glass--shell {\n  background: var(--m-orb), var(--m-glass);\n  backdrop-filter: var(--m-blur);\n  -webkit-backdrop-filter: var(--m-blur);\n  border-radius: var(--r-shell);\n  box-shadow: var(--sh-shell);\n}\n[data-theme-family=\"mochi\"].h-glass--shell::before,\n[data-theme-family=\"mochi\"] .h-glass--shell::before,\n[data-theme-family=\"mochi\"].h-glass--shell::after,\n[data-theme-family=\"mochi\"] .h-glass--shell::after {\n  display: none;\n}\n\n[data-theme-family=\"mochi\"] .h-card {\n  background: var(--m-card);\n  box-shadow: var(--sh-card);\n  border-radius: var(--r-card);\n  padding: var(--hs-card-pad);\n}\n[data-theme-family=\"mochi\"] .h-seg {\n  background: var(--m-card-2);\n  box-shadow: inset 0 0 0 1px var(--m-hair);\n}\n[data-theme-family=\"mochi\"] .h-seg > .is-on,\n[data-theme-family=\"mochi\"] .h-chip.is-on,\n[data-theme-family=\"mochi\"] .h-btn--ink,\n[data-theme-family=\"mochi\"] .h-btn--her,\n[data-theme-family=\"mochi\"] .h-send {\n  background: linear-gradient(180deg, var(--m-acc2), var(--m-acc));\n  color: var(--on-ink);\n  box-shadow: var(--sh-ink);\n}\n[data-theme-family=\"mochi\"] .h-btn,\n[data-theme-family=\"mochi\"] .h-ibtn,\n[data-theme-family=\"mochi\"] .h-chip,\n[data-theme-family=\"mochi\"] .h-seg > button,\n[data-theme-family=\"mochi\"] .h-dd__trigger {\n  transition: transform .42s var(--spring), background .15s, box-shadow .16s, color .15s;\n}\n[data-theme-family=\"mochi\"] .h-ibtn:hover,\n[data-theme-family=\"mochi\"] .h-btn--soft:hover {\n  transform: translateY(-1px);\n}\n[data-theme-family=\"mochi\"] .h-bubble--me {\n  background: linear-gradient(180deg, var(--m-acc2), var(--m-acc));\n  color: var(--on-ink);\n  box-shadow: var(--sh-ink);\n}\n[data-theme-family=\"mochi\"] .h-menu,\n[data-theme-family=\"mochi\"] .h-dd__list {\n  background: var(--raise);\n  backdrop-filter: blur(24px) saturate(180%);\n  -webkit-backdrop-filter: blur(24px) saturate(180%);\n  box-shadow: var(--sh-pop);\n}\n[data-theme-family=\"mochi\"][data-theme-motion=\"low\"] * {\n  transition-duration: .08s !important;\n}\n\n/* ── 团队通讯（Tiny Inbox）麻薯风细节增强 ── */\n.ti-pop.pop[data-theme-family=\"mochi\"] {\n  background: var(--m-orb), var(--m-glass);\n  backdrop-filter: var(--m-blur);\n  -webkit-backdrop-filter: var(--m-blur);\n  border-radius: var(--r-shell);\n  box-shadow: var(--sh-shell);\n}\n.ti-pop.pop[data-theme-family=\"mochi\"].full {\n  border-radius: 0;\n  box-shadow: none;\n  background: var(--m-orb), var(--paper);\n}\n.ti-pop.pop[data-theme-family=\"mochi\"]::before,\n.ti-pop.pop[data-theme-family=\"mochi\"]::after { display: none; }\n.ti-pop.pop[data-theme-family=\"mochi\"] .side { background: transparent; box-shadow: inset -1px 0 0 var(--line); }\n.ti-pop.pop[data-theme-family=\"mochi\"] .side-head .search { background: var(--m-card); box-shadow: inset 0 0 0 1px var(--m-hair); }\n.ti-pop.pop[data-theme-family=\"mochi\"] .row,\n.ti-pop.pop[data-theme-family=\"mochi\"] .today { border-radius: 16px; transition: transform .45s var(--spring), background .15s; }\n.ti-pop.pop[data-theme-family=\"mochi\"] .row:hover,\n.ti-pop.pop[data-theme-family=\"mochi\"] .today:hover { transform: translateY(-1px); background: var(--fill-1); }\n.ti-pop.pop[data-theme-family=\"mochi\"] .row.sel,\n.ti-pop.pop[data-theme-family=\"mochi\"] .today.sel { background: var(--m-card); box-shadow: var(--sh-ctl); }\n.ti-pop.pop[data-theme-family=\"mochi\"] .filters button[aria-pressed=\"true\"],\n.ti-pop.pop[data-theme-family=\"mochi\"] .pill[aria-pressed=\"true\"],\n.ti-pop.pop[data-theme-family=\"mochi\"] .btn.solid,\n.ti-pop.pop[data-theme-family=\"mochi\"] .cbox.has .send,\n.ti-pop.pop[data-theme-family=\"mochi\"] .msg.out .bubble,\n.ti-pop.pop[data-theme-family=\"mochi\"] .pickbar {\n  background: linear-gradient(180deg, var(--m-acc2), var(--m-acc));\n  color: var(--on-ink);\n  box-shadow: var(--sh-ink);\n}\n.ti-pop.pop[data-theme-family=\"mochi\"] .bubble { background: var(--m-card); color: var(--ink); box-shadow: var(--sh-bubble); border-radius: 6px 18px 18px 18px; }\n.ti-pop.pop[data-theme-family=\"mochi\"] .msg.cont .bubble { border-radius: 18px; }\n.ti-pop.pop[data-theme-family=\"mochi\"] .msg.out .bubble { border-radius: 18px 6px 18px 18px; color: var(--on-ink); }\n.ti-pop.pop[data-theme-family=\"mochi\"] .msg.xn .bubble { background: var(--m-soft); color: var(--ink); box-shadow: none; border-radius: 18px 6px 18px 18px; }\n.ti-pop.pop[data-theme-family=\"mochi\"] .cbox,\n.ti-pop.pop[data-theme-family=\"mochi\"] .cbox:focus-within {\n  background: var(--m-card); border-radius: 22px;\n  box-shadow: inset 0 0 0 1px var(--m-hair), 0 10px 22px -14px rgba(var(--m-shade), .42);\n}\n.ti-pop.pop[data-theme-family=\"mochi\"] .menu,\n.ti-pop.pop[data-theme-family=\"mochi\"] .tools,\n.ti-pop.pop[data-theme-family=\"mochi\"] .toast,\n.ti-pop.pop[data-theme-family=\"mochi\"] .peek {\n  background: var(--raise);\n  backdrop-filter: blur(26px) saturate(180%);\n  -webkit-backdrop-filter: blur(26px) saturate(180%);\n}\n"};
window.__DSH_HARNESS_STUDIO_BUNDLED_THEMES__ = {"dsh-archive.css":"/* Harness Studio · DSH 档案家族宿主主题（Archive / Harness OS 技术档案风）\n   基于 dsh-harness-os 实战验证的 DSH 0.3.0-rc.2 --dsw-alias-* 映射与组件选择器，\n   挂在 body[data-hs-theme=\"1\"][data-theme-family=\"archive\"]，与独立版 body[data-hos] 完全隔离不打架。\n   支持：浅色暖白底板 / 深色深青黑底板 / 自定义强调色（--hos-accent / --hos-accent-ink）/ 可选 26px 机框（data-hs-chassis=\"1\"）/ 减弱动效（data-hs-motion=\"low\"）。 */\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-ds-dark-theme] {\n  --hos-bg: #dedbd4;\n  --hos-bg-2: #f2efe8;\n  --hos-bg-3: #f8f6f1;\n  --hos-ink: #0b0c0d;\n  --hos-ink-soft: #34383a;\n  --hos-muted: #6c6f6c;\n  --hos-hair: rgba(20, 25, 28, .18);\n  --hos-hair-soft: rgba(20, 25, 28, .07);\n  --hos-hair-strong: rgba(20, 25, 28, .30);\n  --hos-accent: #ff6b00;\n  --hos-accent-ink: #b84f00;\n  --hos-accent-2: #2c7a8a;\n  --hos-red: #ff3b30;\n  --hos-glass: rgba(255, 252, 246, .62);\n  --hos-glass-hi: rgba(255, 255, 255, .74);\n  --hos-box-bg: var(--hos-ink);\n  --hos-box-ink: #f6f4ef;\n  --hos-shadow: 0 24px 60px rgba(56, 46, 34, .14);\n  --hos-halo: var(--hos-bg-2);\n  --hos-tip: var(--hos-ink);\n  --hos-din: \"Bahnschrift\", \"DIN Alternate\", \"DIN Condensed\", \"Archivo\", \"HarmonyOS Sans SC\", \"PingFang SC\", sans-serif;\n  --hos-mono: \"Cascadia Mono\", \"SFMono-Regular\", \"JetBrains Mono\", \"Menlo\", ui-monospace, monospace;\n  --hos-inset: 22px;\n\n  --dsw-alias-bg-base: var(--hos-bg);\n  --dsw-alias-bg-layer-1: var(--hos-bg-2);\n  --dsw-alias-bg-layer-2: var(--hos-bg-3);\n  --dsw-alias-bg-layer-3: #fcfbf8;\n  --dsw-alias-bg-module-platform: transparent;\n  --dsw-alias-bg-overlay: color-mix(in srgb, var(--hos-ink) 6%, var(--hos-bg-2));\n  --dsw-alias-bg-multi-select: var(--hos-hair-soft);\n  --dsw-alias-bg-skeleton: var(--hos-hair-soft);\n  --dsw-alias-bg-document-preview: var(--hos-bg-2);\n  --dsw-alias-bg-mask-1: rgba(222, 219, 212, .55);\n  --dsw-alias-bg-mask-2: rgba(222, 219, 212, .32);\n  --dsw-alias-bg-mask-3: rgba(11, 12, 13, .50);\n  --dsw-alias-bg-mask-drop: rgba(242, 239, 232, .74);\n\n  --dsw-alias-border-l1: var(--hos-hair-soft);\n  --dsw-alias-border-l2: var(--hos-hair);\n  --dsw-alias-border-l2-darkmode-thin: var(--hos-hair);\n  --dsw-alias-border-l3: var(--hos-hair);\n  --dsw-alias-border-l4: var(--hos-hair-strong);\n\n  --dsw-alias-brand-primary: var(--hos-ink);\n  --dsw-alias-brand-text: var(--hos-ink);\n  --dsw-alias-brand-primary-invert: var(--hos-ink);\n  --dsw-alias-brand-primary-new-colorprimary-new-color: var(--hos-accent-2);\n\n  --dsw-alias-button-primary-fill: var(--hos-ink);\n  --dsw-alias-button-primary-hover: #2a2d2f;\n  --dsw-alias-button-primary-dimmed: var(--hos-hair-soft);\n  --dsw-alias-button-elevated-fill: var(--hos-bg-2);\n  --dsw-alias-button-floating-fill: var(--hos-bg-2);\n  --dsw-alias-button-floating-hover: color-mix(in srgb, var(--hos-ink) 6%, var(--hos-bg-2));\n  --dsw-alias-button-ghost-active-fill: var(--hos-hair-soft);\n  --dsw-alias-button-ghost-active-hover: rgba(20, 25, 28, .10);\n  --dsw-alias-button-ghost-active-border: var(--hos-hair);\n  --dsw-alias-button-contrast-fill: var(--hos-ink-soft);\n  --dsw-alias-button-info-fill: var(--hos-accent-2);\n  --dsw-alias-button-info-hover: color-mix(in srgb, var(--hos-accent-2) 80%, #ffffff);\n  --dsw-alias-button-tool-bar-fill: var(--hos-hair-soft);\n  --dsw-alias-button-tool-bar-fill-invisible: transparent;\n  --dsw-alias-button-tool-bar-hover: var(--hos-hair);\n\n  --dsw-alias-interactive-bg-hover: var(--hos-hair-soft);\n  --dsw-alias-interactive-bg-active: rgba(20, 25, 28, .10);\n  --dsw-alias-interactive-bg-hover-solid: color-mix(in srgb, var(--hos-ink) 6%, var(--hos-bg-2));\n  --dsw-alias-interactive-bg-hover-accent: rgba(20, 25, 28, .12);\n\n  --dsw-alias-label-primary: var(--hos-ink);\n  --dsw-alias-label-primary-dimmed: var(--hos-ink);\n  --dsw-alias-label-secondary: var(--hos-ink-soft);\n  --dsw-alias-label-tertiary: var(--hos-muted);\n  --dsw-alias-label-caption: #9b9a95;\n  --dsw-alias-label-primary-inverted: var(--hos-box-ink);\n  --dsw-alias-label-primary-foreground: var(--hos-box-ink);\n  --dsw-alias-label-dimmed: var(--hos-hair);\n  --dsw-alias-label-primary-bluish: var(--hos-ink);\n  --dsw-alias-label-deep-diving: var(--hos-accent-2);\n  --dsw-alias-label-deep-diving-shimmer: color-mix(in srgb, var(--hos-accent-2) 35%, var(--hos-ink));\n  --dsw-alias-label-shimmer: var(--hos-muted);\n  --dsw-alias-label-document-preview: var(--hos-ink-soft);\n\n  --dsw-alias-link: var(--hos-accent-2);\n  --dsw-alias-state-business-primary: var(--hos-ink);\n  --dsw-alias-state-business-tertiary: var(--hos-hair-soft);\n  --dsw-alias-state-success-primary: var(--hos-accent-2);\n  --dsw-alias-state-success-secondary: var(--hos-accent-2);\n  --dsw-alias-state-success-tertiary: color-mix(in srgb, var(--hos-accent-2) 12%, transparent);\n  --dsw-alias-state-error-primary: var(--hos-red);\n  --dsw-alias-state-error-secondary: var(--hos-red);\n  --dsw-alias-state-idle-primary: var(--hos-muted);\n\n  --dsw-alias-markdown-code-block: color-mix(in srgb, var(--hos-ink) 4%, var(--hos-bg-2));\n  --dsw-alias-markdown-code-block-banner: color-mix(in srgb, var(--hos-ink) 4%, var(--hos-bg-2));\n  --dsw-alias-markdown-inline-code: var(--hos-hair-soft);\n  --dsw-alias-markdown-tag: var(--hos-hair-soft);\n  --dsw-alias-markdown-citation: var(--hos-hair-soft);\n  --dsw-alias-markdown-placeholder: var(--hos-hair-soft);\n  --dsw-alias-markdown-code-segment-selected: var(--hos-bg-3);\n  --dsw-alias-markdown-code-segment-unselected: var(--hos-hair-soft);\n\n  --dsw-alias-menu-group-header-fill: var(--hos-bg-2);\n  --dsw-alias-menu-icon: var(--hos-ink-soft);\n  --dsw-alias-scrollbar-bg-l1: var(--hos-hair);\n  --dsw-alias-scrollbar-bg-l2: var(--hos-hair);\n  --dsw-alias-scrollbar-hover-l1: var(--hos-hair-strong);\n  --dsw-alias-scrollbar-hover-l2: var(--hos-hair-strong);\n  --dsw-alias-settings-card-fill: var(--hos-glass);\n  --dsw-alias-settings-card-stroke: var(--hos-hair);\n  --dsw-alias-switch-thumb: var(--hos-bg-2);\n  --dsw-alias-toast-bg: var(--hos-box-bg);\n  --dsw-alias-toast-label: var(--hos-box-ink);\n  --dsw-alias-tooltip-bg: var(--hos-tip);\n  --dsw-alias-tooltip-key-bg: color-mix(in srgb, var(--hos-tip), #ffffff 16%);\n  --dsw-alias-bg-document-selection: color-mix(in srgb, var(--hos-accent-2) 22%, transparent);\n  --dsw-alias-onboarding-accent: var(--hos-accent);\n\n  color: var(--hos-ink);\n  color-scheme: light;\n}\n\n/* ── 档案 · 暗色模式 ── */\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-theme-mode=\"dark\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-theme-mode=\"dark\"][data-ds-dark-theme] {\n  --hos-bg: #070a0e;\n  --hos-bg-2: #0d131a;\n  --hos-bg-3: #121a22;\n  --hos-ink: #eef2f4;\n  --hos-ink-soft: #b8c3ca;\n  --hos-muted: #7d8c96;\n  --hos-hair: rgba(180, 210, 225, .16);\n  --hos-hair-soft: rgba(180, 210, 225, .055);\n  --hos-hair-strong: rgba(180, 210, 225, .30);\n  --hos-accent-2: #6fd3e8;\n  --hos-glass: rgba(8, 15, 20, .62);\n  --hos-glass-hi: rgba(255, 255, 255, .06);\n  --hos-box-ink: #070a0e;\n  --hos-shadow: 0 30px 80px rgba(0, 0, 0, .34);\n  --hos-tip: #17222b;\n\n  --dsw-alias-bg-layer-3: #16202a;\n  --dsw-alias-button-primary-hover: #cfd6da;\n  --dsw-alias-bg-mask-1: rgba(7, 10, 14, .60);\n  --dsw-alias-bg-mask-2: rgba(7, 10, 14, .35);\n  --dsw-alias-bg-mask-3: rgba(0, 0, 0, .60);\n  --dsw-alias-bg-mask-drop: rgba(13, 19, 26, .74);\n  --dsw-alias-interactive-bg-active: rgba(180, 210, 225, .12);\n  --dsw-alias-interactive-bg-hover-accent: rgba(180, 210, 225, .14);\n  --dsw-alias-button-ghost-active-hover: rgba(180, 210, 225, .12);\n  --dsw-alias-label-caption: #5f6d77;\n  color-scheme: dark;\n}\n\n/* 底板（暖白渐变 / 深青黑渐变，压过 macOS 透明底） */\nhtml:has(body[data-hs-theme=\"1\"][data-theme-family=\"archive\"]) {\n  background: var(--hos-bg, #dedbd4);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"],\nhtml[data-platform] body[data-hs-theme=\"1\"][data-theme-family=\"archive\"] {\n  background:\n    radial-gradient(120% 90% at 78% 12%, rgba(255, 255, 255, .78) 0%, rgba(255, 255, 255, 0) 55%),\n    linear-gradient(168deg, var(--hos-bg-2) 0%, var(--hos-bg) 44%, var(--hos-bg) 100%) !important;\n  background-attachment: fixed !important;\n  color: var(--hos-ink);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-theme-mode=\"dark\"],\nhtml[data-platform] body[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-theme-mode=\"dark\"] {\n  background:\n    radial-gradient(90% 70% at 50% 46%, rgba(40, 70, 86, .32) 0%, rgba(0, 0, 0, 0) 62%),\n    linear-gradient(168deg, var(--hos-bg-2) 0%, var(--hos-bg) 46%, #05070a 100%) !important;\n  background-attachment: fixed !important;\n}\n\n/* 档案风直角：限定 DSH 宿主根节点内部，不伤 Shadow DOM 宿主与顶栏插件控件 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"root\"] *:not(svg *):not([role=\"progressbar\"]):not([class*=\"pinner\"]):not([class*=\"avatar\"]):not([class*=\"Avatar\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-shortcut-modal=\"settings\"] *:not(svg *),\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-menu-material] *:not(svg *) {\n  border-radius: 0 !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] ::selection {\n  background: color-mix(in srgb, var(--hos-accent) 28%, transparent);\n}\n\n/* 可选 22px 机框 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-hs-chassis=\"1\"] [data-slot=\"root\"] > :is([class$=\"_frame\"],[class*=\"_frame \"],[class^=\"_frame_\"],[class*=\" _frame_\"]) {\n  box-sizing: border-box;\n  padding: var(--hos-inset);\n  background: transparent;\n}\n\n#hs-archive-chrome {\n  position: fixed;\n  inset: 0;\n  z-index: 8;\n  pointer-events: none;\n  color: var(--hos-ink);\n}\n\n#hs-archive-chrome .hs-arch-line {\n  position: absolute;\n  inset: var(--hos-inset);\n  border: 1px solid var(--hos-hair);\n}\n\nhtml[data-platform=\"darwin\"] #hs-archive-chrome .hs-arch-line {\n  clip-path: polygon(74px 0, 100% 0, 100% 100%, 0 100%, 0 22px, 74px 22px);\n}\n\n#hs-archive-chrome .hs-arch-c {\n  position: absolute;\n  width: 22px;\n  height: 22px;\n}\n\n#hs-archive-chrome .hs-arch-c::before,\n#hs-archive-chrome .hs-arch-c::after {\n  content: \"\";\n  position: absolute;\n  background: var(--hos-ink);\n  opacity: .58;\n}\n\n#hs-archive-chrome .hs-arch-c::before { width: 100%; height: 1px; }\n#hs-archive-chrome .hs-arch-c::after { width: 1px; height: 100%; }\n#hs-archive-chrome .tl { left: var(--hos-inset); top: var(--hos-inset); }\n#hs-archive-chrome .tl::before, #hs-archive-chrome .tl::after { left: 0; top: 0; }\nhtml[data-platform=\"darwin\"] #hs-archive-chrome .tl { visibility: hidden; }\n#hs-archive-chrome .tr { right: var(--hos-inset); top: var(--hos-inset); }\n#hs-archive-chrome .tr::before, #hs-archive-chrome .tr::after { right: 0; top: 0; }\n#hs-archive-chrome .bl { left: var(--hos-inset); bottom: var(--hos-inset); }\n#hs-archive-chrome .bl::before, #hs-archive-chrome .bl::after { left: 0; bottom: 0; }\n#hs-archive-chrome .br { right: var(--hos-inset); bottom: var(--hos-inset); }\n#hs-archive-chrome .br::before, #hs-archive-chrome .br::after { right: 0; bottom: 0; }\n\n/* 侧栏、主栏、右栏透明骨架 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"root\"] > :is([class$=\"_frame\"],[class*=\"_frame \"],[class^=\"_frame_\"],[class*=\" _frame_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] :is([class$=\"_centerCol\"],[class*=\"_centerCol \"],[class^=\"_centerCol_\"],[class*=\" _centerCol_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] :is([class$=\"_rightbarCol\"],[class*=\"_rightbarCol \"],[class^=\"_rightbarCol_\"],[class*=\" _rightbarCol_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"sidebar\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"sidebar\"] :is([class$=\"_root\"],[class*=\"_root \"],[class^=\"_root_\"],[class*=\" _root_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"main.conversation\"] > :is([class$=\"_root\"],[class*=\"_root \"],[class^=\"_root_\"],[class*=\" _root_\"])[data-phase] {\n  background: transparent !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] :is([class$=\"_sidebarCol\"],[class*=\"_sidebarCol \"],[class^=\"_sidebarCol_\"],[class*=\" _sidebarCol_\"]) {\n  border-right: 1px solid var(--hos-hair) !important;\n  background: linear-gradient(180deg, color-mix(in srgb, var(--hos-glass) 72%, transparent), color-mix(in srgb, var(--hos-glass) 30%, transparent)) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"sidebar\"] :is([class$=\"_newSession\"],[class*=\"_newSession \"],[class^=\"_newSession_\"],[class*=\" _newSession_\"]) {\n  border: 1px solid color-mix(in srgb, var(--hos-ink) 72%, transparent) !important;\n  background: color-mix(in srgb, var(--hos-bg) 18%, transparent) !important;\n  box-shadow: none !important;\n  color: var(--hos-ink) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"sidebar\"] :is([class$=\"_newSession\"],[class*=\"_newSession \"],[class^=\"_newSession_\"],[class*=\" _newSession_\"]):hover {\n  background: var(--hos-ink) !important;\n  color: var(--hos-box-ink) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"sidebar\"] :is([class$=\"_sessionRow\"],[class*=\"_sessionRow \"],[class^=\"_sessionRow_\"],[class*=\" _sessionRow_\"]):is([class$=\"_selected\"],[class*=\"_selected \"],[class^=\"_selected_\"],[class*=\" _selected_\"]) {\n  background: var(--hos-box-bg) !important;\n  color: var(--hos-box-ink) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"sidebar\"] :is([class$=\"_sessionRow\"],[class*=\"_sessionRow \"],[class^=\"_sessionRow_\"],[class*=\" _sessionRow_\"]):is([class$=\"_selected\"],[class*=\"_selected \"],[class^=\"_selected_\"],[class*=\" _selected_\"]) * {\n  color: inherit !important;\n}\n\n/* 输入卡：双斜切角发丝玻璃 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"] {\n  border: 1px solid color-mix(in srgb, var(--hos-ink) 24%, transparent) !important;\n  background: var(--hos-glass) !important;\n  backdrop-filter: blur(15px) saturate(1.18) !important;\n  -webkit-backdrop-filter: blur(15px) saturate(1.18) !important;\n  box-shadow: none !important;\n  clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"]:focus-within {\n  border-color: color-mix(in srgb, var(--hos-ink) 52%, transparent) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"] :is([class$=\"_primary\"],[class*=\"_primary \"],[class^=\"_primary_\"],[class*=\" _primary_\"]) {\n  background: var(--hos-ink) !important;\n  color: var(--hos-box-ink) !important;\n  clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"] :is([class$=\"_primary\"],[class*=\"_primary \"],[class^=\"_primary_\"],[class*=\" _primary_\"]):not(:disabled):hover {\n  background: var(--hos-accent) !important;\n  color: #ffffff !important;\n}\n\n/* 用户气泡与等宽读数 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"main.conversation\"] [data-chat-flow-kind=\"user\"] :is([class$=\"_bubble\"],[class*=\"_bubble \"],[class^=\"_bubble_\"],[class*=\" _bubble_\"]) {\n  border: 1px solid color-mix(in srgb, var(--hos-ink) 26%, transparent) !important;\n  background: transparent !important;\n  box-shadow: none !important;\n  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"main.conversation\"] :is(pre, code, [data-composer-dock=\"true\"]) {\n  font-family: var(--hos-mono);\n}\n\n/* 右侧栏与设置弹窗 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-slot=\"rightbar\"] :is([class$=\"_panel\"],[class*=\"_panel \"],[class^=\"_panel_\"],[class*=\" _panel_\"])[data-sidebar-right-open=\"true\"] {\n  border-left: 1px solid var(--hos-hair) !important;\n  background: linear-gradient(180deg, color-mix(in srgb, var(--hos-glass) 58%, transparent), color-mix(in srgb, var(--hos-glass) 26%, transparent)) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-shortcut-modal=\"settings\"] {\n  border: 1px solid var(--hos-hair-strong) !important;\n  background: linear-gradient(168deg, var(--hos-bg-2) 0%, var(--hos-bg) 60%) !important;\n  box-shadow: 0 36px 96px rgba(20, 18, 14, .26) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-theme-mode=\"dark\"] [data-shortcut-modal=\"settings\"] {\n  box-shadow: 0 36px 96px rgba(0, 0, 0, .66) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] [data-menu-material] > :is([class$=\"_material\"],[class*=\"_material \"],[class^=\"_material_\"],[class*=\" _material_\"]) {\n  background: color-mix(in srgb, var(--hos-bg-2) 96%, transparent) !important;\n  border: 1px solid var(--hos-hair) !important;\n}\n\n/* 减弱动效 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-hs-motion=\"low\"] *,\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-hs-motion=\"low\"] *::before,\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-hs-motion=\"low\"] *::after {\n  animation-duration: 1ms !important;\n  transition-duration: 1ms !important;\n}\n\n/* 顶栏双挂件槽适配档案风直角与机框内缩避让 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"] #dsh-hs-topbar-widgets {\n  border-radius: 0 !important;\n  border-color: var(--hos-hair) !important;\n  background: var(--hos-glass) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"archive\"][data-hs-chassis=\"1\"] #dsh-hs-topbar-widgets {\n  top: 30px;\n  right: 34px;\n}\n","dsh-mochi.css":"/* Harness Studio · DSH 麻薯家族宿主主题（Mochi / Tiny Mochi 四色毛玻璃）\n   完整支持 4 套子配色（peach 白桃奶冻 / cloud 晴空云朵 / sesame 黑白芝麻 / candy 液态糖果）\n   × 浅/深色 × 3 档毛玻璃厚度（soft / medium / deep）× 自定义强调色动态派生。 */\n\n/* ── 默认基座：白桃奶冻浅色（peach） ── */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-ds-dark-theme] {\n  --mochi-bg: #fbeee5;\n  --mochi-orb-1: rgba(255, 166, 138, .66);\n  --mochi-orb-2: rgba(255, 206, 146, .64);\n  --mochi-orb-3: rgba(255, 164, 186, .56);\n  --mochi-orb-4: rgba(255, 186, 158, .58);\n  --mochi-sidebar: linear-gradient(180deg, rgba(255, 248, 243, .54) 0%, rgba(255, 241, 233, .36) 55%, rgba(255, 245, 239, .46) 100%);\n  --mochi-card: linear-gradient(155deg, rgba(255, 255, 255, .66) 0%, rgba(255, 255, 255, .42) 55%, rgba(255, 247, 242, .56) 100%);\n  --mochi-elev: rgba(255, 255, 255, .86);\n  --mochi-dlg: linear-gradient(160deg, rgba(255, 255, 255, .88) 0%, rgba(255, 247, 242, .80) 100%);\n  --mochi-bubble: linear-gradient(145deg, rgba(255, 234, 222, .74) 0%, rgba(255, 218, 204, .56) 100%);\n  --mochi-ink: #3c2a26;\n  --mochi-ink-soft: #644b45;\n  --mochi-muted: #8e736c;\n  --mochi-hair: rgba(88, 52, 42, .09);\n  --mochi-hair-strong: rgba(88, 52, 42, .16);\n  --mochi-rim: rgba(255, 255, 255, .82);\n  --mochi-accent: #ff7e6b;\n  --mochi-accent-2: #ffa091;\n  --mochi-accent-ink: #c84a38;\n  --mochi-send-ink: #ffffff;\n  --mochi-accent-rgb: 255, 126, 107;\n  --mochi-blur: 28px;\n  --mochi-sat: 185%;\n  --mochi-r-card: 22px;\n  --mochi-r-bubble: 20px;\n  --mochi-spec: inset 0 1px .5px rgba(255, 255, 255, .56), 0 12px 30px -8px rgba(104, 54, 40, .10), 0 2px 6px -1px rgba(104, 54, 40, .05);\n  --mochi-tip: #3c2a26;\n  --mochi-spring: cubic-bezier(.34, 1.46, .64, 1);\n  --mochi-sans: \"SF Pro Rounded\", \"SF Pro Text\", \"PingFang SC\", \"Hiragino Sans GB\", -apple-system, sans-serif;\n\n  --dsw-alias-bg-base: var(--mochi-bg);\n  --dsw-alias-bg-layer-1: rgba(255, 252, 249, .78);\n  --dsw-alias-bg-layer-2: rgba(255, 247, 242, .72);\n  --dsw-alias-bg-layer-3: rgba(255, 255, 255, .86);\n  --dsw-alias-bg-module-platform: transparent;\n  --dsw-alias-bg-overlay: rgba(255, 255, 255, .52);\n  --dsw-alias-bg-multi-select: rgba(var(--mochi-accent-rgb), .12);\n  --dsw-alias-bg-skeleton: var(--mochi-hair);\n  --dsw-alias-bg-document-preview: rgba(255, 255, 255, .74);\n  --dsw-alias-bg-mask-1: rgba(251, 238, 229, .54);\n  --dsw-alias-bg-mask-2: rgba(251, 238, 229, .30);\n  --dsw-alias-bg-mask-3: rgba(56, 36, 30, .28);\n  --dsw-alias-bg-mask-drop: rgba(255, 249, 245, .78);\n\n  --dsw-alias-border-l1: var(--mochi-hair);\n  --dsw-alias-border-l2: var(--mochi-hair-strong);\n  --dsw-alias-border-l2-darkmode-thin: var(--mochi-hair-strong);\n  --dsw-alias-border-l3: var(--mochi-hair-strong);\n  --dsw-alias-border-l4: color-mix(in srgb, var(--mochi-ink) 26%, transparent);\n\n  --dsw-alias-brand-primary: var(--mochi-accent);\n  --dsw-alias-brand-text: var(--mochi-accent-ink);\n  --dsw-alias-brand-primary-invert: var(--mochi-send-ink);\n  --dsw-alias-brand-primary-new-colorprimary-new-color: var(--mochi-accent);\n\n  --dsw-alias-button-primary-fill: var(--mochi-accent);\n  --dsw-alias-button-primary-hover: var(--mochi-accent-2);\n  --dsw-alias-button-primary-dimmed: rgba(var(--mochi-accent-rgb), .14);\n  --dsw-alias-button-elevated-fill: var(--mochi-elev);\n  --dsw-alias-button-floating-fill: var(--mochi-elev);\n  --dsw-alias-button-floating-hover: rgba(255, 255, 255, .96);\n  --dsw-alias-button-ghost-active-fill: rgba(var(--mochi-accent-rgb), .12);\n  --dsw-alias-button-ghost-active-hover: rgba(var(--mochi-accent-rgb), .18);\n  --dsw-alias-button-ghost-active-border: rgba(var(--mochi-accent-rgb), .26);\n  --dsw-alias-button-contrast-fill: var(--mochi-ink-soft);\n  --dsw-alias-button-info-fill: var(--mochi-accent);\n  --dsw-alias-button-info-hover: var(--mochi-accent-2);\n  --dsw-alias-button-tool-bar-fill: rgba(255, 255, 255, .44);\n  --dsw-alias-button-tool-bar-fill-invisible: transparent;\n  --dsw-alias-button-tool-bar-hover: rgba(255, 255, 255, .68);\n\n  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, .48);\n  --dsw-alias-interactive-bg-active: rgba(var(--mochi-accent-rgb), .14);\n  --dsw-alias-interactive-bg-hover-solid: rgba(255, 255, 255, .74);\n  --dsw-alias-interactive-bg-hover-accent: rgba(var(--mochi-accent-rgb), .16);\n\n  --dsw-alias-label-primary: var(--mochi-ink);\n  --dsw-alias-label-primary-dimmed: var(--mochi-ink-soft);\n  --dsw-alias-label-secondary: var(--mochi-ink-soft);\n  --dsw-alias-label-tertiary: var(--mochi-muted);\n  --dsw-alias-label-caption: color-mix(in srgb, var(--mochi-muted) 80%, transparent);\n  --dsw-alias-label-primary-inverted: var(--mochi-send-ink);\n  --dsw-alias-label-primary-foreground: var(--mochi-send-ink);\n  --dsw-alias-label-dimmed: var(--mochi-hair-strong);\n  --dsw-alias-label-primary-bluish: var(--mochi-ink);\n  --dsw-alias-label-deep-diving: var(--mochi-accent-ink);\n  --dsw-alias-label-deep-diving-shimmer: color-mix(in srgb, var(--mochi-accent) 60%, var(--mochi-ink));\n  --dsw-alias-label-shimmer: var(--mochi-muted);\n  --dsw-alias-label-document-preview: var(--mochi-ink-soft);\n\n  --dsw-alias-link: var(--mochi-accent-ink);\n  --dsw-alias-state-business-primary: var(--mochi-accent);\n  --dsw-alias-state-business-tertiary: rgba(var(--mochi-accent-rgb), .14);\n  --dsw-alias-state-success-primary: #16a36b;\n  --dsw-alias-state-success-secondary: #16a36b;\n  --dsw-alias-state-success-tertiary: rgba(22, 163, 107, .14);\n  --dsw-alias-state-error-primary: #e14949;\n  --dsw-alias-state-error-secondary: #e14949;\n  --dsw-alias-state-idle-primary: var(--mochi-muted);\n\n  --dsw-alias-markdown-code-block: rgba(255, 255, 255, .58);\n  --dsw-alias-markdown-code-block-banner: rgba(255, 255, 255, .74);\n  --dsw-alias-markdown-inline-code: rgba(var(--mochi-accent-rgb), .10);\n  --dsw-alias-markdown-tag: rgba(var(--mochi-accent-rgb), .10);\n  --dsw-alias-markdown-citation: rgba(var(--mochi-accent-rgb), .10);\n  --dsw-alias-markdown-placeholder: rgba(255, 255, 255, .44);\n  --dsw-alias-markdown-code-segment-selected: var(--mochi-elev);\n  --dsw-alias-markdown-code-segment-unselected: rgba(255, 255, 255, .44);\n\n  --dsw-alias-menu-group-header-fill: rgba(255, 255, 255, .64);\n  --dsw-alias-menu-icon: var(--mochi-ink-soft);\n  --dsw-alias-scrollbar-bg-l1: var(--mochi-hair-strong);\n  --dsw-alias-scrollbar-bg-l2: var(--mochi-hair-strong);\n  --dsw-alias-scrollbar-hover-l1: var(--mochi-muted);\n  --dsw-alias-scrollbar-hover-l2: var(--mochi-muted);\n  --dsw-alias-settings-card-fill: rgba(255, 255, 255, .64);\n  --dsw-alias-settings-card-stroke: var(--mochi-hair);\n  --dsw-alias-switch-thumb: #ffffff;\n  --dsw-alias-toast-bg: var(--mochi-ink);\n  --dsw-alias-toast-label: #ffffff;\n  --dsw-alias-tooltip-bg: var(--mochi-tip);\n  --dsw-alias-tooltip-key-bg: color-mix(in srgb, var(--mochi-tip), #ffffff 16%);\n  --dsw-alias-bg-document-selection: rgba(var(--mochi-accent-rgb), .20);\n  --dsw-alias-onboarding-accent: var(--mochi-accent);\n\n  color: var(--mochi-ink);\n  font-family: var(--mochi-sans);\n  color-scheme: light;\n}\n\n/* 三档毛玻璃厚度 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-frost=\"soft\"] { --mochi-blur: 18px; }\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-frost=\"medium\"] { --mochi-blur: 28px; }\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-frost=\"deep\"] { --mochi-blur: 38px; }\n\n/* ── 配色 2：晴空云朵（cloud） ── */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"cloud\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"cloud\"][data-ds-dark-theme] {\n  --mochi-bg: #e4f0fb;\n  --mochi-orb-1: rgba(116, 188, 255, .68);\n  --mochi-orb-2: rgba(108, 226, 210, .62);\n  --mochi-orb-3: rgba(164, 194, 255, .54);\n  --mochi-orb-4: rgba(138, 212, 255, .60);\n  --mochi-sidebar: linear-gradient(180deg, rgba(246, 251, 255, .52) 0%, rgba(234, 245, 255, .36) 55%, rgba(242, 249, 255, .44) 100%);\n  --mochi-card: linear-gradient(155deg, rgba(255, 255, 255, .66) 0%, rgba(255, 255, 255, .40) 55%, rgba(242, 249, 255, .54) 100%);\n  --mochi-dlg: linear-gradient(160deg, rgba(255, 255, 255, .88) 0%, rgba(242, 249, 255, .80) 100%);\n  --mochi-bubble: linear-gradient(145deg, rgba(226, 241, 255, .74) 0%, rgba(206, 232, 255, .56) 100%);\n  --mochi-ink: #182334;\n  --mochi-ink-soft: #3f5069;\n  --mochi-muted: #657a96;\n  --mochi-hair: rgba(24, 46, 78, .09);\n  --mochi-hair-strong: rgba(24, 46, 78, .16);\n  --mochi-accent: #318eff;\n  --mochi-accent-2: #62abff;\n  --mochi-accent-ink: #1466d8;\n  --mochi-accent-rgb: 49, 142, 255;\n  --mochi-tip: #182334;\n  --dsw-alias-bg-layer-1: rgba(244, 250, 255, .80);\n  --dsw-alias-bg-layer-2: rgba(236, 246, 255, .74);\n}\n\n/* ── 配色 3：黑白芝麻（sesame） ── */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"sesame\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"sesame\"][data-ds-dark-theme] {\n  --mochi-bg: #e8e9ed;\n  --mochi-orb-1: rgba(255, 255, 255, .90);\n  --mochi-orb-2: rgba(176, 180, 194, .64);\n  --mochi-orb-3: rgba(206, 210, 222, .60);\n  --mochi-orb-4: rgba(255, 255, 255, .84);\n  --mochi-sidebar: linear-gradient(180deg, rgba(252, 252, 254, .58) 0%, rgba(242, 243, 247, .42) 55%, rgba(248, 248, 251, .50) 100%);\n  --mochi-card: linear-gradient(155deg, rgba(255, 255, 255, .70) 0%, rgba(255, 255, 255, .48) 55%, rgba(248, 249, 252, .58) 100%);\n  --mochi-dlg: linear-gradient(160deg, rgba(255, 255, 255, .90) 0%, rgba(246, 247, 250, .82) 100%);\n  --mochi-bubble: linear-gradient(145deg, rgba(238, 239, 244, .76) 0%, rgba(226, 228, 235, .60) 100%);\n  --mochi-ink: #17171a;\n  --mochi-ink-soft: #45454b;\n  --mochi-muted: #72727b;\n  --mochi-hair: rgba(20, 20, 26, .09);\n  --mochi-hair-strong: rgba(20, 20, 26, .16);\n  --mochi-accent: #222226;\n  --mochi-accent-2: #3b3b42;\n  --mochi-accent-ink: #222226;\n  --mochi-accent-rgb: 34, 34, 38;\n  --mochi-tip: #17171a;\n  --dsw-alias-bg-layer-1: rgba(248, 248, 251, .84);\n  --dsw-alias-bg-layer-2: rgba(240, 241, 245, .78);\n}\n\n/* ── 配色 4：液态糖果（candy） ── */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"candy\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"candy\"][data-ds-dark-theme] {\n  --mochi-bg: #edf0ff;\n  --mochi-orb-1: rgba(188, 182, 255, .54);\n  --mochi-orb-2: rgba(172, 232, 255, .50);\n  --mochi-orb-3: rgba(214, 228, 255, .38);\n  --mochi-orb-4: rgba(255, 206, 234, .42);\n  --mochi-sidebar: linear-gradient(180deg, rgba(251, 250, 255, .52) 0%, rgba(244, 247, 255, .36) 55%, rgba(249, 248, 255, .46) 100%);\n  --mochi-card: linear-gradient(155deg, rgba(255, 255, 255, .64) 0%, rgba(255, 255, 255, .36) 52%, rgba(238, 248, 255, .52) 100%);\n  --mochi-dlg: linear-gradient(160deg, rgba(255, 255, 255, .86) 0%, rgba(246, 249, 255, .78) 100%);\n  --mochi-bubble: linear-gradient(145deg, rgba(240, 238, 255, .68) 0%, rgba(222, 240, 255, .52) 100%);\n  --mochi-ink: #1f1c33;\n  --mochi-ink-soft: #484269;\n  --mochi-muted: #6e688e;\n  --mochi-hair: rgba(42, 34, 92, .09);\n  --mochi-hair-strong: rgba(42, 34, 92, .16);\n  --mochi-accent: #7364ff;\n  --mochi-accent-2: #54d2ff;\n  --mochi-accent-ink: #4e3fd4;\n  --mochi-accent-rgb: 115, 100, 255;\n  --mochi-r-card: 24px;\n  --mochi-r-bubble: 22px;\n  --mochi-tip: #1f1c33;\n  --dsw-alias-bg-layer-1: rgba(248, 249, 255, .80);\n  --dsw-alias-bg-layer-2: rgba(241, 244, 255, .74);\n}\n\n/* ── 麻薯 · 深色基座（白桃深色） ── */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-mode=\"dark\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-mode=\"dark\"][data-ds-dark-theme] {\n  --mochi-bg: #181211;\n  --mochi-orb-1: rgba(142, 64, 50, .58);\n  --mochi-orb-2: rgba(122, 50, 76, .52);\n  --mochi-orb-3: rgba(112, 74, 46, .46);\n  --mochi-orb-4: rgba(128, 58, 62, .48);\n  --mochi-sidebar: linear-gradient(180deg, rgba(46, 34, 32, .62) 0%, rgba(34, 25, 23, .46) 56%, rgba(42, 31, 29, .54) 100%);\n  --mochi-card: linear-gradient(155deg, rgba(64, 48, 44, .60) 0%, rgba(46, 34, 32, .44) 56%, rgba(56, 42, 39, .52) 100%);\n  --mochi-elev: rgba(66, 50, 46, .90);\n  --mochi-dlg: linear-gradient(160deg, rgba(58, 43, 40, .92) 0%, rgba(38, 28, 26, .88) 100%);\n  --mochi-bubble: linear-gradient(145deg, rgba(102, 60, 52, .68) 0%, rgba(78, 46, 40, .54) 100%);\n  --mochi-ink: #fbf1ed;\n  --mochi-ink-soft: #dcc7c0;\n  --mochi-muted: #a28983;\n  --mochi-hair: rgba(255, 232, 224, .11);\n  --mochi-hair-strong: rgba(255, 232, 224, .20);\n  --mochi-rim: rgba(255, 238, 232, .16);\n  --mochi-accent-ink: #ffb0a2;\n  --mochi-spec: inset 0 1px .5px rgba(255, 235, 228, .14), 0 16px 38px -8px rgba(0, 0, 0, .48);\n  --mochi-tip: #2c201e;\n\n  --dsw-alias-bg-layer-1: rgba(34, 25, 23, .82);\n  --dsw-alias-bg-layer-2: rgba(46, 34, 32, .78);\n  --dsw-alias-bg-layer-3: rgba(58, 44, 41, .86);\n  --dsw-alias-bg-overlay: rgba(255, 255, 255, .07);\n  --dsw-alias-bg-document-preview: rgba(34, 25, 23, .84);\n  --dsw-alias-bg-mask-1: rgba(24, 18, 17, .60);\n  --dsw-alias-bg-mask-2: rgba(24, 18, 17, .36);\n  --dsw-alias-bg-mask-3: rgba(0, 0, 0, .62);\n  --dsw-alias-bg-mask-drop: rgba(34, 25, 23, .78);\n  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, .08);\n  --dsw-alias-interactive-bg-hover-solid: rgba(255, 255, 255, .12);\n  --dsw-alias-button-floating-hover: rgba(84, 64, 60, .94);\n  --dsw-alias-button-tool-bar-fill: rgba(255, 255, 255, .07);\n  --dsw-alias-button-tool-bar-hover: rgba(255, 255, 255, .13);\n  --dsw-alias-markdown-code-block: rgba(255, 255, 255, .07);\n  --dsw-alias-markdown-code-block-banner: rgba(255, 255, 255, .11);\n  --dsw-alias-menu-group-header-fill: rgba(46, 34, 32, .86);\n  --dsw-alias-settings-card-fill: rgba(46, 34, 32, .72);\n  --dsw-alias-switch-thumb: #181211;\n  color-scheme: dark;\n}\n\n/* 麻薯 · 晴空云朵深色 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"cloud\"][data-theme-mode=\"dark\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"cloud\"][data-theme-mode=\"dark\"][data-ds-dark-theme] {\n  --mochi-bg: #0d131c;\n  --mochi-orb-1: rgba(38, 92, 160, .60);\n  --mochi-orb-2: rgba(22, 104, 118, .54);\n  --mochi-orb-3: rgba(54, 76, 138, .48);\n  --mochi-orb-4: rgba(32, 86, 142, .50);\n  --mochi-sidebar: linear-gradient(180deg, rgba(26, 38, 56, .62) 0%, rgba(19, 28, 42, .48) 56%, rgba(24, 35, 52, .56) 100%);\n  --mochi-card: linear-gradient(155deg, rgba(40, 56, 82, .60) 0%, rgba(28, 40, 60, .44) 56%, rgba(35, 49, 72, .54) 100%);\n  --mochi-elev: rgba(44, 61, 88, .92);\n  --mochi-dlg: linear-gradient(160deg, rgba(38, 54, 78, .92) 0%, rgba(24, 35, 54, .88) 100%);\n  --mochi-bubble: linear-gradient(145deg, rgba(46, 78, 118, .66) 0%, rgba(34, 58, 92, .54) 100%);\n  --mochi-ink: #eff6fd;\n  --mochi-ink-soft: #bfcfe4;\n  --mochi-muted: #8096b2;\n  --mochi-hair: rgba(218, 236, 255, .11);\n  --mochi-hair-strong: rgba(218, 236, 255, .20);\n  --mochi-accent-ink: #8cc2ff;\n  --mochi-tip: #1b283b;\n  --dsw-alias-bg-layer-1: rgba(20, 30, 46, .84);\n  --dsw-alias-bg-layer-2: rgba(28, 40, 60, .80);\n}\n\n/* 麻薯 · 黑白芝麻深色 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"sesame\"][data-theme-mode=\"dark\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"sesame\"][data-theme-mode=\"dark\"][data-ds-dark-theme] {\n  --mochi-bg: #0f0f12;\n  --mochi-orb-1: rgba(96, 96, 110, .44);\n  --mochi-orb-2: rgba(62, 62, 74, .40);\n  --mochi-orb-3: rgba(80, 82, 96, .36);\n  --mochi-orb-4: rgba(54, 54, 66, .38);\n  --mochi-sidebar: linear-gradient(180deg, rgba(28, 28, 33, .64) 0%, rgba(20, 20, 24, .50) 56%, rgba(25, 25, 30, .58) 100%);\n  --mochi-card: linear-gradient(155deg, rgba(44, 44, 50, .62) 0%, rgba(30, 30, 35, .48) 56%, rgba(38, 38, 44, .56) 100%);\n  --mochi-elev: rgba(54, 54, 62, .92);\n  --mochi-dlg: linear-gradient(160deg, rgba(44, 44, 52, .94) 0%, rgba(28, 28, 34, .90) 100%);\n  --mochi-bubble: linear-gradient(145deg, rgba(64, 64, 74, .70) 0%, rgba(48, 48, 56, .58) 100%);\n  --mochi-ink: #f5f5f7;\n  --mochi-ink-soft: #c8c8cf;\n  --mochi-muted: #8a8a93;\n  --mochi-hair: rgba(255, 255, 255, .10);\n  --mochi-hair-strong: rgba(255, 255, 255, .18);\n  --mochi-accent: #f1f1f3;\n  --mochi-accent-2: #ffffff;\n  --mochi-accent-ink: #f1f1f3;\n  --mochi-send-ink: #17171a;\n  --mochi-accent-rgb: 241, 241, 243;\n  --mochi-tip: #24242a;\n  --dsw-alias-bg-layer-1: rgba(22, 22, 27, .86);\n  --dsw-alias-bg-layer-2: rgba(34, 34, 40, .82);\n}\n\n/* 麻薯 · 液态糖果深色 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"candy\"][data-theme-mode=\"dark\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-theme-variant=\"candy\"][data-theme-mode=\"dark\"][data-ds-dark-theme] {\n  --mochi-bg: #100f1c;\n  --mochi-orb-1: rgba(96, 74, 198, .44);\n  --mochi-orb-2: rgba(38, 132, 188, .38);\n  --mochi-orb-3: rgba(68, 92, 176, .30);\n  --mochi-orb-4: rgba(136, 62, 132, .32);\n  --mochi-sidebar: linear-gradient(180deg, rgba(30, 28, 52, .60) 0%, rgba(22, 21, 40, .46) 56%, rgba(28, 26, 48, .54) 100%);\n  --mochi-card: linear-gradient(155deg, rgba(52, 48, 86, .58) 0%, rgba(34, 31, 58, .42) 54%, rgba(42, 46, 78, .50) 100%);\n  --mochi-elev: rgba(60, 56, 98, .92);\n  --mochi-dlg: linear-gradient(160deg, rgba(48, 44, 82, .92) 0%, rgba(32, 29, 58, .88) 100%);\n  --mochi-bubble: linear-gradient(145deg, rgba(78, 70, 130, .62) 0%, rgba(50, 56, 98, .48) 100%);\n  --mochi-ink: #f3f1fc;\n  --mochi-ink-soft: #c9c3e6;\n  --mochi-muted: #8e88b0;\n  --mochi-hair: rgba(232, 228, 255, .11);\n  --mochi-hair-strong: rgba(232, 228, 255, .20);\n  --mochi-accent: #8f82ff;\n  --mochi-accent-2: #6ce0ff;\n  --mochi-accent-ink: #b8b0ff;\n  --mochi-accent-rgb: 143, 130, 255;\n  --mochi-tip: #252242;\n  --dsw-alias-bg-layer-1: rgba(24, 22, 44, .84);\n  --dsw-alias-bg-layer-2: rgba(34, 31, 60, .80);\n}\n\n/* 底板与四团柔焦壁纸背光（直接画在 body 背景层，绝不使用 body::before 全屏 position:fixed 以免阻塞 macOS Electron 顶栏拖拽区） */\nhtml:has(body[data-hs-theme=\"1\"][data-theme-family=\"mochi\"]) {\n  background: var(--mochi-bg);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"],\nhtml[data-platform] body[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] {\n  background:\n    radial-gradient(56% 52% at 10% 8%, var(--mochi-orb-1) 0%, transparent 66%),\n    radial-gradient(52% 48% at 90% 14%, var(--mochi-orb-2) 0%, transparent 64%),\n    radial-gradient(56% 52% at 86% 90%, var(--mochi-orb-3) 0%, transparent 66%),\n    radial-gradient(50% 46% at 14% 88%, var(--mochi-orb-4) 0%, transparent 64%),\n    var(--mochi-bg) !important;\n  background-attachment: fixed !important;\n  color: var(--mochi-ink);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] ::selection {\n  background: rgba(var(--mochi-accent-rgb), .24);\n}\n\n/* 透明骨架层 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"root\"] > :is([class$=\"_frame\"],[class*=\"_frame \"],[class^=\"_frame_\"],[class*=\" _frame_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] :is([class$=\"_centerCol\"],[class*=\"_centerCol \"],[class^=\"_centerCol_\"],[class*=\" _centerCol_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] :is([class$=\"_rightbarCol\"],[class*=\"_rightbarCol \"],[class^=\"_rightbarCol_\"],[class*=\" _rightbarCol_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"sidebar\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"sidebar\"] :is([class$=\"_root\"],[class*=\"_root \"],[class^=\"_root_\"],[class*=\" _root_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"main.conversation\"] > :is([class$=\"_root\"],[class*=\"_root \"],[class^=\"_root_\"],[class*=\" _root_\"])[data-phase] {\n  background: transparent !important;\n}\n\n/* 侧栏：毛玻璃通透面板 + Q 弹胶囊行 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] :is([class$=\"_sidebarCol\"],[class*=\"_sidebarCol \"],[class^=\"_sidebarCol_\"],[class*=\" _sidebarCol_\"]) {\n  background: var(--mochi-sidebar) !important;\n  backdrop-filter: blur(var(--mochi-blur)) saturate(var(--mochi-sat));\n  -webkit-backdrop-filter: blur(var(--mochi-blur)) saturate(var(--mochi-sat));\n  border-right: 1px solid var(--mochi-hair) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] :is([class$=\"_newSession\"],[class*=\"_newSession \"],[class^=\"_newSession_\"],[class*=\" _newSession_\"]) {\n  border-radius: 999px !important;\n  border: 1px solid transparent !important;\n  background: linear-gradient(180deg, var(--mochi-accent-2), var(--mochi-accent)) !important;\n  color: var(--mochi-send-ink) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .36), 0 6px 14px -6px var(--mochi-accent) !important;\n  transition: transform .36s var(--mochi-spring), filter .16s ease;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] :is([class$=\"_newSession\"],[class*=\"_newSession \"],[class^=\"_newSession_\"],[class*=\" _newSession_\"]) * {\n  color: var(--mochi-send-ink) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] :is([class$=\"_newSession\"],[class*=\"_newSession \"],[class^=\"_newSession_\"],[class*=\" _newSession_\"]):enabled:hover {\n  transform: translateY(-1px);\n  filter: brightness(1.04);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"sidebar\"] :is([class$=\"_sessionRow\"],[class*=\"_sessionRow \"],[class^=\"_sessionRow_\"],[class*=\" _sessionRow_\"]) {\n  border-radius: 14px !important;\n  transition: transform .36s var(--mochi-spring), background-color .16s ease, box-shadow .16s ease;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"sidebar\"] :is([class$=\"_sessionRow\"],[class*=\"_sessionRow \"],[class^=\"_sessionRow_\"],[class*=\" _sessionRow_\"]):hover {\n  transform: translateY(-1px);\n  background: var(--mochi-elev) !important;\n  box-shadow: inset 0 1px 0 var(--mochi-rim), 0 4px 12px -6px rgba(0, 0, 0, .14);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"sidebar\"] :is([class$=\"_sessionRow\"],[class*=\"_sessionRow \"],[class^=\"_sessionRow_\"],[class*=\" _sessionRow_\"]):is([class$=\"_selected\"],[class*=\"_selected \"],[class^=\"_selected_\"],[class*=\" _selected_\"]) {\n  background: linear-gradient(180deg, var(--mochi-accent-2), var(--mochi-accent)) !important;\n  color: var(--mochi-send-ink) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .36), 0 8px 18px -10px var(--mochi-accent) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"sidebar\"] :is([class$=\"_sessionRow\"],[class*=\"_sessionRow \"],[class^=\"_sessionRow_\"],[class*=\" _sessionRow_\"]):is([class$=\"_selected\"],[class*=\"_selected \"],[class^=\"_selected_\"],[class*=\" _selected_\"]) * {\n  color: var(--mochi-send-ink) !important;\n}\n\n/* 输入卡：大圆角果冻毛玻璃 + 渐变发送按钮 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"] {\n  border-radius: var(--mochi-r-card) !important;\n  border: 1px solid var(--mochi-hair-strong) !important;\n  background: var(--mochi-card) !important;\n  backdrop-filter: blur(var(--mochi-blur)) saturate(var(--mochi-sat)) !important;\n  -webkit-backdrop-filter: blur(var(--mochi-blur)) saturate(var(--mochi-sat)) !important;\n  box-shadow: var(--mochi-spec) !important;\n  transition: box-shadow .22s ease, border-color .22s ease;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"]:focus-within {\n  border-color: rgba(var(--mochi-accent-rgb), .46) !important;\n  box-shadow: var(--mochi-spec), 0 0 0 3px rgba(var(--mochi-accent-rgb), .16) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"] :is([class$=\"_primary\"],[class*=\"_primary \"],[class^=\"_primary_\"],[class*=\" _primary_\"]):not(:disabled) {\n  border-radius: 999px !important;\n  background: linear-gradient(180deg, var(--mochi-accent-2), var(--mochi-accent)) !important;\n  color: var(--mochi-send-ink) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .36), 0 6px 14px -6px var(--mochi-accent) !important;\n  transition: transform .36s var(--mochi-spring), filter .16s ease;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"] :is([class$=\"_primary\"],[class*=\"_primary \"],[class^=\"_primary_\"],[class*=\" _primary_\"]):not(:disabled):hover {\n  transform: translateY(-1px) scale(1.03);\n  filter: brightness(1.04);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"] :is([class$=\"_primary\"],[class*=\"_primary \"],[class^=\"_primary_\"],[class*=\" _primary_\"]):not(:disabled) * {\n  color: var(--mochi-send-ink) !important;\n}\n\n/* 用户气泡 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"main.conversation\"] [data-chat-flow-kind=\"user\"] :is([class$=\"_bubble\"],[class*=\"_bubble \"],[class^=\"_bubble_\"],[class*=\" _bubble_\"]) {\n  border-radius: var(--mochi-r-bubble) var(--mochi-r-bubble) 6px var(--mochi-r-bubble) !important;\n  background: var(--mochi-bubble) !important;\n  color: var(--mochi-ink) !important;\n  border: 1px solid var(--mochi-hair) !important;\n  box-shadow: inset 0 1px 0 var(--mochi-rim), 0 6px 18px -10px rgba(0, 0, 0, .14) !important;\n}\n\n/* 右侧栏与浮层 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-slot=\"rightbar\"] :is([class$=\"_panel\"],[class*=\"_panel \"],[class^=\"_panel_\"],[class*=\" _panel_\"])[data-sidebar-right-open=\"true\"] {\n  border-left: 1px solid var(--mochi-hair) !important;\n  background: var(--mochi-sidebar) !important;\n  backdrop-filter: blur(var(--mochi-blur)) saturate(var(--mochi-sat)) !important;\n  -webkit-backdrop-filter: blur(var(--mochi-blur)) saturate(var(--mochi-sat)) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-menu-material] > :is([class$=\"_material\"],[class*=\"_material \"],[class^=\"_material_\"],[class*=\" _material_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"] [data-shortcut-modal=\"settings\"] {\n  background: var(--mochi-dlg) !important;\n  backdrop-filter: blur(var(--mochi-blur)) saturate(var(--mochi-sat)) !important;\n  -webkit-backdrop-filter: blur(var(--mochi-blur)) saturate(var(--mochi-sat)) !important;\n  border: 1px solid var(--mochi-hair-strong) !important;\n  box-shadow: var(--mochi-spec) !important;\n}\n\n/* 减弱动效 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"mochi\"][data-hs-motion=\"low\"] * {\n  transition-duration: .06s !important;\n  animation-duration: .06s !important;\n}\n","dsh-suite.css":"/* Harness Studio · DSH 套件家族宿主主题（Suite: 素白 her / 春带彩 spring / 暗夜 night / 自动 auto）\n   精准映射 DeepSeek Harness (0.3.0-rc.2+) 的 --dsw-alias-* 变量表与 CSS Modules 语义节点。\n   选择器同时挂在 body[data-hs-theme=\"1\"][data-theme-family=\"suite\"] 与 [data-ds-dark-theme] 上，\n   确保无论宿主本身是浅色还是暗色，切换素白 / 春带彩 / 暗夜都拥有最高优先级，不串色不花屏。 */\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"][data-ds-dark-theme] {\n  /* 基础 Harness UI 素白槽位（由 data-palette=\"spring\" / \"night\" 覆写） */\n  --hs-paper: #fafafb;\n  --hs-surface: #ffffff;\n  --hs-surface-2: #f3f4f7;\n  --hs-surface-3: #eceef2;\n  --hs-ink: #1b1d22;\n  --hs-ink-2: rgba(27, 29, 34, .74);\n  --hs-ink-3: rgba(27, 29, 34, .56);\n  --hs-ink-4: rgba(27, 29, 34, .36);\n  --hs-line: rgba(27, 29, 34, .10);\n  --hs-line-2: rgba(27, 29, 34, .16);\n  --hs-fill-1: rgba(27, 29, 34, .04);\n  --hs-fill-2: rgba(27, 29, 34, .07);\n  --hs-fill-3: rgba(27, 29, 34, .11);\n  --hs-acc: #23262d;\n  --hs-acc-soft: rgba(35, 38, 45, .12);\n  --hs-on-ink: #fafafb;\n  --hs-ink-bg: #1b1d22;\n  --hs-bubble: #f2f3f6;\n  --hs-raise: rgba(255, 255, 255, .96);\n  --hs-glass: rgba(255, 255, 255, .86);\n  --hs-glass-pop: rgba(255, 255, 255, .96);\n  --hs-send-bg: radial-gradient(120% 90% at 50% -30%, rgba(255, 255, 255, .36), rgba(255, 255, 255, 0) 62%),\n                radial-gradient(96% 78% at 50% 132%, rgba(255, 186, 170, .6), rgba(255, 186, 170, 0) 62%),\n                linear-gradient(180deg, rgba(230, 52, 56, .92), rgba(214, 36, 42, .96));\n  --hs-send-sh: 0 8px 16px -8px rgba(226, 55, 58, .5), 0 1px 3px -1px rgba(150, 16, 24, .25);\n  --hs-send-ink: #ffffff;\n  --hs-veil: none;\n  --hs-veil-o: 0;\n  --hs-blur: 20px;\n  --hs-tip: #1b1d22;\n  --hs-danger: #e63839;\n  --hs-success: #0ea361;\n  --hs-info: #2580e2;\n  --hs-sans: \"MiSans\", -apple-system, BlinkMacSystemFont, \"PingFang SC\", \"HarmonyOS Sans SC\", \"Hiragino Sans GB\", sans-serif;\n  --hs-mono: \"SF Mono\", \"JetBrains Mono\", ui-monospace, Menlo, monospace;\n\n  /* 映射 DSH --dsw-alias-* 别名体系 */\n  --dsw-alias-bg-base: var(--hs-paper);\n  --dsw-alias-bg-layer-1: var(--hs-surface);\n  --dsw-alias-bg-layer-2: var(--hs-surface-2);\n  --dsw-alias-bg-layer-3: var(--hs-surface-3);\n  --dsw-alias-bg-module-platform: transparent;\n  --dsw-alias-bg-overlay: var(--hs-fill-1);\n  --dsw-alias-bg-multi-select: var(--hs-fill-2);\n  --dsw-alias-bg-skeleton: var(--hs-fill-2);\n  --dsw-alias-bg-document-preview: var(--hs-surface);\n  --dsw-alias-bg-mask-1: rgba(250, 250, 251, .56);\n  --dsw-alias-bg-mask-2: rgba(250, 250, 251, .32);\n  --dsw-alias-bg-mask-3: rgba(27, 29, 34, .34);\n  --dsw-alias-bg-mask-drop: rgba(250, 250, 251, .76);\n\n  --dsw-alias-border-l1: var(--hs-line);\n  --dsw-alias-border-l2: var(--hs-line-2);\n  --dsw-alias-border-l2-darkmode-thin: var(--hs-line-2);\n  --dsw-alias-border-l3: var(--hs-line-2);\n  --dsw-alias-border-l4: var(--hs-ink-4);\n\n  --dsw-alias-brand-primary: var(--hs-acc);\n  --dsw-alias-brand-text: var(--hs-acc);\n  --dsw-alias-brand-primary-invert: var(--hs-on-ink);\n  --dsw-alias-brand-primary-new-colorprimary-new-color: var(--hs-acc);\n\n  --dsw-alias-button-primary-fill: var(--hs-ink);\n  --dsw-alias-button-primary-hover: color-mix(in srgb, var(--hs-ink) 86%, var(--hs-paper));\n  --dsw-alias-button-primary-dimmed: var(--hs-fill-2);\n  --dsw-alias-button-elevated-fill: var(--hs-raise);\n  --dsw-alias-button-floating-fill: var(--hs-raise);\n  --dsw-alias-button-floating-hover: var(--hs-surface-2);\n  --dsw-alias-button-ghost-active-fill: var(--hs-fill-2);\n  --dsw-alias-button-ghost-active-hover: var(--hs-fill-3);\n  --dsw-alias-button-ghost-active-border: var(--hs-line-2);\n  --dsw-alias-button-contrast-fill: var(--hs-ink-2);\n  --dsw-alias-button-info-fill: var(--hs-info);\n  --dsw-alias-button-info-hover: color-mix(in srgb, var(--hs-info) 85%, #ffffff);\n  --dsw-alias-button-tool-bar-fill: var(--hs-fill-1);\n  --dsw-alias-button-tool-bar-fill-invisible: transparent;\n  --dsw-alias-button-tool-bar-hover: var(--hs-fill-2);\n\n  --dsw-alias-interactive-bg-hover: var(--hs-fill-1);\n  --dsw-alias-interactive-bg-active: var(--hs-fill-2);\n  --dsw-alias-interactive-bg-hover-solid: var(--hs-surface-2);\n  --dsw-alias-interactive-bg-hover-accent: var(--hs-acc-soft);\n\n  --dsw-alias-label-primary: var(--hs-ink);\n  --dsw-alias-label-primary-dimmed: var(--hs-ink-2);\n  --dsw-alias-label-secondary: var(--hs-ink-2);\n  --dsw-alias-label-tertiary: var(--hs-ink-3);\n  --dsw-alias-label-caption: var(--hs-ink-4);\n  --dsw-alias-label-primary-inverted: var(--hs-on-ink);\n  --dsw-alias-label-primary-foreground: var(--hs-on-ink);\n  --dsw-alias-label-dimmed: var(--hs-ink-4);\n  --dsw-alias-label-primary-bluish: var(--hs-ink);\n  --dsw-alias-label-shimmer: var(--hs-ink-3);\n  --dsw-alias-label-document-preview: var(--hs-ink-2);\n  --dsw-alias-label-deep-diving: var(--hs-acc);\n  --dsw-alias-label-deep-diving-shimmer: color-mix(in srgb, var(--hs-acc) 55%, var(--hs-ink));\n\n  --dsw-alias-link: var(--hs-acc);\n  --dsw-alias-state-business-primary: var(--hs-acc);\n  --dsw-alias-state-business-tertiary: var(--hs-acc-soft);\n  --dsw-alias-state-success-primary: var(--hs-success);\n  --dsw-alias-state-success-secondary: var(--hs-success);\n  --dsw-alias-state-success-tertiary: color-mix(in srgb, var(--hs-success) 14%, transparent);\n  --dsw-alias-state-error-primary: var(--hs-danger);\n  --dsw-alias-state-error-secondary: var(--hs-danger);\n  --dsw-alias-state-idle-primary: var(--hs-ink-3);\n\n  --dsw-alias-markdown-code-block: var(--hs-surface-2);\n  --dsw-alias-markdown-code-block-banner: var(--hs-surface-3);\n  --dsw-alias-markdown-inline-code: var(--hs-fill-2);\n  --dsw-alias-markdown-tag: var(--hs-fill-2);\n  --dsw-alias-markdown-citation: var(--hs-fill-2);\n  --dsw-alias-markdown-placeholder: var(--hs-fill-1);\n  --dsw-alias-markdown-code-segment-selected: var(--hs-raise);\n  --dsw-alias-markdown-code-segment-unselected: var(--hs-fill-1);\n\n  --dsw-alias-menu-group-header-fill: var(--hs-surface-2);\n  --dsw-alias-menu-icon: var(--hs-ink-2);\n  --dsw-alias-scrollbar-bg-l1: var(--hs-line-2);\n  --dsw-alias-scrollbar-bg-l2: var(--hs-line-2);\n  --dsw-alias-scrollbar-hover-l1: var(--hs-ink-4);\n  --dsw-alias-scrollbar-hover-l2: var(--hs-ink-4);\n  --dsw-alias-settings-card-fill: var(--hs-glass);\n  --dsw-alias-settings-card-stroke: var(--hs-line);\n  --dsw-alias-switch-thumb: #ffffff;\n  --dsw-alias-toast-bg: var(--hs-ink);\n  --dsw-alias-toast-label: var(--hs-on-ink);\n  --dsw-alias-tooltip-bg: var(--hs-tip);\n  --dsw-alias-tooltip-key-bg: color-mix(in srgb, var(--hs-tip), #ffffff 16%);\n  --dsw-alias-bg-document-selection: var(--hs-acc-soft);\n  --dsw-alias-onboarding-accent: var(--hs-acc);\n\n  color: var(--hs-ink);\n  font-family: var(--hs-sans);\n  color-scheme: light;\n}\n\n/* ── 春带彩（spring）：紫黄翠三色朦胧底光 + 带紫深墨 + 淡紫玻璃强调 ── */\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"][data-palette=\"spring\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"][data-palette=\"spring\"][data-ds-dark-theme] {\n  --hs-paper: #fbfbfd;\n  --hs-surface: rgba(255, 255, 255, .86);\n  --hs-surface-2: rgba(244, 242, 252, .78);\n  --hs-surface-3: rgba(236, 232, 248, .84);\n  --hs-ink: #241c3d;\n  --hs-ink-2: rgba(36, 28, 61, .74);\n  --hs-ink-3: rgba(36, 28, 61, .56);\n  --hs-ink-4: rgba(36, 28, 61, .36);\n  --hs-line: rgba(104, 98, 160, .14);\n  --hs-line-2: rgba(104, 98, 160, .22);\n  --hs-fill-1: rgba(117, 99, 192, .06);\n  --hs-fill-2: rgba(117, 99, 192, .10);\n  --hs-fill-3: rgba(117, 99, 192, .15);\n  --hs-acc: #7563c0;\n  --hs-acc-soft: rgba(117, 99, 192, .14);\n  --hs-on-ink: #ffffff;\n  --hs-ink-bg: linear-gradient(180deg, #9785de 0%, #7f6acc 100%);\n  --hs-bubble: linear-gradient(180deg, #fdfcff 0%, #f5f2fd 100%);\n  --hs-raise: rgba(255, 255, 255, .94);\n  --hs-glass: rgba(255, 255, 255, .74);\n  --hs-glass-pop: rgba(251, 250, 255, .96);\n  --hs-veil: radial-gradient(62% 54% at 0% 0%, rgba(160, 128, 255, .20), rgba(160, 128, 255, 0) 72%),\n             radial-gradient(52% 44% at 56% 0%, rgba(255, 204, 120, .17), rgba(255, 204, 120, 0) 72%),\n             radial-gradient(58% 52% at 100% 6%, rgba(104, 204, 160, .19), rgba(104, 204, 160, 0) 72%),\n             radial-gradient(62% 58% at 100% 100%, rgba(160, 128, 255, .14), rgba(160, 128, 255, 0) 72%),\n             radial-gradient(62% 60% at 0% 100%, rgba(104, 204, 160, .16), rgba(104, 204, 160, 0) 72%),\n             radial-gradient(46% 42% at 44% 64%, rgba(255, 204, 120, .11), rgba(255, 204, 120, 0) 72%);\n  --hs-veil-o: .72;\n  --hs-blur: 26px;\n  --hs-tip: #241c3d;\n  --hs-info: #7b69c6;\n  --hs-success: #16a56e;\n  --hs-danger: #e44061;\n  color-scheme: light;\n}\n\n/* ── 暗夜（night）：柔和深炭暗色 + 提亮状态色 ── */\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"][data-palette=\"night\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"][data-palette=\"night\"][data-ds-dark-theme] {\n  --hs-paper: #141619;\n  --hs-surface: #1b1e23;\n  --hs-surface-2: #22262d;\n  --hs-surface-3: #2a2f38;\n  --hs-ink: #e7e8ec;\n  --hs-ink-2: rgba(231, 232, 236, .82);\n  --hs-ink-3: rgba(231, 232, 236, .66);\n  --hs-ink-4: rgba(231, 232, 236, .42);\n  --hs-line: rgba(231, 232, 236, .10);\n  --hs-line-2: rgba(231, 232, 236, .18);\n  --hs-fill-1: rgba(255, 255, 255, .05);\n  --hs-fill-2: rgba(255, 255, 255, .09);\n  --hs-fill-3: rgba(255, 255, 255, .14);\n  --hs-acc: #dfe1e6;\n  --hs-acc-soft: rgba(223, 225, 230, .14);\n  --hs-on-ink: #141619;\n  --hs-ink-bg: #e7e8ec;\n  --hs-bubble: rgba(255, 255, 255, .09);\n  --hs-raise: rgba(255, 255, 255, .13);\n  --hs-glass: rgba(28, 31, 38, .88);\n  --hs-glass-pop: rgba(30, 33, 40, .96);\n  --hs-veil: none;\n  --hs-veil-o: 0;\n  --hs-blur: 24px;\n  --hs-tip: #282c34;\n  --hs-danger: #fe6c64;\n  --hs-success: #53d08b;\n  --hs-info: #71b1fe;\n\n  --dsw-alias-bg-mask-1: rgba(20, 22, 25, .62);\n  --dsw-alias-bg-mask-2: rgba(20, 22, 25, .38);\n  --dsw-alias-bg-mask-3: rgba(0, 0, 0, .62);\n  --dsw-alias-bg-mask-drop: rgba(27, 30, 35, .78);\n  --dsw-alias-switch-thumb: #141619;\n  color-scheme: dark;\n}\n\n/* 底板与春带彩三色朦胧底光（直接画在 body 背景层，绝不使用 body::before 全屏 position:fixed 以免阻塞 macOS Electron 顶栏拖拽区） */\nhtml:has(body[data-hs-theme=\"1\"][data-theme-family=\"suite\"]) {\n  background: var(--hs-paper);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"],\nhtml[data-platform] body[data-hs-theme=\"1\"][data-theme-family=\"suite\"] {\n  background: var(--hs-paper) !important;\n  color: var(--hs-ink);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"][data-palette=\"spring\"],\nhtml[data-platform] body[data-hs-theme=\"1\"][data-theme-family=\"suite\"][data-palette=\"spring\"] {\n  background: var(--hs-veil), var(--hs-paper) !important;\n  background-attachment: fixed !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] ::selection {\n  background: var(--hs-acc-soft);\n}\n\n/* 透明壳层，确保春带彩底光完整透出 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"root\"] > :is([class$=\"_frame\"],[class*=\"_frame \"],[class^=\"_frame_\"],[class*=\" _frame_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] :is([class$=\"_centerCol\"],[class*=\"_centerCol \"],[class^=\"_centerCol_\"],[class*=\" _centerCol_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] :is([class$=\"_rightbarCol\"],[class*=\"_rightbarCol \"],[class^=\"_rightbarCol_\"],[class*=\" _rightbarCol_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"main.conversation\"] > :is([class$=\"_root\"],[class*=\"_root \"],[class^=\"_root_\"],[class*=\" _root_\"])[data-phase] {\n  background: transparent !important;\n}\n\n/* 左侧栏：轻磨砂与右侧 1px 细线 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] :is([class$=\"_sidebarCol\"],[class*=\"_sidebarCol \"],[class^=\"_sidebarCol_\"],[class*=\" _sidebarCol_\"]) {\n  background: color-mix(in srgb, var(--hs-ink) 2.6%, transparent) !important;\n  border-right: 1px solid var(--hs-line) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"sidebar\"],\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"sidebar\"] :is([class$=\"_root\"],[class*=\"_root \"],[class^=\"_root_\"],[class*=\" _root_\"]) {\n  background: transparent !important;\n}\n\n/* 侧栏左上角 New Session 主按钮：跟随当前套件色板（素白墨黑 / 春带彩淡紫 / 暗夜亮墨），避免被残留外部皮肤串色 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] :is([class$=\"_newSession\"],[class*=\"_newSession \"],[class^=\"_newSession_\"],[class*=\" _newSession_\"]) {\n  border-radius: 999px !important;\n  border: 1px solid transparent !important;\n  background: var(--hs-ink-bg) !important;\n  color: var(--hs-on-ink) !important;\n  box-shadow: 0 2px 8px -4px rgba(27, 29, 34, .28) !important;\n  transition: filter .16s ease, transform .16s ease;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] :is([class$=\"_newSession\"],[class*=\"_newSession \"],[class^=\"_newSession_\"],[class*=\" _newSession_\"]) * {\n  color: var(--hs-on-ink) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] :is([class$=\"_newSession\"],[class*=\"_newSession \"],[class^=\"_newSession_\"],[class*=\" _newSession_\"]):enabled:hover {\n  filter: brightness(1.08);\n}\n\n/* 侧栏会话行：胶囊悬停与实底选中态 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"sidebar\"] :is([class$=\"_sessionRow\"],[class*=\"_sessionRow \"],[class^=\"_sessionRow_\"],[class*=\" _sessionRow_\"]) {\n  border-radius: 999px !important;\n  transition: background-color .16s cubic-bezier(.22, 1, .36, 1), color .16s ease, box-shadow .16s ease;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"sidebar\"] :is([class$=\"_sessionRow\"],[class*=\"_sessionRow \"],[class^=\"_sessionRow_\"],[class*=\" _sessionRow_\"]):hover {\n  background: var(--hs-raise) !important;\n  box-shadow: inset 0 0 0 1px var(--hs-line), 0 2px 6px -2px rgba(27, 29, 34, .08);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"sidebar\"] :is([class$=\"_sessionRow\"],[class*=\"_sessionRow \"],[class^=\"_sessionRow_\"],[class*=\" _sessionRow_\"]):is([class$=\"_selected\"],[class*=\"_selected \"],[class^=\"_selected_\"],[class*=\" _selected_\"]) {\n  background: var(--hs-ink-bg) !important;\n  color: var(--hs-on-ink) !important;\n  box-shadow: 0 2px 8px -4px rgba(27, 29, 34, .34);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"sidebar\"] :is([class$=\"_sessionRow\"],[class*=\"_sessionRow \"],[class^=\"_sessionRow_\"],[class*=\" _sessionRow_\"]):is([class$=\"_selected\"],[class*=\"_selected \"],[class^=\"_selected_\"],[class*=\" _selected_\"]) * {\n  color: var(--hs-on-ink) !important;\n}\n\n/* 输入卡：磨砂玻璃容器 + 品牌玻璃红发送按钮 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"] {\n  border-radius: 22px !important;\n  border: 1px solid var(--hs-line) !important;\n  background: var(--hs-glass) !important;\n  backdrop-filter: blur(var(--hs-blur)) saturate(1.35) !important;\n  -webkit-backdrop-filter: blur(var(--hs-blur)) saturate(1.35) !important;\n  box-shadow: 0 16px 36px -18px rgba(74, 80, 92, .30), 0 3px 9px -3px rgba(74, 80, 92, .10) !important;\n  transition: box-shadow .22s ease, border-color .22s ease;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"]:focus-within {\n  border-color: var(--hs-line-2) !important;\n  box-shadow: 0 18px 40px -18px rgba(74, 80, 92, .38), 0 0 0 3px var(--hs-acc-soft) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"] :is([class$=\"_primary\"],[class*=\"_primary \"],[class^=\"_primary_\"],[class*=\" _primary_\"]):not(:disabled) {\n  border-radius: 999px !important;\n  background: var(--hs-send-bg) !important;\n  color: var(--hs-send-ink) !important;\n  box-shadow: var(--hs-send-sh) !important;\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"main.conversation\"] [data-composer-card=\"true\"] :is([class$=\"_primary\"],[class*=\"_primary \"],[class^=\"_primary_\"],[class*=\" _primary_\"]):not(:disabled) * {\n  color: var(--hs-send-ink) !important;\n}\n\n/* 用户消息气泡 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"main.conversation\"] [data-chat-flow-kind=\"user\"] :is([class$=\"_bubble\"],[class*=\"_bubble \"],[class^=\"_bubble_\"],[class*=\" _bubble_\"]) {\n  border-radius: 18px 18px 6px 18px !important;\n  background: var(--hs-bubble) !important;\n  color: var(--hs-ink) !important;\n  box-shadow: inset 0 0 0 1px var(--hs-line-2), 0 6px 16px -10px rgba(74, 80, 92, .22) !important;\n}\n\n/* 代码块与右侧停靠栏 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"main.conversation\"] :is(pre, code) {\n  font-family: var(--hs-mono);\n}\n\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-slot=\"rightbar\"] :is([class$=\"_panel\"],[class*=\"_panel \"],[class^=\"_panel_\"],[class*=\" _panel_\"])[data-sidebar-right-open=\"true\"] {\n  border-left: 1px solid var(--hs-line) !important;\n  background: color-mix(in srgb, var(--hs-glass) 78%, transparent) !important;\n  backdrop-filter: blur(var(--hs-blur)) saturate(1.25);\n  -webkit-backdrop-filter: blur(var(--hs-blur)) saturate(1.25);\n}\n\n/* 浮层菜单与原生设置弹窗 */\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-menu-material] > :is([class$=\"_material\"],[class*=\"_material \"],[class^=\"_material_\"],[class*=\" _material_\"]),\nbody[data-hs-theme=\"1\"][data-theme-family=\"suite\"] [data-shortcut-modal=\"settings\"] {\n  background: var(--hs-glass-pop) !important;\n  backdrop-filter: blur(var(--hs-blur)) saturate(1.3) !important;\n  -webkit-backdrop-filter: blur(var(--hs-blur)) saturate(1.3) !important;\n  border: 1px solid var(--hs-line-2) !important;\n}\n"};

/* ===== [SECTION] shared/design/icons.js ===== */
;(function () {
/* Harness UI · 图标表 v0.2（2026-12-13）
   造型取自 Lucide（https://lucide.dev，ISC 许可），由 build_icons.mjs 生成，不手改。
   规格：viewBox 24×24，圆头圆角。每个图标两层：上面是线，下面是一层淡色填充，只填闭合的形状。
   线的颜色跟随文字（currentColor）。填充层的颜色和浓度由两个变量管：--icon-tint（默认和线同色）、--icon-fill（默认 .14）。
   线宽随显示尺寸调，让屏幕上的线都在 1.3px 上下。
   用法：HIcons.svg('gear', 16) 得到 SVG 字符串；HIcons.mount(根节点) 把 <i class="h-i" data-i="gear"></i> 换成图标。 */
(function (root) {
  'use strict';
  const I = {
    "mic": { zh: "麦克风", src: "lucide/mic", d: "<path d=\"M12 19v3\"/><path d=\"M19 10v2a7 7 0 0 1-14 0v-2\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\"/>", f: "<rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\"/>" },
    "up": { zh: "发送", src: "lucide/arrow-up", d: "<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>" },
    "ok": { zh: "勾", src: "lucide/check", d: "<path d=\"M20 6 9 17l-5-5\"/>" },
    "x": { zh: "关闭", src: "lucide/x", d: "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>" },
    "back": { zh: "向左", src: "lucide/chevron-left", d: "<path d=\"m15 18-6-6 6-6\"/>" },
    "chev": { zh: "向右", src: "lucide/chevron-right", d: "<path d=\"m9 18 6-6-6-6\"/>" },
    "plus": { zh: "新建", src: "lucide/plus", d: "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>" },
    "compose": { zh: "写", src: "lucide/square-pen", d: "<path d=\"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7\"/><path d=\"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z\"/>", f: "<path d=\"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1 -0.853 0.505l-2.873 0.84a0.5 0.5 0 0 1 -0.62 -0.62l0.84 -2.873a2 2 0 0 1 0.506 -0.852z\"/>" },
    "list": { zh: "列表", src: "lucide/text-align-start", d: "<path d=\"M21 5H3\"/><path d=\"M15 12H3\"/><path d=\"M17 19H3\"/>" },
    "search": { zh: "搜索", src: "lucide/search", d: "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>", f: "<circle cx=\"11\" cy=\"11\" r=\"8\"/>" },
    "clock": { zh: "时间", src: "lucide/clock", d: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>", f: "<circle cx=\"12\" cy=\"12\" r=\"10\"/>" },
    "chat": { zh: "对话", src: "lucide/message-square", d: "<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\"/>", f: "<path d=\"M22 17a2 2 0 0 1 -2 2H6.828a2 2 0 0 0 -1.414 0.586l-2.202 2.202A0.71 0.71 0 0 1 2 21.286V5a2 2 0 0 1 2 -2h16a2 2 0 0 1 2 2z\"/>" },
    "mem": { zh: "记忆", src: "lucide/brain", d: "<path d=\"M12 18V5\"/><path d=\"M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4\"/><path d=\"M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5\"/><path d=\"M17.997 5.125a4 4 0 0 1 2.526 5.77\"/><path d=\"M18 18a4 4 0 0 0 2-7.464\"/><path d=\"M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517\"/><path d=\"M6 18a4 4 0 0 1-2-7.464\"/><path d=\"M6.003 5.125a4 4 0 0 0-2.526 5.77\"/>" },
    "me": { zh: "人", src: "lucide/user-round", d: "<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>", f: "<circle cx=\"12\" cy=\"8\" r=\"5\"/>" },
    "gear": { zh: "设置", src: "lucide/settings", d: "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", f: "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1 -2.33 4.033a2.34 2.34 0 0 0 -3.319 1.915a2.34 2.34 0 0 1 -4.659 0a2.34 2.34 0 0 0 -3.32 -1.915a2.34 2.34 0 0 1 -2.33 -4.033a2.34 2.34 0 0 0 0 -3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319 -1.915\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>" },
    "bell": { zh: "提醒", src: "lucide/bell", d: "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>", f: "<path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 0.74 -1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499 -1.411 5.956 -2.738 7.326\"/>" },
    "swap": { zh: "切换", src: "lucide/arrow-left-right", d: "<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>" },
    "copy": { zh: "复制", src: "lucide/copy", d: "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>", f: "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/>" },
    "quote": { zh: "引用", src: "lucide/quote", d: "<path d=\"M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z\"/><path d=\"M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z\"/>" },
    "share": { zh: "分享", src: "lucide/share", d: "<path d=\"M12 2v13\"/><path d=\"m16 6-4-4-4 4\"/><path d=\"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8\"/>" },
    "redo": { zh: "重做", src: "lucide/redo-2", d: "<path d=\"m15 14 5-5-5-5\"/><path d=\"M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13\"/>" },
    "keep": { zh: "收纳", src: "lucide/archive", d: "<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\"/><path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\"/><path d=\"M10 12h4\"/>", f: "<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\"/>" },
    "trash": { zh: "删除", src: "lucide/trash-2", d: "<path d=\"M10 11v6\"/><path d=\"M14 11v6\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M3 6h18\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>" },
    "photo": { zh: "图片", src: "lucide/image", d: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>", f: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/>" },
    "file": { zh: "文档", src: "lucide/file-text", d: "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>", f: "<path d=\"M6 22a2 2 0 0 1 -2 -2V4a2 2 0 0 1 2 -2h8a2.4 2.4 0 0 1 1.704 0.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1 -2 2z\"/>" },
    "cal": { zh: "日历", src: "lucide/calendar", d: "<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/>", f: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/>" },
    "down": { zh: "下载", src: "lucide/download", d: "<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>" },
    "edit": { zh: "编辑", src: "lucide/pencil", d: "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>", f: "<path d=\"M21.174 6.812a1 1 0 0 0 -3.986 -3.987L3.842 16.174a2 2 0 0 0 -0.5 0.83l-1.321 4.352a0.5 0.5 0 0 0 0.623 0.622l4.353 -1.32a2 2 0 0 0 0.83 -0.497z\"/>" },
    "eye": { zh: "查看", src: "lucide/eye", d: "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", f: "<path d=\"M2.062 12.348a1 1 0 0 1 0 -0.696a10.75 10.75 0 0 1 19.876 0a1 1 0 0 1 0 0.696a10.75 10.75 0 0 1 -19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>" },
    "phone": { zh: "手机", src: "lucide/smartphone", d: "<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>", f: "<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h0.01\"/>" },
    "mail": { zh: "邮件", src: "lucide/mail", d: "<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\"/><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/>", f: "<rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/>" },
    "lock": { zh: "锁", src: "lucide/lock", d: "<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>", f: "<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/>" },
    "sync": { zh: "同步", src: "lucide/refresh-cw", d: "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>" },
    "book": { zh: "书", src: "lucide/book-open", d: "<path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/>", f: "<path d=\"M3 18a1 1 0 0 1 -1 -1V4a1 1 0 0 1 1 -1h5a4 4 0 0 1 4 4a4 4 0 0 1 4 -4h5a1 1 0 0 1 1 1v13a1 1 0 0 1 -1 1h-6a3 3 0 0 0 -3 3a3 3 0 0 0 -3 -3z\"/>" },
    "info": { zh: "信息", src: "lucide/info", d: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>", f: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 8h0.01\"/>" },
    "help": { zh: "帮助", src: "lucide/circle-question-mark", d: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>", f: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 17h0.01\"/>" },
    "spark": { zh: "灵感", src: "lucide/sparkles", d: "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>", f: "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0 -1.594 1.594l-1.051 5.558a1 1 0 0 1 -1.966 0l-1.051 -5.558a2 2 0 0 0 -1.594 -1.594l-5.558 -1.051a1 1 0 0 1 0 -1.966l5.558 -1.051a2 2 0 0 0 1.594 -1.594z\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>" },
    "out": { zh: "退出", src: "lucide/log-out", d: "<path d=\"m16 17 5-5-5-5\"/><path d=\"M21 12H9\"/><path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/>" },
    "more": { zh: "更多", src: "lucide/ellipsis", d: "<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/><circle cx=\"5\" cy=\"12\" r=\"1\"/>" },
    "inbox": { zh: "收件箱", src: "lucide/inbox", d: "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/>", f: "<path d=\"M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2 -2v-6l-3.45 -6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0 -1.79 1.11z\"/>" },
    "link": { zh: "链接", src: "lucide/link", d: "<path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\"/><path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\"/>" },
    "zin": { zh: "放大", src: "lucide/zoom-in", d: "<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"/><line x1=\"11\" x2=\"11\" y1=\"8\" y2=\"14\"/><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"/>", f: "<circle cx=\"11\" cy=\"11\" r=\"8\"/>" },
    "zout": { zh: "缩小", src: "lucide/zoom-out", d: "<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"/><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"/>", f: "<circle cx=\"11\" cy=\"11\" r=\"8\"/>" },
    "moon": { zh: "暗夜", src: "lucide/moon", d: "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>", f: "<path d=\"M20.985 12.486a9 9 0 1 1 -9.473 -9.472c0.405 -0.022 0.617 0.46 0.402 0.803a6 6 0 0 0 8.268 8.268c0.344 -0.215 0.825 -0.004 0.803 0.401\"/>" },
    "chev-d": { zh: "向下", src: "lucide/chevron-down", d: "<path d=\"m6 9 6 6 6-6\"/>" },
    "chev-u": { zh: "向上", src: "lucide/chevron-up", d: "<path d=\"m18 15-6-6-6 6\"/>" },
    "arrow-l": { zh: "返回", src: "lucide/arrow-left", d: "<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>" },
    "arrow-r": { zh: "前往", src: "lucide/arrow-right", d: "<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>" },
    "arrow-ur": { zh: "跳出", src: "lucide/arrow-up-right", d: "<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>" },
    "expand": { zh: "展开全屏", src: "lucide/maximize-2", d: "<path d=\"M15 3h6v6\"/><path d=\"m21 3-7 7\"/><path d=\"m3 21 7-7\"/><path d=\"M9 21H3v-6\"/>" },
    "filter": { zh: "筛选", src: "lucide/list-filter", d: "<path d=\"M2 5h20\"/><path d=\"M6 12h12\"/><path d=\"M9 19h6\"/>" },
    "sliders": { zh: "调节", src: "lucide/sliders-horizontal", d: "<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>" },
    "grip": { zh: "拖拽", src: "lucide/grip-vertical", d: "<circle cx=\"9\" cy=\"12\" r=\"1\"/><circle cx=\"9\" cy=\"5\" r=\"1\"/><circle cx=\"9\" cy=\"19\" r=\"1\"/><circle cx=\"15\" cy=\"12\" r=\"1\"/><circle cx=\"15\" cy=\"5\" r=\"1\"/><circle cx=\"15\" cy=\"19\" r=\"1\"/>" },
    "pin": { zh: "钉住", src: "lucide/pin", d: "<path d=\"M12 17v5\"/><path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\"/>", f: "<path d=\"M9 10.76a2 2 0 0 1 -1.11 1.79l-1.78 0.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1 -1v-0.76a2 2 0 0 0 -1.11 -1.79l-1.78 -0.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1 -1a2 2 0 0 0 0 -4H8a2 2 0 0 0 0 4a1 1 0 0 1 1 1z\"/>" },
    "pack": { zh: "行囊", src: "lucide/backpack", d: "<path d=\"M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z\"/><path d=\"M8 10h8\"/><path d=\"M8 18h8\"/><path d=\"M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6\"/><path d=\"M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2\"/>", f: "<path d=\"M4 10a4 4 0 0 1 4 -4h8a4 4 0 0 1 4 4v10a2 2 0 0 1 -2 2H6a2 2 0 0 1 -2 -2z\"/>" },
    "tag": { zh: "标签", src: "lucide/tag", d: "<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>", f: "<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0 -2 2v7.172a2 2 0 0 0 0.586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58 -6.58a2.426 2.426 0 0 0 0 -3.42z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>" },
    "alert": { zh: "告警", src: "lucide/triangle-alert", d: "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>", f: "<path d=\"M21.73 18l-8 -14a2 2 0 0 0 -3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73 -3\"/><path d=\"M12 17h0.01\"/>" },
    "ok-c": { zh: "完成", src: "lucide/circle-check", d: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>", f: "<circle cx=\"12\" cy=\"12\" r=\"10\"/>" },
    "x-c": { zh: "失败", src: "lucide/circle-x", d: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m15 9-6 6\"/><path d=\"m9 9 6 6\"/>", f: "<circle cx=\"12\" cy=\"12\" r=\"10\"/>" },
    "bolt": { zh: "快捷", src: "lucide/zap", d: "<path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\"/>", f: "<path d=\"M4 14a1 1 0 0 1 -0.78 -1.63l9.9 -10.2a0.5 0.5 0 0 1 0.86 0.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 0.78 1.63l-9.9 10.2a0.5 0.5 0 0 1 -0.86 -0.46l1.92 -6.02A1 1 0 0 0 11 14z\"/>" },
    "pulse": { zh: "健康", src: "lucide/activity", d: "<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\"/>" },
    "board": { zh: "看板", src: "lucide/columns-3", d: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"M15 3v18\"/>", f: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>" },
    "users": { zh: "角色", src: "lucide/users-round", d: "<path d=\"M18 21a8 8 0 0 0-16 0\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\"/>", f: "<circle cx=\"10\" cy=\"8\" r=\"5\"/>" },
    "term": { zh: "终端", src: "lucide/square-terminal", d: "<path d=\"m7 11 2-2-2-2\"/><path d=\"M11 13h4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/>", f: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/>" },
    "at": { zh: "提及", src: "lucide/at-sign", d: "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8\"/>" },
    "hash": { zh: "频道", src: "lucide/hash", d: "<line x1=\"4\" x2=\"20\" y1=\"9\" y2=\"9\"/><line x1=\"4\" x2=\"20\" y1=\"15\" y2=\"15\"/><line x1=\"10\" x2=\"8\" y1=\"3\" y2=\"21\"/><line x1=\"16\" x2=\"14\" y1=\"3\" y2=\"21\"/>" },
    "bear": { zh: "小熊", src: "lucide/paw-print", d: "<circle cx=\"11\" cy=\"4\" r=\"2\"/><circle cx=\"18\" cy=\"8\" r=\"2\"/><circle cx=\"20\" cy=\"16\" r=\"2\"/><path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z\"/>", f: "<circle cx=\"11\" cy=\"4\" r=\"2\"/><circle cx=\"18\" cy=\"8\" r=\"2\"/><circle cx=\"20\" cy=\"16\" r=\"2\"/><path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1 -6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10z\"/>" },
    "history": { zh: "记录", src: "lucide/history", d: "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>" },
    "palette": { zh: "外观", src: "lucide/palette", d: "<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\"/><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>", f: "<path d=\"M12 22a1 1 0 0 1 0 -20a10 9 0 0 1 10 9a5 5 0 0 1 -5 5h-2.25a1.75 1.75 0 0 0 -1.4 2.8l0.3 0.4a1.75 1.75 0 0 1 -1.4 2.8z\"/>" },
  };
  // 尺寸 → 线宽
  const SW = { 12: 2.2, 14: 2.1, 15: 2, 16: 1.9, 18: 1.8, 20: 1.75, 22: 1.7, 24: 1.7 };
  const sw = (n) => SW[n] || (n <= 13 ? 2.2 : n >= 22 ? 1.7 : 1.9);
  const svg = (name, size = 16, cls = '') => {
    const it = I[name]; if (!it) return '';
    const fill = it.f ? `<g class="h-i__f" stroke="none" style="fill:var(--icon-tint,currentColor);opacity:var(--icon-fill,.14)">${it.f}</g>` : '';
    return `<svg class="h-i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw(size)}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${fill}${it.d}</svg>`;
  };
  // 把占位换成图标：<i class="h-i" data-i="gear" data-s="18"></i>
  const mount = (scope) => {
    (scope || document).querySelectorAll('i[data-i]').forEach((el) => {
      const s = parseInt(el.getAttribute('data-s') || '16', 10);
      const extra = [...el.classList].filter((c) => c !== 'h-i').join(' ');
      el.outerHTML = svg(el.getAttribute('data-i'), s, extra);
    });
  };
  root.HIcons = { all: I, svg, mount, strokeFor: sw };
})(typeof window !== 'undefined' ? window : globalThis);
})();

/* ===== [SECTION] shared/design/knot.js ===== */
;(function () {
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
})();

/* ===== [SECTION] shared/design/lively.js ===== */
;(function () {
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
})();

/* ===== [SECTION] shared/design/ui-kit.js ===== */
;(function () {
/* Harness Studio · 通用纯 DOM UI 工具集（零原生 <select>，兼容 Shadow DOM） */
(function (root) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const CHEV_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const CHECK_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  /**
   * 渲染纯 DOM 下拉框 HTML 字符串（适用于 Shadow DOM 与独立网页端）。
   * @param {object} opts
   * @param {string} opts.name        唯一标识（用于 data-hdd-name / data-hdd-toggle）
   * @param {string} opts.value       当前选中值
   * @param {string} [opts.label]     触发按钮展示文本（默认从选项中查找）
   * @param {Array<{value:string,label:string,sub?:string,swatch?:string}>} [opts.options]
   * @param {Array<{title:string,options:Array}>} [opts.groups]
   * @param {boolean} [opts.open]     是否展开
   * @param {boolean} [opts.flow]     菜单流式展开（不绝对定位，适合在已有弹窗菜单内部使用）
   * @param {boolean} [opts.sm]       紧凑尺寸
   * @param {boolean} [opts.up]       向上弹出
   * @param {boolean} [opts.disabled]
   * @param {string} [opts.extraClass]
   * @param {string} [opts.extraAttrs]
   * @param {string} [opts.ariaLabel]
   */
  function renderDropdown(opts) {
    const o = opts || {};
    const name = String(o.name || 'select');
    const curVal = String(o.value == null ? '' : o.value);
    const groups = Array.isArray(o.groups) && o.groups.length
      ? o.groups
      : [{ title: '', options: Array.isArray(o.options) ? o.options : [] }];

    let resolvedLabel = o.label;
    if (resolvedLabel == null || resolvedLabel === '') {
      for (const g of groups) {
        const hit = (g.options || []).find((it) => String(it.value) === curVal);
        if (hit) {
          resolvedLabel = hit.label;
          break;
        }
      }
      if (resolvedLabel == null) resolvedLabel = curVal;
    }

    const cls = [
      'h-dd',
      o.open ? 'is-open' : '',
      o.flow ? 'h-dd--flow' : '',
      o.sm ? 'h-dd--sm' : '',
      o.up ? 'h-dd--up' : '',
      o.inline ? 'h-dd--inline' : '',
      o.extraClass || '',
    ].filter(Boolean).join(' ');

    const listHtml = o.open
      ? `<div class="h-dd__list" role="listbox">${groups.map((g) => {
          const head = g.title ? `<div class="h-dd__grp">${esc(g.title)}</div>` : '';
          const rows = (g.options || []).map((it) => {
            const v = String(it.value);
            const active = v === curVal;
            const sw = it.swatch ? `<span class="h-dd__swatch" style="background:${esc(it.swatch)}"></span>` : '';
            const sub = it.sub ? `<span class="h-dd__opt-sub">${esc(it.sub)}</span>` : '';
            return `<button type="button" class="h-dd__opt${active ? ' is-on' : ''}" data-hdd-opt="${esc(name)}" data-hdd-val="${esc(v)}" role="option" aria-selected="${active ? 'true' : 'false'}">${sw}<span class="h-dd__opt-text">${esc(it.label)}${sub}</span>${active ? `<span class="h-dd__chk">${CHECK_SVG}</span>` : ''}</button>`;
          }).join('');
          return head + rows;
        }).join('')}</div>`
      : '';

    const disabledAttr = o.disabled ? ' disabled' : '';
    const extraAttrs = o.extraAttrs ? ' ' + o.extraAttrs : '';
    const aria = o.ariaLabel ? ` aria-label="${esc(o.ariaLabel)}"` : '';

    return `<div class="${cls}" data-hdd="${esc(name)}" data-value="${esc(curVal)}"${extraAttrs}><button type="button" class="h-dd__trigger" data-hdd-toggle="${esc(name)}" aria-expanded="${o.open ? 'true' : 'false'}" aria-haspopup="listbox"${aria}${disabledAttr}><span class="h-dd__label">${esc(resolvedLabel)}</span><span class="h-dd__chev">${CHEV_SVG}</span></button>${listHtml}</div>`;
  }

  /**
   * 无状态就地交互下拉框（用于不希望因为开合菜单而触发整页重绘的表单表单字段）。
   * 渲染时使用 renderSelectField({...})，并在容器上调用 enhanceSelectFields(scope, onChange)。
   */
  function renderSelectField(opts) {
    const o = opts || {};
    const idAttr = o.id ? ` id="${esc(o.id)}"` : '';
    const dataAttrs = o.dataAttrs ? ' ' + o.dataAttrs : '';
    const curVal = String(o.value == null ? '' : o.value);
    const items = Array.isArray(o.options) ? o.options : [];
    const hit = items.find((it) => String(it.value) === curVal) || items[0] || { value: curVal, label: curVal };
    const cls = [
      'h-dd',
      o.sm ? 'h-dd--sm' : '',
      o.inline ? 'h-dd--inline' : '',
      o.up ? 'h-dd--up' : '',
      o.extraClass || '',
    ].filter(Boolean).join(' ');
    const styleAttr = o.style ? ` style="${esc(o.style)}"` : '';
    const disabledAttr = o.disabled ? ' disabled' : '';

    const listHtml = items.map((it) => {
      const v = String(it.value);
      const active = v === String(hit.value);
      return `<button type="button" class="h-dd__opt${active ? ' is-on' : ''}" data-hsel-val="${esc(v)}" data-hsel-label="${esc(it.label)}" role="option" aria-selected="${active ? 'true' : 'false'}"><span class="h-dd__opt-text">${esc(it.label)}</span>${active ? `<span class="h-dd__chk">${CHECK_SVG}</span>` : ''}</button>`;
    }).join('');

    return `<div class="${cls}" data-hselect="1" data-value="${esc(hit.value)}"${idAttr}${dataAttrs}${styleAttr}><input type="hidden" data-hselect-input="1" value="${esc(hit.value)}"${o.inputName ? ` name="${esc(o.inputName)}"` : ''}${o.inputId ? ` id="${esc(o.inputId)}"` : ''}${disabledAttr} /><button type="button" class="h-dd__trigger" data-hselect-trigger="1" aria-expanded="false" aria-haspopup="listbox"${disabledAttr}><span class="h-dd__label" data-hselect-label="1">${esc(hit.label)}</span><span class="h-dd__chev">${CHEV_SVG}</span></button><div class="h-dd__list" data-hselect-list="1" role="listbox" hidden>${listHtml}</div></div>`;
  }

  function closeAllSelectFields(scope, exceptEl) {
    if (!scope || typeof scope.querySelectorAll !== 'function') return;
    scope.querySelectorAll('[data-hselect="1"].is-open').forEach((dd) => {
      if (dd === exceptEl) return;
      dd.classList.remove('is-open');
      const trig = dd.querySelector('[data-hselect-trigger="1"]');
      const list = dd.querySelector('[data-hselect-list="1"]');
      if (trig) trig.setAttribute('aria-expanded', 'false');
      if (list) list.hidden = true;
    });
  }

  function bindSelectFields(scope, onChange) {
    if (!scope || scope.__hSelectBound) return;
    scope.__hSelectBound = true;
    scope.addEventListener('click', (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      const trig = target.closest('[data-hselect-trigger="1"]');
      if (trig) {
        const dd = trig.closest('[data-hselect="1"]');
        if (!dd) return;
        e.preventDefault();
        e.stopPropagation();
        const willOpen = !dd.classList.contains('is-open');
        closeAllSelectFields(scope, willOpen ? dd : null);
        dd.classList.toggle('is-open', willOpen);
        trig.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        const list = dd.querySelector('[data-hselect-list="1"]');
        if (list) list.hidden = !willOpen;
        return;
      }
      const opt = target.closest('[data-hsel-val]');
      if (opt) {
        const dd = opt.closest('[data-hselect="1"]');
        if (!dd) return;
        e.preventDefault();
        e.stopPropagation();
        const nextVal = opt.getAttribute('data-hsel-val') || '';
        const nextLabel = opt.getAttribute('data-hsel-label') || nextVal;
        const prevVal = dd.getAttribute('data-value') || '';
        dd.setAttribute('data-value', nextVal);
        const inp = dd.querySelector('[data-hselect-input="1"]');
        if (inp) inp.value = nextVal;
        const lbl = dd.querySelector('[data-hselect-label="1"]');
        if (lbl) lbl.textContent = nextLabel;
        dd.querySelectorAll('[data-hsel-val]').forEach((btn) => {
          const on = btn === opt;
          btn.classList.toggle('is-on', on);
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
          const oldChk = btn.querySelector('.h-dd__chk');
          if (on && !oldChk) {
            const sp = document.createElement('span');
            sp.className = 'h-dd__chk';
            sp.innerHTML = CHECK_SVG;
            btn.appendChild(sp);
          } else if (!on && oldChk) {
            oldChk.remove();
          }
        });
        closeAllSelectFields(scope, null);
        if (nextVal !== prevVal) {
          dd.dispatchEvent(new CustomEvent('hselect:change', { bubbles: true, detail: { value: nextVal, label: nextLabel, element: dd } }));
          if (inp) inp.dispatchEvent(new Event('change', { bubbles: true }));
          if (typeof onChange === 'function') onChange(nextVal, dd, nextLabel);
        }
        return;
      }
      if (!target.closest('[data-hselect="1"]')) {
        closeAllSelectFields(scope, null);
      }
    });
    scope.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllSelectFields(scope, null);
    });
  }

  function getSelectValue(el) {
    if (!el) return '';
    if (el.getAttribute && el.getAttribute('data-hselect') === '1') {
      return el.getAttribute('data-value') || el.querySelector('[data-hselect-input="1"]')?.value || '';
    }
    return el.value || '';
  }

  function mountHelpers(scope) {
    if (!scope) return;
    try { if (root.HIcons && typeof root.HIcons.mount === 'function') root.HIcons.mount(scope); } catch {}
    try { if (root.HKnot && typeof root.HKnot.mount === 'function') root.HKnot.mount(scope); } catch {}
    try { if (root.HLively && typeof root.HLively.mount === 'function') root.HLively.mount(scope); } catch {}
    bindSelectFields(scope);
  }

  const api = {
    esc,
    CHEV_SVG,
    CHECK_SVG,
    renderDropdown,
    renderSelectField,
    bindSelectFields,
    closeAllSelectFields,
    getSelectValue,
    mountHelpers,
  };

  root.HarnessUI = api;
  root.HSelect = api;
})(typeof window !== 'undefined' ? window : globalThis);
})();

/* ===== [SECTION] shared/themes/registry.js ===== */
;(function () {
/* Harness Studio · 统一 Theme Pack 注册表与规范化核心（Node / Browser / Shadow DOM 通用） */
(function (root, factory) {
  'use strict';
  const mod = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  if (root) {
    root.HarnessThemes = mod;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const SCHEMA_VERSION = 1;

  const DEFAULT_LAYOUT = {
    dockGap: 10,
    dockTop: 18,
    dockBottom: 18,
    viewportPad: 12,
    widgetGap: 14,
  };

  const DEFAULT_OPTIONS = {
    frost: 'medium',
    companion: true,
    chassis: true,
    seasonal: 'color',
    reduceMotion: false,
    showSidebarPill: true,
  };

  const PACKS = {
    suite: {
      id: 'suite',
      name: '套件',
      phase: 1,
      description: 'Harness UI 原生套件风格（素白磨砂 / 春带彩 / 暗夜 / 自动）',
      supportsAppearance: ['auto'],
      supportsAccent: false,
      variants: [
        { id: 'her', name: '素白', swatch: '#fafafb', appearance: 'light' },
        { id: 'spring', name: '春带彩', swatch: 'linear-gradient(135deg,#c9b7ff,#ffdca0,#9adbb8)', appearance: 'light' },
        { id: 'night', name: '暗夜', swatch: '#1c1f24', appearance: 'dark' },
        { id: 'auto', name: '自动', swatch: 'linear-gradient(135deg,#fafafb 50%,#1c1f24 50%)', appearance: 'auto' },
      ],
      defaultVariant: 'spring',
      defaultAppearance: 'auto',
      defaultAccent: '',
      layoutOverrides: {
        dockGap: 10,
        dockTop: 18,
        dockBottom: 18,
        viewportPad: 12,
      },
      hostDecorator: 'suite-host',
      structuralRenderer: null,
    },
    archive: {
      id: 'archive',
      name: '档案',
      phase: 1,
      description: '纯粹黑白工业档案风（原 Harness OS）：0 圆角、1px 锐线、双切角与信号点缀',
      supportsAppearance: ['light', 'dark', 'auto'],
      supportsAccent: true,
      variants: [
        { id: 'default', name: '标准档案', defaultAccent: '#ff6b00', swatch: '#ff6b00' },
      ],
      defaultVariant: 'default',
      defaultAppearance: 'auto',
      defaultAccent: '#ff6b00',
      layoutOverrides: {
        dockGap: 8,
        dockTop: 18,
        dockBottom: 18,
        viewportPad: 12,
      },
      hostDecorator: 'archive-host',
      structuralRenderer: null,
    },
    mochi: {
      id: 'mochi',
      name: '麻薯',
      phase: 1,
      description: 'macOS 通透毛玻璃与 Q 弹阻尼弹簧手感（原 Tiny Mochi 四配色）',
      supportsAppearance: ['light', 'dark', 'auto'],
      supportsAccent: true,
      variants: [
        { id: 'cloud', name: '晴空云朵', defaultAccent: '#318eff', swatch: '#318eff' },
        { id: 'peach', name: '白桃奶冻', defaultAccent: '#ff7e6b', swatch: '#ff7e6b' },
        { id: 'sesame', name: '黑白芝麻', defaultAccent: '#222226', swatch: '#222226' },
        { id: 'candy', name: '液态糖果', defaultAccent: '#7364ff', swatch: 'linear-gradient(135deg,#7364ff,#54d2ff)' },
      ],
      defaultVariant: 'peach',
      defaultAppearance: 'auto',
      defaultAccent: '#ff7e6b',
      layoutOverrides: {
        dockGap: 12,
        dockTop: 18,
        dockBottom: 18,
        viewportPad: 12,
      },
      hostDecorator: 'mochi-host',
      structuralRenderer: null,
    },
    // 二期预留特型全局主题（命名与 mochi:candy 隔离）
    'candy-block': {
      id: 'candy-block',
      name: '糖果（糖块）',
      phase: 2,
      description: '二期高审美特型全局主题：大色块硬边漫画风',
      supportsAppearance: ['light'],
      supportsAccent: false,
      variants: [{ id: 'default', name: '默认', swatch: 'conic-gradient(#ffd84d 0 25%,#7cc4ff 0 50%,#ff9ec2 0 75%,#8fe0b0 0)' }],
      defaultVariant: 'default',
      defaultAppearance: 'light',
      defaultAccent: '',
      layoutOverrides: { dockGap: 12, dockTop: 16, dockBottom: 16, viewportPad: 12 },
      hostDecorator: null,
      structuralRenderer: 'candy-block',
    },
    receipt: {
      id: 'receipt',
      name: '小票',
      phase: 2,
      description: '二期高审美特型全局主题：热敏小票与键盘流排版',
      supportsAppearance: ['light'],
      supportsAccent: false,
      variants: [{ id: 'default', name: '默认', swatch: 'repeating-linear-gradient(90deg,#1c1c1c 0 2px,#f4f1ea 2px 4px)' }],
      defaultVariant: 'default',
      defaultAppearance: 'light',
      defaultAccent: '',
      layoutOverrides: { dockGap: 10, dockTop: 16, dockBottom: 16, viewportPad: 12 },
      hostDecorator: null,
      structuralRenderer: 'receipt',
    },
  };

  const VALID_APPEARANCE = { light: 1, dark: 1, auto: 1 };
  const VALID_FROST = { soft: 1, medium: 1, deep: 1 };
  const VALID_SEASONAL = { color: 1, mono: 1, off: 1 };
  const LEGACY_ARCHIVE_ACCENTS = {
    orange: '#ff6b00',
    red: '#e52521',
    blue: '#1d63b8',
    mono: '#09090b',
  };

  // 二期特型结构主题运行时注册表
  const specialRenderers = Object.create(null);

  function registerSpecialRenderer(themeId, renderer) {
    if (!themeId || !renderer || typeof renderer.mount !== 'function') return false;
    specialRenderers[String(themeId)] = renderer;
    return true;
  }

  function getSpecialRenderer(themeId) {
    return specialRenderers[String(themeId)] || null;
  }

  function listPacks({ includePhase2 = false } = {}) {
    return Object.values(PACKS).filter((p) => includePhase2 || p.phase === 1);
  }

  function getPack(familyId) {
    return PACKS[String(familyId || '').trim().toLowerCase()] || PACKS.suite;
  }

  function normalizeAccentHex(val) {
    if (typeof val !== 'string') return '';
    const s = val.trim().toLowerCase();
    if (!s) return '';
    if (LEGACY_ARCHIVE_ACCENTS[s]) return LEGACY_ARCHIVE_ACCENTS[s];
    const m6 = /^#?([0-9a-f]{6})$/.exec(s);
    if (m6) return '#' + m6[1];
    const m3 = /^#?([0-9a-f]{3})$/.exec(s);
    if (m3) {
      const c = m3[1];
      return '#' + c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    }
    return '';
  }

  function hexToRgb(hex) {
    const clean = normalizeAccentHex(hex) || '#ff6b00';
    const h = clean.slice(1);
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  }

  function rgbToHex(r, g, b) {
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const h2 = (v) => {
      const s = clamp(v).toString(16);
      return s.length < 2 ? '0' + s : s;
    };
    return '#' + h2(r) + h2(g) + h2(b);
  }

  function mixRgb(a, b, t) {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ];
  }

  function relLuminance(rgb) {
    const lin = (u) => {
      const x = u / 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
  }

  function deriveArchiveAccent(hex) {
    const clean = normalizeAccentHex(hex) || '#ff6b00';
    const rgb = hexToRgb(clean);
    const lum = relLuminance(rgb);

    const lightRgb = lum > 0.88 ? mixRgb(rgb, [9, 9, 11], 0.28) : rgb;
    const lightLum = relLuminance(lightRgb);
    const lightAccent = rgbToHex(lightRgb[0], lightRgb[1], lightRgb[2]);
    const lightSendInk = lightLum > 0.40 ? '#09090b' : '#ffffff';
    const lightInkRgb = lightLum > 0.30 ? mixRgb(lightRgb, [9, 9, 11], 0.34) : lightRgb;
    const lightAccentInk = rgbToHex(lightInkRgb[0], lightInkRgb[1], lightInkRgb[2]);

    const darkRgb = lum < 0.035 ? [250, 250, 250] : rgb;
    const darkLum = relLuminance(darkRgb);
    const darkAccent = rgbToHex(darkRgb[0], darkRgb[1], darkRgb[2]);
    const darkSendInk = darkLum > 0.40 ? '#09090b' : '#ffffff';
    const darkInkRgb = darkLum < 0.18 ? mixRgb(darkRgb, [250, 250, 250], 0.42) : darkRgb;
    const darkAccentInk = rgbToHex(darkInkRgb[0], darkInkRgb[1], darkInkRgb[2]);

    return {
      hex: clean,
      rgb: lightRgb.map((v) => Math.round(v)).join(','),
      darkRgb: darkRgb.map((v) => Math.round(v)).join(','),
      lightAccent,
      lightAccent2: lightAccent,
      lightAccentInk,
      lightSendInk,
      darkAccent,
      darkAccent2: darkAccent,
      darkAccentInk,
      darkSendInk,
    };
  }

  function deriveMochiAccent(hex) {
    const clean = normalizeAccentHex(hex) || '#ff7e6b';
    const rgb = hexToRgb(clean);
    const lum = relLuminance(rgb);
    const chroma = Math.max(rgb[0], rgb[1], rgb[2]) - Math.min(rgb[0], rgb[1], rgb[2]);

    if (chroma <= 16) {
      const lightGrayRgb = lum > 0.72 ? [56, 56, 62] : rgb;
      const lightGrayLum = relLuminance(lightGrayRgb);
      const lightGrayAccent = rgbToHex(lightGrayRgb[0], lightGrayRgb[1], lightGrayRgb[2]);
      const lightGrayAccent2Rgb = mixRgb(lightGrayRgb, [132, 132, 140], 0.28);
      const lightGrayAccent2 = rgbToHex(lightGrayAccent2Rgb[0], lightGrayAccent2Rgb[1], lightGrayAccent2Rgb[2]);
      const lightGraySendInk = lightGrayLum > 0.50 ? '#171719' : '#ffffff';
      const lightGrayInkRgb = lightGrayLum > 0.24 ? mixRgb(lightGrayRgb, [24, 24, 28], 0.50) : lightGrayRgb;
      const lightGrayInk = rgbToHex(lightGrayInkRgb[0], lightGrayInkRgb[1], lightGrayInkRgb[2]);

      const darkGrayRgb = lum < 0.16 ? [234, 234, 238] : (lum < 0.52 ? mixRgb(rgb, [242, 242, 246], 0.62) : rgb);
      const darkGrayLum = relLuminance(darkGrayRgb);
      const darkGrayAccent = rgbToHex(darkGrayRgb[0], darkGrayRgb[1], darkGrayRgb[2]);
      const darkGrayAccent2Rgb = mixRgb(darkGrayRgb, [186, 186, 194], 0.30);
      const darkGrayAccent2 = rgbToHex(darkGrayAccent2Rgb[0], darkGrayAccent2Rgb[1], darkGrayAccent2Rgb[2]);
      const darkGraySendInk = darkGrayLum > 0.45 ? '#141416' : '#ffffff';
      const darkGrayInkRgb = mixRgb(darkGrayRgb, [250, 250, 252], 0.35);
      const darkGrayInk = rgbToHex(darkGrayInkRgb[0], darkGrayInkRgb[1], darkGrayInkRgb[2]);

      return {
        hex: clean,
        rgb: lightGrayRgb.map((v) => Math.round(v)).join(','),
        darkRgb: darkGrayRgb.map((v) => Math.round(v)).join(','),
        lightAccent: lightGrayAccent,
        lightAccent2: lightGrayAccent2,
        lightAccentInk: lightGrayInk,
        lightSendInk: lightGraySendInk,
        darkAccent: darkGrayAccent,
        darkAccent2: darkGrayAccent2,
        darkAccentInk: darkGrayInk,
        darkSendInk: darkGraySendInk,
      };
    }

    const isCool = rgb[2] > rgb[0] + 24;
    const isVioletPrism = isCool && rgb[0] >= 80 && rgb[2] >= 180;
    const tintLightTarget = isVioletPrism ? [84, 210, 255] : (isCool ? [118, 214, 255] : [255, 226, 208]);
    const tintLightMix = isVioletPrism ? 0.56 : (isCool ? 0.42 : 0.34);
    const inkDarkAnchor = isCool ? [24, 28, 56] : [60, 42, 38];
    const darkLiftTarget = isCool ? [226, 238, 255] : [255, 232, 224];
    const darkAccent2Target = isVioletPrism ? [108, 224, 255] : (isCool ? [136, 224, 255] : [255, 244, 235]);

    const lightRgb = lum > 0.86 ? mixRgb(rgb, inkDarkAnchor, 0.28) : rgb;
    const lightLum = relLuminance(lightRgb);
    const lightAccent = rgbToHex(lightRgb[0], lightRgb[1], lightRgb[2]);
    const lightAccent2Rgb = mixRgb(lightRgb, tintLightTarget, tintLightMix);
    const lightAccent2 = rgbToHex(lightAccent2Rgb[0], lightAccent2Rgb[1], lightAccent2Rgb[2]);
    const lightSendInk = lightLum > 0.52 ? (isCool ? '#16142b' : '#3c2a26') : '#ffffff';
    const lightInkRgb = lightLum > 0.30 ? mixRgb(lightRgb, inkDarkAnchor, 0.34) : lightRgb;
    const lightAccentInk = rgbToHex(lightInkRgb[0], lightInkRgb[1], lightInkRgb[2]);

    const darkRgb = lum < 0.06 ? (isCool ? [168, 198, 255] : [255, 196, 184]) : mixRgb(rgb, darkLiftTarget, 0.22);
    const darkLum = relLuminance(darkRgb);
    const darkAccent = rgbToHex(darkRgb[0], darkRgb[1], darkRgb[2]);
    const darkAccent2Rgb = mixRgb(darkRgb, darkAccent2Target, isVioletPrism ? 0.52 : 0.30);
    const darkAccent2 = rgbToHex(darkAccent2Rgb[0], darkAccent2Rgb[1], darkAccent2Rgb[2]);
    const darkSendInk = darkLum > 0.48 ? (isCool ? '#141229' : '#2b1916') : '#ffffff';
    const darkInkRgb = darkLum < 0.25 ? mixRgb(darkRgb, darkLiftTarget, 0.44) : mixRgb(darkRgb, darkLiftTarget, 0.26);
    const darkAccentInk = rgbToHex(darkInkRgb[0], darkInkRgb[1], darkInkRgb[2]);

    return {
      hex: clean,
      rgb: rgb.join(','),
      darkRgb: darkRgb.map((v) => Math.round(v)).join(','),
      lightAccent,
      lightAccent2,
      lightAccentInk,
      lightSendInk,
      darkAccent,
      darkAccent2,
      darkAccentInk,
      darkSendInk,
    };
  }

  function deriveAccentPalette(family, hex) {
    if (family === 'archive') return deriveArchiveAccent(hex);
    if (family === 'mochi') return deriveMochiAccent(hex);
    return null;
  }

  function getDefaultAccent(family, variant) {
    const pack = getPack(family);
    const v = (pack.variants || []).find((it) => it.id === variant);
    return (v && v.defaultAccent) || pack.defaultAccent || '';
  }

  function normalizeOptions(raw, fallback) {
    const base = Object.assign({}, DEFAULT_OPTIONS, fallback || {});
    const src = raw && typeof raw === 'object' ? raw : {};
    const frostRaw = String(src.frost || base.frost || 'medium').trim().toLowerCase();
    const seasonalRaw = src.seasonal === false ? 'off' : src.seasonal === true ? 'color' : String(src.seasonal || base.seasonal || 'color').trim().toLowerCase();
    return {
      frost: VALID_FROST[frostRaw] ? frostRaw : base.frost,
      companion: typeof src.companion === 'boolean' ? src.companion : Boolean(base.companion),
      chassis: typeof src.chassis === 'boolean' ? src.chassis : Boolean(base.chassis),
      seasonal: VALID_SEASONAL[seasonalRaw] ? seasonalRaw : base.seasonal,
      reduceMotion: typeof src.reduceMotion === 'boolean' ? src.reduceMotion : Boolean(base.reduceMotion),
      showSidebarPill: typeof src.showSidebarPill === 'boolean' ? src.showSidebarPill : Boolean(base.showSidebarPill),
    };
  }

  function normalizeSelection(raw, fallback) {
    const fb = fallback && typeof fallback === 'object' ? fallback : {
      enabled: false,
      family: 'suite',
      variant: 'spring',
      appearance: 'auto',
      accent: '',
      options: DEFAULT_OPTIONS,
    };
    const src = raw && typeof raw === 'object' ? raw : {};

    // 兼容旧版单字符串 palette（her / spring / night / auto / sky / moss）
    let family = String(src.family || '').trim().toLowerCase();
    let variant = String(src.variant || '').trim().toLowerCase();
    let appearance = String(src.appearance || '').trim().toLowerCase();

    if (!family && typeof src.palette === 'string') {
      const p = src.palette.trim().toLowerCase();
      if (p === 'her' || p === 'spring' || p === 'night' || p === 'auto') {
        family = 'suite';
        variant = p;
      } else if (p === 'sky' || p === 'moss' || p === 'light') {
        family = 'suite';
        variant = 'her';
      } else if (p === 'dark') {
        family = 'suite';
        variant = 'night';
      }
    }
    if (family === 'harness' || family === 'hos' || family === 'agy-harness-os') family = 'archive';
    if (family === 'tiny-mochi') family = 'mochi';

    if (!PACKS[family]) family = PACKS[fb.family] ? fb.family : 'suite';
    const pack = PACKS[family];

    if (family === 'suite') {
      if (variant === 'sky' || variant === 'moss' || variant === 'light') variant = 'her';
      if (variant === 'dark') variant = 'night';
    }
    const validVariants = pack.variants.map((v) => v.id);
    if (!validVariants.includes(variant)) {
      variant = validVariants.includes(fb.variant) && fb.family === family ? fb.variant : pack.defaultVariant;
    }

    if (family === 'suite') {
      appearance = variant === 'night' ? 'dark' : variant === 'auto' ? 'auto' : 'light';
    } else if (!VALID_APPEARANCE[appearance]) {
      appearance = VALID_APPEARANCE[fb.appearance] ? fb.appearance : pack.defaultAppearance;
    }

    let accent = '';
    if (pack.supportsAccent) {
      accent = normalizeAccentHex(src.accent)
        || (fb.family === family && fb.variant === variant ? normalizeAccentHex(fb.accent) : '')
        || getDefaultAccent(family, variant);
    }

    const out = {
      family,
      variant,
      appearance,
      accent,
      options: normalizeOptions(src.options, fb.options),
    };
    if (typeof src.enabled === 'boolean') out.enabled = src.enabled;
    else if (typeof fb.enabled === 'boolean') out.enabled = fb.enabled;
    return out;
  }

  function createDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      revision: 1,
      updatedAt: new Date().toISOString(),
      updatedBy: 'default',
      global: {
        enabled: false,
        family: 'suite',
        variant: 'spring',
        appearance: 'auto',
        accent: '',
        options: Object.assign({}, DEFAULT_OPTIONS),
      },
      overrides: {},
    };
  }

  function normalizeState(raw) {
    const def = createDefaultState();
    if (!raw || typeof raw !== 'object') return def;
    const globalSel = normalizeSelection(raw.global || raw, def.global);
    if (typeof globalSel.enabled !== 'boolean') globalSel.enabled = false;
    const overrides = {};
    if (raw.overrides && typeof raw.overrides === 'object') {
      for (const [modId, sel] of Object.entries(raw.overrides)) {
        if (!modId || !sel || typeof sel !== 'object') continue;
        const clean = normalizeSelection(sel, {
          family: 'suite',
          variant: 'her',
          appearance: 'auto',
          accent: '',
          options: globalSel.options,
        });
        delete clean.enabled;
        overrides[String(modId)] = clean;
      }
    }
    return {
      schemaVersion: SCHEMA_VERSION,
      revision: Number.isFinite(Number(raw.revision)) ? Math.max(1, Math.floor(Number(raw.revision))) : 1,
      updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : def.updatedAt,
      updatedBy: typeof raw.updatedBy === 'string' && raw.updatedBy ? raw.updatedBy : 'unknown',
      global: globalSel,
      overrides,
    };
  }

  function resolveMode(selection, hostDark) {
    const sel = selection || {};
    if (sel.family === 'suite') {
      if (sel.variant === 'night') return 'dark';
      if (sel.variant === 'auto') return hostDark ? 'dark' : 'light';
      return 'light';
    }
    if (sel.appearance === 'dark') return 'dark';
    if (sel.appearance === 'light') return 'light';
    return hostDark ? 'dark' : 'light';
  }

  function resolveLegacyPalette(selection, hostDark) {
    const mode = resolveMode(selection, hostDark);
    if (selection && selection.family === 'suite') {
      if (selection.variant === 'spring') return 'spring';
      if (selection.variant === 'night') return 'night';
      if (selection.variant === 'auto') return hostDark ? 'night' : 'her';
      return 'her';
    }
    return mode === 'dark' ? 'night' : 'her';
  }

  /**
   * 计算某个模块（或宿主）当前最终生效的主题。
   * - moduleId === 'host'：返回 global；若 global.enabled === false，active = false。
   * - 业务模块：若有 overrides[moduleId] 则用覆盖项；否则跟随 global（当 global.enabled === false 时降级为 suite:auto 随宿主明暗）。
   */
  function resolveEffective(state, moduleId, hostDark) {
    const st = normalizeState(state);
    const id = String(moduleId || 'host');
    if (id === 'host') {
      const sel = st.global;
      const mode = resolveMode(sel, hostDark);
      const legacyPalette = resolveLegacyPalette(sel, hostDark);
      const pack = getPack(sel.family);
      return {
        source: 'global',
        active: Boolean(sel.enabled),
        selection: sel,
        family: sel.family,
        variant: sel.variant,
        appearance: sel.appearance,
        mode,
        legacyPalette,
        accent: sel.accent,
        options: sel.options,
        layout: Object.assign({}, DEFAULT_LAYOUT, pack.layoutOverrides || {}),
        pack,
      };
    }

    const override = st.overrides && st.overrides[id];
    if (override) {
      const mode = resolveMode(override, hostDark);
      const legacyPalette = resolveLegacyPalette(override, hostDark);
      const pack = getPack(override.family);
      return {
        source: 'override',
        active: true,
        selection: override,
        family: override.family,
        variant: override.variant,
        appearance: override.appearance,
        mode,
        legacyPalette,
        accent: override.accent,
        options: override.options,
        layout: Object.assign({}, DEFAULT_LAYOUT, pack.layoutOverrides || {}),
        pack,
      };
    }

    const baseSel = st.global.enabled
      ? st.global
      : {
          family: 'suite',
          variant: 'auto',
          appearance: 'auto',
          accent: '',
          options: st.global.options,
        };
    const mode = resolveMode(baseSel, hostDark);
    const legacyPalette = resolveLegacyPalette(baseSel, hostDark);
    const pack = getPack(baseSel.family);
    return {
      source: 'global',
      active: true,
      hostEnabled: Boolean(st.global.enabled),
      selection: baseSel,
      family: baseSel.family,
      variant: baseSel.variant,
      appearance: baseSel.appearance,
      mode,
      legacyPalette,
      accent: baseSel.accent,
      options: baseSel.options,
      layout: Object.assign({}, DEFAULT_LAYOUT, pack.layoutOverrides || {}),
      pack,
    };
  }

  function formatSelectionLabel(sel) {
    if (!sel) return '套件 · 自动';
    const pack = getPack(sel.family);
    const v = (pack.variants || []).find((it) => it.id === sel.variant);
    if (sel.family === 'suite') return v ? v.name : '素白';
    const appLabel = sel.appearance === 'dark' ? '深色' : sel.appearance === 'light' ? '浅色' : '自动';
    if (sel.family === 'archive') return `档案 · ${appLabel}`;
    if (sel.family === 'mochi') return `麻薯 · ${(v && v.name) || '白桃奶冻'}（${appLabel}）`;
    return pack.name;
  }

  return {
    SCHEMA_VERSION,
    DEFAULT_LAYOUT,
    DEFAULT_OPTIONS,
    PACKS,
    listPacks,
    getPack,
    normalizeAccentHex,
    deriveAccentPalette,
    getDefaultAccent,
    normalizeOptions,
    normalizeSelection,
    createDefaultState,
    normalizeState,
    resolveMode,
    resolveLegacyPalette,
    resolveEffective,
    formatSelectionLabel,
    registerSpecialRenderer,
    getSpecialRenderer,
  };
});
})();

/* ===== [SECTION] shared/runtime/layout-manager.js ===== */
;(function () {
/* Harness Studio · 公共位置与几何布局管理器
   收口全部 6 个业务模块的默认位置、侧栏锚点间距、安全边距与宽高夹紧，
   支持默认按内容自适应高度（受最大高度约束）以及用户手动调整后保留尺寸，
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
   * 当 opts.autoHeight === true 且用户未手动调整过高度（!saved.manualH）时，
   * 返回 autoHeight: true 与 maxH（最大自适应高度），让窗口按内容自然贴合不留大片空白；
   * 一旦用户手动拖拽改变高度并标记 saved.manualH = true，则保留用户高度。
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
    const viewportMaxH = Math.max(1, vh - pad * 2);
    const minW = Math.min(Number(o.minW) || 520, maxW);
    const minH = Math.min(Number(o.minH) || 400, viewportMaxH);

    const ratio = Number(o.widthRatio) || 0.46;
    const maxDefW = Number(o.maxDefaultW) || 760;
    const minDefW = Number(o.minDefaultW) || 580;
    const defW = Number.isFinite(o.defaultW)
      ? o.defaultW
      : Math.min(maxDefW, Math.max(minDefW, Math.round(vw * ratio)));
    const defH = Number.isFinite(o.defaultH)
      ? Math.min(Number(o.defaultH), Math.max(minH, vh - dockTop - dockBottom))
      : Math.max(minH, vh - dockTop - dockBottom);

    const saved = o.saved || {};
    const manualH = Boolean(saved.manualH && Number.isFinite(saved.h));
    const autoHeight = Boolean(o.autoHeight) && !manualH;

    const w = Math.round(clamp(Number.isFinite(saved.w) ? Number(saved.w) : defW, minW, maxW));
    const h = Math.round(clamp(Number.isFinite(saved.h) ? Number(saved.h) : defH, minH, viewportMaxH));

    const anchor = typeof o.getAnchorRect === 'function' ? o.getAnchorRect() : o.anchorRect;
    const dockX = anchor && anchor.right > 0
      ? Math.round(anchor.right + dockGap)
      : m.fallbackDockX;

    const rawX = saved.x != null ? Number(saved.x) : (saved.left != null ? Number(saved.left) : dockX);
    const rawY = saved.y != null ? Number(saved.y) : (saved.top != null ? Number(saved.top) : dockTop);

    const minAutoH = Number.isFinite(o.minAutoH) ? Math.min(Number(o.minAutoH), viewportMaxH) : 0;
    const yBoundH = autoHeight ? Math.max(minAutoH || 240, 180) : h;
    const x = Math.round(clamp(Number.isFinite(rawX) ? rawX : dockX, pad, Math.max(pad, vw - w - pad)));
    const y = Math.round(clamp(Number.isFinite(rawY) ? rawY : dockTop, pad, Math.max(pad, vh - yBoundH - pad)));

    const capAutoH = Number.isFinite(o.maxAutoH)
      ? Math.min(Number(o.maxAutoH), viewportMaxH)
      : Math.max(1, vh - dockBottom - y);
    const maxH = Math.round(Math.max(1, Math.min(vh - y - pad, autoHeight ? capAutoH : viewportMaxH)));

    return {
      x,
      y,
      left: x,
      top: y,
      w,
      h: Math.min(h, Math.max(minH, maxH)),
      maxH,
      minAutoH: Math.round(Math.min(minAutoH, maxH)),
      autoHeight,
      manualH,
      dockX,
      dockTop,
      pad,
    };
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
    const viewportMaxH = Math.max(minH, vh - pad * 2);

    const saved = o.saved || {};
    const manualH = Boolean(saved.manualH && Number.isFinite(saved.h));
    const autoHeight = Boolean(o.autoHeight) && !manualH;

    const w = Math.round(clamp(Number.isFinite(saved.w) ? Number(saved.w) : (Number(o.defaultW) || 408), Math.min(minW, maxW), maxW));
    const hostRect = o.hostRect || null;
    const anchorRect = o.anchorRect || null;
    const baseH = hostRect && hostRect.height ? hostRect.height : (vh - m.dockTop - m.dockBottom);
    const defH = Number.isFinite(o.defaultH) ? o.defaultH : Math.min(Math.max(460, Math.round(baseH * 0.82)), viewportMaxH);
    const h = Math.round(clamp(((saved.manualH || saved.userDragged) && Number.isFinite(saved.h)) ? Number(saved.h) : defH, Math.min(minH, viewportMaxH), viewportMaxH));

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

    const minAutoH = Number.isFinite(o.minAutoH) ? Math.min(Number(o.minAutoH), viewportMaxH) : 0;
    const yBoundH = autoHeight ? Math.max(minAutoH || 240, 180) : h;
    x = Math.round(clamp(x, pad, Math.max(pad, vw - w - pad)));
    y = Math.round(clamp(y, pad, Math.max(pad, vh - yBoundH - pad)));

    const capAutoH = Number.isFinite(o.maxAutoH)
      ? Math.min(Number(o.maxAutoH), viewportMaxH)
      : Math.max(240, Math.round((vh - y - pad)));
    const maxH = Math.round(Math.max(1, Math.min(vh - y - pad, autoHeight ? capAutoH : viewportMaxH)));

    return {
      x,
      y,
      left: x,
      top: y,
      w,
      h,
      maxH,
      minAutoH: Math.round(Math.min(minAutoH, maxH)),
      autoHeight,
      manualH,
    };
  }

  /**
   * 将 resolvePanelGeom / resolveWidgetGeom 的结果应用到弹窗 DOM 元素上。
   */
  function applyAdaptiveGeom(el, geom) {
    if (!el || !geom) return;
    const left = geom.left != null ? geom.left : geom.x;
    const top = geom.top != null ? geom.top : geom.y;
    if (Number.isFinite(left)) el.style.left = `${Math.round(left)}px`;
    if (Number.isFinite(top)) el.style.top = `${Math.round(top)}px`;
    if (Number.isFinite(geom.w)) el.style.width = `${Math.round(geom.w)}px`;
    if (geom.autoHeight) {
      el.setAttribute('data-auto-height', '1');
      el.style.height = 'auto';
      if (Number.isFinite(geom.maxH)) el.style.maxHeight = `${Math.round(geom.maxH)}px`;
      el.style.minHeight = geom.minAutoH > 0 ? `${Math.round(geom.minAutoH)}px` : '';
    } else {
      el.removeAttribute('data-auto-height');
      if (Number.isFinite(geom.h)) el.style.height = `${Math.round(geom.h)}px`;
      el.style.maxHeight = Number.isFinite(geom.maxH) ? `${Math.round(geom.maxH)}px` : '';
      el.style.minHeight = '';
    }
  }

  return {
    DEFAULT_METRICS,
    clamp,
    getLayoutMetrics,
    resolvePanelGeom,
    resolveWidgetGeom,
    applyAdaptiveGeom,
  };
});
})();

/* ===== [SECTION] shared/runtime/theme-bus.js ===== */
;(function () {
/* Harness Studio · 跨模块统一主题总线（宿主 + Shadow DOM 6 模块 + 独立网页端）
   核心语义：
   - 全局切换（setGlobal）：更新 global 并清空全部单模块 overrides，全端同步联动。
   - 单模块覆盖（setModuleOverride）：仅覆盖该模块；选回「跟随全局」则删除 overrides[moduleId]。
   - 纯 DOM 自绘下拉组件渲染（绝不使用原生 <select>）。 */
(function (root) {
  'use strict';

  const T = root.HarnessThemes;
  if (!T) return;

  const BUS_VERSION = '1.2';
  const existingBus = root.HarnessThemeBus;
  if (existingBus && existingBus.__version === BUS_VERSION) {
    return;
  }

  function formatShortLabel(sel) {
    if (!sel) return '素白';
    if (sel.family === 'suite') {
      if (sel.variant === 'her') return '素白';
      if (sel.variant === 'spring') return '春带彩';
      if (sel.variant === 'night') return '暗夜';
      return '跟随系统';
    }
    if (sel.family === 'archive') return '档案';
    if (sel.family === 'mochi') {
      const shortNames = { cloud: '云朵', peach: '白桃', sesame: '芝麻', candy: '糖果' };
      return `麻薯·${shortNames[sel.variant] || '白桃'}`;
    }
    return sel.family;
  }

  function makeSkinPickerApi(busRef) {
    function renderModuleSkinPicker(moduleId, _openDropName, opts = {}) {
      const UI = root.HarnessUI;
      const esc = UI ? UI.esc : (s) => String(s == null ? '' : s).replace(/[&<>"]/g, '');
      const overridden = busRef.isModuleOverridden(moduleId);
      const eff = busRef.getEffective(moduleId);
      const st = busRef.getState();
      const globalShort = st && st.global && st.global.enabled ? formatShortLabel(st.global) : '系统';

      const styleCards = [
        { id: 'suite:her', label: '素白', bg: 'linear-gradient(180deg,#ffffff,#eff0f3)', bar: '#1b1d22' },
        { id: 'suite:spring', label: '春带彩', bg: 'linear-gradient(135deg,#e4d9ff,#faf0c8,#ccf4e5)', bar: '#8b6cf2' },
        { id: 'suite:night', label: '暗夜', bg: 'linear-gradient(180deg,#252832,#14161c)', bar: '#d6dae4' },
        { id: 'family:archive', label: '档案', bg: 'linear-gradient(180deg,#f7f7f5,#ebebe6)', bar: '#ff6b00' },
        { id: 'family:mochi', label: '麻薯', bg: 'linear-gradient(135deg,#ffe9e4,#e3f0ff)', bar: '#ff7e6b' },
      ];

      const activeStyleId = eff.family === 'archive'
        ? 'family:archive'
        : eff.family === 'mochi'
          ? 'family:mochi'
          : `suite:${eff.variant === 'auto' ? (eff.mode === 'dark' ? 'night' : 'her') : eff.variant}`;

      const cardsHtml = styleCards.map((c) => {
        const hit = c.id === activeStyleId;
        const cls = ['h-sk__card', hit ? (overridden ? 'is-on' : 'is-follow') : ''].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-hskin-pick="${c.id}" title="${c.label}" aria-pressed="${hit ? 'true' : 'false'}"><span class="h-sk__swatch" style="background:${c.bg}"><span class="h-sk__bar" style="background:${c.bar}"></span></span><span class="h-sk__name">${c.label}</span></button>`;
      }).join('');

      let subHtml = '';
      if (eff.family === 'mochi' || eff.family === 'archive') {
        const modes = [
          { id: 'auto', label: '自动' },
          { id: 'light', label: '浅' },
          { id: 'dark', label: '深' },
        ];
        const segHtml = `<div class="h-sk__seg" role="group" aria-label="明暗模式">${modes.map((m) => `
          <button type="button" class="${eff.appearance === m.id ? 'is-on' : ''}" data-hskin-app="${m.id}" aria-pressed="${eff.appearance === m.id ? 'true' : 'false'}">${m.label}</button>
        `).join('')}</div>`;

        if (eff.family === 'mochi') {
          const mochiDots = [
            { id: 'cloud', label: '云朵', dot: '#318eff' },
            { id: 'peach', label: '白桃', dot: '#ff7e6b' },
            { id: 'sesame', label: '芝麻', dot: '#222226' },
            { id: 'candy', label: '糖果', dot: '#7364ff' },
          ];
          const dotsHtml = `<div class="h-sk__dots">${mochiDots.map((v) => `
            <button type="button" class="h-sk__vbtn${eff.variant === v.id ? ' is-on' : ''}" data-hskin-var="${v.id}" style="background:${v.dot}" title="麻薯 · ${v.label}" aria-label="${v.label}" aria-pressed="${eff.variant === v.id ? 'true' : 'false'}"></button>
          `).join('')}</div>`;
          subHtml = `<div class="h-sk__sub">${dotsHtml}${segHtml}</div>`;
        } else {
          subHtml = `<div class="h-sk__sub"><span class="h-sk__lbl">明暗</span>${segHtml}</div>`;
        }
      }

      const hasGlobalSettings = Boolean(!opts.hideGlobalLink && root.__harnessStudio && typeof root.__harnessStudio.open === 'function');
      const rightParts = [];
      if (overridden) {
        rightParts.push('<button type="button" class="h-sk__reset" data-hskin-follow="1" title="恢复跟随全局主题">恢复全局</button>');
      } else {
        rightParts.push(`<span class="h-sk__status" title="当前跟随全局：${esc(globalShort)}">跟随全局</span>`);
      }
      if (hasGlobalSettings) {
        rightParts.push('<span class="h-sk__sep" aria-hidden="true">·</span><button type="button" class="h-sk__link" data-hskin-global="1" title="打开全局外观设置">设置 ↗</button>');
      }

      return `<div class="h-sk" data-hskin-picker="${esc(moduleId)}"><div class="h-sk__hd"><span class="h-sk__title">外观</span><span class="h-sk__acts">${rightParts.join('')}</span></div><div class="h-sk__grid">${cardsHtml}</div>${subHtml}</div>`;
    }

    function handleSkinPickerClick(event, moduleId) {
      const target = event && event.target;
      if (!target || typeof target.closest !== 'function' || !target.closest('[data-hskin-picker]')) {
        return { handled: false, openDrop: '', changed: false };
      }

      const globalBtn = target.closest('[data-hskin-global]');
      if (globalBtn) {
        event.preventDefault();
        event.stopPropagation();
        try { root.__harnessStudio && root.__harnessStudio.open && root.__harnessStudio.open('appearance'); } catch {}
        return { handled: true, openDrop: '', changed: false, closeMenu: true };
      }

      const resetBtn = target.closest('[data-hskin-follow]');
      if (resetBtn) {
        event.preventDefault();
        event.stopPropagation();
        busRef.setModuleOverride(moduleId, null);
        return { handled: true, openDrop: '', changed: true };
      }

      const pickBtn = target.closest('[data-hskin-pick]');
      if (pickBtn) {
        event.preventDefault();
        event.stopPropagation();
        const val = pickBtn.getAttribute('data-hskin-pick') || '';
        if (val.startsWith('suite:')) {
          busRef.setModuleOverride(moduleId, { family: 'suite', variant: val.slice(6) });
        } else if (val === 'family:archive') {
          const prev = busRef.getEffective(moduleId);
          busRef.setModuleOverride(moduleId, {
            family: 'archive',
            variant: 'default',
            appearance: prev.family === 'archive' ? prev.appearance : 'auto',
          });
        } else if (val === 'family:mochi') {
          const prev = busRef.getEffective(moduleId);
          busRef.setModuleOverride(moduleId, {
            family: 'mochi',
            variant: prev.family === 'mochi' ? prev.variant : 'peach',
            appearance: prev.family === 'mochi' ? prev.appearance : 'auto',
          });
        }
        return { handled: true, openDrop: '', changed: true };
      }

      const varBtn = target.closest('[data-hskin-var]');
      if (varBtn) {
        event.preventDefault();
        event.stopPropagation();
        const v = varBtn.getAttribute('data-hskin-var') || 'peach';
        const prev = busRef.getEffective(moduleId);
        busRef.setModuleOverride(moduleId, {
          family: 'mochi',
          variant: v,
          appearance: prev.family === 'mochi' ? prev.appearance : 'auto',
        });
        return { handled: true, openDrop: '', changed: true };
      }

      const appBtn = target.closest('[data-hskin-app]');
      if (appBtn) {
        event.preventDefault();
        event.stopPropagation();
        const app = appBtn.getAttribute('data-hskin-app') || 'auto';
        const prev = busRef.getEffective(moduleId);
        busRef.setModuleOverride(moduleId, {
          family: prev.family,
          variant: prev.variant,
          appearance: app,
        });
        return { handled: true, openDrop: '', changed: true };
      }

      event.stopPropagation();
      return { handled: true, openDrop: '', changed: false };
    }

    return { renderModuleSkinPicker, handleSkinPickerClick };
  }

  // 页面里已有旧版本单例总线时，原地热升级 UI 渲染与交互函数，不丢失已有订阅者和状态
  if (existingBus) {
    const upgraded = makeSkinPickerApi(existingBus);
    existingBus.renderModuleSkinPicker = upgraded.renderModuleSkinPicker;
    existingBus.handleSkinPickerClick = upgraded.handleSkinPickerClick;
    existingBus.__version = BUS_VERSION;
    return;
  }

  const STATE_STORAGE_KEY = 'harness_studio_theme_state_v1';
  const LEGACY_PALETTE_KEY = 'harness_ui_palette_v1';
  const THEME_EVENT = 'harness:theme-change';
  const LEGACY_PALETTE_EVENT = 'harness:palette-change';

  let currentState = loadInitialState();
  let hostDarkOverride = null;
  let syncing = false;
  let globalPersister = null; // 由 harness-theme 客户端注入，用于写入 ~/.harness-studio/theme.json
  const modulePersisters = new Map(); // moduleId -> fn(actionPayload)
  const subscribers = new Set();

  function loadInitialState() {
    // 1. 优先读宿主/Sidecar 注入的初始 themeState（直接来自 theme.json）
    const bootCandidates = [
      root.__HARNESS_THEME_BOOT__ && root.__HARNESS_THEME_BOOT__.themeState,
      root.__HARNESS_STUDIO_BOOT__ && root.__HARNESS_STUDIO_BOOT__.themeState,
      root.__DAILY_SESSION_HUB_BOOT__ && root.__DAILY_SESSION_HUB_BOOT__.themeState,
      root.__ROLE_MANAGER_BOOT__ && root.__ROLE_MANAGER_BOOT__.themeState,
      root.__HARNESS_CONTROL_BOOT__ && root.__HARNESS_CONTROL_BOOT__.themeState,
      root.__TINY_INBOX_BOOT__ && root.__TINY_INBOX_BOOT__.themeState,
      root.__MIND_PACK_BOOT__ && root.__MIND_PACK_BOOT__.themeState,
      root.__PRAISE_ME_BOOT__ && root.__PRAISE_ME_BOOT__.themeState,
    ];
    for (const cand of bootCandidates) {
      if (cand && typeof cand === 'object' && cand.global) {
        return T.normalizeState(cand);
      }
    }
    // 2. 其次读 localStorage 缓存
    try {
      const raw = root.localStorage && root.localStorage.getItem(STATE_STORAGE_KEY);
      if (raw) return T.normalizeState(JSON.parse(raw));
    } catch {}
    // 3. 兜底兼容旧版 harness_ui_palette_v1
    const base = T.createDefaultState();
    try {
      const legacyPal = root.localStorage && root.localStorage.getItem(LEGACY_PALETTE_KEY);
      if (legacyPal) {
        base.global = T.normalizeSelection({ enabled: false, palette: legacyPal }, base.global);
      }
    } catch {}
    return base;
  }

  function persistLocal(state) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
        const legacyMode = state.global.family === 'suite'
          ? state.global.variant
          : (state.global.appearance === 'dark' ? 'night' : state.global.appearance === 'light' ? 'her' : 'auto');
        root.localStorage.setItem(LEGACY_PALETTE_KEY, legacyMode);
      }
    } catch {}
  }

  function detectHostDark() {
    const doc = root.document;
    if (doc) {
      const html = doc.documentElement;
      const body = doc.body;
      const isDarkEl = (el) => Boolean(el && (
        el.classList.contains('dark') ||
        el.classList.contains('dark-theme') ||
        el.classList.contains('theme-dark') ||
        el.classList.contains('vscode-dark') ||
        el.getAttribute('data-theme') === 'dark'
      ));
      const isLightEl = (el) => Boolean(el && (
        el.classList.contains('light') ||
        el.classList.contains('light-theme') ||
        el.classList.contains('theme-light') ||
        el.classList.contains('vscode-light') ||
        el.getAttribute('data-theme') === 'light'
      ));
      if (isDarkEl(body) || isDarkEl(html)) return true;
      if (isLightEl(body) || isLightEl(html)) return false;
    }
    if (typeof hostDarkOverride === 'boolean') return hostDarkOverride;
    return Boolean(root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function setHostDarkHint(isDark) {
    const next = Boolean(isDark);
    if (hostDarkOverride === next) return;
    hostDarkOverride = next;
    notifyAll('host-dark');
  }

  function getState() {
    return currentState;
  }

  function getEffective(moduleId) {
    return T.resolveEffective(currentState, moduleId || 'host', detectHostDark());
  }

  function isModuleOverridden(moduleId) {
    return Boolean(moduleId && currentState.overrides && currentState.overrides[moduleId]);
  }

  function notifyAll(reason, extraDetail) {
    const hostDark = detectHostDark();
    const detail = Object.assign({
      reason: reason || 'update',
      state: currentState,
      hostDark,
    }, extraDetail || {});

    for (const fn of Array.from(subscribers)) {
      try { fn(detail); } catch {}
    }

    if (!syncing && typeof root.dispatchEvent === 'function') {
      syncing = true;
      try {
        root.dispatchEvent(new root.CustomEvent(THEME_EVENT, { detail }));
        const hostEff = T.resolveEffective(currentState, 'host', hostDark);
        root.dispatchEvent(new root.CustomEvent(LEGACY_PALETTE_EVENT, {
          detail: {
            mode: currentState.global.family === 'suite' ? currentState.global.variant : hostEff.legacyPalette,
            palette: currentState.global.family === 'suite' ? currentState.global.variant : hostEff.legacyPalette,
            resolved: hostEff.legacyPalette,
            source: 'theme-bus',
          },
        }));
      } catch {} finally {
        syncing = false;
      }
    }
  }

  function ingestState(nextState, { reason = 'sync', force = false } = {}) {
    const clean = T.normalizeState(nextState);
    if (!force && clean.revision < currentState.revision && clean.updatedAt <= currentState.updatedAt) {
      return currentState;
    }
    const prevJson = JSON.stringify(currentState);
    const nextJson = JSON.stringify(clean);
    if (!force && prevJson === nextJson) return currentState;
    currentState = clean;
    persistLocal(currentState);
    notifyAll(reason);
    return currentState;
  }

  function sendPersist(actionPayload, moduleId) {
    if (typeof globalPersister === 'function') {
      try { globalPersister(actionPayload); return true; } catch {}
    }
    if (moduleId && modulePersisters.has(moduleId)) {
      try { modulePersisters.get(moduleId)(actionPayload); return true; } catch {}
    }
    for (const fn of modulePersisters.values()) {
      try { fn(actionPayload); return true; } catch {}
    }
    return false;
  }

  function registerGlobalPersister(fn) {
    globalPersister = typeof fn === 'function' ? fn : null;
  }

  function registerModulePersister(moduleId, fn) {
    if (!moduleId) return;
    if (typeof fn === 'function') modulePersisters.set(String(moduleId), fn);
    else modulePersisters.delete(String(moduleId));
  }

  function setGlobal(patch, opts = {}) {
    const src = patch && typeof patch === 'object' ? patch : {};
    const cur = currentState;
    const famChanged = src.family && String(src.family).toLowerCase() !== String(cur.global.family).toLowerCase();
    const varChanged = src.variant && String(src.variant).toLowerCase() !== String(cur.global.variant).toLowerCase();
    const merged = Object.assign({}, cur.global, src, {
      options: Object.assign({}, cur.global.options, src.options || {}),
    });
    if ((famChanged || varChanged) && !src.accent) merged.accent = '';
    if (typeof src.enabled !== 'boolean') merged.enabled = true;

    const nextGlobal = T.normalizeSelection(merged, cur.global);
    const clearOverrides = opts.clearOverrides !== undefined
      ? Boolean(opts.clearOverrides)
      : Boolean(src.family || src.variant || src.appearance || src.palette);

    currentState = {
      schemaVersion: T.SCHEMA_VERSION,
      revision: cur.revision + 1,
      updatedAt: new Date().toISOString(),
      updatedBy: String(opts.updatedBy || 'host'),
      global: nextGlobal,
      overrides: (clearOverrides && nextGlobal.enabled !== false) ? {} : Object.assign({}, cur.overrides),
    };
    persistLocal(currentState);
    if (opts.persist !== false) {
      sendPersist({
        scope: 'global',
        global: src,
        clearOverrides,
        updatedBy: currentState.updatedBy,
      });
    }
    notifyAll('global-change');
    return currentState;
  }

  function disableHost(opts = {}) {
    const cur = currentState;
    currentState = {
      schemaVersion: T.SCHEMA_VERSION,
      revision: cur.revision + 1,
      updatedAt: new Date().toISOString(),
      updatedBy: String(opts.updatedBy || 'host'),
      global: Object.assign({}, cur.global, { enabled: false }),
      overrides: Object.assign({}, cur.overrides),
    };
    persistLocal(currentState);
    if (opts.persist !== false) {
      sendPersist({ action: 'disable', updatedBy: currentState.updatedBy });
    }
    notifyAll('host-disable');
    return currentState;
  }

  function setModuleOverride(moduleId, selection, opts = {}) {
    const id = String(moduleId || '').trim();
    if (!id || id === 'host') return currentState;
    const cur = currentState;
    const nextOverrides = Object.assign({}, cur.overrides);
    const followGlobal = !selection || selection.followGlobal === true;

    if (followGlobal) {
      delete nextOverrides[id];
    } else {
      const prev = nextOverrides[id] || cur.global;
      const famChanged = selection.family && String(selection.family).toLowerCase() !== String(prev.family).toLowerCase();
      const varChanged = selection.variant && String(selection.variant).toLowerCase() !== String(prev.variant).toLowerCase();
      const merged = Object.assign({}, prev, selection, {
        options: Object.assign({}, prev.options || cur.global.options, selection.options || {}),
      });
      if ((famChanged || varChanged) && !selection.accent) merged.accent = '';
      const clean = T.normalizeSelection(merged, prev);
      delete clean.enabled;
      nextOverrides[id] = clean;
    }

    currentState = {
      schemaVersion: T.SCHEMA_VERSION,
      revision: cur.revision + 1,
      updatedAt: new Date().toISOString(),
      updatedBy: String(opts.updatedBy || id),
      global: cur.global,
      overrides: nextOverrides,
    };
    persistLocal(currentState);
    if (opts.persist !== false) {
      sendPersist({
        scope: 'module',
        moduleId: id,
        followGlobal,
        selection: followGlobal ? null : nextOverrides[id],
        updatedBy: id,
      }, id);
    }
    notifyAll('module-override', { moduleId: id });
    return currentState;
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    subscribers.add(fn);
    return () => { subscribers.delete(fn); };
  }

  /**
   * 将模块生效主题写入 DOM 节点（支持 Shadow DOM 壳体与独立网页端 html 节点）。
   */
  function applyToElements(elements, moduleId) {
    const eff = getEffective(moduleId);
    const list = (Array.isArray(elements) ? elements : [elements]).filter(Boolean);
    const derived = eff.accent ? T.deriveAccentPalette(eff.family, eff.accent) : null;
    const isDark = eff.mode === 'dark';

    for (const el of list) {
      el.setAttribute('data-palette', eff.legacyPalette);
      el.setAttribute('data-theme', eff.mode);
      el.setAttribute('data-theme-family', eff.family);
      el.setAttribute('data-theme-variant', eff.variant);
      el.setAttribute('data-theme-mode', eff.mode);
      if (eff.family === 'mochi') {
        el.setAttribute('data-theme-frost', (eff.options && eff.options.frost) || 'medium');
      } else {
        el.removeAttribute('data-theme-frost');
      }
      if (eff.options && eff.options.reduceMotion) {
        el.setAttribute('data-theme-motion', 'low');
      } else {
        el.removeAttribute('data-theme-motion');
      }

      if (el.style) {
        if (derived && eff.family === 'archive') {
          el.style.setProperty('--arch-acc', isDark ? derived.darkAccent : derived.lightAccent);
          el.style.setProperty('--arch-acc-ink', isDark ? derived.darkAccentInk : derived.lightAccentInk);
          el.style.setProperty('--arch-send-ink', isDark ? derived.darkSendInk : derived.lightSendInk);
          el.style.setProperty('--acc', isDark ? derived.darkAccent : derived.lightAccent);
        } else if (derived && eff.family === 'mochi') {
          el.style.setProperty('--m-acc', isDark ? derived.darkAccent : derived.lightAccent);
          el.style.setProperty('--m-acc2', isDark ? derived.darkAccent2 : derived.lightAccent2);
          el.style.setProperty('--m-deep', isDark ? derived.darkAccentInk : derived.lightAccentInk);
          el.style.setProperty('--m-on-ink', isDark ? derived.darkSendInk : derived.lightSendInk);
          el.style.setProperty('--m-acc-rgb', isDark ? derived.darkRgb : derived.rgb);
        } else {
          ['--arch-acc', '--arch-acc-ink', '--arch-send-ink', '--acc', '--m-acc', '--m-acc2', '--m-deep', '--m-on-ink', '--m-acc-rgb']
            .forEach((k) => el.style.removeProperty(k));
        }
      }
    }
    return eff;
  }

  /**
   * 独立网页端与本机 ~/.harness-studio/theme.json 双向实时同步。
   */
  function connectStandaloneSync(opts = {}) {
    const moduleId = String(opts.moduleId || '');
    const token = String(opts.token || '');
    const tokenHeader = String(opts.tokenHeader || '');
    const pollMs = Number(opts.pollMs) > 500 ? Number(opts.pollMs) : 2000;
    let timer = null;
    let closed = false;

    function buildUrl(pathStr) {
      const url = new URL(pathStr, root.location.origin);
      if (token) url.searchParams.set('token', token);
      return url.toString();
    }

    function buildHeaders(withJson) {
      const h = {};
      if (token && tokenHeader) h[tokenHeader] = token;
      if (withJson) h['Content-Type'] = 'application/json';
      return h;
    }

    async function pull() {
      if (closed) return;
      try {
        const res = await root.fetch(buildUrl('/api/theme'), { headers: buildHeaders(false), cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.ok && data.theme) {
          ingestState(data.theme, { reason: 'web-poll' });
        }
      } catch {}
    }

    async function push(payload) {
      try {
        const res = await root.fetch(buildUrl('/api/theme'), {
          method: 'POST',
          headers: buildHeaders(true),
          body: JSON.stringify(payload),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.ok && data.theme) {
          ingestState(data.theme, { reason: 'web-save', force: true });
        }
      } catch {}
    }

    registerModulePersister(moduleId || 'web', push);
    pull();
    timer = root.setInterval(() => {
      if (!root.document || !root.document.hidden) pull();
    }, pollMs);

    const onVis = () => { if (!root.document || !root.document.hidden) pull(); };
    if (root.document) root.document.addEventListener('visibilitychange', onVis);
    root.addEventListener('focus', pull);

    return {
      pull,
      destroy() {
        closed = true;
        if (timer) root.clearInterval(timer);
        if (root.document) root.document.removeEventListener('visibilitychange', onVis);
        root.removeEventListener('focus', pull);
        registerModulePersister(moduleId || 'web', null);
      },
    };
  }

  // 监听跨标签页 storage 同步与系统明暗变化
  if (typeof root.addEventListener === 'function') {
    root.addEventListener('storage', (ev) => {
      if (!ev) return;
      if (ev.key === STATE_STORAGE_KEY && ev.newValue) {
        try { ingestState(JSON.parse(ev.newValue), { reason: 'storage' }); } catch {}
      } else if (ev.key === LEGACY_PALETTE_KEY && ev.newValue) {
        if (currentState.global.family === 'suite') {
          setGlobal({ family: 'suite', variant: ev.newValue }, { persist: false, clearOverrides: false });
        }
      }
    });
  }

  if (root.matchMedia) {
    try {
      const mq = root.matchMedia('(prefers-color-scheme: dark)');
      if (mq && typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', () => notifyAll('media-change'));
      }
    } catch {}
  }

  // 监听 Antigravity 宿主明暗 class / data-theme 变化，实时广播给所有订阅插件
  if (root.document && typeof root.MutationObserver === 'function') {
    try {
      let lastHostDark = detectHostDark();
      const onHostAttrChange = () => {
        const nextDark = detectHostDark();
        if (nextDark !== lastHostDark) {
          lastHostDark = nextDark;
          notifyAll('host-theme-change');
        }
      };
      const hostObs = new root.MutationObserver(onHostAttrChange);
      if (root.document.documentElement) {
        hostObs.observe(root.document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
      }
      if (root.document.body) {
        hostObs.observe(root.document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
      }
    } catch {}
  }

  const bus = {
    __version: BUS_VERSION,
    STATE_STORAGE_KEY,
    LEGACY_PALETTE_KEY,
    THEME_EVENT,
    LEGACY_PALETTE_EVENT,
    getState,
    getEffective,
    isModuleOverridden,
    detectHostDark,
    setHostDarkHint,
    ingestState,
    setGlobal,
    disableHost,
    setModuleOverride,
    registerGlobalPersister,
    registerModulePersister,
    subscribe,
    applyToElements,
    connectStandaloneSync,
  };
  const pickerApi = makeSkinPickerApi(bus);
  bus.renderModuleSkinPicker = pickerApi.renderModuleSkinPicker;
  bus.handleSkinPickerClick = pickerApi.handleSkinPickerClick;

  root.HarnessThemeBus = bus;
})(typeof window !== 'undefined' ? window : globalThis);
})();

/* ===== [SECTION] client/src/bridge.js ===== */
;(function () {
/* Harness Studio for DeepSeek Harness — 统一前端运行时桥接层 (window.__DSH_HARNESS_STUDIO__)
   负责：
   - Host RPC（总控 + 7 模块代理）与 SSE 实时事件流
   - 原版 shared/design/*、shared/themes/* 与模块 ui/core.{css,js} 静态资产加载与缓存
   - DSH 原生能力桥接（openSession / startSession / isHostDark / isDark / 顶栏挂件槽）
   - 模块注册表与按 enabledModules 的热启停协调 */
(function (root) {
  'use strict';

  const PLUGIN_ID = 'dsh-harness-studio';
  const BASE_PATH = `/plugins/${PLUGIN_ID}`;
  const RPC_URL = `${BASE_PATH}/rpc`;
  const ASSETS_BASE = `${BASE_PATH}/assets`;
  const EVENTS_URL = `${BASE_PATH}/events`;

  const LONG_ACTION_TIMEOUTS = {
    role_avatar_gen: 150000,
    avatar_generate_draft: 150000,
    discovery_synthesize: 120000,
    repo_create: 120000,
    sessions_batch_auto_rename: 115000,
    harvest: 65000,
    xray_scan: 65000,
    insights_get: 65000,
    discovery_scan: 65000,
    runUpdate: 90000,
    perform_update: 90000,
  };

  const textCache = new Map();
  const textInflight = new Map();
  const executedScripts = new Set();
  const modulesRegistry = new Map(); // id -> adapter
  const runningModules = new Set();  // currently started module ids
  const moduleCounts = new Map();    // id -> latest counts payload
  const themeListeners = new Set();
  const eventListeners = new Map();  // eventName -> Set<fn>
  const sseListeners = new Set();    // fn({ type, ...data })

  let dshCtx = null;
  let dshReact = null;
  let studioState = {
    catalog: null,
    config: null,
    doctor: null,
    runtime: {},
    localVersion: null,
    theme: null,
  };
  let sharedCssCache = null;
  let sharedBundlePromise = null;
  let hostThemeObserver = null;
  let htmlThemeObserver = null;
  let mediaQuery = null;
  let mediaHandler = null;
  let unsubBus = null;
  let eventSource = null;
  let sseReconnectTimer = null;
  let sseStopped = false;
  let topbarSlotEl = null;
  let topbarStyleEl = null;
  let lastHostDark = null;

  function emitLocal(eventName, detail) {
    const set = eventListeners.get(eventName);
    if (!set) return;
    for (const fn of Array.from(set)) {
      try { fn(detail); } catch (err) { console.warn('[dsh-harness-studio] listener error:', eventName, err); }
    }
  }

  function on(eventName, fn) {
    if (typeof fn !== 'function') return () => {};
    if (!eventListeners.has(eventName)) eventListeners.set(eventName, new Set());
    eventListeners.get(eventName).add(fn);
    return () => { eventListeners.get(eventName)?.delete(fn); };
  }

  function subscribeEvents(cb) {
    if (typeof cb !== 'function') return () => {};
    sseListeners.add(cb);
    return () => { sseListeners.delete(cb); };
  }

  function emitSseEvent(type, data) {
    const evt = Object.assign({ type }, data && typeof data === 'object' ? data : { data });
    for (const fn of Array.from(sseListeners)) {
      try { fn(evt); } catch (err) { console.warn('[dsh-harness-studio] sse listener error:', type, err); }
    }
  }

  function normalizeAssetPath(relPath) {
    let clean = String(relPath || '').trim().replace(/^\/+/, '');
    // 兼容原版路径如 modules/<id>/plugin/ui/core.css -> modules/<id>/ui/core.css
    clean = clean.replace(/^modules\/([^/]+)\/plugin\/(ui|assets|src)\//, 'modules/$1/$2/');
    return clean;
  }

  function assetUrl(relPath) {
    const clean = normalizeAssetPath(relPath);
    if (!clean) return ASSETS_BASE;
    return `${ASSETS_BASE}/${clean}`;
  }

  async function postJson(url, body, timeoutMs = 45000) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body || {}),
        signal: ctrl ? ctrl.signal : undefined,
      });
      const text = await res.text();
      let parsed = null;
      try { parsed = text ? JSON.parse(text) : null; } catch {}
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          offline: res.status === 502 || res.status === 503 || res.status === 504,
          error: (parsed && parsed.error) || `HTTP ${res.status}`,
        };
      }
      if (parsed && typeof parsed === 'object') {
        if (parsed.ok === undefined) return { ok: true, ...parsed };
        return parsed;
      }
      return { ok: false, error: '服务端返回了非 JSON 响应' };
    } catch (err) {
      const aborted = err && (err.name === 'AbortError' || /abort/i.test(String(err.message || '')));
      return {
        ok: false,
        offline: !aborted,
        error: aborted ? '请求超时' : `网络请求失败：${err?.message || err}`,
      };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function studioRpc(action, payload = {}, opts = {}) {
    const timeoutMs = Number(opts.timeoutMs) || LONG_ACTION_TIMEOUTS[action] || 45000;
    return postJson(RPC_URL, { action, payload }, timeoutMs);
  }

  async function moduleRpc(moduleId, action, payload = {}, opts = {}) {
    const id = String(moduleId || '').trim();
    if (!id) return { ok: false, error: '缺少 moduleId' };
    const timeoutMs = Number(opts.timeoutMs) || LONG_ACTION_TIMEOUTS[action] || 45000;
    const url = `${BASE_PATH}/module/${encodeURIComponent(id)}/rpc`;
    return postJson(url, { action, payload }, timeoutMs);
  }

  async function fetchText(relPath, opts = {}) {
    const clean = normalizeAssetPath(relPath);
    if (!clean) return '';
    if (!opts.noCache && textCache.has(clean)) {
      return textCache.get(clean);
    }
    if (!opts.noCache && textInflight.has(clean)) {
      return textInflight.get(clean);
    }
    const p = (async () => {
      const res = await fetch(assetUrl(clean), {
        method: 'GET',
        credentials: 'same-origin',
        cache: opts.noCache ? 'no-store' : 'default',
      });
      if (!res.ok) {
        throw new Error(`加载资源失败 (${res.status}): ${clean}`);
      }
      const txt = await res.text();
      textCache.set(clean, txt);
      return txt;
    })().finally(() => {
      textInflight.delete(clean);
    });
    textInflight.set(clean, p);
    return p;
  }

  function getSharedCss() {
    if (sharedCssCache) return sharedCssCache;
    const bundled = root.__DSH_HARNESS_STUDIO_SHARED_CSS__;
    if (bundled && typeof bundled === 'object') {
      const designCss = String(bundled.designCss || '');
      const themeCss = String(bundled.themeCss || '');
      sharedCssCache = {
        designCss,
        themeCss,
        fullCss: [designCss, themeCss].filter(Boolean).join('\n\n'),
      };
      return sharedCssCache;
    }
    return { designCss: '', themeCss: '', fullCss: '' };
  }

  async function ensureSharedBundleFromHost() {
    if (sharedBundlePromise) return sharedBundlePromise;
    sharedBundlePromise = (async () => {
      try {
        const res = await fetch(`${ASSETS_BASE}/bundle/shared-ui.json`, {
          method: 'GET',
          credentials: 'same-origin',
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (!data || !data.ok) return null;
        const designCss = Array.isArray(data.designCssParts) ? data.designCssParts.join('\n\n') : '';
        const themeCss = Array.isArray(data.themeCssParts) ? data.themeCssParts.join('\n\n') : '';
        sharedCssCache = {
          designCss,
          themeCss,
          fullCss: [designCss, themeCss].filter(Boolean).join('\n\n'),
        };
        if (Array.isArray(data.jsParts) && !root.HarnessThemeBus) {
          for (let i = 0; i < data.jsParts.length; i++) {
            const key = `shared-bundle-js-${i}`;
            if (!executedScripts.has(key)) {
              evalGlobalScript(data.jsParts[i], key);
            }
          }
        }
        if (data.initialThemeState && root.HarnessThemeBus) {
          root.HarnessThemeBus.ingestState(data.initialThemeState, { reason: 'shared-bundle' });
        }
        return data;
      } catch (err) {
        console.warn('[dsh-harness-studio] 拉取 shared-ui.json 失败:', err);
        return null;
      }
    })();
    return sharedBundlePromise;
  }

  async function loadSharedCss() {
    const cur = getSharedCss();
    if (cur.designCss && cur.themeCss) return cur;
    await ensureSharedBundleFromHost();
    return getSharedCss();
  }

  async function loadSharedJs() {
    if (root.HIcons && root.HarnessUI && root.HarnessThemes && root.HarnessLayout && root.HarnessThemeBus) {
      return true;
    }
    await ensureSharedBundleFromHost();
    return Boolean(root.HarnessThemes && root.HarnessLayout && root.HarnessThemeBus);
  }

  function buildShadowCss(moduleCoreCss, extraCss) {
    const { designCss, themeCss } = getSharedCss();
    // 严格保持原版 cdp.cjs 级联顺序：shared/design -> module core.css -> shared/themes -> extraCss
    return [designCss, String(moduleCoreCss || ''), themeCss, String(extraCss || '')]
      .filter((part) => part && part.trim().length > 0)
      .join('\n\n');
  }

  function getBundledThemeCss(filename) {
    const map = root.__DSH_HARNESS_STUDIO_BUNDLED_THEMES__;
    if (!map || typeof map !== 'object') return '';
    return String(map[String(filename || '')] || '');
  }

  function evalGlobalScript(code, cacheKey) {
    const key = String(cacheKey || '');
    if (key && executedScripts.has(key)) return true;
    if (!code || !String(code).trim()) return false;
    try {
      const fn = new Function(String(code) + (key ? `\n//# sourceURL=dsh-harness-studio/${key}` : ''));
      fn.call(root);
      if (key) executedScripts.add(key);
      return true;
    } catch (err) {
      console.error(`[dsh-harness-studio] 执行脚本失败 (${key}):`, err);
      throw err;
    }
  }

  async function loadModuleAssets(moduleId, opts = {}) {
    const id = String(moduleId || '').trim();
    await loadSharedJs();
    await loadSharedCss();
    const cssPath = opts.cssPath || `modules/${id}/ui/core.css`;
    const jsPath = opts.jsPath || `modules/${id}/ui/core.js`;
    const [rawCss, rawJs] = await Promise.all([
      cssPath ? fetchText(cssPath).catch(() => '') : Promise.resolve(''),
      jsPath ? fetchText(jsPath).catch(() => '') : Promise.resolve(''),
    ]);
    let coreJsLoaded = false;
    if (rawJs) {
      coreJsLoaded = evalGlobalScript(rawJs, normalizeAssetPath(jsPath));
    }
    return {
      rawCss,
      css: buildShadowCss(rawCss, opts.extraCss || ''),
      coreJsLoaded,
    };
  }

  /* ───────── 暗色模式与宿主主题同步 ───────── */
  function isHostDark() {
    const doc = root.document;
    const body = doc && doc.body;
    const html = doc && doc.documentElement;
    if (body) {
      if (body.hasAttribute('data-ds-dark-theme')) return true;
      if (body.classList.contains('dark') || body.classList.contains('dark-theme') || body.classList.contains('theme-dark')) {
        return true;
      }
      if (body.getAttribute('data-theme') === 'dark') return true;
    }
    if (html) {
      if (html.classList.contains('dark') || html.getAttribute('data-theme') === 'dark') return true;
    }
    // DSH 宿主就绪时，浅色模式会移除 body[data-ds-dark-theme]
    if (doc && doc.querySelector('[data-slot="root"]')) {
      return false;
    }
    if (html && (html.classList.contains('light') || html.getAttribute('data-theme') === 'light')) {
      return false;
    }
    return Boolean(root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function isDark() {
    const body = root.document && root.document.body;
    const html = root.document && root.document.documentElement;
    if (body) {
      const tm = body.getAttribute('data-theme-mode') || (html && html.getAttribute('data-theme-mode'));
      if (tm === 'dark') return true;
      if (tm === 'light') return false;
      const sub = body.getAttribute('data-mochi-theme') || body.getAttribute('data-hos-theme');
      if (sub === 'dark') return true;
      if (sub === 'light') return false;
      if (body.getAttribute('data-palette') === 'night') return true;
    }
    if (root.HarnessThemeBus && typeof root.HarnessThemeBus.getEffective === 'function') {
      try {
        const eff = root.HarnessThemeBus.getEffective('host');
        if (eff && eff.mode) return eff.mode === 'dark';
      } catch {}
    }
    return isHostDark();
  }

  function notifyThemeSubscribers(reason) {
    const hostDark = isHostDark();
    if (root.HarnessThemeBus && typeof root.HarnessThemeBus.setHostDarkHint === 'function') {
      root.HarnessThemeBus.setHostDarkHint(hostDark);
    }
    const detail = {
      reason: reason || 'host',
      hostDark,
      dark: isDark(),
      effective: root.HarnessThemeBus?.getEffective ? root.HarnessThemeBus.getEffective('host') : null,
    };
    for (const fn of Array.from(themeListeners)) {
      try { fn(detail); } catch {}
    }
    for (const id of runningModules) {
      const mod = modulesRegistry.get(id);
      if (mod && typeof mod.onThemeChange === 'function') {
        try {
          const eff = root.HarnessThemeBus?.getEffective ? root.HarnessThemeBus.getEffective(id) : detail.effective;
          mod.onThemeChange(eff, detail);
        } catch {}
      }
    }
  }

  function startHostThemeWatch() {
    stopHostThemeWatch();
    lastHostDark = isHostDark();
    if (root.HarnessThemeBus && typeof root.HarnessThemeBus.setHostDarkHint === 'function') {
      root.HarnessThemeBus.setHostDarkHint(lastHostDark);
      unsubBus = root.HarnessThemeBus.subscribe((detail) => {
        for (const fn of Array.from(themeListeners)) {
          try {
            fn({
              reason: detail?.reason || 'bus',
              hostDark: isHostDark(),
              dark: isDark(),
              effective: root.HarnessThemeBus.getEffective('host'),
            });
          } catch {}
        }
        for (const id of runningModules) {
          const mod = modulesRegistry.get(id);
          if (mod && typeof mod.onThemeChange === 'function') {
            try { mod.onThemeChange(root.HarnessThemeBus.getEffective(id), detail); } catch {}
          }
        }
      });
    }

    const onAttrChange = () => {
      const next = isHostDark();
      if (next !== lastHostDark) {
        lastHostDark = next;
        notifyThemeSubscribers('host-attr');
      }
    };

    try {
      if (root.document?.body) {
        hostThemeObserver = new MutationObserver(onAttrChange);
        hostThemeObserver.observe(root.document.body, {
          attributes: true,
          attributeFilter: ['data-ds-dark-theme', 'class', 'data-theme', 'data-theme-mode', 'data-palette', 'data-mochi-theme', 'data-hos-theme'],
        });
      }
      if (root.document?.documentElement) {
        htmlThemeObserver = new MutationObserver(onAttrChange);
        htmlThemeObserver.observe(root.document.documentElement, {
          attributes: true,
          attributeFilter: ['class', 'data-theme', 'data-theme-mode'],
        });
      }
    } catch {}

    try {
      if (root.matchMedia) {
        mediaQuery = root.matchMedia('(prefers-color-scheme: dark)');
        mediaHandler = () => {
          const next = isHostDark();
          lastHostDark = next;
          notifyThemeSubscribers('media');
        };
        if (typeof mediaQuery.addEventListener === 'function') {
          mediaQuery.addEventListener('change', mediaHandler);
        }
      }
    } catch {}
  }

  function stopHostThemeWatch() {
    if (unsubBus) { try { unsubBus(); } catch {} unsubBus = null; }
    if (hostThemeObserver) { try { hostThemeObserver.disconnect(); } catch {} hostThemeObserver = null; }
    if (htmlThemeObserver) { try { htmlThemeObserver.disconnect(); } catch {} htmlThemeObserver = null; }
    if (mediaQuery && mediaHandler && typeof mediaQuery.removeEventListener === 'function') {
      try { mediaQuery.removeEventListener('change', mediaHandler); } catch {}
    }
    mediaQuery = null;
    mediaHandler = null;
  }

  function subscribeHostTheme(cb) {
    if (typeof cb !== 'function') return () => {};
    themeListeners.add(cb);
    return () => { themeListeners.delete(cb); };
  }

  /* ───────── DSH 原生会话与外链桥接 ───────── */
  function openSession(sessionId, opts = {}) {
    const id = String(sessionId || '').trim();
    if (!id) return false;
    if (opts.closePopovers !== false && studio.popovers) {
      studio.popovers.closeAll();
    }
    try {
      if (dshCtx?.uiWorkspace && typeof dshCtx.uiWorkspace.openSession === 'function') {
        dshCtx.uiWorkspace.openSession(id);
        if (dshCtx.layout && typeof dshCtx.layout.selectPanel === 'function') {
          dshCtx.layout.selectPanel('conversation');
        }
        return true;
      }
    } catch (err) {
      console.warn('[dsh-harness-studio] openSession 失败:', err);
    }
    return false;
  }

  function fillComposerFallback(promptText) {
    const text = String(promptText || '');
    if (!text) return false;
    const selectors = [
      '[data-slot="main.conversation"] [data-composer-input]',
      '[data-composer-card="true"] textarea',
      '[data-composer-card="true"] [contenteditable="true"]',
      'textarea',
      '[contenteditable="true"]',
    ];
    let target = null;
    for (const sel of selectors) {
      const list = Array.from(document.querySelectorAll(sel)).filter((el) => {
        if (el.closest && el.closest('[data-hs-popover-host="1"], #harness-studio-popover-host, #harness-studio-settings-pane-host')) return false;
        const r = el.getBoundingClientRect();
        return r.width >= 100 && r.height >= 18;
      });
      if (list.length) {
        list.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom);
        target = list[0];
        break;
      }
    }
    if (!target) return false;
    try {
      target.focus();
      if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') {
        const proto = target.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        const nextVal = target.value ? `${target.value}\n${text}` : text;
        if (setter) setter.call(target, nextVal);
        else target.value = nextVal;
        target.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        const prefix = target.textContent && target.textContent.trim() ? '\n' : '';
        document.execCommand('insertText', false, prefix + text);
      }
      return true;
    } catch {
      return false;
    }
  }

  function startSession(prompt, opts = {}) {
    const text = String(prompt ?? '');
    if (opts.closePopovers !== false && studio.popovers) {
      studio.popovers.closeAll();
    }
    try {
      if (dshCtx?.uiWorkspace && typeof dshCtx.uiWorkspace.startSession === 'function') {
        dshCtx.uiWorkspace.startSession(opts.workspaceId, {
          prompt: text,
          whenDraftExists: opts.whenDraftExists || 'append',
        });
        if (dshCtx.layout && typeof dshCtx.layout.selectPanel === 'function') {
          dshCtx.layout.selectPanel('conversation');
        }
        return true;
      }
    } catch (err) {
      console.warn('[dsh-harness-studio] uiWorkspace.startSession 失败，走输入框兜底:', err);
    }
    return fillComposerFallback(text);
  }

  function handleConversationActionResult(res, opts = {}) {
    if (!res || !res.ok) return false;
    if (res.conversation_id) {
      return openSession(res.conversation_id, opts);
    }
    if ((res.mode === 'dsh_draft' || res.mode === 'client_start') && res.prompt !== undefined) {
      return startSession(res.prompt, { ...opts, ...(res.meta || {}) });
    }
    return false;
  }

  function openExternal(url) {
    const u = String(url || '').trim();
    if (!u) return false;
    try {
      root.open(u, '_blank', 'noopener,noreferrer');
      return true;
    } catch {
      return false;
    }
  }

  /* ───────── DSH 顶栏挂件挂载槽（给 mind-pack / praise-me 共用） ───────── */
  function ensureTopbarSlotStyle() {
    if (topbarStyleEl && document.head?.contains(topbarStyleEl)) return;
    topbarStyleEl = document.createElement('style');
    topbarStyleEl.id = 'dsh-hs-topbar-slot-style';
    topbarStyleEl.textContent = [
      '#dsh-hs-topbar-widgets{position:fixed;top:8px;right:48px;z-index:2147482900;display:inline-flex;align-items:center;gap:6px;padding:3px 5px;border-radius:999px;background:var(--dsw-alias-bg-layer-1,rgba(255,255,255,.76));border:1px solid var(--dsw-alias-border-l1,rgba(27,29,34,.09));box-shadow:0 4px 14px -6px rgba(15,23,42,.18);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);pointer-events:auto;-webkit-app-region:no-drag;app-region:no-drag;transition:background-color .15s ease,border-color .15s ease;}',
      '#dsh-hs-topbar-widgets:empty{display:none;}',
      'body[data-ds-dark-theme] #dsh-hs-topbar-widgets,body[data-theme-mode="dark"] #dsh-hs-topbar-widgets,body[data-palette="night"] #dsh-hs-topbar-widgets{background:rgba(28,31,38,.78);border-color:rgba(255,255,255,.12);box-shadow:0 6px 18px -6px rgba(0,0,0,.45);}',
      'body[data-hos-chassis] #dsh-hs-topbar-widgets{top:34px;right:68px;border-radius:0;}',
      'body:has([data-sidebar-right-open="true"]) #dsh-hs-topbar-widgets{right:396px;}',
    ].join('\n');
    (document.head || document.documentElement).appendChild(topbarStyleEl);
  }

  function getTopbarWidgetSlot() {
    if (!document.body) return null;
    ensureTopbarSlotStyle();
    if (topbarSlotEl && document.body.contains(topbarSlotEl)) return topbarSlotEl;
    const old = document.getElementById('dsh-hs-topbar-widgets');
    if (old) old.remove();
    topbarSlotEl = document.createElement('div');
    topbarSlotEl.id = 'dsh-hs-topbar-widgets';
    topbarSlotEl.setAttribute('data-hs-topbar-widgets', '1');
    topbarSlotEl.setAttribute('aria-label', 'Harness Studio 顶栏挂件');
    document.body.appendChild(topbarSlotEl);
    return topbarSlotEl;
  }

  function removeTopbarWidgetSlot() {
    try { topbarSlotEl?.remove(); } catch {}
    topbarSlotEl = null;
    try { topbarStyleEl?.remove(); } catch {}
    topbarStyleEl = null;
  }

  /* ───────── SSE 实时同步（主题 / 计数 / 启停） ───────── */
  function connectEvents() {
    if (sseStopped || typeof EventSource !== 'function') return;
    disconnectEvents(false);
    try {
      const es = new EventSource(EVENTS_URL, { withCredentials: true });
      eventSource = es;

      const handleEvent = (name) => (ev) => {
        let data = null;
        try { data = ev.data ? JSON.parse(ev.data) : null; } catch {}
        if (!data) return;
        if (name === 'theme_changed' && data.theme && root.HarnessThemeBus) {
          root.HarnessThemeBus.ingestState(data.theme, { reason: 'sse' });
        } else if (name === 'counts' && data.moduleId) {
          moduleCounts.set(data.moduleId, data.counts || {});
          emitLocal('counts', data);
          if (studio.sidebar && typeof studio.sidebar.onCounts === 'function') {
            studio.sidebar.onCounts(data.moduleId, data.counts || {});
          }
        } else if (name === 'runtime_changed') {
          if (data.runtime) studioState.runtime = data.runtime;
          if (data.config) studioState.config = data.config;
          emitLocal('runtime_changed', data);
        } else if (name === 'progress') {
          emitLocal('progress', data);
        } else if (name === 'hello') {
          if (data.theme && root.HarnessThemeBus) {
            root.HarnessThemeBus.ingestState(data.theme, { reason: 'sse-hello' });
          }
          emitLocal('hello', data);
        }
        emitSseEvent(name, data);
      };

      ['hello', 'theme_changed', 'counts', 'runtime_changed', 'progress'].forEach((evName) => {
        es.addEventListener(evName, handleEvent(evName));
      });

      es.onerror = () => {
        if (eventSource === es) {
          try { es.close(); } catch {}
          eventSource = null;
        }
        if (!sseStopped && !sseReconnectTimer) {
          sseReconnectTimer = setTimeout(() => {
            sseReconnectTimer = null;
            if (!sseStopped) connectEvents();
          }, 4000);
        }
      };
    } catch {}
  }

  function disconnectEvents(permanent = true) {
    if (permanent) sseStopped = true;
    if (sseReconnectTimer) {
      clearTimeout(sseReconnectTimer);
      sseReconnectTimer = null;
    }
    if (eventSource) {
      try { eventSource.close(); } catch {}
      eventSource = null;
    }
  }

  /* ───────── 模块注册表与热启停 ───────── */
  function registerModule(id, adapter) {
    const modId = String(id || adapter?.id || '').trim();
    if (!modId || !adapter) return false;
    modulesRegistry.set(modId, Object.assign({ id: modId }, adapter));
    emitLocal('module_registered', { id: modId });
    return true;
  }

  function getModule(id) {
    return modulesRegistry.get(String(id || '')) || null;
  }

  function listRegisteredModules() {
    return Array.from(modulesRegistry.keys());
  }

  function buildModuleContext(modId) {
    return {
      moduleId: modId,
      studio,
      dshCtx,
      react: dshReact,
      config: studioState.config || {},
      themeState: root.HarnessThemeBus?.getState ? root.HarnessThemeBus.getState() : studioState.theme,
      rpc: (action, payload, opts) => moduleRpc(modId, action, payload, opts),
      getAnchorRect: () => (studio.sidebar ? studio.sidebar.getAnchorRect(modId) : null),
      setActive: (isOpen) => {
        if (studio.sidebar) studio.sidebar.setActive(modId, Boolean(isOpen));
      },
      setBadge: (count) => {
        if (studio.sidebar) studio.sidebar.setBadge(modId, count);
      },
      getCounts: () => moduleCounts.get(modId) || null,
    };
  }

  async function startModule(modId) {
    const mod = modulesRegistry.get(modId);
    if (!mod || runningModules.has(modId)) return false;
    runningModules.add(modId);
    try {
      if (typeof mod.start === 'function') {
        await mod.start(buildModuleContext(modId));
      }
      return true;
    } catch (err) {
      runningModules.delete(modId);
      console.error(`[dsh-harness-studio] 模块 ${modId} 启动失败:`, err);
      return false;
    }
  }

  function stopModule(modId) {
    const mod = modulesRegistry.get(modId);
    if (!runningModules.has(modId)) return;
    runningModules.delete(modId);
    try {
      if (mod && typeof mod.stop === 'function') mod.stop();
    } catch (err) {
      console.warn(`[dsh-harness-studio] 模块 ${modId} 停止异常:`, err);
    }
    if (studio.sidebar) studio.sidebar.setActive(modId, false);
  }

  const MODULE_BOOT_ORDER = [
    'harness-theme',
    'mind-pack',
    'praise-me',
    'role-manager',
    'daily-session-hub',
    'system-control',
    'tiny-inbox',
  ];

  async function reconcileModules(enabledModules) {
    const enabled = enabledModules || studioState.config?.enabledModules || {};
    const ordered = [
      ...MODULE_BOOT_ORDER.filter((id) => modulesRegistry.has(id)),
      ...Array.from(modulesRegistry.keys()).filter((id) => !MODULE_BOOT_ORDER.includes(id)),
    ];

    for (const id of Array.from(runningModules)) {
      if (!enabled[id]) stopModule(id);
    }

    if (studio.sidebar && typeof studio.sidebar.syncEnabled === 'function') {
      studio.sidebar.syncEnabled(enabled);
    }

    for (const id of ordered) {
      if (enabled[id]) {
        if (!runningModules.has(id)) {
          await startModule(id);
        } else {
          const mod = modulesRegistry.get(id);
          if (mod && typeof mod.onConfigChange === 'function') {
            try { mod.onConfigChange(studioState.config || {}); } catch {}
          }
        }
      }
    }
  }

  function stopAllModules() {
    for (const id of Array.from(runningModules).reverse()) {
      stopModule(id);
    }
  }

  async function refreshState(opts = {}) {
    const res = await studioRpc('getState');
    if (res && res.ok) {
      studioState.catalog = res.catalog || studioState.catalog;
      studioState.config = res.config || studioState.config;
      studioState.doctor = res.doctor || studioState.doctor;
      studioState.runtime = res.runtime || {};
      studioState.localVersion = res.localVersion || studioState.localVersion;
      if (res.theme) {
        studioState.theme = res.theme;
        if (root.HarnessThemeBus) {
          root.HarnessThemeBus.ingestState(res.theme, { reason: 'state-refresh' });
        }
      }
      if (opts.reconcile !== false) {
        await reconcileModules(studioState.config?.enabledModules);
      }
      emitLocal('state_updated', studioState);
    }
    return res;
  }

  function openStudioSettings(tab) {
    if (studio.settings && typeof studio.settings.openModal === 'function') {
      studio.settings.openModal(tab);
      return true;
    }
    return false;
  }

  function closeStudioSettings() {
    if (studio.settings && typeof studio.settings.closeAll === 'function') {
      studio.settings.closeAll();
    }
  }

  function attachDshContext(ctx, reactLib) {
    dshCtx = ctx || null;
    dshReact = reactLib || null;
    sseStopped = false;
    if (root.HarnessThemeBus && typeof root.HarnessThemeBus.registerGlobalPersister === 'function') {
      root.HarnessThemeBus.registerGlobalPersister((payload) => {
        studioRpc('themeUpdate', payload).then((res) => {
          if (res && res.ok && res.theme && root.HarnessThemeBus) {
            root.HarnessThemeBus.ingestState(res.theme, { reason: 'studio-rpc' });
          }
        });
      });
    }
    startHostThemeWatch();
    connectEvents();
  }

  function disposeBridge() {
    disconnectEvents(true);
    stopHostThemeWatch();
    stopAllModules();
    removeTopbarWidgetSlot();
    if (studio.popovers && typeof studio.popovers.destroyAll === 'function') {
      studio.popovers.destroyAll();
    }
    if (studio.sidebar && typeof studio.sidebar.stop === 'function') {
      studio.sidebar.stop();
    }
    if (studio.settings && typeof studio.settings.stop === 'function') {
      studio.settings.stop();
    }
    dshCtx = null;
    dshReact = null;
  }

  const studio = {
    version: '0.1.0',
    PLUGIN_ID,
    BASE_PATH,
    RPC_URL,
    ASSETS_BASE,
    EVENTS_URL,

    studioRpc,
    moduleRpc,
    assetUrl,
    normalizeAssetPath,
    fetchText,
    fetchAssetText: fetchText,
    getSharedCss,
    loadSharedCss,
    loadSharedJs,
    buildShadowCss,
    getBundledThemeCss,
    loadModuleAssets,
    evalGlobalScript,

    openSession,
    startSession,
    handleConversationActionResult,
    openExternal,
    isHostDark,
    isDark,
    subscribeHostTheme,
    getTopbarWidgetSlot,
    removeTopbarWidgetSlot,

    registerModule,
    getModule,
    listRegisteredModules,
    isModuleRunning: (id) => runningModules.has(id),
    getState: () => studioState,
    refreshState,
    reconcileModules,
    startModule,
    stopModule,
    stopAllModules,
    openStudioSettings,
    closeStudioSettings,

    on,
    emit: emitLocal,
    subscribeEvents,

    _attachDshContext: attachDshContext,
    _dispose: disposeBridge,
    _getDshCtx: () => dshCtx,
    _getReact: () => dshReact,

    popovers: null,
    sidebar: null,
    settings: null,
  };

  root.__DSH_HARNESS_STUDIO__ = studio;
})(typeof window !== 'undefined' ? window : globalThis);
})();

/* ===== [SECTION] client/src/popover-manager.js ===== */
;(function () {
/* Harness Studio for DeepSeek Harness — 统一 Shadow DOM 悬浮弹窗与窗口管理器
   提供两种模式：
   1) createHost(moduleId, opts)：轻托管模式，专门承接原版自带拖拽/缩放逻辑的 6 个模块 core.js，
      提供统一 Shadow DOM 宿主、z-index 多弹窗点击置顶栈、全局 ESC 按栈关闭、主题同步与卸载清理。
   2) createWindow(moduleId, opts)：标准浮窗模式，自带可拖拽标题栏、八方向/右下角缩放、
      HarnessLayout 几何适配与 localStorage 位置尺寸记忆、视口边界防溢出。 */
(function (root) {
  'use strict';

  const studio = root.__DSH_HARNESS_STUDIO__;
  if (!studio) return;

  const GEOM_STORAGE_PREFIX = 'dsh_hs_popover_geom_v1:';
  const Z_BASE_PANEL = 2147483000;
  const Z_BASE_WIDGET = 2147483030;
  const Z_MAX = 2147483540;

  let topZ = Z_BASE_PANEL;
  const hosts = new Map();     // moduleId -> entry
  const openStack = [];        // moduleId[]，栈顶为最近聚焦弹窗
  let globalListenersBound = false;

  function loadGeom(moduleId) {
    try {
      const raw = root.localStorage?.getItem(GEOM_STORAGE_PREFIX + moduleId);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return obj && typeof obj === 'object' ? obj : null;
    } catch {
      return null;
    }
  }

  function saveGeom(moduleId, geom) {
    try {
      if (!geom) {
        root.localStorage?.removeItem(GEOM_STORAGE_PREFIX + moduleId);
        return;
      }
      root.localStorage?.setItem(GEOM_STORAGE_PREFIX + moduleId, JSON.stringify(geom));
    } catch {}
  }

  function pushToStack(moduleId) {
    const idx = openStack.indexOf(moduleId);
    if (idx >= 0) openStack.splice(idx, 1);
    openStack.push(moduleId);
  }

  function removeFromStack(moduleId) {
    const idx = openStack.indexOf(moduleId);
    if (idx >= 0) openStack.splice(idx, 1);
  }

  function bringToFront(moduleId) {
    const entry = hosts.get(moduleId);
    if (!entry || !entry.host) return topZ;
    const minBase = entry.layer === 'widget' ? Z_BASE_WIDGET : Z_BASE_PANEL;
    topZ = Math.min(Z_MAX, Math.max(topZ + 1, minBase));
    entry.host.style.zIndex = String(topZ);
    // 兼容原版 core.css 内写死固定 z-index 的 .pop / .panel / .mp-pop 等内部壳层
    try {
      entry.shadow?.host?.style?.setProperty('--z-panel', String(topZ));
      entry.shadow?.host?.style?.setProperty('--z-pack', String(topZ));
      entry.shadow?.host?.style?.setProperty('--z-bear', String(topZ));
    } catch {}
    pushToStack(moduleId);
    return topZ;
  }

  function onGlobalKeyDown(e) {
    if (e.key !== 'Escape') return;
    // 若总控中心模态弹窗正打开，让它先处理 ESC
    if (studio.settings && typeof studio.settings.isModalOpen === 'function' && studio.settings.isModalOpen()) {
      studio.settings.closeModal();
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    // 从 z-index 栈顶向下找第一个打开的弹窗响应 ESC
    for (let i = openStack.length - 1; i >= 0; i--) {
      const id = openStack[i];
      const entry = hosts.get(id);
      if (!entry) continue;
      if (typeof entry.onEscape === 'function') {
        const handled = entry.onEscape(e);
        if (handled === 'passthrough') {
          return;
        }
        if (handled !== false) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
      }
      const mod = studio.getModule(id);
      if (mod && typeof mod.isOpen === 'function' && mod.isOpen() && typeof mod.close === 'function') {
        mod.close();
        removeFromStack(id);
        e.preventDefault();
        e.stopPropagation();
        return;
      }
    }
  }

  function ensureGlobalListeners() {
    if (globalListenersBound) return;
    globalListenersBound = true;
    root.addEventListener('keydown', onGlobalKeyDown, true);
  }

  function removeGlobalListeners() {
    if (!globalListenersBound) return;
    globalListenersBound = false;
    root.removeEventListener('keydown', onGlobalKeyDown, true);
  }

  /**
   * 轻托管 Shadow DOM 宿主容器（专供原版 core.js 1:1 挂载）
   */
  function createHost(moduleId, opts = {}) {
    const id = String(moduleId || '').trim();
    if (!id) throw new Error('createHost 需要 moduleId');
    ensureGlobalListeners();

    const existing = hosts.get(id);
    if (existing) existing.destroy();

    const domId = opts.id || `dsh-hs-host-${id}`;
    const stale = document.getElementById(domId);
    if (stale) stale.remove();

    const layer = opts.layer || 'panel';
    const host = document.createElement('div');
    host.id = domId;
    host.setAttribute('data-hs-popover-host', '1');
    host.setAttribute('data-hs-module', id);
    const baseZ = Number(opts.zBase) || (layer === 'widget' ? Z_BASE_WIDGET : Z_BASE_PANEL);
    // 遵循 macOS Electron 顶栏拖动区铁律：宿主容器使用 0x0 零尺寸锚点，绝不用 inset:0 铺满视口，
    // 避免 pointer-events:none 的全屏层吞掉标题栏 -webkit-app-region:drag 的拖拽与双击放大缩小。
    host.style.cssText = opts.hostCssText || `position:fixed;top:0;left:0;width:0;height:0;overflow:visible;z-index:${baseZ};pointer-events:none;`;
    document.body.appendChild(host);

    const shadow = host.attachShadow({ mode: 'open' });
    const styleEl = document.createElement('style');
    styleEl.textContent = String(opts.css || '');
    shadow.appendChild(styleEl);

    const mount = document.createElement('div');
    mount.setAttribute('data-hs-mount', id);
    shadow.appendChild(mount);

    const onPointerDown = () => bringToFront(id);
    shadow.addEventListener('pointerdown', onPointerDown, true);

    const entry = {
      id,
      layer,
      host,
      shadow,
      mount,
      styleEl,
      onEscape: typeof opts.onEscape === 'function' ? opts.onEscape : null,
      setCss(nextCss) {
        styleEl.textContent = String(nextCss || '');
      },
      bringToFront: () => bringToFront(id),
      markOpen: () => bringToFront(id),
      markClosed: () => removeFromStack(id),
      destroy() {
        removeFromStack(id);
        try { shadow.removeEventListener('pointerdown', onPointerDown, true); } catch {}
        try { host.remove(); } catch {}
        if (hosts.get(id) === entry) hosts.delete(id);
      },
    };

    hosts.set(id, entry);
    return entry;
  }

  /**
   * 标准可拖拽/缩放 Shadow DOM 弹窗窗口（当模块不自带窗口壳时使用）
   */
  function createWindow(moduleId, opts = {}) {
    const id = String(moduleId || '').trim();
    const layout = root.HarnessLayout;
    const extraCss = [
      '.dsh-win{position:fixed;pointer-events:auto;display:flex;flex-direction:column;overflow:hidden;border-radius:var(--r-shell,22px);box-shadow:var(--sh-shell);}',
      '.dsh-win[hidden]{display:none !important;}',
      '.dsh-win__bar{cursor:grab;user-select:none;}',
      '.dsh-win__bar:active{cursor:grabbing;}',
      '.dsh-win__resize{position:absolute;z-index:12;}',
      '.dsh-win__resize--e{top:10px;right:0;bottom:14px;width:6px;cursor:ew-resize;}',
      '.dsh-win__resize--s{left:10px;right:14px;bottom:0;height:6px;cursor:ns-resize;}',
      '.dsh-win__resize--w{top:10px;left:0;bottom:14px;width:6px;cursor:ew-resize;}',
      '.dsh-win__resize--se{right:0;bottom:0;width:14px;height:14px;cursor:nwse-resize;}',
    ].join('\n');

    const hostEntry = createHost(id, {
      id: opts.id,
      layer: opts.layer || 'panel',
      css: studio.buildShadowCss(opts.css || '', extraCss),
      onEscape: () => {
        if (!isOpen) return false;
        close();
        return true;
      },
    });

    const win = document.createElement('section');
    win.className = 'h-root h-glass h-glass--shell h-panel dsh-win';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', opts.title || id);
    win.hidden = true;

    const bodyMount = document.createElement('div');
    bodyMount.style.cssText = 'display:contents;';
    win.appendChild(bodyMount);

    ['e', 's', 'w', 'se'].forEach((dir) => {
      const handle = document.createElement('div');
      handle.className = `dsh-win__resize dsh-win__resize--${dir}`;
      handle.setAttribute('data-resize-dir', dir);
      win.appendChild(handle);
    });

    const grip = document.createElement('div');
    grip.className = 'h-panel__grip';
    grip.setAttribute('data-resize-dir', 'se');
    win.appendChild(grip);

    hostEntry.mount.appendChild(win);

    let isOpen = false;
    let savedGeom = loadGeom(id) || {};
    let dragState = null;

    function applyGeometry() {
      const geom = layout && typeof layout.resolvePanelGeom === 'function'
        ? layout.resolvePanelGeom(id, {
            saved: savedGeom,
            defaultW: opts.defaultW || 680,
            defaultH: opts.defaultH || 620,
            minW: opts.minW || 420,
            minH: opts.minH || 340,
            autoHeight: Boolean(opts.autoHeight),
            getAnchorRect: opts.getAnchorRect,
          })
        : {
            left: Math.max(12, Math.min(savedGeom.x ?? 260, root.innerWidth - (savedGeom.w || 680) - 12)),
            top: Math.max(12, Math.min(savedGeom.y ?? 24, root.innerHeight - 360)),
            w: savedGeom.w || opts.defaultW || 680,
            h: savedGeom.h || opts.defaultH || 620,
            autoHeight: false,
            maxH: root.innerHeight - 36,
          };
      if (layout && typeof layout.applyAdaptiveGeom === 'function') {
        layout.applyAdaptiveGeom(win, geom);
      } else {
        win.style.left = `${geom.left}px`;
        win.style.top = `${geom.top}px`;
        win.style.width = `${geom.w}px`;
        win.style.height = `${geom.h}px`;
      }
    }

    function syncTheme() {
      if (root.HarnessThemeBus && typeof root.HarnessThemeBus.applyToElements === 'function') {
        root.HarnessThemeBus.applyToElements(win, id);
      }
    }

    function onWinPointerDown(e) {
      bringToFront(id);
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      const resizeEl = target.closest('[data-resize-dir]');
      if (resizeEl) {
        const dir = resizeEl.getAttribute('data-resize-dir') || 'se';
        const r = win.getBoundingClientRect();
        dragState = {
          mode: 'resize',
          dir,
          startX: e.clientX,
          startY: e.clientY,
          left: r.left,
          top: r.top,
          w: r.width,
          h: r.height,
        };
        e.preventDefault();
        return;
      }

      const bar = target.closest('.dsh-win__bar, .h-panel__bar');
      if (bar && !target.closest('button, a, input, textarea, [role="button"]')) {
        const r = win.getBoundingClientRect();
        dragState = {
          mode: 'move',
          startX: e.clientX,
          startY: e.clientY,
          left: r.left,
          top: r.top,
          w: r.width,
          h: r.height,
        };
        e.preventDefault();
      }
    }

    function onWindowPointerMove(e) {
      if (!dragState) return;
      const vw = root.innerWidth || 1280;
      const vh = root.innerHeight || 800;
      const pad = 12;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      if (dragState.mode === 'move') {
        const nx = Math.max(pad, Math.min(vw - dragState.w - pad, Math.round(dragState.left + dx)));
        const ny = Math.max(pad, Math.min(vh - 60, Math.round(dragState.top + dy)));
        win.style.left = `${nx}px`;
        win.style.top = `${ny}px`;
        savedGeom = { ...savedGeom, x: nx, y: ny, userDragged: true };
      } else {
        const minW = opts.minW || 420;
        const minH = opts.minH || 340;
        let nl = dragState.left;
        let nw = dragState.w;
        let nh = dragState.h;
        if (dragState.dir.includes('e')) {
          nw = Math.max(minW, Math.min(vw - nl - pad, Math.round(dragState.w + dx)));
        }
        if (dragState.dir.includes('w')) {
          const maxShift = dragState.w - minW;
          const shift = Math.max(pad - dragState.left, Math.min(maxShift, Math.round(dx)));
          nl = dragState.left + shift;
          nw = dragState.w - shift;
        }
        if (dragState.dir.includes('s')) {
          nh = Math.max(minH, Math.min(vh - dragState.top - pad, Math.round(dragState.h + dy)));
        }
        win.removeAttribute('data-auto-height');
        win.style.left = `${nl}px`;
        win.style.width = `${nw}px`;
        win.style.height = `${nh}px`;
        savedGeom = { ...savedGeom, x: nl, y: dragState.top, w: nw, h: nh, manualH: true };
      }
    }

    function onWindowPointerUp() {
      if (!dragState) return;
      dragState = null;
      saveGeom(id, savedGeom);
    }

    function onWindowResize() {
      if (isOpen) applyGeometry();
    }

    win.addEventListener('pointerdown', onWinPointerDown);
    root.addEventListener('pointermove', onWindowPointerMove);
    root.addEventListener('pointerup', onWindowPointerUp);
    root.addEventListener('resize', onWindowResize);

    const unsubTheme = studio.subscribeHostTheme(() => syncTheme());

    function open() {
      if (isOpen) {
        bringToFront(id);
        return;
      }
      isOpen = true;
      win.hidden = false;
      syncTheme();
      applyGeometry();
      bringToFront(id);
      if (typeof opts.onOpenChange === 'function') opts.onOpenChange(true);
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      win.hidden = true;
      removeFromStack(id);
      if (typeof opts.onOpenChange === 'function') opts.onOpenChange(false);
    }

    function toggle() {
      if (isOpen) close();
      else open();
    }

    function destroy() {
      unsubTheme();
      win.removeEventListener('pointerdown', onWinPointerDown);
      root.removeEventListener('pointermove', onWindowPointerMove);
      root.removeEventListener('pointerup', onWindowPointerUp);
      root.removeEventListener('resize', onWindowResize);
      hostEntry.destroy();
    }

    return {
      host: hostEntry.host,
      shadow: hostEntry.shadow,
      windowEl: win,
      mount: bodyMount,
      open,
      close,
      toggle,
      isOpen: () => isOpen,
      bringToFront: () => bringToFront(id),
      syncTheme,
      applyGeometry,
      destroy,
    };
  }

  function closeAll(exceptId) {
    for (const id of Array.from(openStack)) {
      if (exceptId && id === exceptId) continue;
      const mod = studio.getModule(id);
      if (mod && typeof mod.isOpen === 'function' && mod.isOpen() && typeof mod.close === 'function') {
        try { mod.close(); } catch {}
      }
      removeFromStack(id);
    }
  }

  function destroyAll() {
    for (const entry of Array.from(hosts.values())) {
      try { entry.destroy(); } catch {}
    }
    hosts.clear();
    openStack.length = 0;
    removeGlobalListeners();
  }

  studio.popovers = {
    createHost,
    createWindow,
    bringToFront,
    closeAll,
    destroyAll,
    loadGeom,
    saveGeom,
    getHost: (id) => hosts.get(id) || null,
    getOpenIds: () => Array.from(openStack),
  };
})(typeof window !== 'undefined' ? window : globalThis);
})();

/* ===== [SECTION] client/src/sidebar-rail.js ===== */
;(function () {
/* Harness Studio for DeepSeek Harness — 左侧栏分组入口注入器
   在 DSH 左侧栏精准挂载 Harness Studio 分组：
   - 4 个核心模块独立入口（角色管理 / 任务管理 / 系统中控 / 团队通讯）+ 徽标计数 + 激活态 + 右键快捷跳总控
   - 总控中心「Harness Studio」入口
   - 跟随 enabledModules 热启停实时增删，兼容 DSH 侧栏展开/折叠态，绝不引起 DOM 死循环 */
(function (root) {
  'use strict';

  const studio = root.__DSH_HARNESS_STUDIO__;
  if (!studio) return;

  const STYLE_ID = 'dsh-hs-sidebar-style';
  const GROUP_ID = 'dsh-hs-sidebar-group';

  const SIDEBAR_MODULES = [
    {
      id: 'role-manager',
      label: '角色管理',
      testId: 'sidebar-nav-item-role-manager',
      icon: '<svg class="hs-sb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9.5" cy="8" r="3.5"/><path d="M3.5 19.5c0-3.2 2.7-5.3 6-5.3s6 2.1 6 5.3"/><path d="M16 5.4a3.1 3.1 0 0 1 0 5.2"/><path d="M17.8 14.6c1.9.6 3.2 2.2 3.2 4.9"/></svg>',
    },
    {
      id: 'daily-session-hub',
      label: '任务管理',
      testId: 'sidebar-nav-item-daily-session-hub',
      icon: '<svg class="hs-sb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/><path d="M13 10h4"/><path d="M13 14h3.2"/></svg>',
    },
    {
      id: 'system-control',
      label: '系统中控',
      testId: 'sidebar-nav-item-system-control',
      icon: '<svg class="hs-sb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 3.9a2 2 0 0 1 2 0l6 3.4a2 2 0 0 1 1 1.7v6a2 2 0 0 1-1 1.7l-6 3.4a2 2 0 0 1-2 0l-6-3.4a2 2 0 0 1-1-1.7V9a2 2 0 0 1 1-1.7l6-3.4z"/><circle cx="12" cy="12" r="3"/></svg>',
    },
    {
      id: 'tiny-inbox',
      label: '团队通讯',
      testId: 'sidebar-nav-item-tiny-inbox',
      icon: '<svg class="hs-sb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5a7.5 7.5 0 0 1-7.5 7.5c-1.35 0-2.63-.35-3.74-.96L4 19.5l1.36-4.1A7.46 7.46 0 0 1 4.5 11.5a7.5 7.5 0 1 1 16 0z"/><path d="M9.2 11.5h.01M12.5 11.5h.01M15.8 11.5h.01" stroke-width="2.2"/></svg>',
    },
  ];

  const STUDIO_ICON = '<svg class="hs-sb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><circle cx="12" cy="12" r="3"/></svg>';
  const GEAR_ICON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

  let started = false;
  let disposed = false;
  let groupEl = null;
  let observer = null;
  let ensureTimer = null;
  let scanTimer = null;

  let enabledMap = {
    'role-manager': true,
    'daily-session-hub': true,
    'system-control': true,
    'tiny-inbox': false,
  };
  const activeMap = new Map();
  const badgeMap = new Map();
  const btnMap = new Map(); // moduleId | 'studio' -> button element

  function C(name) {
    return `:is([class$="_${name}"],[class*="_${name} "],[class^="_${name}_"],[class*=" _${name}_"])`;
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      `#${GROUP_ID}{display:flex;flex-direction:column;gap:2px;margin:8px 0 4px;padding:8px 0 2px;border-top:1px solid var(--dsw-alias-border-l1,rgba(128,128,136,.14));box-sizing:border-box;width:100%;min-width:0;flex:none;grid-column:1 / -1;}`,
      `#${GROUP_ID} .hs-sb-head{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:0 6px 4px;font-size:11px;font-weight:500;letter-spacing:.03em;color:var(--dsw-alias-label-tertiary,rgba(110,115,128,.82));user-select:none;}`,
      `#${GROUP_ID} .hs-sb-gear{appearance:none;border:0;background:transparent;color:inherit;width:20px;height:20px;padding:0;border-radius:5px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;opacity:.72;transition:opacity .12s ease,background-color .12s ease,color .12s ease;}`,
      `#${GROUP_ID} .hs-sb-gear:hover{opacity:1;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,136,.12));color:var(--dsw-alias-label-primary,inherit);}`,
      `#${GROUP_ID} .hs-sb-list{display:flex;flex-direction:column;gap:2px;width:100%;}`,
      `#${GROUP_ID} .hs-sb-btn{position:relative;display:flex;align-items:center;gap:8px;width:100%;height:32px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,inherit);font:inherit;font-size:13.5px;font-weight:400;line-height:20px;text-align:left;cursor:pointer;outline:none;box-sizing:border-box;transition:background-color .12s ease,color .12s ease;}`,
      `#${GROUP_ID} .hs-sb-btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,136,.11));color:var(--dsw-alias-label-primary,inherit);}`,
      `#${GROUP_ID} .hs-sb-btn[data-active="true"]{background:var(--dsw-alias-interactive-bg-active,rgba(128,128,136,.16));color:var(--dsw-alias-label-primary,inherit);font-weight:500;}`,
      `#${GROUP_ID} .hs-sb-btn:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4b6bfb));outline-offset:-1px;}`,
      `#${GROUP_ID} .hs-sb-btn[hidden]{display:none !important;}`,
      `#${GROUP_ID} .hs-sb-ico{width:16px;height:16px;flex:none;opacity:.86;}`,
      `#${GROUP_ID} .hs-sb-btn[data-active="true"] .hs-sb-ico{opacity:1;}`,
      `#${GROUP_ID} .hs-sb-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}`,
      `#${GROUP_ID} .hs-sb-badge{margin-left:auto;min-width:17px;height:17px;padding:0 5px;border-radius:999px;background:#D9463E;color:#fff;font-size:10.5px;font-weight:600;line-height:17px;text-align:center;font-variant-numeric:tabular-nums;flex:none;}`,
      `#${GROUP_ID} .hs-sb-badge[data-tone="muted"]{background:var(--dsw-alias-bg-layer-2,rgba(128,128,136,.18));color:var(--dsw-alias-label-secondary,inherit);}`,
      `#${GROUP_ID} .hs-sb-badge[hidden]{display:none !important;}`,
      `#${GROUP_ID} .hs-sb-btn--studio{margin-top:2px;color:var(--dsw-alias-label-tertiary,rgba(110,115,128,.86));font-size:12.5px;height:30px;}`,
      `#${GROUP_ID} .hs-sb-btn--studio:hover{color:var(--dsw-alias-label-primary,inherit);}`,
      // 侧栏折叠窄栏适配
      `#${GROUP_ID}[data-collapsed="1"]{padding:6px 4px 4px;align-items:center;}`,
      `#${GROUP_ID}[data-collapsed="1"] .hs-sb-head{display:none;}`,
      `#${GROUP_ID}[data-collapsed="1"] .hs-sb-list{align-items:center;}`,
      `#${GROUP_ID}[data-collapsed="1"] .hs-sb-btn{width:34px;height:34px;padding:0;justify-content:center;}`,
      `#${GROUP_ID}[data-collapsed="1"] .hs-sb-label{display:none;}`,
      `#${GROUP_ID}[data-collapsed="1"] .hs-sb-badge{position:absolute;top:1px;right:1px;min-width:14px;height:14px;padding:0 3px;font-size:9.5px;line-height:14px;}`,
      `[data-slot="sidebar"]:has([data-collapsed="true"]) #${GROUP_ID} .hs-sb-head{display:none;}`,
      `[data-slot="sidebar"]:has([data-collapsed="true"]) #${GROUP_ID} .hs-sb-label{display:none;}`,
      `[data-slot="sidebar"]:has([data-collapsed="true"]) #${GROUP_ID} .hs-sb-btn{width:34px;height:34px;padding:0;justify-content:center;}`,
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function isSafeVerticalParent(el) {
    if (!el || el === document.body || el === document.documentElement) return false;
    try {
      const st = root.getComputedStyle ? root.getComputedStyle(el) : null;
      if (st && (st.display === 'grid' || st.display === 'inline-grid')) return false;
      if (st && (st.display === 'flex' || st.display === 'inline-flex') && st.flexDirection === 'row') return false;
    } catch {}
    return true;
  }

  function findSidebarMountTarget() {
    const sidebar = document.querySelector('[data-slot="sidebar"]');
    if (!sidebar) return null;

    // 1. 优先挂载到 nav._panelList 内部末尾（DSH 0.3.0-rc.2 为垂直 flex 容器，天然与「插件 / 自动化任务 / 更多」左对齐，避开外层 scrollArea 的 CSS Grid）
    const panelList = sidebar.querySelector(`nav${C('panelList')}`) || sidebar.querySelector(C('panelList'));
    if (panelList && isSafeVerticalParent(panelList)) {
      return { parent: panelList };
    }

    const panelSlot = sidebar.querySelector('[data-slot="sidebar.panellist"]');
    if (panelSlot) {
      const slotNav = panelSlot.closest('nav') || panelSlot.parentElement;
      if (slotNav && sidebar.contains(slotNav) && isSafeVerticalParent(slotNav)) {
        return { parent: slotNav };
      }
    }

    // 2. 次选：插在 newSessionRow 之后（须确认父容器不是 CSS Grid）
    const newSessionRow = sidebar.querySelector(C('newSessionRow')) || sidebar.querySelector(C('newSession'));
    if (newSessionRow && newSessionRow.parentElement && sidebar.contains(newSessionRow.parentElement) && isSafeVerticalParent(newSessionRow.parentElement)) {
      return { parent: newSessionRow.parentElement, afterEl: newSessionRow };
    }

    // 3. 兜底：插在 regionArea 顶部或 sidebar root 内（避开 grid）
    const regionArea = sidebar.querySelector(C('regionArea'));
    if (regionArea && isSafeVerticalParent(regionArea)) {
      return { parent: regionArea, beforeEl: regionArea.firstElementChild || null };
    }

    const rootInner = sidebar.querySelector(C('root')) || sidebar;
    const foot = rootInner.querySelector(C('footArea'));
    if (foot && foot.parentElement === rootInner) {
      return { parent: rootInner, beforeEl: foot };
    }
    return { parent: rootInner };
  }

  function buildButton(item) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hs-sb-btn';
    btn.setAttribute('data-testid', item.testId);
    btn.setAttribute('data-hs-nav-id', item.id);
    btn.setAttribute('aria-label', item.label);
    btn.title = `${item.label}（右键打开 Harness Studio 总控）`;
    btn.setAttribute('data-active', activeMap.get(item.id) ? 'true' : 'false');
    btn.hidden = !enabledMap[item.id];
    btn.innerHTML = `${item.icon}<span class="hs-sb-label">${item.label}</span><span class="hs-sb-badge" data-tone="${item.id === 'tiny-inbox' ? 'alert' : 'muted'}" hidden></span>`;

    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const mod = studio.getModule(item.id);
      if (!mod) {
        studio.openStudioSettings('modules');
        return;
      }
      if (!studio.isModuleRunning(item.id)) {
        await studio.startModule(item.id);
      }
      if (typeof mod.toggle === 'function') {
        mod.toggle();
      } else if (typeof mod.open === 'function') {
        mod.open();
      }
      if (studio.popovers) studio.popovers.bringToFront(item.id);
    });

    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      studio.openStudioSettings('modules');
    });

    btnMap.set(item.id, btn);
    renderBadgeOnButton(item.id);
    return btn;
  }

  function buildGroupElement() {
    btnMap.clear();
    const wrap = document.createElement('div');
    wrap.id = GROUP_ID;
    wrap.setAttribute('data-hs-sidebar-group', '1');
    wrap.setAttribute('aria-label', 'Harness Studio 导航');

    const head = document.createElement('div');
    head.className = 'hs-sb-head';
    head.innerHTML = '<span>HARNESS STUDIO</span>';
    const gearBtn = document.createElement('button');
    gearBtn.type = 'button';
    gearBtn.className = 'hs-sb-gear';
    gearBtn.title = '打开 Harness Studio 总控中心';
    gearBtn.setAttribute('aria-label', '打开 Harness Studio 总控中心');
    gearBtn.innerHTML = GEAR_ICON;
    gearBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      studio.openStudioSettings('modules');
    });
    head.appendChild(gearBtn);
    wrap.appendChild(head);

    const list = document.createElement('div');
    list.className = 'hs-sb-list';
    for (const item of SIDEBAR_MODULES) {
      list.appendChild(buildButton(item));
    }

    const studioBtn = document.createElement('button');
    studioBtn.type = 'button';
    studioBtn.className = 'hs-sb-btn hs-sb-btn--studio';
    studioBtn.setAttribute('data-testid', 'sidebar-nav-item-harness-studio');
    studioBtn.setAttribute('data-hs-nav-id', 'harness-studio');
    studioBtn.setAttribute('aria-label', 'Harness Studio');
    studioBtn.title = '打开 Harness Studio 总控与设置中心';
    studioBtn.innerHTML = `${STUDIO_ICON}<span class="hs-sb-label">Harness Studio</span>`;
    studioBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      studio.openStudioSettings('modules');
    });
    btnMap.set('studio', studioBtn);
    list.appendChild(studioBtn);

    wrap.appendChild(list);
    return wrap;
  }

  function syncCollapsedAttr() {
    if (!groupEl || !groupEl.isConnected) return;
    const sidebar = document.querySelector('[data-slot="sidebar"]');
    const col = document.querySelector(`[data-slot="root"] ${C('sidebarCol')}`) || sidebar;
    const rect = col ? col.getBoundingClientRect() : null;
    const isNarrow = Boolean(
      (sidebar && sidebar.querySelector('[data-collapsed="true"]')) ||
      (rect && rect.width > 0 && rect.width < 110)
    );
    if (isNarrow) groupEl.setAttribute('data-collapsed', '1');
    else groupEl.removeAttribute('data-collapsed');
  }

  function renderBadgeOnButton(moduleId) {
    const btn = btnMap.get(moduleId);
    if (!btn) return;
    const badge = btn.querySelector('.hs-sb-badge');
    if (!badge) return;
    const n = Number(badgeMap.get(moduleId) || 0);
    if (n > 0) {
      badge.textContent = n > 99 ? '99+' : String(n);
      badge.hidden = false;
    } else {
      badge.textContent = '';
      badge.hidden = true;
    }
  }

  function ensureMounted() {
    if (disposed) return;
    ensureStyle();
    const target = findSidebarMountTarget();
    if (!target || !target.parent) return;

    // 已经稳定挂载在正确的父容器内，只更新折叠态即可，绝不反复搬运引发 DOM 死循环
    if (groupEl && groupEl.isConnected && groupEl.parentElement === target.parent) {
      syncCollapsedAttr();
      return;
    }

    const stale = document.getElementById(GROUP_ID);
    if (stale && stale !== groupEl) stale.remove();

    if (!groupEl) {
      groupEl = buildGroupElement();
    }

    if (target.afterEl && target.afterEl.parentElement === target.parent) {
      target.afterEl.insertAdjacentElement('afterend', groupEl);
    } else if (target.beforeEl && target.beforeEl.parentElement === target.parent) {
      target.parent.insertBefore(groupEl, target.beforeEl);
    } else {
      target.parent.appendChild(groupEl);
    }
    syncCollapsedAttr();
  }

  function scheduleEnsure() {
    if (disposed || ensureTimer) return;
    ensureTimer = setTimeout(() => {
      ensureTimer = null;
      ensureMounted();
    }, 150);
  }

  function syncEnabled(nextEnabled) {
    if (nextEnabled && typeof nextEnabled === 'object') {
      enabledMap = { ...enabledMap, ...nextEnabled };
    }
    for (const item of SIDEBAR_MODULES) {
      const btn = btnMap.get(item.id);
      if (btn) btn.hidden = !enabledMap[item.id];
    }
    ensureMounted();
  }

  function setActive(moduleId, isOpen) {
    activeMap.set(moduleId, Boolean(isOpen));
    const btn = btnMap.get(moduleId);
    if (btn) btn.setAttribute('data-active', isOpen ? 'true' : 'false');
  }

  function setBadge(moduleId, count) {
    const n = Number(count || 0);
    badgeMap.set(moduleId, Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
    renderBadgeOnButton(moduleId);
  }

  function onCounts(moduleId, counts) {
    if (!counts || typeof counts !== 'object') return;
    if (moduleId === 'tiny-inbox') {
      setBadge('tiny-inbox', Number(counts.unread || 0));
    }
  }

  function getAnchorRect(moduleId) {
    const btn = btnMap.get(moduleId) || btnMap.get('studio');
    if (btn && btn.isConnected) {
      const r = btn.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return r;
    }
    const sidebar = document.querySelector(`[data-slot="root"] ${C('sidebarCol')}`) || document.querySelector('[data-slot="sidebar"]');
    if (sidebar) {
      const r = sidebar.getBoundingClientRect();
      if (r.right > 0) return r;
    }
    return null;
  }

  function start() {
    if (started) return;
    started = true;
    disposed = false;
    ensureMounted();
    scanTimer = setInterval(() => {
      if (!disposed) ensureMounted();
    }, 1500);
    try {
      observer = new MutationObserver((records) => {
        if (disposed) return;
        // 忽略我们自己分组内部的微调，防止触发自激循环
        const onlySelf = records.every((r) => groupEl && (r.target === groupEl || groupEl.contains(r.target)));
        if (onlySelf) return;
        scheduleEnsure();
      });
      if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
      }
    } catch {}
  }

  function stop() {
    disposed = true;
    started = false;
    if (ensureTimer) { clearTimeout(ensureTimer); ensureTimer = null; }
    if (scanTimer) { clearInterval(scanTimer); scanTimer = null; }
    if (observer) { try { observer.disconnect(); } catch {} observer = null; }
    try { groupEl?.remove(); } catch {}
    groupEl = null;
    btnMap.clear();
    try { document.getElementById(STYLE_ID)?.remove(); } catch {}
  }

  studio.sidebar = {
    start,
    stop,
    syncEnabled,
    setActive,
    setBadge,
    onCounts,
    getAnchorRect,
    ensureMounted,
  };
})(typeof window !== 'undefined' ? window : globalThis);
})();

/* ===== [SECTION] client/src/studio-settings.js ===== */
;(function () {
/* Harness Studio for DeepSeek Harness — 总控引导与设置中心
   1:1 像素级复刻原版 plugin/src/client.js：
   - 完整保留 4 个 Tab（模块卡片 / 外观与侧栏 / 工作区与模型 / 体检与反馈）与全部按钮/交互逻辑
   - 支持双挂载形态：
     1) DSH 设置页原生 settings.section 嵌入渲染（无需手扫 dialog，原生零抖动）
     2) 独立模态弹窗（点击侧栏 Harness Studio 入口、模块内「设置 ↗」、或首次引导弹出）
   - 同步暴露 window.__harnessStudio = { open, close, stop } 兼容 theme-bus「设置 ↗」 */
(function (root) {
  'use strict';

  const studio = root.__DSH_HARNESS_STUDIO__;
  if (!studio) return;

  const MODAL_HOST_ID = 'harness-studio-popover-host';

  const MODULE_ICONS = {
    'role-manager': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    'daily-session-hub': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9h8"/><path d="M8 13h6"/><path d="M8 17h4"/></svg>',
    'system-control': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 20 6.5 20 17.5 12 22 4 17.5 4 6.5 12 2"/><circle cx="12" cy="12" r="3"/></svg>',
    'tiny-inbox': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    'mind-pack': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9a2 2 0 0 1 2-2z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/><path d="M9 13h6"/></svg>',
    'praise-me': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
    'harness-theme': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.75 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.96-4.49-9-10-9z"/></svg>',
  };

  let disposed = false;
  let modalHost = null;
  let modalShadow = null;
  let embeddedShadow = null;
  let modalOpen = false;
  let activeTab = 'modules'; // 'modules' | 'appearance' | 'workspace' | 'doctor'
  let unsubTheme = null;
  let unsubState = null;
  let unsubRuntime = null;
  let toastTimer = null;

  const state = {
    catalog: null,
    config: null,
    doctor: null,
    runtime: {},
    localVersion: null,
    updateInfo: null,
    feedbackCategory: '体验建议',
    feedbackSummary: '',
    feedbackExportPath: '',
    draftEnabled: {},
    dirty: false,
    themeAdvOpen: false,
    busy: false,
    toast: '',
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    state.toast = msg;
    renderAll();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (state.toast === msg) {
        state.toast = '';
        renderAll();
      }
    }, 3000);
  }

  function syncFromStudioState(s) {
    if (!s) return;
    if (s.catalog) state.catalog = s.catalog;
    if (s.config) {
      state.config = s.config;
      if (!state.dirty) {
        state.draftEnabled = { ...(s.config.enabledModules || {}) };
      }
    }
    if (s.doctor) state.doctor = s.doctor;
    if (s.runtime) state.runtime = s.runtime;
    if (s.localVersion) state.localVersion = s.localVersion;
  }

  async function refreshState() {
    state.busy = true;
    renderAll();
    const res = await studio.refreshState({ reconcile: false });
    state.busy = false;
    if (res && res.ok) {
      syncFromStudioState(studio.getState());
    } else if (res && res.error) {
      showToast(res.error);
    }
    renderAll();
  }

  async function applyModules() {
    state.busy = true;
    renderAll();
    const res = await studio.studioRpc('applyConfig', {
      enabledModules: state.draftEnabled,
      onboardingCompleted: true,
    });
    state.busy = false;
    if (res && res.ok) {
      state.config = res.config;
      state.runtime = res.runtime || {};
      state.draftEnabled = { ...(res.config?.enabledModules || {}) };
      state.dirty = false;
      await studio.reconcileModules(state.config?.enabledModules);
      const shouldAutoClose = modalOpen;
      showToast(shouldAutoClose ? '已应用模块勾选，正在进入工作台' : '已应用模块勾选，后台热同步生效中');
      if (shouldAutoClose) {
        setTimeout(() => {
          if (!disposed && modalOpen) setModalOpen(false);
        }, 700);
      }
    } else {
      showToast(res?.error || '保存失败');
    }
    renderAll();
  }

  async function runDoctorNow() {
    state.busy = true;
    renderAll();
    const res = await studio.studioRpc('runDoctor');
    state.busy = false;
    if (res && res.ok) {
      state.doctor = res.doctor;
      showToast(`环境体检完成：${res.doctor?.score ?? '--'}/100`);
    } else {
      showToast(res?.error || '体检失败');
    }
    renderAll();
  }

  async function saveWorkspaceAndInit(initFiles, rootEl) {
    const ws = rootEl?.getElementById('hs-ws-input')?.value?.trim() || '';
    const userName = rootEl?.getElementById('hs-user-input')?.value?.trim() || '你';
    const assistantName = rootEl?.getElementById('hs-asst-input')?.value?.trim() || '助手';
    const renameModel = rootEl?.getElementById('hs-rename-model-input')?.value?.trim() ?? '';
    state.busy = true;
    renderAll();
    const res = await studio.studioRpc(initFiles ? 'initWorkspace' : 'saveIdentity', {
      workspaceDir: ws,
      userName,
      assistantName,
      renameModel,
    });
    state.busy = false;
    if (res && res.ok) {
      if (res.doctor) state.doctor = res.doctor;
      if (res.config) state.config = res.config;
      showToast(initFiles ? `工作区已初始化（新建 ${res.createdCount ?? 0} 个文件）` : '配置已保存');
      await refreshState();
    } else {
      showToast(res?.error || '操作失败');
    }
    renderAll();
  }

  async function copyDiagnostic() {
    const res = await studio.studioRpc('exportDiagnostic');
    if (!res || !res.ok) {
      showToast(res?.error || '导出失败');
      return;
    }
    try {
      await navigator.clipboard.writeText(res.markdown || '');
      showToast('已复制脱敏诊断报告，可直接粘贴到 GitHub Issue 或群聊');
    } catch {
      showToast('请通过 CLI 运行 harness-studio diagnostic 复制');
    }
  }

  async function checkUpdateNow() {
    state.busy = true;
    renderAll();
    const res = await studio.studioRpc('checkUpdate');
    state.busy = false;
    state.updateInfo = res || null;
    if (res && res.ok) {
      showToast(res.hasUpdate ? `发现 ${res.behind} 个新提交（${res.localSha} -> ${res.remoteSha}）` : `已是最新版（v${res.version} @ ${res.localSha}）`);
    } else {
      showToast(res?.error || '检查更新失败');
    }
    renderAll();
  }

  async function runUpdateNow() {
    state.busy = true;
    renderAll();
    const res = await studio.studioRpc('runUpdate');
    state.busy = false;
    state.updateInfo = res || null;
    if (res && res.ok) {
      if (res.localSha) {
        state.localVersion = { ...(state.localVersion || {}), version: res.version, localSha: res.localSha };
      }
      showToast(res.impact?.reloadHint || res.message || '更新完成');
    } else {
      showToast(res?.error || '更新失败');
    }
    renderAll();
  }

  async function copyUpdateCmd() {
    try {
      await navigator.clipboard.writeText('harness-studio update');
      showToast('已复制命令：harness-studio update');
    } catch {
      showToast('请在终端运行：harness-studio update');
    }
  }

  async function handleFeedbackAction(saveFile, rootEl) {
    const summary = rootEl?.getElementById('hs-fb-summary')?.value?.trim() || state.feedbackSummary || '';
    const category = state.feedbackCategory || '体验建议';
    state.feedbackSummary = summary;
    state.busy = true;
    renderAll();
    const res = await studio.studioRpc('exportFeedback', {
      category,
      summary,
      saveFile: Boolean(saveFile),
    });
    state.busy = false;
    if (!res || !res.ok) {
      showToast(res?.error || '生成反馈包失败');
      renderAll();
      return;
    }
    if (saveFile) {
      state.feedbackExportPath = res.displayPath || res.filePath || '';
      showToast(`已导出反馈文件：${state.feedbackExportPath}（可直接发飞书/微信群）`);
    } else {
      try {
        await navigator.clipboard.writeText(res.markdown || '');
        showToast('已复制完整脱敏反馈包，可直接发群里或粘贴提交');
      } catch {
        showToast('请运行 harness-studio feedback 导出本地文件');
      }
    }
    renderAll();
  }

  function renderModulesTab() {
    const modules = state.catalog?.modules || [];
    const conflicts = state.doctor?.conflicts || [];
    const conflictMap = new Map(conflicts.map((c) => [c.moduleId, c]));

    const cards = modules.map((m) => {
      const checked = Boolean(state.draftEnabled[m.id]);
      const rt = state.runtime?.[m.id];
      const conflict = conflictMap.get(m.id);
      const isRunning = Boolean(rt?.running || rt?.backendAlive || rt?.sidecarAlive || (m.id === 'harness-theme' && studio.isModuleRunning('harness-theme')));
      const statusText = conflict ? '已装旧版' : isRunning ? '运行中' : checked ? '待同步' : '未启用';
      const statusClass = conflict ? 'badge-warn' : isRunning ? 'badge-ok' : 'badge-muted';
      const triggerText = Array.isArray(m.triggers) && m.triggers.length > 0 ? m.triggers[0] : '';
      const iconSvg = MODULE_ICONS[m.id] || MODULE_ICONS['system-control'];
      return `
        <div class="mod-card ${checked ? 'is-on' : ''}">
          <div class="mod-head">
            <div class="mod-title-row">
              <span class="mod-icon">${iconSvg}</span>
              <div class="mod-title-block">
                <div class="mod-name-line">
                  <span class="mod-name">${esc(m.name)}</span>
                  ${m.badge ? `<span class="mod-role-tag">${esc(m.badge)}</span>` : ''}
                </div>
              </div>
            </div>
            <label class="switch">
              <input type="checkbox" data-toggle="${esc(m.id)}" ${checked ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <p class="mod-desc">${esc(m.tagline || m.description || '')}</p>
          <div class="mod-foot">
            <span class="badge ${statusClass}"><span class="dot"></span>${esc(statusText)}</span>
            ${triggerText ? `<span class="wake-chip">${esc(triggerText)}</span>` : ''}
          </div>
        </div>
      `;
    }).join('');

    const enabledCount = Object.values(state.draftEnabled).filter(Boolean).length;
    return `
      <div class="sec-head">
        <div>
          <h3>模块卡片选装</h3>
          <p class="sub">按需勾选启停 7 大模块，应用后由后台统一热同步，零多余进程。</p>
        </div>
        <div class="btn-row">
          <button class="btn btn-ghost" data-preset="recommended">推荐默认</button>
          <button class="btn btn-ghost" data-preset="all">全部开启</button>
        </div>
      </div>
      <div class="mod-grid">${cards}</div>
      <div class="action-bar">
        <span class="muted">已选 <b>${enabledCount}</b> / ${modules.length} 个模块${state.dirty ? ' · 有未保存变更' : ''}</span>
        <button class="btn btn-primary" id="hs-apply-btn" ${state.busy ? 'disabled' : ''}>
          ${state.busy ? '同步中...' : '应用勾选并热生效'}
        </button>
      </div>
    `;
  }

  function getThemeApi() {
    if (root.__harnessTheme && typeof root.__harnessTheme.getSettings === 'function') {
      return root.__harnessTheme;
    }
    const Bus = root.HarnessThemeBus;
    if (!Bus) return null;
    // 即使 harness-theme 尚未启用，也提供基于 HarnessThemeBus 的只读/可写回退
    return {
      getSettings() {
        const st = Bus.getState();
        return {
          ...(st?.global || {}),
          overrides: st?.overrides || {},
        };
      },
      setGlobalTheme(patch, opts) {
        Bus.setGlobal(patch, opts);
      },
      disableHostTheme() {
        Bus.disableHost();
      },
      clearAllOverrides() {
        const st = Bus.getState();
        for (const k of Object.keys(st?.overrides || {})) {
          Bus.setModuleOverride(k, null);
        }
      },
      getSidebarItems: () => [],
    };
  }

  function renderAppearanceTab() {
    const themeApi = getThemeApi();
    const tCfg = themeApi?.getSettings ? themeApi.getSettings() : null;
    const navItems = themeApi?.getSidebarItems ? themeApi.getSidebarItems() : [];
    const mochiVariants = [
      { id: 'cloud', label: '云朵', dot: '#318eff', bg: 'linear-gradient(135deg,#eaf4ff,#d9ecff)' },
      { id: 'peach', label: '白桃', dot: '#ff7e6b', bg: 'linear-gradient(135deg,#fff0ec,#ffe2db)' },
      { id: 'sesame', label: '芝麻', dot: '#222226', bg: 'linear-gradient(135deg,#f3f3f5,#e5e5ea)' },
      { id: 'candy', label: '糖果', dot: '#7364ff', bg: 'linear-gradient(135deg,#f0edff,#ffeaf5)' },
    ];
    const appModes = [
      { id: 'auto', label: '自动' },
      { id: 'light', label: '浅色' },
      { id: 'dark', label: '深色' },
    ];
    const frostModes = [
      { id: 'soft', label: '轻雾' },
      { id: 'medium', label: '标准' },
      { id: 'deep', label: '浓磨砂' },
    ];
    const seasonalModes = [
      { id: 'color', label: '原色' },
      { id: 'mono', label: '单色' },
      { id: 'off', label: '屏蔽' },
    ];

    const overrideKeys = tCfg && tCfg.overrides ? Object.keys(tCfg.overrides) : [];
    const family = tCfg?.family || 'suite';
    const variant = tCfg?.variant || 'spring';
    const opts = tCfg?.options || {};

    const activeCardId = !tCfg?.enabled
      ? ''
      : family === 'archive'
        ? 'family:archive'
        : family === 'mochi'
          ? 'family:mochi'
          : `suite:${variant}`;

    const themeCards = [
      {
        id: 'suite:auto',
        name: '跟随系统',
        sub: '自动素白 / 暗夜',
        preview: 'background:linear-gradient(135deg,#f8f9fb 0 50%,#1c1f26 50% 100%);',
        bar: 'background:linear-gradient(90deg,#1b1d22 0 50%,#f2f3f6 50% 100%);',
      },
      {
        id: 'suite:her',
        name: '素白',
        sub: '清爽浅灰白',
        preview: 'background:linear-gradient(180deg,#ffffff,#f3f4f7);',
        bar: 'background:#1b1d22;',
      },
      {
        id: 'suite:spring',
        name: '春带彩',
        sub: '紫黄翠淡彩光',
        preview: 'background:radial-gradient(circle at 20% 20%,rgba(196,178,255,.55),transparent 58%),radial-gradient(circle at 82% 80%,rgba(126,230,196,.48),transparent 55%),#faf9fc;',
        bar: 'background:linear-gradient(90deg,#9b7df7,#e8c668,#59c9a5);',
      },
      {
        id: 'suite:night',
        name: '暗夜',
        sub: '深炭柔和暗色',
        preview: 'background:linear-gradient(180deg,#1f222a,#15171c);',
        bar: 'background:#d6dae4;',
      },
      {
        id: 'family:archive',
        name: '档案',
        sub: '克制线条与信号色',
        preview: 'background:linear-gradient(180deg,#f7f7f5,#ecece8);',
        bar: `background:${esc(family === 'archive' && tCfg?.accent ? tCfg.accent : '#ff6b00')};`,
      },
      {
        id: 'family:mochi',
        name: '麻薯',
        sub: '四色通透毛玻璃',
        preview: (() => {
          const hit = mochiVariants.find((m) => m.id === (family === 'mochi' ? variant : 'peach'));
          return `background:${hit ? hit.bg : 'linear-gradient(135deg,#fff0ec,#e6f0ff)'};`;
        })(),
        bar: `background:${esc(family === 'mochi' && tCfg?.accent ? tCfg.accent : '#ff7e6b')};`,
      },
    ];

    let subToolbar = '';
    let advSection = '';
    if (tCfg && tCfg.enabled && (family === 'archive' || family === 'mochi')) {
      const mochiPickHtml = family === 'mochi' ? `
        <div class="theme-sub-group">
          <span class="theme-sub-lbl">配色</span>
          <div class="theme-vchips">
            ${mochiVariants.map((m) => `
              <button type="button" class="theme-vchip ${variant === m.id ? 'active' : ''}" data-theme-mochi-var="${m.id}">
                <span class="theme-vdot" style="background:${m.dot}"></span>${m.label}
              </button>
            `).join('')}
          </div>
        </div>
      ` : '';

      subToolbar = `
        <div class="theme-sub-bar">
          ${mochiPickHtml}
          <div class="theme-sub-group">
            <span class="theme-sub-lbl">明暗</span>
            <div class="seg-group">
              ${appModes.map((m) => `
                <button type="button" class="seg-btn ${tCfg.appearance === m.id ? 'active' : ''}" data-theme-app="${m.id}">${m.label}</button>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      const presetAccents = family === 'archive'
        ? ['#ff6b00', '#e52521', '#1d63b8', '#09090b']
        : ['#318eff', '#ff7e6b', '#222226', '#7364ff'];
      const curAcc = (tCfg.accent || presetAccents[0]).toLowerCase();

      const extraStyleRow = family === 'archive' ? `
        <div class="setting-row">
          <div class="setting-label">
            <b>四角定位标</b>
            <small>在空会话主页展示定位角标与底栏追踪器。</small>
          </div>
          <label class="switch">
            <input type="checkbox" data-theme-opt="chassis" ${opts.chassis !== false ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>
      ` : `
        <div class="setting-row">
          <div class="setting-label">
            <b>毛玻璃厚度</b>
            <small>调节侧栏、输入框与模块浮窗的磨砂层次。</small>
          </div>
          <div class="seg-group">
            ${frostModes.map((m) => `
              <button type="button" class="seg-btn ${(opts.frost || 'medium') === m.id ? 'active' : ''}" data-theme-frost="${m.id}">${m.label}</button>
            `).join('')}
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-label">
            <b>主页小麻薯伴侣</b>
            <small>在空会话主页显示随配色变化的小麻薯。</small>
          </div>
          <label class="switch">
            <input type="checkbox" data-theme-opt="companion" ${opts.companion !== false ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>
      `;

      advSection = `
        <div class="theme-adv">
          <button type="button" class="theme-adv-toggle" id="hs-theme-adv-toggle" aria-expanded="${state.themeAdvOpen ? 'true' : 'false'}">
            <span>外观微调</span>
            <span class="theme-adv-hint">强调色${family === 'mochi' ? ' · 磨砂 · 小麻薯' : ' · 角标'} · 动效</span>
            <span class="theme-adv-arrow">${state.themeAdvOpen ? '▾' : '▸'}</span>
          </button>
          ${state.themeAdvOpen ? `
            <div class="theme-adv-body">
              <div class="setting-row">
                <div class="setting-label">
                  <b>强调色</b>
                  <small>选预设色点或自定义色值。</small>
                </div>
                <div class="btn-row">
                  ${presetAccents.map((hex) => `
                    <button type="button" class="theme-sw ${curAcc === hex ? 'active' : ''}" data-theme-accent-preset="${hex}" style="background:${hex}" title="${hex}" aria-label="强调色 ${hex}"></button>
                  `).join('')}
                  <input type="color" id="hs-theme-accent-color" value="${esc(curAcc)}" style="width:24px;height:24px;padding:0;border:1px solid var(--line-2);border-radius:6px;background:transparent;cursor:pointer;" />
                  <input type="text" id="hs-theme-accent-hex" class="field-input" value="${esc(curAcc.toUpperCase())}" maxlength="7" style="width:76px;height:24px;padding:2px 6px;font-size:11.5px;border:1px solid var(--line-2);border-radius:6px;background:var(--input-bg);color:var(--ink);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;" />
                  <button type="button" class="btn btn-ghost" id="hs-theme-accent-reset" style="padding:3px 8px;font-size:11.5px;">重置</button>
                </div>
              </div>
              ${extraStyleRow}
              <div class="setting-row">
                <div class="setting-label">
                  <b>季节特效</b>
                  <small>控制节日积雪与霜花层的显示方式。</small>
                </div>
                <div class="seg-group">
                  ${seasonalModes.map((m) => `
                    <button type="button" class="seg-btn ${(opts.seasonal || 'color') === m.id ? 'active' : ''}" data-theme-seasonal="${m.id}">${m.label}</button>
                  `).join('')}
                </div>
              </div>
              <div class="setting-row">
                <div class="setting-label">
                  <b>减弱动效</b>
                  <small>降低弹簧回弹与流光过渡强度。</small>
                </div>
                <label class="switch">
                  <input type="checkbox" data-theme-opt="reduceMotion" ${opts.reduceMotion ? 'checked' : ''} />
                  <span class="slider"></span>
                </label>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    const themeSection = tCfg ? `
      <div class="setting-group">
        <div class="setting-row" style="padding-bottom:${tCfg.enabled ? '12px' : '0'};">
          <div class="setting-label">
            <b>启用统一主题</b>
            <small>同步联动主界面、全部 6 个模块与独立网页端。</small>
          </div>
          <div class="btn-row">
            ${overrideKeys.length > 0 ? `<button type="button" class="btn btn-ghost" id="hs-theme-clear-ov" title="当前单独覆写：${esc(overrideKeys.join('、'))}" style="padding:4px 9px;font-size:11.5px;">重置单模块覆写 (${overrideKeys.length})</button>` : ''}
            <label class="switch">
              <input type="checkbox" id="hs-theme-enable" ${tCfg.enabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
        </div>
        ${tCfg.enabled ? `
          <div class="theme-cards" role="radiogroup" aria-label="全局主题">
            ${themeCards.map((c) => `
              <button type="button" class="theme-card ${activeCardId === c.id ? 'active' : ''}" data-theme-card="${c.id}" aria-pressed="${activeCardId === c.id ? 'true' : 'false'}">
                <span class="theme-card-preview" style="${c.preview}">
                  <span class="theme-card-bar" style="${c.bar}"></span>
                </span>
                <span class="theme-card-meta">
                  <b>${c.name}</b>
                  <small>${c.sub}</small>
                </span>
              </button>
            `).join('')}
          </div>
          ${subToolbar}
          ${advSection}
        ` : ''}
      </div>
    ` : `
      <div class="empty-tip">
        当前未启用「主题外观」模块（或尚未加载完成）。如需换肤与管理侧栏显隐，请先在「模块卡片」中开启 <b>主题外观</b>。
      </div>
    `;

    const navRows = navItems.length > 0 ? navItems.map((it) => `
      <label class="nav-check-row">
        <span class="nav-check-label">${esc(it.label)}</span>
        <input type="checkbox" data-nav-key="${esc(it.key)}" ${it.visible ? 'checked' : ''} />
      </label>
    `).join('') : `
      <div class="muted" style="padding:6px 0;">暂未检测到可管理的侧栏菜单项（请确认已启用「主题外观」模块）。</div>
    `;

    return `
      <div class="sec-head">
        <div>
          <h3>外观与侧栏</h3>
          <p class="sub">选定全局主题后全端同步；在单个模块菜单里也可为该模块单独换肤。</p>
        </div>
      </div>
      ${themeSection}
      <div class="setting-group" style="margin-top:14px;">
        <div class="setting-row" style="border-top:0;padding-top:0;">
          <div class="setting-label">
            <b>左侧栏菜单显示</b>
            <small>取消勾选即可隐藏对应入口，随时可在此恢复。</small>
          </div>
          ${navItems.length > 0 ? '<button type="button" class="btn btn-ghost" id="hs-nav-reset-btn">全部显示</button>' : ''}
        </div>
        <div class="nav-check-grid">${navRows}</div>
      </div>
    `;
  }

  function renderWorkspaceTab() {
    const cfg = state.config || {};
    return `
      <div class="sec-head">
        <div>
          <h3>工作区与模型配置</h3>
          <p class="sub">统一配置 Harness 角色工作区路径、称呼，以及任务管理自动重命名使用的轻量模型。</p>
        </div>
      </div>
      <div class="setting-group">
        <div class="form-stack">
          <label class="field">
            <span>本地 Harness 工作区目录（存放 06_Agents 角色与工作区文件）</span>
            <input id="hs-ws-input" type="text" value="${esc(cfg.workspaceDir || '')}" placeholder="~/Documents/HarnessWorkspace" />
          </label>
          <div class="form-two">
            <label class="field">
              <span>你的称呼</span>
              <input id="hs-user-input" type="text" value="${esc(cfg.userName || '你')}" />
            </label>
            <label class="field">
              <span>默认助手称呼</span>
              <input id="hs-asst-input" type="text" value="${esc(cfg.assistantName || '助手')}" />
            </label>
          </div>
          <label class="field">
            <span>任务管理自动重命名模型（留空默认 <code>gemini-4-neon-low</code>）</span>
            <input id="hs-rename-model-input" type="text" value="${esc(cfg.renameModel || '')}" placeholder="gemini-4-neon-low" />
            <small class="field-hint">用于 <code>daily-session-hub</code> 会话自动重命名，建议指定低成本快速模型。</small>
          </label>
        </div>
        <div class="btn-row" style="margin-top:14px;">
          <button class="btn btn-primary" id="hs-save-id-btn" ${state.busy ? 'disabled' : ''}>保存配置</button>
          <button class="btn btn-ghost" id="hs-init-ws-btn" ${state.busy ? 'disabled' : ''}>初始化工作区骨架</button>
        </div>
      </div>

      <div class="setting-group" style="margin-top:14px;">
        <div class="setting-label" style="margin-bottom:10px;">
          <b>@@角色化速查（在任意会话中直接输入即可调度对应插件）</b>
        </div>
        <div class="cheat-grid">
          <div><code>@@角色管理</code> 角色花名册、四步新建角色</div>
          <div><code>@@任务管理</code> 聚拢今日会话、推进待办</div>
          <div><code>@@系统中控</code> 12 项健康体检与上下文透视</div>
          <div><code>@@团队通讯</code> 多源收件箱与助手值守草稿</div>
          <div><code>@@思维行囊</code> 灵感便签、悬浮 Pin 球</div>
          <div><code>@@超级小熊</code> 今日战绩与夸夸时间线</div>
        </div>
      </div>
    `;
  }

  function renderDoctorTab() {
    const doc = state.doctor;
    const score = doc?.score ?? '--';
    const gradeLabel = doc?.gradeLabel || '检测中';
    const checks = doc?.checks || [];
    const rows = checks.map((c) => {
      const icon = c.status === 'pass' ? '✓' : c.status === 'warn' ? '!' : '✕';
      return `
        <div class="check-row">
          <span class="check-icon ${esc(c.status)}">${icon}</span>
          <div class="check-body">
            <div class="check-title">${esc(c.title)}</div>
            <div class="check-detail">${esc(c.detail)}</div>
            ${c.fix ? `<div class="check-fix">建议：${esc(c.fix)}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');

    const ver = state.localVersion?.version || state.catalog?.version || '0.1.0';
    const localSha = state.localVersion?.localSha || '';
    const upd = state.updateInfo;
    let updSummary = `当前版本 v${ver}${localSha ? ` @ ${localSha}` : ''}，点击检测远端是否有新版本。`;
    if (upd) {
      if (!upd.ok) {
        updSummary = upd.error || '检查更新失败，可稍后重试或运行 harness-studio update。';
      } else if (upd.updated) {
        updSummary = `${upd.message || '更新完成'} ${upd.impact?.reloadHint || ''}`;
      } else if (upd.hasUpdate) {
        updSummary = `发现 ${upd.behind} 个新提交（${upd.localSha} → ${upd.remoteSha}）。${upd.impact?.reloadHint || ''}`;
      } else {
        updSummary = `已是最新版本（v${upd.version || ver}${upd.localSha ? ` @ ${upd.localSha}` : ''}）。`;
      }
    }

    return `
      <div class="sec-head">
        <div>
          <h3>环境体检与开源共创</h3>
          <p class="sub">当前本地适配度 <b>${esc(score)}/100（${esc(gradeLabel)}）</b>，遇到问题可一键导出脱敏诊断包。</p>
        </div>
        <div class="btn-row">
          <button class="btn btn-ghost" id="hs-recheck-btn" ${state.busy ? 'disabled' : ''}>重新体检</button>
          <button class="btn btn-primary" id="hs-copy-diag-btn">复制脱敏诊断包</button>
        </div>
      </div>

      <div class="setting-group" style="margin-bottom:14px;">
        <div class="setting-row" style="border-top:0;padding-top:0;">
          <div class="setting-label">
            <b>版本检测与一键更新</b>
            <small>${esc(updSummary)}</small>
          </div>
          <div class="btn-row">
            <button class="btn btn-ghost" id="hs-check-upd-btn" ${state.busy ? 'disabled' : ''}>检测更新</button>
            ${upd?.ok && upd?.hasUpdate && !upd?.updated ? `<button class="btn btn-primary" id="hs-run-upd-btn" ${state.busy ? 'disabled' : ''}>一键更新</button>` : ''}
            <button class="btn btn-ghost" id="hs-copy-upd-btn">复制更新命令</button>
          </div>
        </div>
      </div>

      <div class="checks-list">${rows}</div>

      <div class="setting-group" style="margin-top:14px;">
        <div class="setting-row" style="border-top:0;padding-top:0;align-items:flex-start;">
          <div class="setting-label">
            <b>免 GitHub 账号快速反馈（推荐内部同事使用）</b>
            <small>无需登录 GitHub：写一句话即可一键导出本地脱敏反馈文件，直接拖进飞书/微信群发给维护者。${state.feedbackExportPath ? ` 最近导出：${esc(state.feedbackExportPath)}` : ''}</small>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center;">
          <div class="seg-group" id="hs-fb-cat-group" role="radiogroup" aria-label="反馈类型">
            ${['体验建议', 'Bug 报错', '环境适配'].map((cat) => `
              <button type="button" class="seg-btn ${state.feedbackCategory === cat ? 'active' : ''}" data-fb-cat="${esc(cat)}">${esc(cat)}</button>
            `).join('')}
          </div>
          <input id="hs-fb-summary" class="field-input" style="flex:1;min-width:200px;" placeholder="一句话说说遇到的问题或建议（可留空直接导出诊断）" value="${esc(state.feedbackSummary)}" />
        </div>
        <div class="btn-row" style="margin-top:10px;">
          <button class="btn btn-primary" id="hs-fb-export-btn" ${state.busy ? 'disabled' : ''}>导出反馈文件（发群用）</button>
          <button class="btn btn-ghost" id="hs-fb-copy-btn" ${state.busy ? 'disabled' : ''}>复制完整反馈</button>
          <a class="btn btn-ghost" href="https://github.com/yiliqi78/harness-studio/issues/new/choose" target="_blank" rel="noreferrer">GitHub 提交 Issue ↗</a>
          <a class="btn btn-ghost" href="https://github.com/yiliqi78/harness-studio" target="_blank" rel="noreferrer">GitHub 仓库 ↗</a>
        </div>
      </div>
    `;
  }

  function sharedCss(dark, isEmbedded) {
    const vars = dark
      ? `--paper:#181a1f;--surface:#20232a;--card:#23262e;--card-on:#272b34;--raise:#2c303a;--ink:#f2f3f6;--ink-2:rgba(242,243,246,.74);--ink-3:rgba(242,243,246,.52);--line:rgba(255,255,255,.1);--line-2:rgba(255,255,255,.16);--fill-1:rgba(255,255,255,.05);--fill-2:rgba(255,255,255,.09);--acc:#f2f3f6;--on-acc:#181a1f;--ok:#34d399;--ok-bg:rgba(52,211,153,.14);--warn:#fbbf24;--warn-bg:rgba(251,191,36,.14);--fail:#f87171;--fail-bg:rgba(248,113,113,.14);--input-bg:#16181d;`
      : `--paper:#ffffff;--surface:#fafafb;--card:#ffffff;--card-on:#fafafb;--raise:#ffffff;--ink:#1b1d22;--ink-2:rgba(27,29,34,.74);--ink-3:rgba(27,29,34,.54);--line:rgba(27,29,34,.09);--line-2:rgba(27,29,34,.15);--fill-1:rgba(27,29,34,.04);--fill-2:rgba(27,29,34,.07);--acc:#23262d;--on-acc:#fafafb;--ok:#0ea361;--ok-bg:rgba(14,163,97,.11);--warn:#c47a12;--warn-bg:rgba(227,148,32,.14);--fail:#d93036;--fail-bg:rgba(230,56,57,.12);--input-bg:#ffffff;`;
    return `
      *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Helvetica Neue",sans-serif;}
      :host{${vars};display:block;width:100%;}
      .pane-shell{width:100%;${isEmbedded ? 'min-height:420px;background:transparent;border-left:0;' : 'height:100%;background:var(--paper);border-left:1px solid var(--line);'}color:var(--ink);display:flex;flex-direction:column;overflow:hidden;}
      .pane-header{flex:none;padding:${isEmbedded ? '4px 0 14px' : '20px 26px 14px'};border-bottom:1px solid var(--line);background:${isEmbedded ? 'transparent' : 'var(--paper)'};}
      .top-header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;}
      .top-title{display:flex;align-items:center;gap:8px;}
      .top-title h2{margin:0;font-size:16px;font-weight:600;letter-spacing:-.01em;color:var(--ink);}
      .ver-pill{font-size:11px;font-weight:500;padding:1px 7px;border-radius:999px;background:var(--fill-2);color:var(--ink-3);}
      .sub-tabs{display:inline-flex;gap:2px;padding:3px;border-radius:9px;background:var(--fill-1);border:1px solid var(--line);max-width:100%;overflow-x:auto;}
      .sub-tab{border:0;background:transparent;color:var(--ink-3);padding:5px 12px;border-radius:6px;font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap;transition:background-color .14s ease,color .14s ease;}
      .sub-tab:hover{color:var(--ink);}
      .sub-tab.active{background:var(--raise);color:var(--ink);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08);}
      .pane-scroll{flex:1;overflow-y:auto;padding:${isEmbedded ? '16px 0 24px' : '18px 26px 28px'};}
      .pane-inner{width:100%;max-width:740px;}
      .sec-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;}
      .sec-head h3{margin:0;font-size:14px;font-weight:600;color:var(--ink);}
      .sec-head .sub{margin:3px 0 0;font-size:12px;color:var(--ink-3);line-height:1.5;}
      .mod-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;}
      .mod-card{border:1px solid var(--line);border-radius:11px;padding:12px 13px;background:var(--card);display:flex;flex-direction:column;gap:8px;transition:border-color .14s ease,background-color .14s ease;}
      .mod-card:hover{border-color:var(--line-2);}
      .mod-card.is-on{background:var(--card-on);border-color:var(--line-2);}
      .mod-head{display:flex;align-items:center;justify-content:space-between;gap:10px;}
      .mod-title-row{display:flex;align-items:center;gap:9px;min-width:0;}
      .mod-icon{width:28px;height:28px;border-radius:7px;background:var(--fill-1);border:1px solid var(--line);display:inline-flex;align-items:center;justify-content:center;color:var(--ink-2);flex:none;}
      .mod-icon svg{width:15px;height:15px;}
      .mod-title-block{min-width:0;}
      .mod-name-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
      .mod-name{font-size:13px;font-weight:600;color:var(--ink);}
      .mod-role-tag{font-size:10.5px;padding:1px 6px;border-radius:5px;background:var(--fill-1);color:var(--ink-3);font-weight:500;}
      .mod-desc{margin:0;font-size:12px;color:var(--ink-2);line-height:1.5;flex:1;}
      .mod-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px;}
      .badge{display:inline-flex;align-items:center;gap:5px;font-size:11px;padding:2px 7px;border-radius:999px;font-weight:500;}
      .badge .dot{width:5px;height:5px;border-radius:50%;background:currentColor;}
      .badge-ok{background:var(--ok-bg);color:var(--ok);}
      .badge-warn{background:var(--warn-bg);color:var(--warn);}
      .badge-muted{background:var(--fill-1);color:var(--ink-3);}
      .wake-chip{font-size:11px;padding:1px 6px;border-radius:5px;background:var(--fill-1);color:var(--ink-2);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
      .switch{position:relative;display:inline-block;width:34px;height:19px;flex:none;}
      .switch input{opacity:0;width:0;height:0;}
      .slider{position:absolute;inset:0;cursor:pointer;background:var(--fill-2);border:1px solid var(--line);border-radius:999px;transition:.16s;}
      .slider:before{position:absolute;content:"";height:13px;width:13px;left:2px;top:2px;background:#fff;border-radius:50%;transition:.16s;box-shadow:0 1px 2px rgba(0,0,0,.22);}
      .switch input:checked + .slider{background:var(--acc);border-color:var(--acc);}
      .switch input:checked + .slider:before{transform:translateX(15px);background:var(--on-acc);}
      .action-bar{margin-top:14px;padding:10px 13px;border-radius:10px;border:1px solid var(--line);background:var(--surface);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;}
      .setting-group{border:1px solid var(--line);border-radius:11px;padding:13px 15px;background:var(--surface);}
      .setting-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:11px 0;border-top:1px solid var(--line);flex-wrap:wrap;}
      .setting-row:first-child{border-top:0;padding-top:0;}
      .setting-row:last-child{padding-bottom:0;}
      .setting-label{display:flex;flex-direction:column;gap:2px;flex:1 1 220px;min-width:0;}
      .setting-label b{font-size:12.5px;font-weight:600;color:var(--ink);}
      .setting-label small{font-size:11.5px;color:var(--ink-3);line-height:1.45;}
      .seg-group{display:inline-flex;gap:2px;padding:3px;border-radius:8px;background:var(--fill-1);border:1px solid var(--line);}
      .seg-btn{border:0;background:transparent;color:var(--ink-3);padding:4px 10px;border-radius:6px;font-size:12px;font-weight:500;cursor:pointer;}
      .seg-btn:hover{color:var(--ink);}
      .seg-btn.active{background:var(--raise);color:var(--ink);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08);}
      .theme-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;padding-top:12px;border-top:1px solid var(--line);}
      .theme-card{display:flex;flex-direction:column;gap:7px;padding:7px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);text-align:left;cursor:pointer;transition:border-color .14s ease,box-shadow .14s ease,transform .12s ease;}
      .theme-card:hover{border-color:var(--line-2);}
      .theme-card:focus-visible{outline:none;box-shadow:0 0 0 2px var(--line-2);}
      .theme-card.active{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc);}
      .theme-card-preview{position:relative;display:block;width:100%;height:38px;border-radius:6px;border:1px solid rgba(128,128,136,.16);overflow:hidden;}
      .theme-card-bar{position:absolute;left:7px;bottom:7px;width:28px;height:6px;border-radius:999px;box-shadow:0 1px 2px rgba(0,0,0,.12);}
      .theme-card-meta{display:flex;flex-direction:column;gap:1px;padding:0 2px;}
      .theme-card-meta b{font-size:12.5px;font-weight:600;color:var(--ink);}
      .theme-card-meta small{font-size:11px;color:var(--ink-3);}
      .theme-sub-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:11px;padding-top:11px;border-top:1px solid var(--line);}
      .theme-sub-group{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
      .theme-sub-lbl{font-size:12px;font-weight:500;color:var(--ink-3);}
      .theme-vchips{display:inline-flex;gap:5px;flex-wrap:wrap;}
      .theme-vchip{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 9px;border-radius:7px;border:1px solid var(--line);background:var(--card);color:var(--ink-2);font-size:12px;font-weight:500;cursor:pointer;transition:border-color .12s ease,background-color .12s ease,color .12s ease;}
      .theme-vchip:hover{color:var(--ink);border-color:var(--line-2);}
      .theme-vchip.active{background:var(--raise);color:var(--ink);font-weight:600;border-color:var(--acc);}
      .theme-vdot{width:9px;height:9px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14);}
      .theme-adv{margin-top:11px;padding-top:8px;border-top:1px solid var(--line);}
      .theme-adv-toggle{display:flex;align-items:center;gap:8px;width:100%;padding:5px 2px;border:0;background:transparent;color:var(--ink-2);font-size:12px;font-weight:600;cursor:pointer;text-align:left;}
      .theme-adv-toggle:hover{color:var(--ink);}
      .theme-adv-hint{font-size:11.5px;font-weight:400;color:var(--ink-3);}
      .theme-adv-arrow{margin-left:auto;font-size:12px;color:var(--ink-3);}
      .theme-adv-body{margin-top:6px;padding:4px 10px;border-radius:9px;background:var(--card);border:1px solid var(--line);}
      .theme-sw{width:20px;height:20px;border-radius:50%;border:2px solid transparent;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(0,0,0,.16);}
      .theme-sw.active{border-color:var(--ink);transform:scale(1.08);}
      .nav-check-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin-top:10px;}
      .nav-check-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:8px;background:var(--card);border:1px solid var(--line);cursor:pointer;font-size:12px;color:var(--ink);}
      .nav-check-row input{accent-color:var(--acc);width:14px;height:14px;cursor:pointer;}
      .nav-check-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      .form-stack{display:flex;flex-direction:column;gap:11px;}
      .form-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
      .field{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--ink-2);}
      .field input,.field-input{border:1px solid var(--line-2);border-radius:8px;padding:7px 10px;font-size:12.5px;color:var(--ink);background:var(--input-bg);outline:none;width:100%;}
      .field input:focus,.field-input:focus{border-color:var(--acc);}
      .field-hint{font-size:11px;color:var(--ink-3);}
      .field code,.cheat-grid code{background:var(--fill-2);color:var(--ink);padding:1px 5px;border-radius:4px;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
      .cheat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;font-size:12px;color:var(--ink-2);}
      .checks-list{display:flex;flex-direction:column;gap:7px;}
      .check-row{display:flex;gap:10px;padding:9px 12px;border:1px solid var(--line);border-radius:9px;background:var(--card);}
      .check-icon{width:19px;height:19px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:700;flex:none;margin-top:1px;}
      .check-icon.pass{background:var(--ok-bg);color:var(--ok);}
      .check-icon.warn{background:var(--warn-bg);color:var(--warn);}
      .check-icon.fail{background:var(--fail-bg);color:var(--fail);}
      .check-title{font-size:12.5px;font-weight:600;color:var(--ink);}
      .check-detail{font-size:11.5px;color:var(--ink-2);margin-top:2px;word-break:break-word;}
      .check-fix{font-size:11.5px;color:var(--warn);margin-top:3px;}
      .btn-row{display:flex;gap:7px;flex-wrap:wrap;align-items:center;}
      .btn{border:1px solid var(--line-2);background:var(--card);color:var(--ink);padding:5px 11px;border-radius:7px;font-size:12px;font-weight:500;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:4px;transition:background-color .12s ease,border-color .12s ease;}
      .btn:hover{background:var(--fill-1);}
      .btn-primary{background:var(--acc);border-color:var(--acc);color:var(--on-acc);font-weight:600;}
      .btn-primary:hover{opacity:.92;background:var(--acc);}
      .btn-ghost{background:transparent;border-color:var(--line);}
      .btn:disabled{opacity:.5;cursor:not-allowed;}
      .muted{font-size:12px;color:var(--ink-3);}
      .empty-tip{padding:11px 13px;border-radius:9px;background:var(--surface);border:1px solid var(--line);font-size:12px;color:var(--ink-2);line-height:1.5;}
      .toast{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:var(--acc);color:var(--on-acc);padding:7px 14px;border-radius:999px;font-size:12px;box-shadow:0 8px 22px rgba(0,0,0,.22);z-index:20;}
      .backdrop{position:fixed;inset:0;background:rgba(15,23,42,.3);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:24px;}
      .modal{width:min(820px,92vw);height:min(80vh,720px);background:var(--paper);color:var(--ink);border:1px solid var(--line-2);border-radius:14px;box-shadow:0 24px 60px rgba(15,23,42,.22);display:flex;flex-direction:column;overflow:hidden;}
      .modal .pane-shell{border-left:0;}
      .close-btn{border:0;background:transparent;font-size:16px;color:var(--ink-3);cursor:pointer;padding:4px 8px;border-radius:6px;}
      .close-btn:hover{background:var(--fill-1);color:var(--ink);}
    `;
  }

  function buildInnerHtml(isModal) {
    const bodyHtml = activeTab === 'modules'
      ? renderModulesTab()
      : activeTab === 'appearance'
        ? renderAppearanceTab()
        : activeTab === 'workspace'
          ? renderWorkspaceTab()
          : renderDoctorTab();

    const docScore = state.doctor ? `${state.doctor.score}分` : '体检';
    const ver = state.catalog?.version || '0.1.0';
    return `
      <div class="pane-shell">
        <div class="pane-header">
          <div class="top-header">
            <div class="top-title">
              <h2>Harness Studio</h2>
              <span class="ver-pill">v${esc(ver)}</span>
            </div>
            ${isModal ? '<button class="close-btn" id="hs-close-btn" title="关闭">✕</button>' : ''}
          </div>
          <div class="sub-tabs" role="tablist">
            <button class="sub-tab ${activeTab === 'modules' ? 'active' : ''}" data-tab="modules" role="tab" aria-selected="${activeTab === 'modules'}">模块卡片</button>
            <button class="sub-tab ${activeTab === 'appearance' ? 'active' : ''}" data-tab="appearance" role="tab" aria-selected="${activeTab === 'appearance'}">外观与侧栏</button>
            <button class="sub-tab ${activeTab === 'workspace' ? 'active' : ''}" data-tab="workspace" role="tab" aria-selected="${activeTab === 'workspace'}">工作区与模型</button>
            <button class="sub-tab ${activeTab === 'doctor' ? 'active' : ''}" data-tab="doctor" role="tab" aria-selected="${activeTab === 'doctor'}">体检与反馈 (${esc(docScore)})</button>
          </div>
        </div>
        <div class="pane-scroll">
          <div class="pane-inner">${bodyHtml}</div>
        </div>
        ${state.toast ? `<div class="toast">${esc(state.toast)}</div>` : ''}
      </div>
    `;
  }

  function bindEvents(rootEl, isModal) {
    if (isModal) {
      rootEl.getElementById('hs-close-btn')?.addEventListener('click', () => setModalOpen(false));
      rootEl.getElementById('hs-backdrop')?.addEventListener('click', (e) => {
        if (e.target && e.target.id === 'hs-backdrop') setModalOpen(false);
      });
    }
    rootEl.querySelectorAll('[data-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        activeTab = el.getAttribute('data-tab') || 'modules';
        renderAll();
      });
    });
    rootEl.querySelectorAll('[data-toggle]').forEach((el) => {
      el.addEventListener('change', () => {
        const id = el.getAttribute('data-toggle');
        state.draftEnabled[id] = Boolean(el.checked);
        state.dirty = true;
        renderAll();
      });
    });
    rootEl.querySelectorAll('[data-preset]').forEach((el) => {
      el.addEventListener('click', () => {
        const preset = el.getAttribute('data-preset');
        const mods = state.catalog?.modules || [];
        for (const m of mods) {
          state.draftEnabled[m.id] = preset === 'all' ? true : Boolean(m.defaultEnabled);
        }
        state.dirty = true;
        renderAll();
      });
    });
    rootEl.getElementById('hs-apply-btn')?.addEventListener('click', applyModules);
    rootEl.getElementById('hs-recheck-btn')?.addEventListener('click', runDoctorNow);
    rootEl.getElementById('hs-init-ws-btn')?.addEventListener('click', () => saveWorkspaceAndInit(true, rootEl));
    rootEl.getElementById('hs-save-id-btn')?.addEventListener('click', () => saveWorkspaceAndInit(false, rootEl));
    rootEl.getElementById('hs-copy-diag-btn')?.addEventListener('click', copyDiagnostic);
    rootEl.getElementById('hs-check-upd-btn')?.addEventListener('click', checkUpdateNow);
    rootEl.getElementById('hs-run-upd-btn')?.addEventListener('click', runUpdateNow);
    rootEl.getElementById('hs-copy-upd-btn')?.addEventListener('click', copyUpdateCmd);
    rootEl.querySelectorAll('[data-fb-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.feedbackCategory = btn.getAttribute('data-fb-cat') || '体验建议';
        renderAll();
      });
    });
    rootEl.getElementById('hs-fb-summary')?.addEventListener('input', (e) => {
      state.feedbackSummary = e.target.value || '';
    });
    rootEl.getElementById('hs-fb-export-btn')?.addEventListener('click', () => handleFeedbackAction(true, rootEl));
    rootEl.getElementById('hs-fb-copy-btn')?.addEventListener('click', () => handleFeedbackAction(false, rootEl));

    rootEl.getElementById('hs-theme-enable')?.addEventListener('change', (e) => {
      const api = getThemeApi();
      if (!api) return;
      if (e.target.checked) api.setGlobalTheme({ enabled: true }, { clearOverrides: false });
      else api.disableHostTheme();
      showToast(e.target.checked ? '已启用统一主题皮肤' : '已还原原生宿主外观');
    });
    rootEl.querySelectorAll('[data-theme-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cardId = btn.getAttribute('data-theme-card') || '';
        const api = getThemeApi();
        if (!api?.setGlobalTheme || !cardId) return;
        const cur = api.getSettings?.() || {};
        if (cardId.startsWith('suite:')) {
          api.setGlobalTheme({ enabled: true, family: 'suite', variant: cardId.slice(6) });
        } else if (cardId === 'family:archive') {
          api.setGlobalTheme({ enabled: true, family: 'archive', variant: 'default' });
        } else if (cardId === 'family:mochi') {
          const nextVar = cur.family === 'mochi' ? cur.variant : 'peach';
          api.setGlobalTheme({ enabled: true, family: 'mochi', variant: nextVar });
        }
        showToast('已切换全局主题并同步全部模块');
      });
    });
    rootEl.getElementById('hs-theme-adv-toggle')?.addEventListener('click', () => {
      state.themeAdvOpen = !state.themeAdvOpen;
      renderAll();
    });
    rootEl.querySelectorAll('[data-theme-accent-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hex = btn.getAttribute('data-theme-accent-preset');
        if (hex) getThemeApi()?.setGlobalTheme?.({ accent: hex }, { clearOverrides: false });
        renderAll();
      });
    });
    rootEl.querySelectorAll('[data-theme-mochi-var]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const v = btn.getAttribute('data-theme-mochi-var');
        getThemeApi()?.setGlobalTheme?.({ enabled: true, family: 'mochi', variant: v });
        showToast('已切换麻薯配色并联动全模块');
      });
    });
    rootEl.querySelectorAll('[data-theme-app]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const app = btn.getAttribute('data-theme-app');
        const api = getThemeApi();
        const cur = api?.getSettings?.() || {};
        api?.setGlobalTheme?.({ enabled: true, family: cur.family || 'mochi', variant: cur.variant, appearance: app });
        showToast('已切换浅色/深色模式');
      });
    });
    rootEl.querySelectorAll('[data-theme-frost]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const frost = btn.getAttribute('data-theme-frost');
        getThemeApi()?.setGlobalTheme?.({ options: { frost } }, { clearOverrides: false });
        renderAll();
      });
    });
    rootEl.querySelectorAll('[data-theme-seasonal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const seasonal = btn.getAttribute('data-theme-seasonal');
        getThemeApi()?.setGlobalTheme?.({ options: { seasonal } }, { clearOverrides: false });
        renderAll();
      });
    });
    rootEl.querySelectorAll('[data-theme-opt]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const k = chk.getAttribute('data-theme-opt');
        if (!k) return;
        getThemeApi()?.setGlobalTheme?.({ options: { [k]: Boolean(chk.checked) } }, { clearOverrides: false });
        renderAll();
      });
    });
    const accColor = rootEl.getElementById('hs-theme-accent-color');
    const accHex = rootEl.getElementById('hs-theme-accent-hex');
    if (accColor) {
      accColor.addEventListener('change', (e) => {
        const val = String(e.target.value || '').trim();
        if (val) getThemeApi()?.setGlobalTheme?.({ accent: val }, { clearOverrides: false });
        renderAll();
      });
    }
    if (accHex) {
      accHex.addEventListener('change', (e) => {
        const val = String(e.target.value || '').trim();
        if (/^#?[0-9a-f]{6}$/i.test(val)) {
          getThemeApi()?.setGlobalTheme?.({ accent: val.startsWith('#') ? val : '#' + val }, { clearOverrides: false });
        }
        renderAll();
      });
    }
    rootEl.getElementById('hs-theme-accent-reset')?.addEventListener('click', () => {
      const api = getThemeApi();
      const cur = api?.getSettings?.() || {};
      const T = root.HarnessThemes;
      const defAcc = T ? T.getDefaultAccent(cur.family, cur.variant) : '';
      if (defAcc) api?.setGlobalTheme?.({ accent: defAcc }, { clearOverrides: false });
      renderAll();
    });
    rootEl.getElementById('hs-theme-clear-ov')?.addEventListener('click', () => {
      getThemeApi()?.clearAllOverrides?.();
      showToast('全部模块已恢复跟随全局主题');
    });
    rootEl.querySelectorAll('[data-nav-key]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const key = chk.getAttribute('data-nav-key');
        const api = root.__harnessTheme;
        if (!api?.setSidebarItemVisible || !key) return;
        api.setSidebarItemVisible(key, Boolean(chk.checked));
      });
    });
    rootEl.getElementById('hs-nav-reset-btn')?.addEventListener('click', () => {
      const api = root.__harnessTheme;
      if (!api?.resetSidebarItems) return;
      api.resetSidebarItems();
      showToast('已恢复显示全部侧栏菜单项');
    });
  }

  function ensureModalHost() {
    if (modalHost && document.body.contains(modalHost)) return;
    document.getElementById(MODAL_HOST_ID)?.remove();
    modalHost = document.createElement('div');
    modalHost.id = MODAL_HOST_ID;
    modalHost.setAttribute('data-hs-modal-host', '1');
    modalHost.style.cssText = 'position:fixed;inset:0;z-index:2147483600;pointer-events:none;display:none;';
    document.body.appendChild(modalHost);
    modalShadow = modalHost.attachShadow({ mode: 'open' });
  }

  function renderShadow(shadow, isModal) {
    if (!shadow) return;
    const dark = studio.isDark();
    const prevScroll = shadow.querySelector('.pane-scroll')?.scrollTop || 0;
    if (isModal) {
      shadow.innerHTML = `
        <style>${sharedCss(dark, false)}</style>
        <div class="backdrop" id="hs-backdrop">
          <div class="modal" role="dialog" aria-label="Harness Studio 引导中心">
            ${buildInnerHtml(true)}
          </div>
        </div>
      `;
    } else {
      shadow.innerHTML = `<style>${sharedCss(dark, true)}</style>${buildInnerHtml(false)}`;
    }
    const nextScroll = shadow.querySelector('.pane-scroll');
    if (nextScroll && prevScroll > 0) nextScroll.scrollTop = prevScroll;
    bindEvents(shadow, isModal);
  }

  function renderAll() {
    if (embeddedShadow && embeddedShadow.host?.isConnected) {
      renderShadow(embeddedShadow, false);
    }
    if (modalShadow) {
      if (!modalOpen) {
        modalShadow.innerHTML = '';
        if (modalHost) {
          modalHost.style.pointerEvents = 'none';
          modalHost.style.display = 'none';
        }
      } else {
        modalHost.style.display = 'block';
        modalHost.style.pointerEvents = 'auto';
        renderShadow(modalShadow, true);
      }
    }
  }

  function setModalOpen(open, tab) {
    if (tab && ['modules', 'appearance', 'workspace', 'doctor'].includes(tab)) {
      activeTab = tab;
    }
    modalOpen = Boolean(open);
    if (modalOpen) {
      ensureModalHost();
      syncFromStudioState(studio.getState());
      refreshState();
    }
    renderAll();
  }

  function mountEmbeddedContainer(containerEl) {
    if (!containerEl) return () => {};
    let shadow = containerEl.shadowRoot;
    if (!shadow) {
      shadow = containerEl.attachShadow({ mode: 'open' });
    }
    embeddedShadow = shadow;
    syncFromStudioState(studio.getState());
    renderAll();
    refreshState();
    return () => {
      if (embeddedShadow === shadow) {
        embeddedShadow = null;
      }
      try { shadow.innerHTML = ''; } catch {}
    };
  }

  function registerDshSettingsSection(dshCtx, reactLib) {
    if (!reactLib || !dshCtx?.slots || typeof dshCtx.slots.inject !== 'function') return;
    const h = reactLib.createElement;

    function SettingsSectionBridge() {
      const hostRef = reactLib.useRef(null);
      reactLib.useEffect(() => {
        if (!hostRef.current) return undefined;
        return mountEmbeddedContainer(hostRef.current);
      }, []);
      return h('div', {
        ref: hostRef,
        id: 'harness-studio-settings-pane-host',
        'data-hs-settings-section': '1',
        style: { width: '100%', minHeight: '460px' },
      });
    }

    dshCtx.slots.inject('settings.section', () =>
      dshCtx.slots.register(
        { name: 'settings.section', id: 'harness-studio', order: 24, label: 'Harness Studio' },
        () => h(SettingsSectionBridge, {}),
      ),
    );
  }

  function start(dshCtx, reactLib) {
    disposed = false;
    syncFromStudioState(studio.getState());
    unsubTheme = studio.subscribeHostTheme(() => {
      if (!disposed && (modalOpen || embeddedShadow)) renderAll();
    });
    unsubState = studio.on('state_updated', (s) => {
      syncFromStudioState(s);
      if (!disposed && (modalOpen || embeddedShadow)) renderAll();
    });
    unsubRuntime = studio.on('runtime_changed', (data) => {
      if (data?.runtime) state.runtime = data.runtime;
      if (data?.config) state.config = data.config;
      if (!disposed && (modalOpen || embeddedShadow)) renderAll();
    });

    registerDshSettingsSection(dshCtx, reactLib);

    // 兼容原版 theme-bus.js 中的 window.__harnessStudio.open('appearance')
    root.__harnessStudio = {
      codeHash: 'dsh-v1',
      open: (tab) => setModalOpen(true, tab),
      close: () => setModalOpen(false),
      stop,
    };
  }

  function stop() {
    disposed = true;
    modalOpen = false;
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
    if (unsubTheme) { try { unsubTheme(); } catch {} unsubTheme = null; }
    if (unsubState) { try { unsubState(); } catch {} unsubState = null; }
    if (unsubRuntime) { try { unsubRuntime(); } catch {} unsubRuntime = null; }
    embeddedShadow = null;
    try { modalHost?.remove(); } catch {}
    modalHost = null;
    modalShadow = null;
  }

  studio.settings = {
    start,
    stop,
    openModal: (tab) => setModalOpen(true, tab),
    closeModal: () => setModalOpen(false),
    closeAll: () => setModalOpen(false),
    isModalOpen: () => modalOpen,
    mountEmbeddedContainer,
    refreshState,
  };
})(typeof window !== 'undefined' ? window : globalThis);
})();

/* ===== [SECTION] client/src/entry.js ===== */
;(function () {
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
})();

/* ===== [SECTION] client/modules/harness-theme.js ===== */
;(function () {
/* Harness Studio · DSH 统一主题外观模块（harness-theme）
 * 1:1 复刻三大主题家族到 DeepSeek Harness 宿主界面与全部 6 个模块 Shadow DOM 弹窗：
 *   - 套件家族（suite）：素白（her）/ 春带彩（spring）/ 暗夜（night）/ 自动（auto）
 *   - 档案家族（archive）：Harness OS 暖白/暗色技术档案风 + 可选机框 + 自定义强调色
 *   - 麻薯家族（mochi）：Tiny Mochi 四配色（peach/cloud/sesame/candy）× 浅/深色 × 3 档毛玻璃 × 自定义强调色
 * 支持：自定义强调色实时派生、单模块独立覆写（moduleOverrides）、热切换全弹窗联动、
 *       以及与独立版 dsh-harness-os 的共存检测、软避让与一键接管。
 */
(function () {
  'use strict';

  const MODULE_ID = 'harness-theme';
  const STYLE_ID = 'hs-dsh-host-theme-css';
  const UI_STYLE_ID = 'hs-dsh-theme-ui-css';
  const NAV_HIDE_STYLE_ID = 'hs-dsh-nav-hide-css';
  const CHROME_ID = 'hs-archive-chrome';
  const NAV_POP_ID = 'hs-dsh-theme-pop';
  const HIDDEN_NAV_KEY = 'harness_theme_dsh_hidden_nav_v1';
  const TAKEOVER_KEY = 'harness_theme_dsh_takeover_v1';

  const ARCHIVE_INLINE_VARS = ['--hos-accent', '--hos-accent-ink'];
  const MOCHI_INLINE_VARS = ['--mochi-accent', '--mochi-accent-2', '--mochi-accent-ink', '--mochi-send-ink', '--mochi-accent-rgb'];

  const QUICK_POP_CSS = [
    '[data-ht-nav-hidden="1"]{display:none !important;}',
    '#' + NAV_POP_ID + '{position:fixed;z-index:2147483500;width:276px;max-height:76vh;overflow:auto;padding:12px;border-radius:16px;background:var(--dsw-alias-bg-layer-1,#ffffff);color:var(--dsw-alias-label-primary,#1b1d22);border:1px solid var(--dsw-alias-border-l2,rgba(125,125,135,.24));box-shadow:0 16px 36px rgba(0,0,0,.18);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;box-sizing:border-box;user-select:none}',
    'body[data-ds-dark-theme] #' + NAV_POP_ID + '{background:var(--dsw-alias-bg-layer-1,#1e2026);color:var(--dsw-alias-label-primary,#f4f4f6);border-color:rgba(255,255,255,.14)}',
    '#' + NAV_POP_ID + ' .ht-pop-sec{padding:2px 2px 10px;margin-bottom:8px;border-bottom:1px solid var(--dsw-alias-border-l1,rgba(125,125,135,.16))}',
    '#' + NAV_POP_ID + ' .ht-pop-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}',
    '#' + NAV_POP_ID + ' .ht-pop-title{font-size:12.5px;font-weight:600}',
    '#' + NAV_POP_ID + ' .ht-pop-reset{appearance:none;border:0;background:rgba(125,125,135,.14);color:inherit;font-size:11px;padding:3px 9px;border-radius:999px;cursor:pointer}',
    '#' + NAV_POP_ID + ' .ht-pop-reset:hover{background:rgba(125,125,135,.24)}',
    '#' + NAV_POP_ID + ' .ht-pop-seg{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;padding:3px;border-radius:999px;background:rgba(125,125,135,.12)}',
    '#' + NAV_POP_ID + ' .ht-pop-seg button{appearance:none;border:0;background:transparent;color:inherit;opacity:.76;height:26px;padding:0 4px;border-radius:999px;font-size:11.5px;font-family:inherit;cursor:pointer;white-space:nowrap}',
    '#' + NAV_POP_ID + ' .ht-pop-seg button:hover{opacity:1}',
    '#' + NAV_POP_ID + ' .ht-pop-seg button[aria-pressed="true"]{background:var(--dsw-alias-bg-layer-3,#ffffff);color:var(--dsw-alias-label-primary,#18181b);opacity:1;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.14)}',
    '#' + NAV_POP_ID + ' .ht-pop-banner{font-size:11.5px;line-height:1.45;padding:8px 10px;border-radius:10px;background:rgba(255,107,0,.10);border:1px solid rgba(255,107,0,.28);margin-bottom:8px;display:flex;flex-direction:column;gap:6px}',
    '#' + NAV_POP_ID + ' .ht-pop-banner-acts{display:flex;gap:6px}',
    '#' + NAV_POP_ID + ' .ht-pop-btn{appearance:none;border:0;border-radius:8px;padding:4px 9px;font-size:11.5px;font-weight:600;cursor:pointer;background:#1b1d22;color:#ffffff}',
    '#' + NAV_POP_ID + ' .ht-pop-btn.ghost{background:rgba(125,125,135,.15);color:inherit;font-weight:500}',
    '#' + NAV_POP_ID + ' .ht-pop-item{display:flex;align-items:center;justify-content:space-between;width:100%;appearance:none;border:0;background:transparent;color:inherit;padding:6px 8px;border-radius:9px;font-size:12px;cursor:pointer;text-align:left}',
    '#' + NAV_POP_ID + ' .ht-pop-item:hover{background:rgba(125,125,135,.10)}',
    '#' + NAV_POP_ID + ' .ht-pop-chk{width:16px;height:16px;border-radius:999px;border:1.5px solid rgba(125,125,135,.38);display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#ffffff}',
    '#' + NAV_POP_ID + ' .ht-pop-item[data-visible="1"] .ht-pop-chk{background:#7563c0;border-color:#7563c0}',
    '#' + NAV_POP_ID + ' .ht-pop-foot{margin-top:8px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1,rgba(125,125,135,.16))}',
    '#' + NAV_POP_ID + ' .ht-pop-settings{display:flex;align-items:center;justify-content:space-between;width:100%;appearance:none;border:0;background:rgba(125,125,135,.09);color:inherit;padding:8px 10px;border-radius:10px;font-size:12px;font-weight:500;cursor:pointer}',
    '#' + NAV_POP_ID + ' .ht-pop-settings:hover{background:rgba(125,125,135,.16)}',
  ].join('\n');

  let running = false;
  let studioRef = null;
  let unsubBus = null;
  let unsubHostTheme = null;
  let bodyObs = null;
  let domObs = null;
  let mediaQuery = null;
  let mediaListener = null;
  let outsideClickHandler = null;
  let hiddenNav = loadHiddenNav();
  let externalTakeover = loadTakeoverPref();
  let externalPausedByUs = false;
  let externalSpringJadePausedByUs = false;
  let lastAppliedFamily = '';

  function loadHiddenNav() {
    try {
      const raw = window.localStorage.getItem(HIDDEN_NAV_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed.map(String));
      }
    } catch {}
    return new Set();
  }

  function saveHiddenNav() {
    try { window.localStorage.setItem(HIDDEN_NAV_KEY, JSON.stringify([...hiddenNav])); } catch {}
  }

  function loadTakeoverPref() {
    try {
      return window.localStorage.getItem(TAKEOVER_KEY) === '1';
    } catch {
      return false;
    }
  }

  function saveTakeoverPref(val) {
    externalTakeover = Boolean(val);
    try {
      if (externalTakeover) window.localStorage.setItem(TAKEOVER_KEY, '1');
      else window.localStorage.removeItem(TAKEOVER_KEY);
    } catch {}
  }

  function ensureStyle(id, cssText) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      el.setAttribute('data-hs-theme-style', '1');
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.textContent !== cssText) el.textContent = cssText;
    return el;
  }

  function removeStyle(id) {
    const el = document.getElementById(id);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function isHostDark() {
    if (studioRef && typeof studioRef.isHostDark === 'function') {
      return Boolean(studioRef.isHostDark());
    }
    const b = document.body;
    const html = document.documentElement;
    if (b && b.hasAttribute('data-ds-dark-theme') && b.getAttribute('data-ds-dark-theme') !== 'false') {
      return true;
    }
    if (b && b.hasAttribute('data-ds-dark-theme') === false) {
      // DSH 浅色模式移除 data-ds-dark-theme，再核对 html 兜底
      if (html && (html.classList.contains('dark') || html.getAttribute('data-theme') === 'dark')) return true;
      return false;
    }
    return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  /* ── 独立版 dsh-harness-os 共存检测、软避让与一键接管 ── */
  function findExternalDshHarnessOsStyle() {
    return document.querySelector('style[data-plugin="dsh-harness-os"]');
  }

  function isExternalDshHarnessOsPresent() {
    const st = findExternalDshHarnessOsStyle();
    const chrome = document.getElementById('hos-chrome');
    const bodyHasHos = Boolean(document.body && document.body.hasAttribute('data-hos'));
    return Boolean(st || chrome || bodyHasHos);
  }

  function isExternalDshHarnessOsActive() {
    if (!isExternalDshHarnessOsPresent()) return false;
    if (externalPausedByUs) return false;
    const st = findExternalDshHarnessOsStyle();
    const bodyHasHos = Boolean(document.body && document.body.hasAttribute('data-hos'));
    return bodyHasHos && (!st || !st.disabled);
  }

  function pauseExternalDshHarnessOs() {
    const st = findExternalDshHarnessOsStyle();
    if (st) st.disabled = true;
    const chrome = document.getElementById('hos-chrome');
    if (chrome) {
      chrome.setAttribute('data-hs-hidden-external', '1');
      chrome.hidden = true;
    }
    if (document.body && document.body.hasAttribute('data-hos')) {
      document.body.setAttribute('data-hs-saved-hos', '1');
      document.body.removeAttribute('data-hos');
    }
    externalPausedByUs = true;
  }

  function restoreExternalDshHarnessOs() {
    if (!externalPausedByUs) return;
    const st = findExternalDshHarnessOsStyle();
    if (st) st.disabled = false;
    const chrome = document.getElementById('hos-chrome');
    if (chrome && chrome.getAttribute('data-hs-hidden-external') === '1') {
      chrome.removeAttribute('data-hs-hidden-external');
      chrome.hidden = false;
    }
    if (document.body && document.body.getAttribute('data-hs-saved-hos') === '1') {
      document.body.removeAttribute('data-hs-saved-hos');
      document.body.setAttribute('data-hos', '');
    }
    externalPausedByUs = false;
  }

  /* ── 独立版 @local/spring-jade 共存隔离（启用 Studio 皮肤时自动暂停，避免 New Session 等节点串色） ── */
  function findExternalSpringJadeStyles() {
    const out = [];
    const styles = document.querySelectorAll('style');
    for (const st of styles) {
      if (st.getAttribute('data-hs-theme-style') === '1') continue;
      if (st.getAttribute('data-hs-paused-jade') === '1') {
        out.push(st);
        continue;
      }
      const txt = st.textContent || '';
      if (txt.includes('body[data-jade-palette]')) {
        out.push(st);
      }
    }
    return out;
  }

  function pauseExternalSpringJade() {
    let touched = false;
    for (const st of findExternalSpringJadeStyles()) {
      if (!st.disabled) {
        st.disabled = true;
        st.setAttribute('data-hs-paused-jade', '1');
        touched = true;
      }
    }
    if (document.body && document.body.hasAttribute('data-jade-palette')) {
      const val = document.body.getAttribute('data-jade-palette') || 'spring';
      if (!document.body.hasAttribute('data-hs-saved-jade-palette')) {
        document.body.setAttribute('data-hs-saved-jade-palette', val);
      }
      document.body.removeAttribute('data-jade-palette');
      touched = true;
    }
    if (touched) externalSpringJadePausedByUs = true;
  }

  function restoreExternalSpringJade() {
    if (!externalSpringJadePausedByUs) return;
    for (const st of document.querySelectorAll('style[data-hs-paused-jade="1"]')) {
      st.disabled = false;
      st.removeAttribute('data-hs-paused-jade');
    }
    if (document.body && document.body.hasAttribute('data-hs-saved-jade-palette')) {
      const val = document.body.getAttribute('data-hs-saved-jade-palette') || 'spring';
      document.body.removeAttribute('data-hs-saved-jade-palette');
      document.body.setAttribute('data-jade-palette', val);
    }
    externalSpringJadePausedByUs = false;
  }

  function getExternalSkinStatus() {
    const detected = isExternalDshHarnessOsPresent();
    return {
      detected,
      plugin: detected ? 'dsh-harness-os' : '',
      active: isExternalDshHarnessOsActive(),
      mode: !detected ? 'none' : (externalTakeover ? 'takeover' : 'yield'),
    };
  }

  /* ── 档案机框 DOM 管理（置于 body 最前，遵循 macOS Electron 拖动区铁律） ── */
  function ensureArchiveChrome(visible) {
    let chrome = document.getElementById(CHROME_ID);
    if (!visible) {
      if (chrome && chrome.parentNode) chrome.parentNode.removeChild(chrome);
      return;
    }
    if (chrome) return;
    chrome = document.createElement('div');
    chrome.id = CHROME_ID;
    chrome.setAttribute('aria-hidden', 'true');
    const line = document.createElement('div');
    line.className = 'hs-arch-line';
    chrome.appendChild(line);
    for (const pos of ['tl', 'tr', 'bl', 'br']) {
      const corner = document.createElement('i');
      corner.className = 'hs-arch-c ' + pos;
      chrome.appendChild(corner);
    }
    if (document.body) {
      if (document.body.firstChild) document.body.insertBefore(chrome, document.body.firstChild);
      else document.body.appendChild(chrome);
    }
  }

  function clearInlineAccentVars() {
    const body = document.body;
    if (!body) return;
    for (const k of ARCHIVE_INLINE_VARS) body.style.removeProperty(k);
    for (const k of MOCHI_INLINE_VARS) body.style.removeProperty(k);
  }

  function clearHostThemeDom() {
    removeStyle(STYLE_ID);
    ensureArchiveChrome(false);
    clearInlineAccentVars();
    const attrs = [
      'data-hs-theme',
      'data-harness-theme',
      'data-theme-family',
      'data-theme-variant',
      'data-theme-mode',
      'data-theme-frost',
      'data-palette',
      'data-hs-chassis',
      'data-hs-motion',
    ];
    for (const el of [document.documentElement, document.body]) {
      if (!el) continue;
      for (const a of attrs) el.removeAttribute(a);
    }
    lastAppliedFamily = '';
  }

  function getThemeCssForFamily(family) {
    if (!studioRef || typeof studioRef.getBundledThemeCss !== 'function') return '';
    if (family === 'archive') return studioRef.getBundledThemeCss('dsh-archive.css') || '';
    if (family === 'mochi') return studioRef.getBundledThemeCss('dsh-mochi.css') || '';
    return studioRef.getBundledThemeCss('dsh-suite.css') || '';
  }

  /* ── DSH 侧栏导航显隐管理 ── */
  function collectSidebarNavItems() {
    const sidebar = document.querySelector('[data-slot="sidebar"]');
    if (!sidebar) return [];
    const out = [];
    const seen = new Set();
    const candidates = sidebar.querySelectorAll('[data-slot="sidebar.panellist"] button, [data-hs-rail-btn], button[data-panel-id]');
    for (const el of candidates) {
      const label = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim().replace(/\s+/g, ' ');
      if (!label || label.length > 28) continue;
      const key = el.getAttribute('data-hs-rail-btn') || el.getAttribute('data-panel-id') || ('dsh:' + label);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ el, key, label });
    }
    return out;
  }

  function applyHiddenNav() {
    ensureStyle(NAV_HIDE_STYLE_ID, '[data-ht-nav-hidden="1"]{display:none !important;}');
    for (const item of collectSidebarNavItems()) {
      const hide = hiddenNav.has(item.key) || hiddenNav.has('text:' + item.label);
      if (hide) item.el.setAttribute('data-ht-nav-hidden', '1');
      else item.el.removeAttribute('data-ht-nav-hidden');
    }
  }

  function restoreHiddenNav() {
    document.querySelectorAll('[data-ht-nav-hidden]').forEach((el) => el.removeAttribute('data-ht-nav-hidden'));
  }

  /* ── 核心宿主应用函数 ── */
  function applyHostState() {
    if (!running) return;
    const Bus = window.HarnessThemeBus;
    const T = window.HarnessThemes;
    if (!Bus || !T) return;

    const hostDark = isHostDark();
    Bus.setHostDarkHint(hostDark);

    const eff = Bus.getEffective('host');
    const html = document.documentElement;
    const body = document.body;
    if (!body) return;

    if (!eff.active) {
      clearHostThemeDom();
      restoreExternalDshHarnessOs();
      restoreExternalSpringJade();
      applyHiddenNav();
      return;
    }

    // 检测到独立版 dsh-harness-os 且用户未授权接管时，软避让宿主层（不覆写宿主 DOM，但所有 Shadow DOM 弹窗继续同步）
    if (isExternalDshHarnessOsPresent() && !externalTakeover) {
      clearHostThemeDom();
      restoreExternalSpringJade();
      applyHiddenNav();
      return;
    }

    if (isExternalDshHarnessOsPresent() && externalTakeover) {
      pauseExternalDshHarnessOs();
    }

    // 若同时安装了独立春带彩插件 @local/spring-jade，启用 Studio 宿主皮肤时自动暂停其样式与标记，防止串色
    pauseExternalSpringJade();

    const family = eff.family || 'suite';
    const cssText = getThemeCssForFamily(family);
    ensureStyle(STYLE_ID, cssText);

    for (const el of [html, body]) {
      if (!el) continue;
      el.setAttribute('data-hs-theme', '1');
      el.setAttribute('data-harness-theme', '1');
      el.setAttribute('data-theme-family', family);
      el.setAttribute('data-theme-variant', eff.variant || 'spring');
      el.setAttribute('data-theme-mode', eff.mode || 'light');
      el.setAttribute('data-palette', eff.legacyPalette || (eff.mode === 'dark' ? 'night' : 'her'));
      if (family === 'mochi') {
        el.setAttribute('data-theme-frost', (eff.options && eff.options.frost) || 'medium');
      } else {
        el.removeAttribute('data-theme-frost');
      }
      if (eff.options && eff.options.reduceMotion) {
        el.setAttribute('data-hs-motion', 'low');
      } else {
        el.removeAttribute('data-hs-motion');
      }
      if (family === 'archive' && eff.options && eff.options.chassis) {
        el.setAttribute('data-hs-chassis', '1');
      } else {
        el.removeAttribute('data-hs-chassis');
      }
    }

    // 档案机框（可选）
    ensureArchiveChrome(family === 'archive' && Boolean(eff.options && eff.options.chassis));

    // 动态自定义强调色派生
    clearInlineAccentVars();
    const isDark = eff.mode === 'dark';
    if (family === 'archive' && eff.accent) {
      const derived = T.deriveAccentPalette('archive', eff.accent);
      if (derived) {
        body.style.setProperty('--hos-accent', isDark ? derived.darkAccent : derived.lightAccent);
        body.style.setProperty('--hos-accent-ink', isDark ? derived.darkAccentInk : derived.lightAccentInk);
      }
    } else if (family === 'mochi' && eff.accent) {
      const derived = T.deriveAccentPalette('mochi', eff.accent);
      if (derived) {
        body.style.setProperty('--mochi-accent', isDark ? derived.darkAccent : derived.lightAccent);
        body.style.setProperty('--mochi-accent-2', isDark ? derived.darkAccent2 : derived.lightAccent2);
        body.style.setProperty('--mochi-accent-ink', isDark ? derived.darkAccentInk : derived.lightAccentInk);
        body.style.setProperty('--mochi-send-ink', isDark ? derived.darkSendInk : derived.lightSendInk);
        body.style.setProperty('--mochi-accent-rgb', isDark ? derived.darkRgb : derived.rgb);
      }
    }

    lastAppliedFamily = family;
    applyHiddenNav();
  }

  /* ── 快捷切肤浮层（纯 DOM，零 innerHTML） ── */
  function closeQuickSwitcher() {
    const pop = document.getElementById(NAV_POP_ID);
    if (pop && pop.parentNode) pop.parentNode.removeChild(pop);
    if (outsideClickHandler) {
      document.removeEventListener('pointerdown', outsideClickHandler, true);
      outsideClickHandler = null;
    }
  }

  function openQuickSwitcher(anchorEl) {
    const Bus = window.HarnessThemeBus;
    if (!Bus) return;
    ensureStyle(UI_STYLE_ID, QUICK_POP_CSS);
    if (document.getElementById(NAV_POP_ID)) {
      closeQuickSwitcher();
      return;
    }

    const eff = Bus.getEffective('host');
    const ext = getExternalSkinStatus();
    const pop = document.createElement('div');
    pop.id = NAV_POP_ID;

    if (ext.detected) {
      const banner = document.createElement('div');
      banner.className = 'ht-pop-banner';
      const txt = document.createElement('div');
      txt.textContent = ext.mode === 'takeover'
        ? '已接管独立版 dsh-harness-os 外观，随时可切回让独立版接管。'
        : '检测到独立版 dsh-harness-os 正在运行，已自动避让宿主皮肤（6 模块弹窗仍正常联动）。';
      banner.appendChild(txt);
      const acts = document.createElement('div');
      acts.className = 'ht-pop-banner-acts';
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = ext.mode === 'takeover' ? 'ht-pop-btn ghost' : 'ht-pop-btn';
      toggleBtn.textContent = ext.mode === 'takeover' ? '释放给独立版' : '由 Studio 接管';
      toggleBtn.addEventListener('click', () => {
        if (ext.mode === 'takeover') releaseExternalSkin();
        else takeOverExternalSkin();
        closeQuickSwitcher();
      });
      acts.appendChild(toggleBtn);
      banner.appendChild(acts);
      pop.appendChild(banner);
    }

    const themeSec = document.createElement('div');
    themeSec.className = 'ht-pop-sec';
    const row = document.createElement('div');
    row.className = 'ht-pop-row';
    const title = document.createElement('span');
    title.className = 'ht-pop-title';
    title.textContent = '外观风格';
    const nativeBtn = document.createElement('button');
    nativeBtn.type = 'button';
    nativeBtn.className = 'ht-pop-reset';
    nativeBtn.textContent = !eff.active ? '当前原版' : '恢复原版';
    nativeBtn.addEventListener('click', () => {
      Bus.disableHost();
      closeQuickSwitcher();
    });
    row.appendChild(title);
    row.appendChild(nativeBtn);
    themeSec.appendChild(row);

    const seg = document.createElement('div');
    seg.className = 'ht-pop-seg';
    const quickThemes = [
      { family: 'suite', variant: 'her', label: '素白' },
      { family: 'suite', variant: 'spring', label: '春带彩' },
      { family: 'suite', variant: 'night', label: '暗夜' },
      { family: 'archive', variant: 'default', label: '档案' },
      { family: 'mochi', variant: 'peach', label: '麻薯' },
    ];
    for (const qt of quickThemes) {
      const tb = document.createElement('button');
      tb.type = 'button';
      tb.textContent = qt.label;
      const isCur = eff.active && (
        qt.family === 'suite'
          ? (eff.family === 'suite' && eff.variant === qt.variant)
          : eff.family === qt.family
      );
      tb.setAttribute('aria-pressed', String(isCur));
      tb.addEventListener('click', () => {
        if (isExternalDshHarnessOsPresent() && !externalTakeover) {
          saveTakeoverPref(true);
        }
        Bus.setGlobal({ enabled: true, family: qt.family, variant: qt.variant });
        seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === tb)));
        nativeBtn.textContent = '恢复原版';
      });
      seg.appendChild(tb);
    }
    themeSec.appendChild(seg);
    pop.appendChild(themeSec);

    const foot = document.createElement('div');
    foot.className = 'ht-pop-foot';
    const settingsBtn = document.createElement('button');
    settingsBtn.type = 'button';
    settingsBtn.className = 'ht-pop-settings';
    const sLbl = document.createElement('span');
    sLbl.textContent = 'Harness Studio 外观设置';
    const sArr = document.createElement('span');
    sArr.textContent = '→';
    settingsBtn.appendChild(sLbl);
    settingsBtn.appendChild(sArr);
    settingsBtn.addEventListener('click', () => {
      closeQuickSwitcher();
      if (studioRef && typeof studioRef.openStudioSettings === 'function') {
        studioRef.openStudioSettings('appearance');
      } else if (window.__harnessStudio && typeof window.__harnessStudio.open === 'function') {
        window.__harnessStudio.open('appearance');
      }
    });
    foot.appendChild(settingsBtn);
    pop.appendChild(foot);

    document.body.appendChild(pop);
    const rect = anchorEl && typeof anchorEl.getBoundingClientRect === 'function'
      ? anchorEl.getBoundingClientRect()
      : { left: window.innerWidth - 300, top: 44, bottom: 44 };
    const pr = pop.getBoundingClientRect();
    pop.style.left = Math.min(Math.max(12, rect.left), window.innerWidth - pr.width - 12) + 'px';
    const top = Math.min(window.innerHeight - pr.height - 12, (rect.bottom || rect.top + 30) + 8);
    pop.style.top = Math.max(12, top) + 'px';

    outsideClickHandler = (ev) => {
      if (pop.contains(ev.target)) return;
      if (anchorEl && anchorEl.contains && anchorEl.contains(ev.target)) return;
      closeQuickSwitcher();
    };
    document.addEventListener('pointerdown', outsideClickHandler, true);
  }

  function takeOverExternalSkin() {
    saveTakeoverPref(true);
    applyHostState();
    return getExternalSkinStatus();
  }

  function releaseExternalSkin() {
    saveTakeoverPref(false);
    clearHostThemeDom();
    restoreExternalDshHarnessOs();
    return getExternalSkinStatus();
  }

  function persistThemeToHost(actionPayload) {
    if (!studioRef || typeof studioRef.studioRpc !== 'function') return;
    studioRef.studioRpc('themeUpdate', actionPayload).then((res) => {
      if (res && res.ok && res.theme && window.HarnessThemeBus) {
        window.HarnessThemeBus.ingestState(res.theme, { reason: 'host-rpc' });
      }
    }).catch(() => {});
  }

  function getCompatSettings() {
    const Bus = window.HarnessThemeBus;
    const st = Bus ? Bus.getState() : { global: { enabled: false, family: 'suite', variant: 'spring', appearance: 'auto', accent: '', options: {} }, overrides: {} };
    const g = st.global || {};
    return {
      enabled: Boolean(g.enabled),
      palette: g.family === 'suite' ? g.variant : (g.appearance === 'dark' ? 'night' : g.appearance === 'light' ? 'her' : 'auto'),
      family: g.family || 'suite',
      variant: g.variant || 'spring',
      appearance: g.appearance || 'auto',
      accent: g.accent || '',
      options: { ...(g.options || {}) },
      overrides: { ...(st.overrides || {}) },
      showSidebarPill: Boolean(g.options && g.options.showSidebarPill),
      externalSkin: getExternalSkinStatus(),
    };
  }

  function exportGlobalApi() {
    const Bus = window.HarnessThemeBus;
    window.__harnessTheme = {
      codeHash: 'dsh-v1',
      getState: () => (Bus ? Bus.getState() : null),
      getSettings: getCompatSettings,
      ingestState: (nextState) => Bus && Bus.ingestState(nextState, { reason: 'host-sync', force: true }),
      refreshConfig: (nextState) => Bus && Bus.ingestState(nextState, { reason: 'host-sync', force: true }),
      setGlobalTheme: (patch, opts) => {
        if (!Bus) return;
        // 用户在 Studio 主动开启或切换皮肤时，若存在独立版 dsh-harness-os 则自动接管避免无效点击
        if (patch && patch.enabled !== false && isExternalDshHarnessOsPresent() && !externalTakeover) {
          saveTakeoverPref(true);
        }
        return Bus.setGlobal(patch, opts);
      },
      disableHostTheme: () => {
        if (!Bus) return;
        return Bus.disableHost();
      },
      setModuleOverride: (moduleId, sel) => Bus && Bus.setModuleOverride(moduleId, sel),
      clearAllOverrides: () => {
        if (!Bus) return;
        const g = Bus.getState().global;
        return Bus.setGlobal(
          { family: g.family, variant: g.variant, appearance: g.appearance, enabled: g.enabled },
          { clearOverrides: true },
        );
      },
      updateSettings: (patch) => {
        if (!Bus || !patch || typeof patch !== 'object') return;
        if (patch.enabled === false && !patch.family && !patch.palette && !patch.variant) {
          Bus.disableHost();
          return;
        }
        if (isExternalDshHarnessOsPresent() && !externalTakeover) {
          saveTakeoverPref(true);
        }
        Bus.setGlobal(patch, {
          clearOverrides: Boolean(patch.family || patch.variant || patch.appearance || patch.palette),
        });
      },
      setPalette: (m) => {
        if (!Bus) return;
        if (isExternalDshHarnessOsPresent() && !externalTakeover) saveTakeoverPref(true);
        return Bus.setGlobal({ enabled: true, family: 'suite', variant: m });
      },
      getSidebarItems: () => collectSidebarNavItems().map((it) => ({
        key: it.key,
        label: it.label,
        visible: !(hiddenNav.has(it.key) || hiddenNav.has('text:' + it.label)),
      })),
      setSidebarItemVisible: (key, visible) => {
        if (!key) return;
        if (visible) hiddenNav.delete(key);
        else hiddenNav.add(key);
        saveHiddenNav();
        applyHiddenNav();
      },
      resetSidebarItems: () => {
        hiddenNav.clear();
        saveHiddenNav();
        applyHiddenNav();
      },
      getExternalSkinStatus,
      takeOverExternalSkin,
      releaseExternalSkin,
      openQuickSwitcher,
      closeQuickSwitcher,
      stop,
    };
  }

  function startObservers() {
    if (studioRef && typeof studioRef.subscribeHostTheme === 'function') {
      unsubHostTheme = studioRef.subscribeHostTheme(() => {
        if (running) applyHostState();
      });
    }

    // 始终监听 body 属性变化（含外部 spring-jade 重新写回 data-jade-palette 或 dsh-harness-os 写入 data-hos）
    if (document.body) {
      bodyObs = new MutationObserver((records) => {
        if (!running) return;
        const hitJade = records.some((r) => r.attributeName === 'data-jade-palette');
        if (hitJade) {
          if (lastAppliedFamily && document.body.hasAttribute('data-jade-palette')) {
            pauseExternalSpringJade();
          }
          return;
        }
        if (!unsubHostTheme) applyHostState();
      });
      bodyObs.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-ds-dark-theme', 'data-hos', 'data-jade-palette', 'class'],
      });
    }

    // 观察独立版 dsh-harness-os 延迟注入或侧栏重载
    if (document.body) {
      domObs = new MutationObserver(() => {
        if (!running) return;
        applyHiddenNav();
        if (externalTakeover && isExternalDshHarnessOsActive()) {
          pauseExternalDshHarnessOs();
        }
        if (lastAppliedFamily && document.body && document.body.hasAttribute('data-jade-palette')) {
          pauseExternalSpringJade();
        }
      });
      domObs.observe(document.body, { childList: true, subtree: false });
    }

    if (window.matchMedia) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaListener = () => {
        if (running) applyHostState();
      };
      if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', mediaListener);
    }
  }

  async function start(ctx) {
    if (running) {
      applyHostState();
      return;
    }
    running = true;
    studioRef = (ctx && ctx.studio) || window.__DSH_HARNESS_STUDIO__ || null;

    const Bus = window.HarnessThemeBus;
    if (Bus) {
      if (ctx && ctx.themeState && ctx.themeState.global) {
        Bus.ingestState(ctx.themeState, { reason: 'boot', force: true });
      }
      unsubBus = Bus.subscribe(() => {
        if (running) applyHostState();
      });
    }

    exportGlobalApi();
    startObservers();
    applyHostState();

    // 后台与 ~/.harness-studio/theme.json 对齐最新状态
    if (studioRef && typeof studioRef.studioRpc === 'function') {
      studioRef.studioRpc('themeGet').then((res) => {
        if (running && res && res.ok && res.theme && window.HarnessThemeBus) {
          window.HarnessThemeBus.ingestState(res.theme, { reason: 'host-boot', force: true });
        }
      }).catch(() => {});
    }
  }

  function stop() {
    if (!running) return;
    running = false;
    closeQuickSwitcher();
    if (unsubBus) { try { unsubBus(); } catch {} unsubBus = null; }
    if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
    if (bodyObs) { bodyObs.disconnect(); bodyObs = null; }
    if (domObs) { domObs.disconnect(); domObs = null; }
    if (mediaQuery && mediaListener && mediaQuery.removeEventListener) {
      try { mediaQuery.removeEventListener('change', mediaListener); } catch {}
    }
    mediaQuery = null;
    mediaListener = null;
    clearHostThemeDom();
    removeStyle(UI_STYLE_ID);
    removeStyle(NAV_HIDE_STYLE_ID);
    restoreHiddenNav();
    restoreExternalDshHarnessOs();
    restoreExternalSpringJade();
  }

  const adapter = {
    id: MODULE_ID,
    mountType: 'theme',
    start,
    stop,
    open: (opts) => openQuickSwitcher(opts && opts.anchorEl),
    close: closeQuickSwitcher,
    toggle: (opts) => openQuickSwitcher(opts && opts.anchorEl),
    isOpen: () => Boolean(document.getElementById(NAV_POP_ID)),
    onThemeChange: () => {
      if (running) applyHostState();
    },
  };

  if (window.__DSH_HARNESS_STUDIO__ && typeof window.__DSH_HARNESS_STUDIO__.registerModule === 'function') {
    window.__DSH_HARNESS_STUDIO__.registerModule(MODULE_ID, adapter);
  }
})();
})();

/* ===== [SECTION] client/modules/mind-pack.js ===== */
;(function () {
/* Harness Studio · DSH 思维行囊顶栏挂件与悬浮弹窗模块（mind-pack）
 * 1:1 复刻原版 Mind Pack：
 *   - DSH 顶栏圆形背包入口 + 未归档数量徽标（并向 4 大弹窗头部暴露 window.__mindPack）
 *   - Shadow DOM 悬浮弹窗（直接加载原版 core.css + core.js + shared/design/*）
 *   - 可拖拽悬浮 Pin 球（贴边吸附、点击展开迷你输入卡、跨页面常驻）
 *   - 快捷记灵感、编辑/置顶/归档、Codex 跨端同步、一键转为 DSH 新会话草稿
 */
(function () {
  'use strict';

  const MODULE_ID = 'mind-pack';
  const HOST_ID = 'mind-pack-host';
  const TOPBAR_BTN_ID = 'hs-topbar-mind-pack-btn';
  const TOPBAR_STYLE_ID = 'hs-topbar-mind-pack-css';
  const BADGE_MUTE_KEY = 'mind-pack-badge-muted-count';
  const PIN_KEY = 'mp-pin-widget-v1';

  const BACKPACK_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:16px;height:16px;display:block;"><path d="M9.4 6.2V4.9a2.6 2.6 0 0 1 5.2 0v1.3"/><rect x="5" y="6.3" width="14" height="14" rx="4.2" fill="currentColor" fill-opacity=".11"/><path d="M5 10.7H3.7a1.2 1.2 0 0 0-1.2 1.2v3.6a1.2 1.2 0 0 0 1.2 1.2H5"/><path d="M19 10.7h1.3a1.2 1.2 0 0 1 1.2 1.2v3.6a1.2 1.2 0 0 1-1.2 1.2H19"/><path d="M5.4 10.4c2 1.45 4.2 2.15 6.6 2.15s4.6-.7 6.6-2.15"/><rect x="10.7" y="11.1" width="2.6" height="2.7" rx="1" fill="currentColor" fill-opacity=".22"/><path d="M8.6 16.7h6.8"/></svg>';

  const TOPBAR_BTN_CSS = [
    '#' + TOPBAR_BTN_ID + '{position:relative;appearance:none;width:30px;height:30px;padding:0;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,rgba(125,125,135,.22));background:var(--dsw-alias-bg-layer-1,rgba(255,255,255,.82));color:var(--dsw-alias-label-primary,#1b1d22);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 8px rgba(0,0,0,.06);transition:transform .24s cubic-bezier(.3,1.36,.5,1),background-color .16s ease,border-color .16s ease,color .16s ease}',
    '#' + TOPBAR_BTN_ID + ':hover{transform:translateY(-1px);background:var(--dsw-alias-bg-layer-2,#f3f4f7);border-color:var(--dsw-alias-border-l3,rgba(125,125,135,.36))}',
    '#' + TOPBAR_BTN_ID + '[aria-expanded="true"]{background:var(--dsw-alias-button-primary-fill,#1b1d22);color:var(--dsw-alias-label-primary-inverted,#ffffff);border-color:transparent}',
    '#' + TOPBAR_BTN_ID + ' [data-mp-badge]{position:absolute;top:-4px;right:-4px;min-width:15px;height:15px;padding:0 3.5px;border-radius:999px;background:var(--dsw-alias-brand-primary,#1b1d22);color:var(--dsw-alias-label-primary-inverted,#ffffff);font-size:9.5px;font-weight:700;line-height:15px;text-align:center;pointer-events:none;box-sizing:border-box}',
    '#' + TOPBAR_BTN_ID + ' [data-mp-badge][hidden]{display:none !important}',
    'body[data-hs-theme="1"][data-theme-family="archive"] #' + TOPBAR_BTN_ID + '{border-radius:0 !important;backdrop-filter:none}',
  ].join('\n');

  const EXTRA_SHADOW_CSS = [
    '.mp-shell,.mp-pin-orb,.mp-pin-card{pointer-events:auto;}',
    '.mp-pin-orb.mp-snapping{transition:left .24s cubic-bezier(.22,1,.36,1),top .24s cubic-bezier(.22,1,.36,1),transform var(--tsp) var(--spring) !important;}',
  ].join('\n');

  let running = false;
  let studioRef = null;
  let ctxRef = null;
  let counts = { active_notes: 0, pinned_notes: 0, today_notes: 0, archived_notes: 0 };
  let popoverHandle = null;
  let ui = null;
  let uiPromise = null;
  let topbarBtn = null;
  let unsubTheme = null;
  let unsubHostTheme = null;
  let unsubCounts = null;
  let pollTimer = null;
  let onKeyDownRef = null;
  let onPointerDownRef = null;
  let onOrbPointerUpRef = null;
  let onResizeRef = null;
  let shellPosObs = null;
  let openedFromTopbar = false;
  let topbarSafeTop = 56;

  function readMutedCount() {
    try {
      const raw = localStorage.getItem(BADGE_MUTE_KEY);
      if (raw === null || raw === '') return null;
      const n = Number(raw);
      return Number.isFinite(n) && n >= 0 ? n : null;
    } catch {
      return null;
    }
  }

  function writeMutedCount(n) {
    try {
      if (n === null || n === undefined) localStorage.removeItem(BADGE_MUTE_KEY);
      else localStorage.setItem(BADGE_MUTE_KEY, String(Math.max(0, Number(n) || 0)));
    } catch {}
  }

  function effectiveBadgeCount() {
    const raw = Number(counts && counts.active_notes || 0);
    if (raw <= 0) {
      if (readMutedCount() !== null) writeMutedCount(null);
      return 0;
    }
    const muted = readMutedCount();
    if (muted !== null) {
      if (raw <= muted) return 0;
      writeMutedCount(null);
    }
    return raw;
  }

  function syncMountedBadges() {
    try {
      const cnt = effectiveBadgeCount();
      document.querySelectorAll('[data-mp-badge]').forEach((el) => {
        el.textContent = cnt > 0 ? String(cnt) : '';
        el.hidden = cnt <= 0;
      });
    } catch {}
  }

  function syncTopbarState() {
    if (!topbarBtn) return;
    topbarBtn.setAttribute('aria-expanded', String(Boolean(ui && ui.isOpen())));
  }

  function emitCounts(c) {
    if (c && typeof c === 'object') {
      counts = Object.assign({}, counts, c);
    }
    syncMountedBadges();
    try {
      window.dispatchEvent(new CustomEvent('mind-pack:counts', { detail: counts }));
    } catch {}
  }

  function isHostDark() {
    if (studioRef && typeof studioRef.isHostDark === 'function') return Boolean(studioRef.isHostDark());
    const b = document.body;
    return Boolean(b && b.hasAttribute('data-ds-dark-theme') && b.getAttribute('data-ds-dark-theme') !== 'false');
  }

  function syncSkin() {
    if (window.HarnessThemeBus) {
      window.HarnessThemeBus.setHostDarkHint(isHostDark());
    }
    if (ui && typeof ui.syncTheme === 'function') {
      ui.syncTheme();
    } else if (ui && typeof ui.setPalette === 'function') {
      ui.setPalette();
    }
  }

  async function moduleRpc(action, payload = {}) {
    if (action === 'start_conversation') {
      let backendRes = null;
      if (ctxRef && typeof ctxRef.rpc === 'function') {
        backendRes = await ctxRef.rpc('start_conversation', payload).catch(() => null);
      }
      const prompt = (backendRes && backendRes.prompt) || payload.prompt || '';
      const title = (backendRes && backendRes.title) || payload.title || '来自思维行囊的新会话';
      if (backendRes && backendRes.ok && backendRes.conversation_id && backendRes.mode !== 'dsh_draft' && backendRes.mode !== 'client_start') {
        return backendRes;
      }
      if (studioRef && typeof studioRef.startSession === 'function' && prompt) {
        try {
          studioRef.startSession(prompt, { title, whenDraftExists: 'append' });
          return {
            ok: true,
            mode: 'dsh_draft',
            conversation_id: (backendRes && backendRes.conversation_id) || ('dsh-draft:' + Date.now().toString(36)),
            title,
            prompt,
          };
        } catch (err) {
          return { ok: false, error: '填入 DSH 草稿失败：' + String(err && err.message || err) };
        }
      }
      return backendRes || { ok: false, error: '无法开启 DSH 新会话草稿' };
    }

    if (action === 'note_add') {
      const nextPayload = Object.assign({ client: 'dsh' }, payload);
      if (nextPayload.client === 'antigravity') nextPayload.client = 'dsh';
      if (ctxRef && typeof ctxRef.rpc === 'function') {
        return ctxRef.rpc('note_add', nextPayload);
      }
    }

    if (action === 'note_update' && payload && String(payload.linked_conversation_id || '').startsWith('dsh-draft:')) {
      const cleanPayload = Object.assign({}, payload);
      delete cleanPayload.linked_conversation_id;
      if (ctxRef && typeof ctxRef.rpc === 'function') {
        return ctxRef.rpc('note_update', cleanPayload);
      }
    }

    if (ctxRef && typeof ctxRef.rpc === 'function') {
      return ctxRef.rpc(action, payload);
    }
    if (studioRef && typeof studioRef.moduleRpc === 'function') {
      return studioRef.moduleRpc(MODULE_ID, action, payload);
    }
    return { ok: false, offline: true, error: '思维行囊后台未就绪，请稍后再试' };
  }

  function navigateConversation(convId) {
    if (!convId) return;
    if (ui) ui.close();
    syncTopbarState();
    if (String(convId).startsWith('dsh-draft:')) return;
    if (studioRef && typeof studioRef.openSession === 'function') {
      studioRef.openSession(String(convId));
    }
  }

  /* ── 悬浮 Pin 球贴边吸附增强 ── */
  function snapPinOrbToEdge(shadow) {
    if (!shadow) return;
    const orb = shadow.querySelector('.mp-pin-orb[data-pin-widget]');
    if (!orb) return;
    const rect = orb.getBoundingClientRect();
    if (!rect.width) return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const margin = 14;
    const centerX = rect.left + rect.width / 2;
    const targetX = centerX < vw / 2 ? margin : Math.max(margin, vw - rect.width - margin);
    const targetY = Math.max(margin, Math.min(vh - rect.height - margin, Math.round(rect.top)));

    orb.classList.add('mp-snapping');
    orb.style.left = targetX + 'px';
    orb.style.top = targetY + 'px';
    setTimeout(() => { orb.classList.remove('mp-snapping'); }, 260);

    try {
      const raw = localStorage.getItem(PIN_KEY);
      const saved = raw ? JSON.parse(raw) : {};
      saved.x = Math.round(targetX);
      saved.y = Math.round(targetY);
      localStorage.setItem(PIN_KEY, JSON.stringify(saved));
    } catch {}
  }

  function computeTopbarSafeTop(anchorRect) {
    const slot = document.getElementById('dsh-hs-topbar-widgets');
    const slotRect = slot && typeof slot.getBoundingClientRect === 'function' ? slot.getBoundingClientRect() : null;
    const bottom = Math.max(
      slotRect && slotRect.bottom > 0 ? slotRect.bottom : 0,
      anchorRect && anchorRect.bottom > 0 ? anchorRect.bottom : 0,
      44,
    );
    return Math.max(54, Math.round(bottom + 10));
  }

  function applyTopbarSafePosition() {
    if (!openedFromTopbar || !popoverHandle || !popoverHandle.shadow) return;
    const shell = popoverHandle.shadow.querySelector('[data-shell]');
    if (!shell || shell.hidden || shell.classList.contains('dragging') || shell.classList.contains('resizing')) return;
    const curTop = parseFloat(shell.style.top);
    if (!Number.isFinite(curTop) || curTop < topbarSafeTop) {
      const vh = window.innerHeight || 800;
      const maxH = Math.max(240, vh - topbarSafeTop - 16);
      shell.style.top = topbarSafeTop + 'px';
      shell.style.maxHeight = maxH + 'px';
    }
  }

  async function ensureUI() {
    if (ui && popoverHandle && popoverHandle.host && document.body.contains(popoverHandle.host)) {
      return ui;
    }
    if (uiPromise) return uiPromise;

    uiPromise = (async () => {
      if (!studioRef || typeof studioRef.loadModuleAssets !== 'function') {
        throw new Error('缺少 studio.loadModuleAssets');
      }
      const loaded = await studioRef.loadModuleAssets(MODULE_ID, { extraCss: EXTRA_SHADOW_CSS });
      if (typeof window.createMindPackUI !== 'function') {
        throw new Error('思维行囊核心脚本未加载');
      }

      const old = document.getElementById(HOST_ID);
      if (old) old.remove();

      if (studioRef.popovers && typeof studioRef.popovers.createHost === 'function') {
        popoverHandle = studioRef.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          layer: 'widget',
          css: loaded.css || '',
          onEscape: () => {
            if (!ui || !ui.isOpen()) return false;
            const handled = ui.handleEscape();
            syncTopbarState();
            if (!ui.isOpen() && popoverHandle && typeof popoverHandle.markClosed === 'function') {
              popoverHandle.markClosed();
            }
            return handled;
          },
        });
      } else {
        const host = document.createElement('div');
        host.id = HOST_ID;
        document.body.appendChild(host);
        const shadow = host.attachShadow({ mode: 'open' });
        const styleEl = document.createElement('style');
        styleEl.textContent = loaded.css || '';
        shadow.appendChild(styleEl);
        const mount = document.createElement('div');
        shadow.appendChild(mount);
        popoverHandle = {
          host,
          shadow,
          mount,
          styleEl,
          bringToFront: () => {},
          destroy: () => host.remove(),
        };
      }

      ui = window.createMindPackUI({
        mount: popoverHandle.mount,
        rpc: moduleRpc,
        onNavigate: navigateConversation,
        onCountsChange: emitCounts,
      });

      // 悬浮 Pin 球拖动松手后平滑贴边吸附
      onOrbPointerUpRef = () => {
        if (!running || !popoverHandle) return;
        const orb = popoverHandle.shadow && popoverHandle.shadow.querySelector('.mp-pin-orb[data-pin-widget]');
        if (!orb) return;
        setTimeout(() => {
          if (running && popoverHandle) snapPinOrbToEdge(popoverHandle.shadow);
        }, 20);
      };
      window.addEventListener('pointerup', onOrbPointerUpRef, true);

      onResizeRef = () => {
        if (running && popoverHandle) snapPinOrbToEdge(popoverHandle.shadow);
      };
      window.addEventListener('resize', onResizeRef);

      // 监听 core.js 内部重绘，确保顶栏打开态不会把 top 重置回 18px 遮住顶栏按钮；一旦用户拖动即交还自由定位
      popoverHandle.shadow.addEventListener('pointerdown', (ev) => {
        const target = ev.target;
        if (target && typeof target.closest === 'function' && target.closest('[data-drag]') && !target.closest('button')) {
          openedFromTopbar = false;
        }
      }, true);
      shellPosObs = new MutationObserver(() => {
        if (running && openedFromTopbar) applyTopbarSafePosition();
      });
      shellPosObs.observe(popoverHandle.mount, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style'],
      });

      syncSkin();
      return ui;
    })().finally(() => {
      uiPromise = null;
    });

    return uiPromise;
  }

  function ensureTopbarStyle() {
    let el = document.getElementById(TOPBAR_STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = TOPBAR_STYLE_ID;
      (document.head || document.documentElement).appendChild(el);
    }
    el.textContent = TOPBAR_BTN_CSS;
  }

  function mountTopbarButton() {
    if (!studioRef || typeof studioRef.getTopbarWidgetSlot !== 'function') return;
    const slot = studioRef.getTopbarWidgetSlot();
    if (!slot) return;
    ensureTopbarStyle();

    const old = document.getElementById(TOPBAR_BTN_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    const btn = document.createElement('button');
    btn.id = TOPBAR_BTN_ID;
    btn.type = 'button';
    btn.setAttribute('data-mp-btn', 'topbar');
    btn.setAttribute('data-hs-widget-btn', MODULE_ID);
    btn.setAttribute('data-action', 'open-mind-pack');
    btn.title = '思维行囊（随手记灵感 / 悬浮球）';
    btn.setAttribute('aria-label', '思维行囊');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = BACKPACK_ICON_SVG + '<span data-mp-badge hidden></span>';
    btn.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      if (window.__praiseMe && typeof window.__praiseMe.close === 'function') {
        try { window.__praiseMe.close(); } catch {}
      }
      await toggle(btn.getBoundingClientRect(), null);
    });

    // 思维行囊放顶栏挂件位第一位（左侧）
    if (slot.firstChild) slot.insertBefore(btn, slot.firstChild);
    else slot.appendChild(btn);
    topbarBtn = btn;
    syncMountedBadges();
  }

  function renderButtonHtml(opts = {}) {
    const cls = String(opts.className || '').replace(/"/g, '&quot;');
    const actionAttr = opts.extraAttr ? String(opts.extraAttr) : 'data-action="open-mind-pack"';
    const extraStyle = String(
      opts.style || 'position:relative;display:inline-flex;align-items:center;justify-content:center;',
    );
    const cnt = effectiveBadgeCount();
    const badgeHtml = `<span data-mp-badge${cnt > 0 ? '' : ' hidden'} style="position:absolute;top:-4px;right:-4px;min-width:15px;height:15px;padding:0 3px;border-radius:999px;background:var(--acc,var(--ink,#1b1d22));color:var(--on-ink,#fff);font-size:9.5px;font-weight:700;line-height:15px;text-align:center;pointer-events:none;">${cnt > 0 ? cnt : ''}</span>`;
    return `<button type="button" class="${cls}" data-mp-btn="panel" ${actionAttr} title="打开独立思维行囊" aria-label="思维行囊" style="${extraStyle}">${BACKPACK_ICON_SVG}${badgeHtml}</button>`;
  }

  async function open(anchorRect = null, hostRect = null) {
    const inst = await ensureUI();
    syncSkin();
    if (popoverHandle && typeof popoverHandle.markOpen === 'function') popoverHandle.markOpen();
    else if (popoverHandle && typeof popoverHandle.bringToFront === 'function') popoverHandle.bringToFront();
    const isTopbarAnchor = !hostRect && Boolean(!anchorRect || anchorRect.top < 84);
    openedFromTopbar = isTopbarAnchor;
    let openAnchor = anchorRect;
    if (isTopbarAnchor) {
      topbarSafeTop = computeTopbarSafeTop(anchorRect);
      openAnchor = anchorRect
        ? { left: anchorRect.left, right: anchorRect.right, top: topbarSafeTop + 10, bottom: topbarSafeTop + 10 }
        : { left: window.innerWidth - 60, right: window.innerWidth - 16, top: topbarSafeTop + 10, bottom: topbarSafeTop + 10 };
    }
    inst.open(openAnchor, hostRect);
    if (isTopbarAnchor) {
      applyTopbarSafePosition();
      requestAnimationFrame(() => applyTopbarSafePosition());
    }
    syncTopbarState();
  }

  function close() {
    openedFromTopbar = false;
    if (ui) ui.close();
    if (popoverHandle && typeof popoverHandle.markClosed === 'function') popoverHandle.markClosed();
    syncTopbarState();
  }

  async function toggle(anchorRect = null, hostRect = null) {
    if (ui && ui.isOpen()) {
      close();
      return;
    }
    await open(anchorRect, hostRect);
  }

  async function pin() {
    const inst = await ensureUI();
    syncSkin();
    inst.setPinned(true);
  }

  async function addNote(payload = {}) {
    await ensureUI().catch(() => {});
    const res = await moduleRpc('note_add', Object.assign({ source: 'plugin', client: 'dsh' }, payload));
    if (res && res.ok) {
      if (res.counts) emitCounts(res.counts);
      if (ui) ui.refreshNotes();
    }
    return res;
  }

  async function refreshCounts() {
    if (!running) return;
    const res = await moduleRpc('health', {}).catch(() => null);
    if (res && res.ok && res.counts) {
      emitCounts(res.counts);
    }
  }

  function exportGlobalApi() {
    window.__mindPack = {
      codeHash: 'dsh-v1',
      hostId: HOST_ID,
      iconSvg: BACKPACK_ICON_SVG,
      renderButtonHtml,
      _onCounts: (c, eventType = '') => {
        emitCounts(c);
        if (eventType && eventType !== 'hello' && ui && (ui.isOpen() || ui.isPinned())) {
          ui.refreshNotes();
        }
      },
      getCounts: () => Object.assign({}, counts),
      getVisibleBadgeCount: () => effectiveBadgeCount(),
      clearBadge: () => {
        writeMutedCount(Number(counts && counts.active_notes || 0));
        syncMountedBadges();
        try {
          window.dispatchEvent(new CustomEvent('mind-pack:counts', { detail: counts }));
        } catch {}
        return { ok: true, visible: 0, active_notes: Number(counts && counts.active_notes || 0) };
      },
      open: (anchorRect = null, hostRect = null) => { open(anchorRect, hostRect).catch(() => {}); },
      close,
      toggle: (anchorRect = null, hostRect = null) => { toggle(anchorRect, hostRect).catch(() => {}); },
      pin: () => { pin().catch(() => {}); },
      add: addNote,
      isOpen: () => Boolean(ui && ui.isOpen()),
      stop,
    };
  }

  async function start(ctx) {
    if (running) return;
    running = true;
    ctxRef = ctx || null;
    studioRef = (ctx && ctx.studio) || window.__DSH_HARNESS_STUDIO__ || null;

    if (window.HarnessThemeBus) {
      if (ctx && ctx.themeState) {
        window.HarnessThemeBus.ingestState(ctx.themeState, { reason: 'boot' });
      }
      window.HarnessThemeBus.registerModulePersister(MODULE_ID, (payload) => {
        moduleRpc('theme_update', payload).then((res) => {
          if (res && res.ok && res.theme && window.HarnessThemeBus) {
            window.HarnessThemeBus.ingestState(res.theme, { reason: 'module-rpc' });
          }
        }).catch(() => {});
      });
      unsubTheme = window.HarnessThemeBus.subscribe(() => {
        if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
      });
    }

    if (studioRef && typeof studioRef.subscribeHostTheme === 'function') {
      unsubHostTheme = studioRef.subscribeHostTheme(() => syncSkin());
    }
    if (studioRef && typeof studioRef.on === 'function') {
      unsubCounts = studioRef.on('counts', (ev) => {
        if (ev && ev.moduleId === MODULE_ID && ev.counts) {
          emitCounts(ev.counts);
          if (ui && (ui.isOpen() || ui.isPinned())) ui.refreshNotes();
        }
      });
    }

    onKeyDownRef = (e) => {
      if (e.key === 'Escape' && ui && ui.isOpen()) {
        if (ui.handleEscape()) {
          e.preventDefault();
          e.stopPropagation();
          syncTopbarState();
        }
      }
    };
    onPointerDownRef = (e) => {
      if (!ui || !ui.isOpen() || ui.isPinned()) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      if (path.some((el) => el && el.id === HOST_ID)) return;
      if (path.some((el) => el && el.getAttribute && (
        el.hasAttribute('data-mp-btn') ||
        el.getAttribute('data-action') === 'open-mind-pack' ||
        el.getAttribute('data-act') === 'open-mind-pack' ||
        el.getAttribute('data-action') === 'open_mind_pack'
      ))) return;
      close();
    };
    window.addEventListener('keydown', onKeyDownRef, true);
    window.addEventListener('pointerdown', onPointerDownRef, true);

    exportGlobalApi();
    mountTopbarButton();

    // 若用户之前钉住了悬浮 Pin 球，启动后立即挂载出来跨页面常驻
    let wasPinned = false;
    try {
      const savedPin = JSON.parse(localStorage.getItem(PIN_KEY) || '{}');
      wasPinned = Boolean(savedPin && savedPin.pinned);
    } catch {}
    if (wasPinned) {
      ensureUI().catch(() => {});
    }

    refreshCounts();
    pollTimer = setInterval(() => {
      if (running && !document.hidden) refreshCounts();
    }, 20000);

    try {
      window.dispatchEvent(new CustomEvent('mind-pack:ready', { detail: counts }));
    } catch {}
  }

  function stop() {
    if (!running) return;
    running = false;
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (unsubTheme) { try { unsubTheme(); } catch {} unsubTheme = null; }
    if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
    if (unsubCounts) { try { unsubCounts(); } catch {} unsubCounts = null; }
    if (window.HarnessThemeBus) window.HarnessThemeBus.registerModulePersister(MODULE_ID, null);
    if (onKeyDownRef) { window.removeEventListener('keydown', onKeyDownRef, true); onKeyDownRef = null; }
    if (onPointerDownRef) { window.removeEventListener('pointerdown', onPointerDownRef, true); onPointerDownRef = null; }
    if (onOrbPointerUpRef) { window.removeEventListener('pointerup', onOrbPointerUpRef, true); onOrbPointerUpRef = null; }
    if (onResizeRef) { window.removeEventListener('resize', onResizeRef); onResizeRef = null; }
    if (shellPosObs) { shellPosObs.disconnect(); shellPosObs = null; }
    openedFromTopbar = false;
    if (topbarBtn && topbarBtn.parentNode) topbarBtn.parentNode.removeChild(topbarBtn);
    topbarBtn = null;
    const styleEl = document.getElementById(TOPBAR_STYLE_ID);
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    if (popoverHandle && typeof popoverHandle.destroy === 'function') {
      try { popoverHandle.destroy(); } catch {}
    }
    popoverHandle = null;
    ui = null;
    if (window.__mindPack && window.__mindPack.hostId === HOST_ID) {
      delete window.__mindPack;
    }
  }

  const adapter = {
    id: MODULE_ID,
    mountType: 'widget',
    start,
    stop,
    open: (opts) => open(opts && opts.anchorRect, opts && opts.hostRect),
    close,
    toggle: (opts) => toggle(opts && opts.anchorRect, opts && opts.hostRect),
    isOpen: () => Boolean(ui && ui.isOpen()),
    onThemeChange: () => syncSkin(),
  };

  if (window.__DSH_HARNESS_STUDIO__ && typeof window.__DSH_HARNESS_STUDIO__.registerModule === 'function') {
    window.__DSH_HARNESS_STUDIO__.registerModule(MODULE_ID, adapter);
  }
})();
})();

/* ===== [SECTION] client/modules/praise-me.js ===== */
;(function () {
/* Harness Studio · DSH 超级小熊顶栏挂件与悬浮弹窗模块（praise-me）
 * 1:1 复刻原版 Praise Me（超级小熊 · 我厉害吧）：
 *   - DSH 顶栏芝麻汤圆小团子入口 + 新战绩未读徽标（并向 4 大弹窗头部暴露 window.__praiseMe）
 *   - Shadow DOM 悬浮弹窗（直接加载原版 core.css + core.js + shared/design/*）
 *   - 每日夸夸时间线、摸摸头互动、周期复盘、一键收割 DSH 会话战绩
 *   - 手动记一笔快捷表单 + @@超级小熊 / @@Harness产品经理 联动 DSH 新会话草稿
 */
(function () {
  'use strict';

  const MODULE_ID = 'praise-me';
  const HOST_ID = 'praise-me-host';
  const TOPBAR_BTN_ID = 'hs-topbar-praise-me-btn';
  const TOPBAR_STYLE_ID = 'hs-topbar-praise-me-css';

  const SESAME_ICON_SVG = '<svg viewBox="0 0 110 100" aria-hidden="true" style="width:18px;height:18px;display:block;"><defs><radialGradient id="pm-btn-ses" cx="0.42" cy="0.30" r="0.70"><stop offset="0" stop-color="#ffffff"/><stop offset="0.72" stop-color="#f3f3f6"/><stop offset="1" stop-color="#d7d8de"/></radialGradient></defs><circle cx="32" cy="31" r="12" fill="#222226" stroke="#ffffff" stroke-width="2"/><circle cx="78" cy="31" r="12" fill="#222226" stroke="#ffffff" stroke-width="2"/><path d="M19 63 C19 36 35 23 55 23 C75 23 91 36 91 63 C91 79 77 85 55 85 C33 85 19 79 19 63 Z" fill="url(#pm-btn-ses)" stroke="#222226" stroke-opacity="0.22" stroke-width="2.2"/><ellipse cx="49" cy="38" rx="1.8" ry="2.6" transform="rotate(-16 49 38)" fill="#3f3f46" opacity="0.82"/><ellipse cx="55" cy="35" rx="1.7" ry="2.5" fill="#27272a" opacity="0.88"/><ellipse cx="61" cy="38" rx="1.8" ry="2.6" transform="rotate(16 61 38)" fill="#3f3f46" opacity="0.82"/><circle cx="43" cy="56" r="3.8" fill="#18181b"/><circle cx="67" cy="56" r="3.8" fill="#18181b"/><circle cx="41.6" cy="54.5" r="1.3" fill="#ffffff"/><circle cx="65.6" cy="54.5" r="1.3" fill="#ffffff"/><path d="M50 61 Q55 66 60 61" stroke="#18181b" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>';

  const TOPBAR_BTN_CSS = [
    '#' + TOPBAR_BTN_ID + '{position:relative;appearance:none;width:30px;height:30px;padding:0;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,rgba(125,125,135,.22));background:var(--dsw-alias-bg-layer-1,rgba(255,255,255,.82));color:var(--dsw-alias-label-primary,#1b1d22);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 8px rgba(0,0,0,.06);transition:transform .24s cubic-bezier(.3,1.36,.5,1),background-color .16s ease,border-color .16s ease}',
    '#' + TOPBAR_BTN_ID + ':hover{transform:translateY(-1px) scale(1.04);background:var(--dsw-alias-bg-layer-2,#f3f4f7);border-color:var(--dsw-alias-border-l3,rgba(125,125,135,.36))}',
    '#' + TOPBAR_BTN_ID + '[aria-expanded="true"]{background:var(--dsw-alias-button-primary-fill,#1b1d22);border-color:transparent}',
    '#' + TOPBAR_BTN_ID + ' [data-pm-badge]{position:absolute;top:-4px;right:-4px;min-width:15px;height:15px;padding:0 3.5px;border-radius:999px;background:#e2373a;color:#ffffff;font-size:9.5px;font-weight:700;line-height:15px;text-align:center;pointer-events:none;box-sizing:border-box}',
    '#' + TOPBAR_BTN_ID + ' [data-pm-badge][hidden]{display:none !important}',
    'body[data-hs-theme="1"][data-theme-family="archive"] #' + TOPBAR_BTN_ID + '{border-radius:0 !important;backdrop-filter:none}',
  ].join('\n');

  const EXTRA_SHADOW_CSS = [
    '.pm-shell{pointer-events:auto;}',
    '.pm-manual-box{margin:var(--s-3) var(--s-5) 0;padding:var(--s-3) var(--s-4);border-radius:var(--r-block);background:var(--surface);box-shadow:var(--sh-card);display:flex;flex-direction:column;gap:var(--s-2);flex:none}',
    '.pm-manual-box[hidden]{display:none !important}',
    '.pm-manual-row{display:flex;align-items:center;gap:var(--s-2);flex-wrap:wrap}',
    '.pm-manual-pills{display:flex;align-items:center;gap:var(--s-1);flex-wrap:wrap}',
    '.pm-manual-pill{appearance:none;border:0;height:22px;padding:0 9px;border-radius:var(--r-pill);background:var(--fill-2);color:var(--ink-2);font:500 var(--fs-xs)/1 var(--sans);cursor:pointer;transition:background var(--t1),color var(--t1)}',
    '.pm-manual-pill.is-on{background:var(--ink-bg);color:var(--on-ink)}',
    '.pm-manual-ta{width:100%;min-height:48px;max-height:100px;resize:vertical;padding:var(--s-2) var(--s-3);border-radius:var(--r-sm);border:0;background:var(--field);box-shadow:inset 0 0 0 1px var(--line-2);color:var(--ink);font:400 var(--fs-sm)/var(--lh-body) var(--sans);outline:0;box-sizing:border-box}',
    '.pm-manual-ta:focus{box-shadow:inset 0 0 0 1.5px var(--acc),0 0 0 3px var(--acc-soft)}',
    '.pm-manual-inp{flex:1;min-width:120px;height:var(--h-sm);padding:0 var(--s-3);border-radius:var(--r-sm);border:0;background:var(--field);box-shadow:inset 0 0 0 1px var(--line-2);color:var(--ink);font:400 var(--fs-xs)/1 var(--sans);outline:0;box-sizing:border-box}',
    '.pm-manual-inp:focus{box-shadow:inset 0 0 0 1.5px var(--acc),0 0 0 3px var(--acc-soft)}',
    '.pm-manual-foot{display:flex;align-items:center;justify-content:space-between;gap:var(--s-2);flex-wrap:wrap}',
    '.pm-manual-acts{display:flex;align-items:center;gap:var(--s-2)}',
  ].join('\n');

  const MANUAL_MODULES = [
    { id: 'system-control', label: '系统中控' },
    { id: 'daily-session-hub', label: '任务管理' },
    { id: 'role-manager', label: '角色管理' },
    { id: 'tiny-inbox', label: '团队通讯' },
    { id: 'mind-pack', label: '思维行囊' },
  ];

  let running = false;
  let studioRef = null;
  let ctxRef = null;
  let counts = { total: { all: 0, today: 0, week: 0, unread: 0, tracking: 0 }, by_plugin: {} };
  let popoverHandle = null;
  let ui = null;
  let uiPromise = null;
  let topbarBtn = null;
  let unsubTheme = null;
  let unsubHostTheme = null;
  let unsubCounts = null;
  let pollTimer = null;
  let onKeyDownRef = null;
  let onPointerDownRef = null;
  let shellPosObs = null;
  let openedFromTopbar = false;
  let topbarSafeTop = 56;
  let manualOpen = false;
  let manualPluginId = 'system-control';
  let manualBusy = false;

  function syncTopbarState() {
    if (!topbarBtn) return;
    topbarBtn.setAttribute('aria-expanded', String(Boolean(ui && ui.isOpen())));
  }

  function syncMountedBadges() {
    try {
      document.querySelectorAll('[data-pm-badge]').forEach((el) => {
        const pid = el.getAttribute('data-pm-badge');
        if (!pid) return;
        const n = pid === 'all'
          ? Number(counts && counts.total && counts.total.unread || 0)
          : Number(counts && counts.by_plugin && counts.by_plugin[pid] && counts.by_plugin[pid].unread || 0);
        el.textContent = n > 0 ? String(n) : '';
        el.hidden = n <= 0;
      });
    } catch {}
  }

  function emitCounts(c) {
    if (c && typeof c === 'object') {
      counts = Object.assign({}, counts, c);
    }
    if (ui && typeof ui.setCounts === 'function') ui.setCounts(counts);
    syncMountedBadges();
    try {
      window.dispatchEvent(new CustomEvent('praise-me:counts', { detail: counts }));
    } catch {}
  }

  function isHostDark() {
    if (studioRef && typeof studioRef.isHostDark === 'function') return Boolean(studioRef.isHostDark());
    const b = document.body;
    return Boolean(b && b.hasAttribute('data-ds-dark-theme') && b.getAttribute('data-ds-dark-theme') !== 'false');
  }

  function syncSkin() {
    if (window.HarnessThemeBus) {
      window.HarnessThemeBus.setHostDarkHint(isHostDark());
    }
    if (ui && typeof ui.syncTheme === 'function') {
      ui.syncTheme();
    } else if (ui && typeof ui.setPalette === 'function') {
      ui.setPalette();
    }
  }

  async function moduleRpc(action, payload = {}) {
    if (action === 'dispatch_harness_pm') {
      let backendRes = null;
      if (ctxRef && typeof ctxRef.rpc === 'function') {
        backendRes = await ctxRef.rpc('dispatch_harness_pm', payload, { timeoutMs: 30000 }).catch(() => null);
      }
      if (backendRes && backendRes.ok && backendRes.conversation_id && backendRes.mode !== 'dsh_draft' && backendRes.mode !== 'client_start') {
        return backendRes;
      }
      const prompt = (backendRes && backendRes.prompt) || payload.prompt || '';
      const title = (backendRes && backendRes.title) || payload.title || '超级小熊复盘 · Harness 迭代';
      if (studioRef && typeof studioRef.startSession === 'function' && prompt) {
        try {
          studioRef.startSession(prompt, { title, whenDraftExists: 'append' });
          return {
            ok: true,
            mode: 'dsh_draft',
            conversation_id: (backendRes && backendRes.conversation_id) || ('dsh-draft:' + Date.now().toString(36)),
            title,
            prompt,
          };
        } catch (err) {
          return { ok: false, error: '填入 DSH 草稿失败：' + String(err && err.message || err) };
        }
      }
      return backendRes || { ok: false, error: '无法开启 Harness 产品经理草稿' };
    }

    const opts = action === 'harvest' || action === 'super_generate_report' ? { timeoutMs: 70000 } : {};
    if (ctxRef && typeof ctxRef.rpc === 'function') {
      return ctxRef.rpc(action, payload, opts);
    }
    if (studioRef && typeof studioRef.moduleRpc === 'function') {
      return studioRef.moduleRpc(MODULE_ID, action, payload, opts);
    }
    return { ok: false, offline: true, error: '「超级小熊」后台未就绪，请稍后再试' };
  }

  function navigateConversation(convId) {
    if (!convId) return;
    close();
    if (String(convId).startsWith('dsh-draft:')) return;
    if (studioRef && typeof studioRef.openSession === 'function') {
      studioRef.openSession(String(convId));
    }
  }

  /* ── 非破坏性增强：在超级小熊弹窗注入「手动记一笔」+「@@超级小熊 联动」 ── */
  function attachManualEntryEnhancement(shadow) {
    if (!shadow) return;
    const headActs = shadow.querySelector('.pm-head-acts');
    const harvestBtn = shadow.querySelector('[data-el="harvest-btn"]');
    const workspace = shadow.querySelector('.pm-workspace');
    if (!headActs || !workspace) return;

    // 1. 顶栏增加「记一笔」按钮（与原版按钮样式 100% 统一）
    if (!shadow.querySelector('[data-hs-pm-manual-toggle]')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'h-btn h-btn--soft h-btn--sm';
      btn.setAttribute('data-hs-pm-manual-toggle', '1');
      btn.title = '手动记一条今日战绩或调用 @@超级小熊';
      btn.textContent = '记一笔';
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        manualOpen = !manualOpen;
        syncManualBox(shadow);
        if (manualOpen) {
          const ta = shadow.querySelector('[data-hs-pm-summary]');
          if (ta) setTimeout(() => ta.focus(), 20);
        }
      });
      if (harvestBtn && harvestBtn.parentNode === headActs) {
        headActs.insertBefore(btn, harvestBtn);
      } else {
        headActs.insertBefore(btn, headActs.firstChild);
      }
    }

    // 2. 插入紧凑的手动记一笔表单（默认折叠，不干扰原版视觉）
    if (!shadow.querySelector('[data-hs-pm-manual-box]')) {
      const box = document.createElement('div');
      box.className = 'pm-manual-box';
      box.setAttribute('data-hs-pm-manual-box', '1');
      box.hidden = true;

      const pillsRow = document.createElement('div');
      pillsRow.className = 'pm-manual-pills';
      for (const m of MANUAL_MODULES) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'pm-manual-pill' + (m.id === manualPluginId ? ' is-on' : '');
        pill.setAttribute('data-hs-pm-mod', m.id);
        pill.textContent = m.label;
        pill.addEventListener('click', () => {
          manualPluginId = m.id;
          pillsRow.querySelectorAll('.pm-manual-pill').forEach((p) => {
            p.classList.toggle('is-on', p.getAttribute('data-hs-pm-mod') === manualPluginId);
          });
        });
        pillsRow.appendChild(pill);
      }

      const ta = document.createElement('textarea');
      ta.className = 'pm-manual-ta';
      ta.setAttribute('data-hs-pm-summary', '1');
      ta.placeholder = '记一条刚做成的事…（⌘+Enter 保存）';

      const impactRow = document.createElement('div');
      impactRow.className = 'pm-manual-row';
      const impactInp = document.createElement('input');
      impactInp.type = 'text';
      impactInp.className = 'pm-manual-inp';
      impactInp.setAttribute('data-hs-pm-impact', '1');
      impactInp.placeholder = '结果或亮点（可选，如：耗时降了一半）';
      impactRow.appendChild(impactInp);

      const foot = document.createElement('div');
      foot.className = 'pm-manual-foot';

      const wakeBtn = document.createElement('button');
      wakeBtn.type = 'button';
      wakeBtn.className = 'h-btn h-btn--ghost h-btn--sm';
      wakeBtn.textContent = '@@超级小熊 帮我复盘 ↗';
      wakeBtn.addEventListener('click', () => {
        const draft = (ta.value || '').trim();
        const prompt = draft
          ? `@@超级小熊 帮我把这件事整理成战绩并记录下来：\n\n${draft}`
          : '@@超级小熊 帮我复盘今天在 DeepSeek Harness 里完成的工作，把值得记住的战绩记下来。';
        close();
        if (studioRef && typeof studioRef.startSession === 'function') {
          studioRef.startSession(prompt, { title: '超级小熊复盘', whenDraftExists: 'append' });
        }
      });

      const acts = document.createElement('div');
      acts.className = 'pm-manual-acts';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'h-btn h-btn--ghost h-btn--sm';
      cancelBtn.textContent = '取消';
      cancelBtn.addEventListener('click', () => {
        manualOpen = false;
        syncManualBox(shadow);
      });

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'h-btn h-btn--ink h-btn--sm';
      saveBtn.textContent = '记下来';

      const doSave = async () => {
        if (manualBusy) return;
        const summary = (ta.value || '').trim();
        const impact = (impactInp.value || '').trim();
        if (!summary) {
          ta.focus();
          return;
        }
        manualBusy = true;
        saveBtn.disabled = true;
        saveBtn.textContent = '记录中…';
        try {
          let res = await moduleRpc('action_add', {
            plugin_id: manualPluginId,
            feature_name: '手动记一笔',
            opening_line: '又顺手拿下一件漂亮事！',
            summary,
            fact_summary: summary,
            impact_note: impact,
          });
          if (!res || !res.ok) {
            res = await moduleRpc('entry_add', {
              plugin_id: manualPluginId,
              feature_name: '手动记一笔',
              opening_line: '又顺手拿下一件漂亮事！',
              fact_summary: summary,
              impact_note: impact,
            });
          }
          if (res && res.ok) {
            ta.value = '';
            impactInp.value = '';
            manualOpen = false;
            syncManualBox(shadow);
            if (res.counts) emitCounts(res.counts);
            if (ui && typeof ui.refreshEntries === 'function') {
              await ui.refreshEntries(false);
            }
          }
        } finally {
          manualBusy = false;
          saveBtn.disabled = false;
          saveBtn.textContent = '记下来';
        }
      };

      saveBtn.addEventListener('click', doSave);
      ta.addEventListener('keydown', (ev) => {
        if ((ev.metaKey || ev.ctrlKey) && ev.key === 'Enter') {
          ev.preventDefault();
          doSave();
        }
      });

      acts.appendChild(cancelBtn);
      acts.appendChild(saveBtn);
      foot.appendChild(wakeBtn);
      foot.appendChild(acts);

      box.appendChild(pillsRow);
      box.appendChild(ta);
      box.appendChild(impactRow);
      box.appendChild(foot);
      workspace.parentNode.insertBefore(box, workspace);
    }
  }

  function syncManualBox(shadow) {
    if (!shadow) return;
    const box = shadow.querySelector('[data-hs-pm-manual-box]');
    if (box) box.hidden = !manualOpen;
    const btn = shadow.querySelector('[data-hs-pm-manual-toggle]');
    if (btn) btn.setAttribute('aria-expanded', String(manualOpen));
  }

  function computeTopbarSafeTop(anchorRect) {
    const slot = document.getElementById('dsh-hs-topbar-widgets');
    const slotRect = slot && typeof slot.getBoundingClientRect === 'function' ? slot.getBoundingClientRect() : null;
    const bottom = Math.max(
      slotRect && slotRect.bottom > 0 ? slotRect.bottom : 0,
      anchorRect && anchorRect.bottom > 0 ? anchorRect.bottom : 0,
      44,
    );
    return Math.max(54, Math.round(bottom + 10));
  }

  function applyTopbarSafePosition() {
    if (!openedFromTopbar || !popoverHandle || !popoverHandle.shadow) return;
    const shell = popoverHandle.shadow.querySelector('.pm-shell');
    if (!shell || shell.hidden || shell.classList.contains('dragging') || shell.classList.contains('resizing')) return;
    const curTop = parseFloat(shell.style.top);
    if (!Number.isFinite(curTop) || curTop < topbarSafeTop) {
      const vh = window.innerHeight || 800;
      const maxH = Math.max(260, vh - topbarSafeTop - 16);
      shell.style.top = topbarSafeTop + 'px';
      shell.style.maxHeight = maxH + 'px';
    }
  }

  async function ensureUI() {
    if (ui && popoverHandle && popoverHandle.host && document.body.contains(popoverHandle.host)) {
      return ui;
    }
    if (uiPromise) return uiPromise;

    uiPromise = (async () => {
      if (!studioRef || typeof studioRef.loadModuleAssets !== 'function') {
        throw new Error('缺少 studio.loadModuleAssets');
      }
      const loaded = await studioRef.loadModuleAssets(MODULE_ID, { extraCss: EXTRA_SHADOW_CSS });
      if (typeof window.createPraiseMeUI !== 'function') {
        throw new Error('超级小熊核心脚本未加载');
      }

      const old = document.getElementById(HOST_ID);
      if (old) old.remove();

      if (studioRef.popovers && typeof studioRef.popovers.createHost === 'function') {
        popoverHandle = studioRef.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          layer: 'widget',
          css: loaded.css || '',
          onEscape: () => {
            if (manualOpen) {
              manualOpen = false;
              syncManualBox(popoverHandle && popoverHandle.shadow);
              return true;
            }
            if (!ui || !ui.isOpen()) return false;
            const handled = ui.handleEscape();
            syncTopbarState();
            if (!ui.isOpen() && popoverHandle && typeof popoverHandle.markClosed === 'function') {
              popoverHandle.markClosed();
            }
            return handled;
          },
        });
      } else {
        const host = document.createElement('div');
        host.id = HOST_ID;
        document.body.appendChild(host);
        const shadow = host.attachShadow({ mode: 'open' });
        const styleEl = document.createElement('style');
        styleEl.textContent = loaded.css || '';
        shadow.appendChild(styleEl);
        const mount = document.createElement('div');
        shadow.appendChild(mount);
        popoverHandle = {
          host,
          shadow,
          mount,
          styleEl,
          bringToFront: () => {},
          destroy: () => host.remove(),
        };
      }

      ui = window.createPraiseMeUI({
        mount: popoverHandle.mount,
        rpc: moduleRpc,
        onNavigate: navigateConversation,
        onCountsChange: emitCounts,
      });

      attachManualEntryEnhancement(popoverHandle.shadow);

      // 监听 .pm-shell 定位，确保顶栏打开时完整露出顶栏挂件按钮，用户开始拖动时立刻放权
      popoverHandle.shadow.addEventListener('pointerdown', (ev) => {
        const target = ev.target;
        if (target && typeof target.closest === 'function' && target.closest('[data-drag]') && !target.closest('button')) {
          openedFromTopbar = false;
        }
      }, true);
      const pmShell = popoverHandle.shadow.querySelector('.pm-shell');
      if (pmShell) {
        shellPosObs = new MutationObserver(() => {
          if (running && openedFromTopbar) applyTopbarSafePosition();
        });
        shellPosObs.observe(pmShell, { attributes: true, attributeFilter: ['style', 'hidden'] });
      }

      syncSkin();
      if (counts) ui.setCounts(counts);
      return ui;
    })().finally(() => {
      uiPromise = null;
    });

    return uiPromise;
  }

  function ensureTopbarStyle() {
    let el = document.getElementById(TOPBAR_STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = TOPBAR_STYLE_ID;
      (document.head || document.documentElement).appendChild(el);
    }
    el.textContent = TOPBAR_BTN_CSS;
  }

  function mountTopbarButton() {
    if (!studioRef || typeof studioRef.getTopbarWidgetSlot !== 'function') return;
    const slot = studioRef.getTopbarWidgetSlot();
    if (!slot) return;
    ensureTopbarStyle();

    const old = document.getElementById(TOPBAR_BTN_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    const btn = document.createElement('button');
    btn.id = TOPBAR_BTN_ID;
    btn.type = 'button';
    btn.setAttribute('data-praise-btn', 'all');
    btn.setAttribute('data-hs-widget-btn', MODULE_ID);
    btn.setAttribute('data-action', 'open-praise-me');
    btn.title = '超级小熊（每日战绩时间线 / 周期复盘）';
    btn.setAttribute('aria-label', '超级小熊');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = SESAME_ICON_SVG + '<span data-pm-badge="all" hidden></span>';
    btn.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      if (window.__mindPack && typeof window.__mindPack.close === 'function') {
        try { window.__mindPack.close(); } catch {}
      }
      await toggle('system-control', btn.getBoundingClientRect(), null);
    });

    slot.appendChild(btn);
    topbarBtn = btn;
    syncMountedBadges();
  }

  function renderButtonHtml(pluginId, opts = {}) {
    const pid = String(pluginId || 'system-control').replace(/"/g, '&quot;');
    const cls = String(opts.className || '').replace(/"/g, '&quot;');
    const actionAttr = opts.extraAttr ? String(opts.extraAttr) : 'data-action="open-praise-me"';
    const extraStyle = String(opts.style || 'position:relative;display:inline-flex;align-items:center;justify-content:center;');
    const unread = Number(counts && counts.by_plugin && counts.by_plugin[pluginId] && counts.by_plugin[pluginId].unread || 0);
    const badgeHtml = opts.inlineBadge
      ? (unread > 0 ? `<span data-pm-badge="${pid}" style="font-size:10.5px;font-weight:700;">${unread}</span>` : `<span data-pm-badge="${pid}" hidden style="font-size:10.5px;font-weight:700;"></span>`)
      : `<span data-pm-badge="${pid}"${unread > 0 ? '' : ' hidden'} style="position:absolute;top:-4px;right:-4px;min-width:15px;height:15px;padding:0 3px;border-radius:999px;background:var(--acc,var(--ink,#1b1d22));color:var(--on-ink,#fff);font-size:9.5px;font-weight:700;line-height:15px;text-align:center;">${unread > 0 ? unread : ''}</span>`;
    return `<button type="button" class="${cls}" data-praise-btn="${pid}" ${actionAttr} title="超级小熊" aria-label="超级小熊" style="${extraStyle}">${SESAME_ICON_SVG}${badgeHtml}</button>`;
  }

  async function open(pluginId = 'system-control', anchorRect = null, hostRect = null) {
    const inst = await ensureUI();
    syncSkin();
    if (pluginId && MANUAL_MODULES.some((m) => m.id === pluginId)) {
      manualPluginId = pluginId;
    }
    if (popoverHandle && typeof popoverHandle.markOpen === 'function') popoverHandle.markOpen();
    else if (popoverHandle && typeof popoverHandle.bringToFront === 'function') popoverHandle.bringToFront();
    const isTopbarAnchor = !hostRect && Boolean(!anchorRect || anchorRect.top < 84);
    openedFromTopbar = isTopbarAnchor;
    let openAnchor = anchorRect;
    if (isTopbarAnchor) {
      topbarSafeTop = computeTopbarSafeTop(anchorRect);
      openAnchor = anchorRect
        ? { left: anchorRect.left, right: anchorRect.right, top: topbarSafeTop + 10, bottom: topbarSafeTop + 10 }
        : { left: window.innerWidth - 60, right: window.innerWidth - 16, top: topbarSafeTop + 10, bottom: topbarSafeTop + 10 };
    }
    inst.open(pluginId || 'system-control', openAnchor, hostRect);
    if (isTopbarAnchor) {
      applyTopbarSafePosition();
      requestAnimationFrame(() => applyTopbarSafePosition());
    }
    syncTopbarState();
  }

  function close() {
    openedFromTopbar = false;
    manualOpen = false;
    if (popoverHandle) syncManualBox(popoverHandle.shadow);
    if (ui) ui.close();
    if (popoverHandle && typeof popoverHandle.markClosed === 'function') popoverHandle.markClosed();
    syncTopbarState();
  }

  async function toggle(pluginId = 'system-control', anchorRect = null, hostRect = null) {
    if (ui && ui.isOpen()) {
      ui.toggle(pluginId || 'system-control', anchorRect, hostRect);
      syncTopbarState();
      return;
    }
    await open(pluginId, anchorRect, hostRect);
  }

  async function refreshCounts() {
    if (!running) return;
    const res = await moduleRpc('health', {}).catch(() => null);
    if (res && res.ok && res.counts) {
      emitCounts(res.counts);
    }
  }

  function exportGlobalApi() {
    window.__praiseMe = {
      codeHash: 'dsh-v1',
      hostId: HOST_ID,
      iconSvg: SESAME_ICON_SVG,
      renderButtonHtml,
      _onCounts: (c, eventType = '') => {
        emitCounts(c);
        if (eventType && eventType !== 'hello' && ui && ui.isOpen()) {
          ui.refreshEntries(false);
        }
      },
      getCounts: (pluginId = '') => {
        if (pluginId) {
          return Object.assign(
            { all: 0, today: 0, week: 0, unread: 0, tracking: 0 },
            (counts && counts.by_plugin && counts.by_plugin[pluginId]) || {},
          );
        }
        return Object.assign({}, counts);
      },
      open: (pluginId = 'system-control', anchorRect = null, hostRect = null) => {
        open(pluginId, anchorRect, hostRect).catch(() => {});
      },
      close,
      toggle: (pluginId = 'system-control', anchorRect = null, hostRect = null) => {
        toggle(pluginId, anchorRect, hostRect).catch(() => {});
      },
      markAllRead: async (pluginId = '') => {
        const res = await moduleRpc('mark_read', { plugin_id: String(pluginId || '') });
        if (res && res.ok && res.counts) {
          emitCounts(res.counts);
          if (ui && ui.isOpen()) ui.refreshEntries(false);
        }
        return res;
      },
      trackSession: async ({ pluginId, conversationId, featureName = '', intent = '', isExisting = false } = {}) => {
        if (!pluginId || !conversationId) return { ok: false, error: '缺少 pluginId 或 conversationId' };
        if (String(conversationId).startsWith('dsh-draft:')) return { ok: true, skipped: true };
        const res = await moduleRpc('track_session', {
          plugin_id: pluginId,
          conversation_id: conversationId,
          feature_name: featureName,
          intent,
          is_existing: Boolean(isExisting),
        });
        if (res && res.ok && res.counts) emitCounts(res.counts);
        return res;
      },
      logAction: async ({ pluginId, featureName = '', openingLine = '', factSummary = '', summary = '', impactNote = '', conversationId = '' } = {}) => {
        const fact = summary || factSummary;
        if (!pluginId || !fact) return { ok: false, error: '缺少 pluginId 或 summary' };
        const res = await moduleRpc('action_add', {
          plugin_id: pluginId,
          feature_name: featureName,
          opening_line: openingLine,
          summary: fact,
          impact_note: impactNote,
          conversation_id: conversationId,
        });
        if (res && res.ok && res.counts) emitCounts(res.counts);
        return res;
      },
      isOpen: () => Boolean(ui && ui.isOpen()),
      stop,
    };
  }

  async function start(ctx) {
    if (running) return;
    running = true;
    ctxRef = ctx || null;
    studioRef = (ctx && ctx.studio) || window.__DSH_HARNESS_STUDIO__ || null;

    if (window.HarnessThemeBus) {
      if (ctx && ctx.themeState) {
        window.HarnessThemeBus.ingestState(ctx.themeState, { reason: 'boot' });
      }
      window.HarnessThemeBus.registerModulePersister(MODULE_ID, (payload) => {
        moduleRpc('theme_update', payload).then((res) => {
          if (res && res.ok && res.theme && window.HarnessThemeBus) {
            window.HarnessThemeBus.ingestState(res.theme, { reason: 'module-rpc' });
          }
        }).catch(() => {});
      });
      unsubTheme = window.HarnessThemeBus.subscribe(() => {
        if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
      });
    }

    if (studioRef && typeof studioRef.subscribeHostTheme === 'function') {
      unsubHostTheme = studioRef.subscribeHostTheme(() => syncSkin());
    }
    if (studioRef && typeof studioRef.on === 'function') {
      unsubCounts = studioRef.on('counts', (ev) => {
        if (ev && ev.moduleId === MODULE_ID && ev.counts) {
          emitCounts(ev.counts);
          if (ui && ui.isOpen()) ui.refreshEntries(false);
        }
      });
    }

    onKeyDownRef = (e) => {
      if (e.key === 'Escape' && ui && ui.isOpen()) {
        if (manualOpen) {
          manualOpen = false;
          syncManualBox(popoverHandle && popoverHandle.shadow);
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (ui.handleEscape()) {
          e.preventDefault();
          e.stopPropagation();
          syncTopbarState();
        }
      }
    };
    onPointerDownRef = (e) => {
      if (!ui || !ui.isOpen()) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      if (path.some((el) => el && el.id === HOST_ID)) return;
      if (path.some((el) => el && el.getAttribute && (
        el.hasAttribute('data-praise-btn') ||
        el.getAttribute('data-action') === 'open-praise-me' ||
        el.getAttribute('data-act') === 'open-praise-me' ||
        el.getAttribute('data-action') === 'open_praise_me'
      ))) return;
      close();
    };
    window.addEventListener('keydown', onKeyDownRef, true);
    window.addEventListener('pointerdown', onPointerDownRef, true);

    exportGlobalApi();
    mountTopbarButton();

    refreshCounts();
    pollTimer = setInterval(() => {
      if (running && !document.hidden) refreshCounts();
    }, 25000);

    try {
      window.dispatchEvent(new CustomEvent('praise-me:ready', { detail: counts }));
    } catch {}
  }

  function stop() {
    if (!running) return;
    running = false;
    manualOpen = false;
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (unsubTheme) { try { unsubTheme(); } catch {} unsubTheme = null; }
    if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
    if (unsubCounts) { try { unsubCounts(); } catch {} unsubCounts = null; }
    if (window.HarnessThemeBus) window.HarnessThemeBus.registerModulePersister(MODULE_ID, null);
    if (onKeyDownRef) { window.removeEventListener('keydown', onKeyDownRef, true); onKeyDownRef = null; }
    if (onPointerDownRef) { window.removeEventListener('pointerdown', onPointerDownRef, true); onPointerDownRef = null; }
    if (shellPosObs) { shellPosObs.disconnect(); shellPosObs = null; }
    openedFromTopbar = false;
    if (topbarBtn && topbarBtn.parentNode) topbarBtn.parentNode.removeChild(topbarBtn);
    topbarBtn = null;
    const styleEl = document.getElementById(TOPBAR_STYLE_ID);
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    if (popoverHandle && typeof popoverHandle.destroy === 'function') {
      try { popoverHandle.destroy(); } catch {}
    }
    popoverHandle = null;
    ui = null;
    if (window.__praiseMe && window.__praiseMe.hostId === HOST_ID) {
      delete window.__praiseMe;
    }
  }

  const adapter = {
    id: MODULE_ID,
    mountType: 'widget',
    start,
    stop,
    open: (opts) => open((opts && opts.pluginId) || 'system-control', opts && opts.anchorRect, opts && opts.hostRect),
    close,
    toggle: (opts) => toggle((opts && opts.pluginId) || 'system-control', opts && opts.anchorRect, opts && opts.hostRect),
    isOpen: () => Boolean(ui && ui.isOpen()),
    onThemeChange: () => syncSkin(),
  };

  if (window.__DSH_HARNESS_STUDIO__ && typeof window.__DSH_HARNESS_STUDIO__.registerModule === 'function') {
    window.__DSH_HARNESS_STUDIO__.registerModule(MODULE_ID, adapter);
  }
})();
})();

/* ===== [SECTION] client/modules/role-manager.js ===== */
;(function () {
/* Harness Studio DSH Client Module — role-manager（角色管理 1:1 适配器） */
(function () {
  'use strict';

  const studio = window.__DSH_HARNESS_STUDIO__;
  if (!studio || typeof studio.registerModule !== 'function') return;

  const MODULE_ID = 'role-manager';
  const HOST_ID = 'role-manager-popover-host';
  const NAV_TEST_ID = 'sidebar-nav-item-role-manager';

  function extractSessionId(ret) {
    if (!ret) return '';
    if (typeof ret === 'string') return ret.trim();
    if (typeof ret === 'object') {
      return String(ret.sessionId || ret.session_id || ret.conversation_id || ret.conversationId || ret.id || '').trim();
    }
    return '';
  }

  function isProtectedExternalPath(path, hostEl) {
    for (const node of path) {
      if (!node || node === window || node === document) continue;
      if (hostEl && node === hostEl) return true;
      if (node.nodeType === 1) {
        const tid = node.getAttribute?.('data-testid') || '';
        if (tid === NAV_TEST_ID) return true;
        const modAttr = node.getAttribute?.('data-module-id') || node.getAttribute?.('data-dsh-hs-module') || '';
        if (modAttr === MODULE_ID) return true;
        const id = String(node.id || '').toLowerCase();
        if (id === 'mind-pack-host' || id === 'praise-me-host' || id.includes('mind-pack') || id.includes('praise-me')) {
          return true;
        }
        const pluginAttr = String(node.getAttribute?.('data-plugin') || '').toLowerCase();
        if (pluginAttr === 'mind-pack' || pluginAttr === 'praise-me') return true;
      }
    }
    return false;
  }

  function createAdapter() {
    let ctx = null;
    let disposed = false;
    let counts = {};
    let hostHandle = null;
    let ui = null;
    let initPromise = null;
    let unsubHostTheme = null;
    let unsubThemeBus = null;
    let unsubEvents = null;
    let boundListeners = false;

    function hostSkin() {
      const dark = Boolean(studio.isHostDark ? studio.isHostDark() : studio.isDark?.());
      if (window.HarnessThemeBus) window.HarnessThemeBus.setHostDarkHint(dark);
      return dark ? 'night' : 'her';
    }

    function timeoutForAction(action) {
      if (action === 'role_avatar_gen' || action === 'avatar_generate_draft') return 150000;
      if (action === 'discovery_synthesize' || action === 'repo_create') return 120000;
      if (action === 'insights_get' || action === 'discovery_scan' || action === 'role_team_publish') return 60000;
      return 40000;
    }

    function navigateConversation(convId) {
      if (!convId || convId === '__dsh_draft__') return;
      if (ui) ui.close(true);
      studio.openSession?.(String(convId));
    }

    async function launchDshDraft(promptText, title = '') {
      if (ui) ui.close(true);
      const ret = await Promise.resolve(
        studio.startSession?.(String(promptText || ''), {
          title: String(title || ''),
          whenDraftExists: 'append',
        }),
      ).catch(() => null);
      return extractSessionId(ret);
    }

    function sendToCurrentSession(promptText) {
      if (!promptText) return false;
      const hostEl = hostHandle?.host || null;
      const candidates = Array.from(
        document.querySelectorAll('textarea, [contenteditable="true"]'),
      ).filter((el) => {
        if (hostEl && hostEl.contains(el)) return false;
        if (el.closest?.('[data-dsh-hs-root], #harness-studio-settings-host, #mind-pack-host, #praise-me-host')) {
          return false;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 20) return false;
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        return true;
      });

      if (!candidates.length) {
        // 当前页面不在聊天框视图时，直接走 DSH 新会话草稿无缝承接
        launchDshDraft(promptText, '角色对话');
        return true;
      }

      candidates.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom);
      const input = candidates[0];
      if (ui) ui.close(true);
      setTimeout(() => {
        try {
          input.focus();
          if (input.tagName === 'TEXTAREA' || input.tagName === 'INPUT') {
            const proto = input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
            const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
            const nextVal = (input.value ? `${input.value}\n` : '') + promptText;
            if (setter) setter.call(input, nextVal);
            else input.value = nextVal;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.selectionStart = input.selectionEnd = input.value.length;
          } else {
            const sel = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(input);
            range.collapse(false);
            if (sel) {
              sel.removeAllRanges();
              sel.addRange(range);
            }
            const prefix = input.textContent && input.textContent.trim() ? '\n' : '';
            document.execCommand('insertText', false, prefix + promptText);
          }
        } catch {}
      }, 30);
      return true;
    }

    async function rpc(action, payload = {}) {
      if (!ctx) return { ok: false, offline: true, error: '模块尚未启动' };
      const res = await ctx.rpc(action, payload, { timeoutMs: timeoutForAction(action) });
      if (action === 'start_conversation' && res && res.ok && (res.mode === 'dsh_draft' || res.mode === 'client_start')) {
        const prompt = res.prompt || payload.prompt || '';
        const title = res.title || payload.title || '';
        const sid = await launchDshDraft(prompt, title);
        return {
          ...res,
          ok: true,
          conversation_id: sid || res.conversation_id || '',
          mode: res.mode,
        };
      }
      return res || { ok: false, error: '空响应' };
    }

    function onOutsidePointerDown(e) {
      if (!ui || !ui.isOpen()) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
      if (isProtectedExternalPath(path, hostHandle?.host)) return;
      ui.close();
    }

    function bindGlobalListeners() {
      if (boundListeners) return;
      boundListeners = true;
      window.addEventListener('pointerdown', onOutsidePointerDown, true);
    }

    function unbindGlobalListeners() {
      if (!boundListeners) return;
      boundListeners = false;
      window.removeEventListener('pointerdown', onOutsidePointerDown, true);
    }

    async function ensureUI() {
      if (disposed) return null;
      if (ui && hostHandle && hostHandle.host && document.body.contains(hostHandle.host)) {
        return ui;
      }
      if (initPromise) return initPromise;

      initPromise = (async () => {
        // host 带 pointer-events:none，必须显式恢复 .rm-shell 与右键菜单的点击响应
        const assets = await studio.loadModuleAssets(MODULE_ID, {
          extraCss: '.rm-shell, .rm-ctx-menu { pointer-events: auto; }',
        });
        if (disposed) return null;
        if (typeof window.createRoleManagerUI !== 'function') {
          throw new Error('role-manager core.js 未导出 createRoleManagerUI');
        }
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        const old = document.getElementById(HOST_ID);
        if (old) old.remove();

        hostHandle = studio.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          css: assets?.css || '',
          zBase: 2147483000,
          onEscape: () => {
            if (!ui || !ui.isOpen()) return false;
            if (typeof ui.handleEscape === 'function') return ui.handleEscape() !== false;
            ui.close();
            return true;
          },
        });

        ui = window.createRoleManagerUI({
          mount: hostHandle.mount,
          rpc,
          standalone: false,
          getAnchorRect: () => (ctx?.getAnchorRect ? ctx.getAnchorRect() : null),
          onNavigate: navigateConversation,
          onSendToSession: sendToCurrentSession,
          onOpenChange: (isOpen) => {
            if (isOpen) hostHandle?.markOpen?.();
            else hostHandle?.markClosed?.();
            ctx?.setActive?.(Boolean(isOpen));
          },
          onCountsChange: (c) => {
            counts = c || counts;
          },
        });
        ui.syncHostTheme(hostSkin());
        if (typeof ui.syncTheme === 'function') ui.syncTheme();
        return ui;
      })().finally(() => {
        initPromise = null;
      });

      return initPromise;
    }

    const adapter = {
      id: MODULE_ID,
      mountType: 'sidebar',
      async start(nextCtx) {
        if (ctx) adapter.stop();
        ctx = nextCtx;
        disposed = false;

        if (window.HarnessThemeBus) {
          if (ctx.themeState) {
            window.HarnessThemeBus.ingestState(ctx.themeState, { reason: 'boot' });
          }
          window.HarnessThemeBus.registerModulePersister(MODULE_ID, (payload) => {
            ctx?.rpc('theme_update', payload).then((res) => {
              if (res && res.ok && res.theme && window.HarnessThemeBus) {
                window.HarnessThemeBus.ingestState(res.theme, { reason: 'module-rpc' });
              }
            }).catch(() => {});
          });
          unsubThemeBus = window.HarnessThemeBus.subscribe(() => {
            if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
          });
        }

        if (typeof studio.subscribeHostTheme === 'function') {
          unsubHostTheme = studio.subscribeHostTheme(() => {
            if (ui && typeof ui.syncHostTheme === 'function') ui.syncHostTheme(hostSkin());
          });
        }

        if (typeof studio.on === 'function') {
          unsubEvents = studio.on('counts', (data) => {
            if (!data || data.moduleId !== MODULE_ID) return;
            if (data.counts) counts = data.counts;
          });
        }

        bindGlobalListeners();

        // 后台预热静态资源，避免阻塞插件首屏启动
        ensureUI().catch(() => {});

        window.__roleManager = {
          codeHash: 'dsh-1',
          open: () => adapter.open(),
          close: () => adapter.close(),
          toggle: () => adapter.toggle(),
          isOpen: () => adapter.isOpen(),
          onCounts: (c) => { counts = c || counts; },
          stop: () => adapter.stop(),
        };
      },
      async open() {
        const inst = await ensureUI().catch(() => null);
        if (!inst || disposed) return;
        hostHandle?.bringToFront?.();
        inst.syncHostTheme(hostSkin());
        if (!inst.isOpen()) inst.open();
      },
      close(force = false) {
        if (ui && ui.isOpen()) ui.close(force);
      },
      async toggle() {
        const inst = await ensureUI().catch(() => null);
        if (!inst || disposed) return;
        inst.syncHostTheme(hostSkin());
        if (inst.isOpen()) inst.close();
        else {
          hostHandle?.bringToFront?.();
          inst.open();
        }
      },
      isOpen() {
        return Boolean(ui && typeof ui.isOpen === 'function' && ui.isOpen());
      },
      onThemeChange() {
        if (ui && typeof ui.syncHostTheme === 'function') ui.syncHostTheme(hostSkin());
        if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
      },
      stop() {
        disposed = true;
        unbindGlobalListeners();
        if (unsubThemeBus) { try { unsubThemeBus(); } catch {} unsubThemeBus = null; }
        if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
        if (unsubEvents) { try { unsubEvents(); } catch {} unsubEvents = null; }
        if (window.HarnessThemeBus) {
          try { window.HarnessThemeBus.registerModulePersister(MODULE_ID, null); } catch {}
        }
        if (ui && typeof ui.destroy === 'function') {
          try { ui.destroy(); } catch {}
        }
        ui = null;
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        ctx?.setActive?.(false);
        ctx = null;
        if (window.__roleManager && window.__roleManager.codeHash === 'dsh-1') {
          delete window.__roleManager;
        }
      },
    };

    return adapter;
  }

  studio.registerModule(MODULE_ID, createAdapter());
})();
})();

/* ===== [SECTION] client/modules/daily-session-hub.js ===== */
;(function () {
/* Harness Studio DSH Client Module — daily-session-hub（任务管理 1:1 适配器） */
(function () {
  'use strict';

  const studio = window.__DSH_HARNESS_STUDIO__;
  if (!studio || typeof studio.registerModule !== 'function') return;

  const MODULE_ID = 'daily-session-hub';
  const HOST_ID = 'daily-session-hub-popover-host';
  const NAV_TEST_ID = 'sidebar-nav-item-daily-session-hub';
  const DRAFT_SENTINEL = '__dsh_draft__';

  function extractSessionId(ret) {
    if (!ret) return '';
    if (typeof ret === 'string') return ret.trim();
    if (typeof ret === 'object') {
      return String(ret.sessionId || ret.session_id || ret.conversation_id || ret.conversationId || ret.id || '').trim();
    }
    return '';
  }

  function isProtectedNavOrWidget(path) {
    for (const node of path) {
      if (!node || node === window || node === document) continue;
      if (node.nodeType === 1) {
        const tid = node.getAttribute?.('data-testid') || '';
        if (tid === NAV_TEST_ID) return true;
        const modAttr = node.getAttribute?.('data-module-id') || node.getAttribute?.('data-dsh-hs-module') || '';
        if (modAttr === MODULE_ID) return true;
        const id = String(node.id || '').toLowerCase();
        if (id === 'mind-pack-host' || id === 'praise-me-host' || id.includes('mind-pack') || id.includes('praise-me')) {
          return true;
        }
        const pluginAttr = String(node.getAttribute?.('data-plugin') || '').toLowerCase();
        if (pluginAttr === 'mind-pack' || pluginAttr === 'praise-me') return true;
      }
    }
    return false;
  }

  /* ───────── 1:1 复刻 file:// 链接路径复制与 Finder 打开增强器 ───────── */
  function createFileLinkCopyEnhancer(getRpc, isDarkFn) {
    const STYLE_ID = 'dsh-file-link-copy-style';
    const COPY_ICON = '<svg class="dsh-flc-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6"/><path d="M10.5 5.5V3.9A1.4 1.4 0 0 0 9.1 2.5H3.9A1.4 1.4 0 0 0 2.5 3.9v5.2a1.4 1.4 0 0 0 1.4 1.4h1.6"/></svg>';
    const FOLDER_ICON = '<svg class="dsh-flc-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 4.4A1.4 1.4 0 0 1 3.6 3h2.7l1.3 1.5h4.8a1.4 1.4 0 0 1 1.4 1.4v5.7A1.4 1.4 0 0 1 12.4 13H3.6a1.4 1.4 0 0 1-1.4-1.4V4.4Z"/></svg>';
    const CHECK_ICON = '<svg class="dsh-flc-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.8"/></svg>';
    const WARN_ICON = '<svg class="dsh-flc-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="M8 5.2v3.3"/><circle cx="8" cy="10.9" r="0.5" fill="currentColor" stroke="none"/></svg>';
    const EXCLUDE_SELECTOR = '[data-testid="sidebar-navigation-items"], nav, aside, #daily-session-hub-popover-host, #mind-pack-host, #praise-me-host, [data-dsh-file-copy]';

    let active = false;
    let styleEl = null;
    let hoverBtn = null;
    let ctxMenu = null;
    let ctxCopyItem = null;
    let ctxRevealItem = null;
    let toastEl = null;
    let currentLink = null;
    let currentPath = '';
    let ctxPath = '';
    let hideTimer = null;
    let toastTimer = null;

    function isDarkSurface() {
      if (typeof isDarkFn === 'function') return Boolean(isDarkFn());
      try {
        const bg = getComputedStyle(document.body).backgroundColor || '';
        const m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (m) {
          const lum = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
          return lum < 128;
        }
      } catch {}
      return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }

    function applyTheme(el) {
      if (!el) return;
      el.setAttribute('data-theme', isDarkSurface() ? 'dark' : 'light');
    }

    function extractLocalPath(el) {
      if (!el || el.nodeType !== 1) return '';
      const raw = (el.getAttribute('data-uri') || (el.tagName === 'A' ? el.getAttribute('href') : '') || '').trim();
      if (!/^file:\/\//i.test(raw)) return '';
      let pathStr = raw.replace(/^file:\/\/(?:localhost)?/i, '');
      pathStr = pathStr.split('#')[0].split('?')[0];
      try { pathStr = decodeURIComponent(pathStr); } catch {}
      if (/^\/[a-zA-Z]:\//.test(pathStr)) pathStr = pathStr.slice(1);
      if (!pathStr || (!pathStr.startsWith('/') && !/^[a-zA-Z]:\//.test(pathStr))) return '';
      return pathStr;
    }

    function resolveFileLink(target) {
      if (!target || target.nodeType !== 1) return null;
      if (typeof target.getRootNode === 'function' && target.getRootNode() !== document) return null;
      const el = target.closest('[data-uri], a[href]');
      if (!el || el.getRootNode() !== document) return null;
      if (el.closest(EXCLUDE_SELECTOR)) return null;
      const localPath = extractLocalPath(el);
      if (!localPath) return null;
      return { el, localPath };
    }

    async function copyText(text) {
      if (!text) return false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch {}
      const prevActive = document.activeElement;
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
      document.body.appendChild(ta);
      let ok = false;
      try {
        ta.focus({ preventScroll: true });
        ta.select();
        ta.setSelectionRange(0, text.length);
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      } finally {
        ta.remove();
        if (prevActive && typeof prevActive.focus === 'function') {
          try { prevActive.focus({ preventScroll: true }); } catch {}
        }
      }
      return ok;
    }

    function clearHideTimer() {
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    }
    function hideHoverBtn() {
      clearHideTimer();
      currentLink = null;
      currentPath = '';
      if (hoverBtn) hoverBtn.style.display = 'none';
    }
    function scheduleHideHoverBtn(delay = 180) {
      clearHideTimer();
      hideTimer = setTimeout(() => { hideTimer = null; hideHoverBtn(); }, delay);
    }
    function hideCtxMenu() {
      ctxPath = '';
      if (ctxMenu) ctxMenu.style.display = 'none';
    }

    function showToast(x, y, text = '已复制路径', opts = {}) {
      if (!toastEl) return;
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
      const isError = Boolean(opts.error);
      const duration = Number(opts.duration || (isError ? 2000 : 1200));
      applyTheme(toastEl);
      toastEl.setAttribute('data-tone', isError ? 'error' : 'ok');
      toastEl.innerHTML = isError ? WARN_ICON : CHECK_ICON;
      const span = document.createElement('span');
      span.textContent = String(text || '');
      toastEl.appendChild(span);
      toastEl.style.display = 'inline-flex';
      toastEl.style.opacity = '0';
      const rect = toastEl.getBoundingClientRect();
      const pad = 10;
      const left = Math.max(pad, Math.min(x - rect.width / 2, window.innerWidth - rect.width - pad));
      const top = Math.max(pad, Math.min(y - rect.height - 12, window.innerHeight - rect.height - pad));
      toastEl.style.left = `${Math.round(left)}px`;
      toastEl.style.top = `${Math.round(top)}px`;
      toastEl.style.opacity = '1';
      toastTimer = setTimeout(() => {
        toastTimer = null;
        if (toastEl) { toastEl.style.opacity = '0'; toastEl.style.display = 'none'; }
      }, duration);
    }

    function positionHoverBtn(linkEl) {
      if (!hoverBtn || !linkEl) return;
      const rect = linkEl.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) { hideHoverBtn(); return; }
      applyTheme(hoverBtn);
      hoverBtn.style.display = 'inline-flex';
      const btnRect = hoverBtn.getBoundingClientRect();
      const pad = 8;
      let left = rect.right + 4;
      let top = rect.top + (rect.height - btnRect.height) / 2;
      if (left + btnRect.width > window.innerWidth - pad) {
        left = Math.min(rect.right - btnRect.width, window.innerWidth - btnRect.width - pad);
        top = rect.top - btnRect.height - 3;
        if (top < pad) top = rect.bottom + 3;
      }
      left = Math.max(pad, Math.min(left, window.innerWidth - btnRect.width - pad));
      top = Math.max(pad, Math.min(top, window.innerHeight - btnRect.height - pad));
      hoverBtn.style.left = `${Math.round(left)}px`;
      hoverBtn.style.top = `${Math.round(top)}px`;
    }

    function showCtxMenu(x, y, localPath) {
      if (!ctxMenu || !ctxCopyItem || !ctxRevealItem) return;
      hideHoverBtn();
      ctxPath = localPath;
      applyTheme(ctxMenu);
      ctxCopyItem.title = localPath;
      ctxRevealItem.title = localPath;
      ctxMenu.style.display = 'flex';
      const rect = ctxMenu.getBoundingClientRect();
      const pad = 8;
      const left = Math.max(pad, Math.min(x + 2, window.innerWidth - rect.width - pad));
      const top = Math.max(pad, Math.min(y + 2, window.innerHeight - rect.height - pad));
      ctxMenu.style.left = `${Math.round(left)}px`;
      ctxMenu.style.top = `${Math.round(top)}px`;
    }

    function onMouseOver(e) {
      if (!active) return;
      if (hoverBtn && (e.target === hoverBtn || hoverBtn.contains(e.target))) { clearHideTimer(); return; }
      if (ctxMenu && ctxMenu.style.display !== 'none') return;
      const hit = resolveFileLink(e.target);
      if (!hit) return;
      clearHideTimer();
      currentLink = hit.el;
      currentPath = hit.localPath;
      hoverBtn.title = `复制路径：${hit.localPath}`;
      positionHoverBtn(hit.el);
    }
    function onMouseOut(e) {
      if (!active) return;
      const rel = e.relatedTarget;
      if (hoverBtn && rel && (rel === hoverBtn || hoverBtn.contains(rel))) return;
      if (currentLink && rel && (rel === currentLink || currentLink.contains(rel))) return;
      if (currentLink) scheduleHideHoverBtn(180);
    }
    function onContextMenu(e) {
      if (!active) return;
      const sel = window.getSelection ? String(window.getSelection().toString() || '').trim() : '';
      if (sel) return;
      const hit = resolveFileLink(e.target);
      if (!hit) { hideCtxMenu(); return; }
      e.preventDefault();
      e.stopPropagation();
      showCtxMenu(e.clientX, e.clientY, hit.localPath);
    }
    function onPointerDown(e) {
      if (!active) return;
      if (ctxMenu && ctxMenu.style.display !== 'none') {
        if (e.target === ctxMenu || ctxMenu.contains(e.target)) return;
        hideCtxMenu();
      }
    }
    function onKeyDownLocal(e) {
      if (!active) return;
      if (e.key === 'Escape') {
        if (ctxMenu && ctxMenu.style.display !== 'none') {
          hideCtxMenu();
          e.preventDefault();
          e.stopPropagation();
        } else if (hoverBtn && hoverBtn.style.display !== 'none') {
          hideHoverBtn();
        }
      }
    }
    function onViewportChange() {
      if (!active) return;
      hideHoverBtn();
      hideCtxMenu();
    }

    function ensureElements() {
      document.getElementById(STYLE_ID)?.remove();
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = [
        '.dsh-flc-btn,.dsh-flc-menu,.dsh-flc-toast{position:fixed;z-index:2147483000;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;}',
        '.dsh-flc-btn{display:none;align-items:center;justify-content:center;gap:3px;height:22px;padding:0 6px;border-radius:6px;border:1px solid rgba(15,23,42,.12);background:rgba(255,255,255,.88);color:#334155;font-size:11px;font-weight:500;line-height:1;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 8px rgba(15,23,42,.10);transition:background-color .12s ease,color .12s ease,transform .12s ease;}',
        '.dsh-flc-btn:hover{background:rgba(255,255,255,.98);color:#0f172a;transform:translateY(-0.5px);}',
        '.dsh-flc-btn[data-theme="dark"]{border-color:rgba(255,255,255,.14);background:rgba(30,32,38,.86);color:#e2e8f0;box-shadow:0 2px 10px rgba(0,0,0,.35);}',
        '.dsh-flc-btn[data-theme="dark"]:hover{background:rgba(44,47,56,.96);color:#fff;}',
        '.dsh-flc-menu{display:none;flex-direction:column;gap:2px;min-width:148px;padding:4px;border-radius:9px;border:1px solid rgba(15,23,42,.12);background:rgba(255,255,255,.92);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 8px 24px rgba(15,23,42,.14);}',
        '.dsh-flc-menu[data-theme="dark"]{border-color:rgba(255,255,255,.14);background:rgba(28,30,36,.92);box-shadow:0 10px 28px rgba(0,0,0,.45);}',
        '.dsh-flc-item{display:flex;align-items:center;gap:6px;width:100%;padding:6px 9px;border:0;border-radius:6px;background:transparent;color:#1e293b;font-size:12.5px;font-weight:500;line-height:1.2;text-align:left;cursor:pointer;white-space:nowrap;transition:background-color .1s ease;}',
        '.dsh-flc-item:hover{background:rgba(15,23,42,.07);}',
        '.dsh-flc-menu[data-theme="dark"] .dsh-flc-item{color:#f1f5f9;}',
        '.dsh-flc-menu[data-theme="dark"] .dsh-flc-item:hover{background:rgba(255,255,255,.10);}',
        '.dsh-flc-toast{display:none;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;border:1px solid rgba(15,23,42,.10);background:rgba(255,255,255,.90);color:#0f172a;font-size:12px;font-weight:500;line-height:1.2;pointer-events:none;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 4px 16px rgba(15,23,42,.12);transition:opacity .15s ease;}',
        '.dsh-flc-toast[data-theme="dark"]{border-color:rgba(255,255,255,.14);background:rgba(28,30,36,.90);color:#f8fafc;box-shadow:0 6px 18px rgba(0,0,0,.42);}',
        '.dsh-flc-toast[data-tone="error"]{color:#b91c1c;border-color:rgba(185,28,28,.22);}',
        '.dsh-flc-toast[data-theme="dark"][data-tone="error"]{color:#fca5a5;border-color:rgba(252,165,165,.26);}',
        '.dsh-flc-ico{width:12px;height:12px;flex:none;}',
      ].join('');
      document.head.appendChild(styleEl);

      for (const node of document.querySelectorAll('[data-dsh-file-copy]')) node.remove();

      hoverBtn = document.createElement('button');
      hoverBtn.type = 'button';
      hoverBtn.className = 'dsh-flc-btn';
      hoverBtn.setAttribute('data-dsh-file-copy', 'btn');
      hoverBtn.setAttribute('aria-label', '复制本地路径');
      hoverBtn.innerHTML = `${COPY_ICON}<span>复制路径</span>`;
      hoverBtn.addEventListener('mouseenter', clearHideTimer);
      hoverBtn.addEventListener('mouseleave', () => scheduleHideHoverBtn(160));
      hoverBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
      hoverBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const targetPath = currentPath;
        const x = e.clientX || (hoverBtn.getBoundingClientRect().left + 20);
        const y = e.clientY || hoverBtn.getBoundingClientRect().top;
        hideHoverBtn();
        if (!targetPath) return;
        const ok = await copyText(targetPath);
        if (ok) showToast(x, y, '已复制路径');
      });
      document.body.appendChild(hoverBtn);

      ctxMenu = document.createElement('div');
      ctxMenu.className = 'dsh-flc-menu';
      ctxMenu.setAttribute('data-dsh-file-copy', 'menu');
      ctxMenu.setAttribute('role', 'menu');

      ctxCopyItem = document.createElement('button');
      ctxCopyItem.type = 'button';
      ctxCopyItem.className = 'dsh-flc-item';
      ctxCopyItem.setAttribute('role', 'menuitem');
      ctxCopyItem.setAttribute('data-action', 'copy');
      ctxCopyItem.innerHTML = `${COPY_ICON}<span>复制本地路径</span>`;
      ctxCopyItem.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
      ctxCopyItem.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const targetPath = ctxPath;
        const x = e.clientX;
        const y = e.clientY;
        hideCtxMenu();
        if (!targetPath) return;
        const ok = await copyText(targetPath);
        if (ok) showToast(x, y, '已复制路径');
      });

      ctxRevealItem = document.createElement('button');
      ctxRevealItem.type = 'button';
      ctxRevealItem.className = 'dsh-flc-item';
      ctxRevealItem.setAttribute('role', 'menuitem');
      ctxRevealItem.setAttribute('data-action', 'reveal');
      ctxRevealItem.innerHTML = `${FOLDER_ICON}<span>在 Finder 中打开</span>`;
      ctxRevealItem.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
      ctxRevealItem.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const targetPath = ctxPath;
        const x = e.clientX;
        const y = e.clientY;
        hideCtxMenu();
        if (!targetPath) return;
        const rpcFn = getRpc();
        const res = rpcFn ? await rpcFn('reveal_file', { path: targetPath }) : { ok: false, error: '后台未就绪' };
        if (res && res.ok) showToast(x, y, '已在 Finder 中打开');
        else showToast(x, y, String(res?.error || '打开 Finder 失败'), { error: true });
      });

      ctxMenu.appendChild(ctxCopyItem);
      ctxMenu.appendChild(ctxRevealItem);
      document.body.appendChild(ctxMenu);

      toastEl = document.createElement('div');
      toastEl.className = 'dsh-flc-toast';
      toastEl.setAttribute('data-dsh-file-copy', 'toast');
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }

    function start() {
      if (active) stop();
      active = true;
      ensureElements();
      document.addEventListener('mouseover', onMouseOver, true);
      document.addEventListener('mouseout', onMouseOut, true);
      document.addEventListener('contextmenu', onContextMenu, true);
      window.addEventListener('pointerdown', onPointerDown, true);
      window.addEventListener('keydown', onKeyDownLocal, true);
      window.addEventListener('scroll', onViewportChange, true);
      window.addEventListener('resize', onViewportChange);
      window.addEventListener('blur', onViewportChange);
    }

    function stop() {
      active = false;
      clearHideTimer();
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
      document.removeEventListener('mouseover', onMouseOver, true);
      document.removeEventListener('mouseout', onMouseOut, true);
      document.removeEventListener('contextmenu', onContextMenu, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDownLocal, true);
      window.removeEventListener('scroll', onViewportChange, true);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('blur', onViewportChange);
      if (styleEl) styleEl.remove();
      if (hoverBtn) hoverBtn.remove();
      if (ctxMenu) ctxMenu.remove();
      if (toastEl) toastEl.remove();
      styleEl = hoverBtn = ctxMenu = ctxCopyItem = ctxRevealItem = toastEl = null;
      currentLink = null;
      currentPath = '';
      ctxPath = '';
    }

    return { start, stop };
  }

  function createAdapter() {
    let ctx = null;
    let disposed = false;
    let counts = {};
    let hostHandle = null;
    let ui = null;
    let initPromise = null;
    let unsubHostTheme = null;
    let unsubThemeBus = null;
    let unsubCountsEvent = null;
    let unsubProgressEvent = null;
    let boundListeners = false;

    const outsideEvents = ['pointerdown', 'mousedown', 'click'];
    const fileLinkCopy = createFileLinkCopyEnhancer(
      () => rpc,
      () => Boolean(studio.isDark ? studio.isDark() : studio.isHostDark?.()),
    );

    function hostSkin() {
      const dark = Boolean(studio.isHostDark ? studio.isHostDark() : studio.isDark?.());
      if (window.HarnessThemeBus) window.HarnessThemeBus.setHostDarkHint(dark);
      return dark ? 'night' : 'her';
    }

    function timeoutForAction(action) {
      if (action === 'sessions_batch_auto_rename') return 120000;
      if (action === 'session_auto_rename' || action === 'sessions_handoff_create' || action === 'insights_get') return 65000;
      return 45000;
    }

    function navigateConversation(convId) {
      if (!convId || convId === DRAFT_SENTINEL) return;
      if (ui) ui.close();
      studio.openSession?.(String(convId));
    }

    async function launchDshDraft(promptText, title = '') {
      if (ui) ui.close();
      const ret = await Promise.resolve(
        studio.startSession?.(String(promptText || ''), {
          title: String(title || ''),
          whenDraftExists: 'append',
        }),
      ).catch(() => null);
      return extractSessionId(ret);
    }

    async function rpc(action, payload = {}) {
      if (!ctx) return { ok: false, offline: true, error: '模块尚未启动' };

      // 避免将未落库草稿的占位 ID 回写进 notes/carryovers
      if ((action === 'note_update' || action === 'carryover_update') && payload && payload.linked_conversation_id === DRAFT_SENTINEL) {
        return { ok: true, skipped: true };
      }

      const res = await ctx.rpc(action, payload, { timeoutMs: timeoutForAction(action) });

      if ((action === 'start_conversation' || action === 'sessions_handoff_create') && res && res.ok) {
        if (res.mode === 'dsh_draft' || res.mode === 'client_start' || (!res.conversation_id && (res.prompt || payload.prompt))) {
          const prompt = res.prompt || payload.prompt || '';
          const title = res.title || payload.title || '';
          const sid = await launchDshDraft(prompt, title);
          return {
            ...res,
            ok: true,
            conversation_id: sid || DRAFT_SENTINEL,
            mode: res.mode || 'dsh_draft',
          };
        }
      }

      return res || { ok: false, error: '空响应' };
    }

    function onOutsidePress(e) {
      if (!ui || !ui.isOpen()) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
      if (isProtectedNavOrWidget(path)) return;
      const hostEl = hostHandle?.host || null;
      if (hostEl && path.includes(hostEl) && typeof ui.containsTarget === 'function' && ui.containsTarget(path[0])) {
        return;
      }
      ui.close();
    }

    function bindGlobalListeners() {
      if (boundListeners) return;
      boundListeners = true;
      for (const type of outsideEvents) window.addEventListener(type, onOutsidePress, true);
    }

    function unbindGlobalListeners() {
      if (!boundListeners) return;
      boundListeners = false;
      for (const type of outsideEvents) window.removeEventListener(type, onOutsidePress, true);
    }

    async function ensureUI() {
      if (disposed) return null;
      if (ui && hostHandle && hostHandle.host && document.body.contains(hostHandle.host)) {
        return ui;
      }
      if (initPromise) return initPromise;

      initPromise = (async () => {
        const assets = await studio.loadModuleAssets(MODULE_ID);
        if (disposed) return null;
        if (typeof window.createSessionHubUI !== 'function') {
          throw new Error('daily-session-hub core.js 未导出 createSessionHubUI');
        }
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        document.getElementById(HOST_ID)?.remove();

        hostHandle = studio.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          css: assets?.css || '',
          zBase: 2147483000,
          onEscape: () => {
            if (!ui || !ui.isOpen()) return false;
            if (typeof ui.handleEscape === 'function') return Boolean(ui.handleEscape());
            ui.close();
            return true;
          },
        });

        ui = window.createSessionHubUI({
          mount: hostHandle.mount,
          rpc,
          standalone: false,
          getAnchorRect: () => (ctx?.getAnchorRect ? ctx.getAnchorRect() : null),
          onNavigate: navigateConversation,
          onOpenChange: (isOpen) => {
            if (isOpen) hostHandle?.markOpen?.();
            else hostHandle?.markClosed?.();
            ctx?.setActive?.(Boolean(isOpen));
          },
          onCountsChange: (c) => {
            counts = c || counts;
          },
        });
        if (ui && typeof ui.syncHostTheme === 'function') ui.syncHostTheme(hostSkin());
        if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
        return ui;
      })().finally(() => {
        initPromise = null;
      });

      return initPromise;
    }

    function handleCountsEvent(nextCounts, eventType = '') {
      counts = nextCounts || counts;
      if (eventType && eventType !== 'hello' && ui && (ui.isOpen() || (typeof ui.isPinned === 'function' && ui.isPinned()))) {
        if (typeof ui.onExternalEvent === 'function') {
          ui.onExternalEvent(eventType, counts);
        }
      }
    }

    const adapter = {
      id: MODULE_ID,
      mountType: 'sidebar',
      async start(nextCtx) {
        if (ctx) adapter.stop();
        ctx = nextCtx;
        disposed = false;

        if (window.HarnessThemeBus) {
          if (ctx.themeState) {
            window.HarnessThemeBus.ingestState(ctx.themeState, { reason: 'boot' });
          }
          window.HarnessThemeBus.registerModulePersister(MODULE_ID, (payload) => {
            ctx?.rpc('theme_update', payload).then((res) => {
              if (res && res.ok && res.theme && window.HarnessThemeBus) {
                window.HarnessThemeBus.ingestState(res.theme, { reason: 'module-rpc' });
              }
            }).catch(() => {});
          });
          unsubThemeBus = window.HarnessThemeBus.subscribe(() => {
            if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
          });
        }

        if (typeof studio.subscribeHostTheme === 'function') {
          unsubHostTheme = studio.subscribeHostTheme(() => {
            if (ui && typeof ui.syncHostTheme === 'function') ui.syncHostTheme(hostSkin());
          });
        }

        if (typeof studio.on === 'function') {
          unsubCountsEvent = studio.on('counts', (data) => {
            if (!data || (data.moduleId && data.moduleId !== MODULE_ID)) return;
            if (data.counts) handleCountsEvent(data.counts, data.eventType || data.subType || 'counts');
          });
          unsubProgressEvent = studio.on('progress', (data) => {
            if (!data || (data.moduleId && data.moduleId !== MODULE_ID)) return;
            const info = data.progress || data.info || data;
            if (info && ui && typeof ui.onProgress === 'function') {
              ui.onProgress(info);
            }
          });
        }

        bindGlobalListeners();
        fileLinkCopy.start();
        ensureUI().catch(() => {});

        window.__dailySessionHub = {
          codeHash: 'dsh-1',
          open: () => adapter.open(),
          close: () => adapter.close(),
          toggle: () => adapter.toggle(),
          isOpen: () => adapter.isOpen(),
          onCounts: handleCountsEvent,
          onProgress: (info) => {
            if (ui && typeof ui.onProgress === 'function') ui.onProgress(info);
          },
          stop: () => adapter.stop(),
        };
      },
      async open() {
        const inst = await ensureUI().catch(() => null);
        if (!inst || disposed) return;
        hostHandle?.bringToFront?.();
        if (typeof inst.syncHostTheme === 'function') inst.syncHostTheme(hostSkin());
        if (!inst.isOpen()) inst.open();
      },
      close() {
        if (ui && ui.isOpen()) ui.close();
      },
      async toggle() {
        const inst = await ensureUI().catch(() => null);
        if (!inst || disposed) return;
        if (typeof inst.syncHostTheme === 'function') inst.syncHostTheme(hostSkin());
        if (inst.isOpen()) inst.close();
        else {
          hostHandle?.bringToFront?.();
          inst.open();
        }
      },
      isOpen() {
        return Boolean(ui && typeof ui.isOpen === 'function' && ui.isOpen());
      },
      onThemeChange() {
        if (ui && typeof ui.syncHostTheme === 'function') ui.syncHostTheme(hostSkin());
        if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
      },
      stop() {
        disposed = true;
        unbindGlobalListeners();
        fileLinkCopy.stop();
        if (unsubThemeBus) { try { unsubThemeBus(); } catch {} unsubThemeBus = null; }
        if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
        if (unsubCountsEvent) { try { unsubCountsEvent(); } catch {} unsubCountsEvent = null; }
        if (unsubProgressEvent) { try { unsubProgressEvent(); } catch {} unsubProgressEvent = null; }
        if (window.HarnessThemeBus) {
          try { window.HarnessThemeBus.registerModulePersister(MODULE_ID, null); } catch {}
        }
        if (ui && typeof ui.destroy === 'function') {
          try { ui.destroy(); } catch {}
        }
        ui = null;
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        ctx?.setActive?.(false);
        ctx = null;
        if (window.__dailySessionHub && window.__dailySessionHub.codeHash === 'dsh-1') {
          delete window.__dailySessionHub;
        }
      },
    };

    return adapter;
  }

  studio.registerModule(MODULE_ID, createAdapter());
})();
})();

/* ===== [SECTION] client/modules/system-control.js ===== */
;(function () {
/* Harness Studio DSH Client Module — system-control（系统中控 1:1 适配器） */
(function () {
  'use strict';

  const studio = window.__DSH_HARNESS_STUDIO__;
  if (!studio || typeof studio.registerModule !== 'function') return;

  const MODULE_ID = 'system-control';
  const HOST_ID = 'system-control-popover-host';
  const NAV_TEST_ID = 'sidebar-nav-item-system-control';

  function extractSessionId(ret) {
    if (!ret) return '';
    if (typeof ret === 'string') return ret.trim();
    if (typeof ret === 'object') {
      return String(ret.sessionId || ret.session_id || ret.conversation_id || ret.conversationId || ret.id || '').trim();
    }
    return '';
  }

  function createAdapter() {
    let ctx = null;
    let disposed = false;
    let hostHandle = null;
    let ui = null;
    let initPromise = null;
    let unsubHostTheme = null;
    let unsubThemeBus = null;

    function hostSkin() {
      const dark = Boolean(studio.isHostDark ? studio.isHostDark() : studio.isDark?.());
      if (window.HarnessThemeBus) window.HarnessThemeBus.setHostDarkHint(dark);
      return dark ? 'night' : 'her';
    }

    function navigateConversation(convId) {
      if (!convId || convId === '__dsh_draft__') return;
      if (ui) ui.close();
      studio.openSession?.(String(convId));
    }

    async function launchDshDraft(promptText, title = '') {
      if (ui) ui.close();
      const ret = await Promise.resolve(
        studio.startSession?.(String(promptText || ''), {
          title: String(title || ''),
          whenDraftExists: 'append',
        }),
      ).catch(() => null);
      return extractSessionId(ret);
    }

    async function rpc(action, payload = {}) {
      if (!ctx) return { ok: false, offline: true, error: '系统中控后台未就绪' };
      const timeoutMs = (action === 'health_run' || action === 'script_run' || action === 'skills_inventory') ? 60000 : 45000;
      const res = await ctx.rpc(action, payload, { timeoutMs });

      if ((action === 'start_conversation' || action === 'xray_start_test') && res && res.ok) {
        if (res.mode === 'dsh_draft' || res.mode === 'client_start' || (!res.conversation_id && (res.prompt || payload.prompt))) {
          const prompt = res.prompt || payload.prompt || '';
          const title = res.title || payload.title || '';
          const sid = await launchDshDraft(prompt, title);
          return {
            ...res,
            ok: true,
            conversation_id: sid || res.conversation_id || '',
            mode: res.mode || 'dsh_draft',
          };
        }
      }

      if (action === 'xray_open_board' && res && res.ok && res.url && !res.openedByHost) {
        try {
          if (typeof studio.openExternal === 'function') studio.openExternal(res.url);
          else window.open(res.url, '_blank', 'noopener,noreferrer');
        } catch {}
      }

      return res || { ok: false, error: '空响应' };
    }

    async function ensureUI() {
      if (disposed) return null;
      if (ui && hostHandle && hostHandle.host && document.body.contains(hostHandle.host)) {
        return ui;
      }
      if (initPromise) return initPromise;

      initPromise = (async () => {
        const assets = await studio.loadModuleAssets(MODULE_ID);
        if (disposed) return null;
        if (typeof window.createHarnessControlUI !== 'function') {
          throw new Error('system-control core.js 未导出 createHarnessControlUI');
        }
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        document.getElementById(HOST_ID)?.remove();

        // 原版 system-control core.js 自行管理 4 层 ESC 与点击外部关闭，ESC 透传给 core.js
        hostHandle = studio.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          css: assets?.css || '',
          zBase: 2147483000,
          onEscape: () => (ui && ui.isOpen() ? 'passthrough' : false),
        });

        ui = window.createHarnessControlUI({
          mount: hostHandle.mount,
          shadowRoot: hostHandle.shadow,
          hostEl: hostHandle.host,
          navTestId: NAV_TEST_ID,
          rpc,
          standalone: false,
          getAnchorRect: () => (ctx?.getAnchorRect ? ctx.getAnchorRect() : null),
          onNavigate: navigateConversation,
          onOpenChange: (isOpen) => {
            if (isOpen) hostHandle?.markOpen?.();
            else hostHandle?.markClosed?.();
            ctx?.setActive?.(Boolean(isOpen));
          },
        });
        ui.syncHostTheme(hostSkin());
        if (typeof ui.syncTheme === 'function') ui.syncTheme();
        return ui;
      })().finally(() => {
        initPromise = null;
      });

      return initPromise;
    }

    const adapter = {
      id: MODULE_ID,
      mountType: 'sidebar',
      async start(nextCtx) {
        if (ctx) adapter.stop();
        ctx = nextCtx;
        disposed = false;

        if (window.HarnessThemeBus) {
          if (ctx.themeState) {
            window.HarnessThemeBus.ingestState(ctx.themeState, { reason: 'boot' });
          }
          window.HarnessThemeBus.registerModulePersister(MODULE_ID, (payload) => {
            ctx?.rpc('theme_update', payload).then((res) => {
              if (res && res.ok && res.theme && window.HarnessThemeBus) {
                window.HarnessThemeBus.ingestState(res.theme, { reason: 'module-rpc' });
              }
            }).catch(() => {});
          });
          unsubThemeBus = window.HarnessThemeBus.subscribe(() => {
            if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
          });
        }

        if (typeof studio.subscribeHostTheme === 'function') {
          unsubHostTheme = studio.subscribeHostTheme(() => {
            if (ui && typeof ui.syncHostTheme === 'function') ui.syncHostTheme(hostSkin());
          });
        }

        ensureUI().catch(() => {});

        window.__harnessControl = {
          codeHash: 'dsh-1',
          open: () => adapter.open(),
          close: () => adapter.close(),
          toggle: () => adapter.toggle(),
          isOpen: () => adapter.isOpen(),
          stop: () => adapter.stop(),
        };
      },
      async open() {
        const inst = await ensureUI().catch(() => null);
        if (!inst || disposed) return;
        hostHandle?.bringToFront?.();
        inst.syncHostTheme(hostSkin());
        if (!inst.isOpen()) inst.open();
      },
      close() {
        if (ui && ui.isOpen()) ui.close();
      },
      async toggle() {
        const inst = await ensureUI().catch(() => null);
        if (!inst || disposed) return;
        inst.syncHostTheme(hostSkin());
        if (inst.isOpen()) inst.close();
        else {
          hostHandle?.bringToFront?.();
          inst.open();
        }
      },
      isOpen() {
        return Boolean(ui && typeof ui.isOpen === 'function' && ui.isOpen());
      },
      onThemeChange() {
        if (ui && typeof ui.syncHostTheme === 'function') ui.syncHostTheme(hostSkin());
        if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
      },
      stop() {
        disposed = true;
        if (unsubThemeBus) { try { unsubThemeBus(); } catch {} unsubThemeBus = null; }
        if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
        if (window.HarnessThemeBus) {
          try { window.HarnessThemeBus.registerModulePersister(MODULE_ID, null); } catch {}
        }
        if (ui && typeof ui.destroy === 'function') {
          try { ui.destroy(); } catch {}
        }
        ui = null;
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        ctx?.setActive?.(false);
        ctx = null;
        if (window.__harnessControl && window.__harnessControl.codeHash === 'dsh-1') {
          delete window.__harnessControl;
        }
      },
    };

    return adapter;
  }

  studio.registerModule(MODULE_ID, createAdapter());
})();
})();

/* ===== [SECTION] client/modules/tiny-inbox.js ===== */
;(function () {
/* Harness Studio DSH Client Module — tiny-inbox（团队通讯 1:1 适配器，含 Recordings 录音记录） */
(function () {
  'use strict';

  const studio = window.__DSH_HARNESS_STUDIO__;
  if (!studio || typeof studio.registerModule !== 'function') return;

  const MODULE_ID = 'tiny-inbox';
  const HOST_ID = 'tiny-inbox-popover-host';
  const NAV_TEST_ID = 'sidebar-nav-item-tiny-inbox';

  function extractSessionId(ret) {
    if (!ret) return '';
    if (typeof ret === 'string') return ret.trim();
    if (typeof ret === 'object') {
      return String(ret.sessionId || ret.session_id || ret.conversation_id || ret.conversationId || ret.id || '').trim();
    }
    return '';
  }

  function isNavAnchorPath(path) {
    for (const node of path) {
      if (!node || node === window || node === document) continue;
      if (node.nodeType === 1) {
        const tid = node.getAttribute?.('data-testid') || '';
        if (tid === NAV_TEST_ID) return true;
        const modAttr = node.getAttribute?.('data-module-id') || node.getAttribute?.('data-dsh-hs-module') || '';
        if (modAttr === MODULE_ID) return true;
      }
    }
    return false;
  }

  function createAdapter() {
    let ctx = null;
    let disposed = false;
    let counts = {};
    let hostHandle = null;
    let inbox = null;
    let initPromise = null;
    let unsubHostTheme = null;
    let unsubThemeBus = null;
    let unsubEvents = null;

    function hostPalette() {
      const dark = Boolean(studio.isHostDark ? studio.isHostDark() : studio.isDark?.());
      if (window.HarnessThemeBus) window.HarnessThemeBus.setHostDarkHint(dark);
      return dark ? 'night' : 'her';
    }

    function updateBadge(nextCounts) {
      if (!nextCounts) return;
      counts = { ...counts, ...nextCounts };
      const unread = Number(counts?.unread || 0);
      ctx?.setBadge?.(unread > 0 ? unread : 0);
    }

    function syncSkin() {
      const pal = hostPalette();
      if (inbox && typeof inbox.syncHostTheme === 'function') inbox.syncHostTheme(pal);
    }

    function openSession(convId) {
      if (!convId || convId === '__dsh_draft__') return;
      if (inbox) inbox.close();
      studio.openSession?.(String(convId));
    }

    async function rpc(action, payload = {}) {
      if (!ctx) return { ok: false, offline: true, error: '插件后台还没准备好，稍等几秒再试' };
      const timeoutMs = (action === 'sync' || action === 'recordings_sync' || action === 'recordings_ingest' || action === 'media_ensure') ? 60000 : 35000;
      const res = await ctx.rpc(action, payload, { timeoutMs });
      if (res && res.ok && res.counts) {
        updateBadge(res.counts);
      }
      return res || { ok: false, error: '空响应' };
    }

    async function startSession({ title, prompt, uids }) {
      const uidList = Array.isArray(uids) ? uids.filter(Boolean) : [];
      const res = await rpc('start_conversation', { title, prompt, uids: uidList });
      if (!res || !res.ok) return res || { ok: false, error: '新建会话失败' };

      if (res.conversation_id) {
        openSession(res.conversation_id);
        return { ok: true, conversation_id: res.conversation_id };
      }

      if (res.mode === 'dsh_draft' || res.mode === 'client_start' || res.prompt || prompt) {
        if (inbox) inbox.close();
        const ret = await Promise.resolve(
          studio.startSession?.(String(res.prompt || prompt || ''), {
            title: String(res.title || title || ''),
            whenDraftExists: 'append',
          }),
        ).catch(() => null);
        const sid = extractSessionId(ret);
        if (sid) {
          if (uidList.length) {
            ctx?.rpc('link_session', { uids: uidList, conversation_id: sid }).catch(() => {});
          }
          openSession(sid);
          return { ok: true, conversation_id: sid };
        }
        return { ok: true, message: res.message || '已在 DeepSeek Harness 打开新会话草稿' };
      }

      return { ok: true, message: res.message || '已创建新会话' };
    }

    async function ensureInbox() {
      if (disposed) return null;
      if (inbox && hostHandle && hostHandle.host && document.body.contains(hostHandle.host)) {
        return inbox;
      }
      if (initPromise) return initPromise;

      initPromise = (async () => {
        const assets = await studio.loadModuleAssets(MODULE_ID, {
          extraCss: '.pop, .lightbox { pointer-events: auto; }',
        });
        if (disposed) return null;
        const core = window.TinyInboxCore;
        if (!core || typeof core.mount !== 'function') {
          throw new Error('tiny-inbox core.js 未导出 TinyInboxCore.mount');
        }
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        document.getElementById(HOST_ID)?.remove();

        hostHandle = studio.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          css: assets?.css || '',
          zBase: 2147483000,
          onEscape: () => (inbox && inbox.isOpen() ? 'passthrough' : false),
        });

        // 1:1 复刻原版：host 全屏固定但 pointer-events:none，由 .pop/.lightbox 接管点击
        hostHandle.host.style.position = 'fixed';
        hostHandle.host.style.inset = '0';
        hostHandle.host.style.pointerEvents = 'none';
        // TinyInboxCore 直接挂载到 shadowRoot（与原版 client.js 一致）
        if (hostHandle.mount && hostHandle.mount.parentNode === hostHandle.shadow) {
          hostHandle.mount.remove();
        }

        inbox = core.mount(hostHandle.shadow, {
          api: rpc,
          mode: 'popover',
          title: '团队通讯',
          hostPalette: hostPalette(),
          startSession,
          openSession,
          anchor: () => {
            const r = ctx?.getAnchorRect ? ctx.getAnchorRect() : null;
            return r && r.right > 0 ? { x: Math.round(r.right + 10), y: 18 } : { x: 244, y: 18 };
          },
          isAnchor: (path) => isNavAnchorPath(path),
          onOpenChange: (open) => {
            if (open) hostHandle?.markOpen?.();
            else hostHandle?.markClosed?.();
            ctx?.setActive?.(Boolean(open));
          },
          onCounts: (c) => updateBadge(c),
        });

        if (counts && Object.keys(counts).length && typeof inbox.onCounts === 'function') {
          inbox.onCounts(counts);
        }
        syncSkin();
        if (typeof inbox.syncTheme === 'function') inbox.syncTheme();
        return inbox;
      })().finally(() => {
        initPromise = null;
      });

      return initPromise;
    }

    function onCountsUpdate(next) {
      if (!next) return;
      updateBadge(next);
      if (inbox && typeof inbox.onCounts === 'function') {
        inbox.onCounts(next);
      }
    }

    const adapter = {
      id: MODULE_ID,
      mountType: 'sidebar',
      async start(nextCtx) {
        if (ctx) adapter.stop();
        ctx = nextCtx;
        disposed = false;

        if (window.HarnessThemeBus) {
          if (ctx.themeState) {
            window.HarnessThemeBus.ingestState(ctx.themeState, { reason: 'boot' });
          }
          window.HarnessThemeBus.registerModulePersister(MODULE_ID, (payload) => {
            ctx?.rpc('theme_update', payload).then((res) => {
              if (res && res.ok && res.theme && window.HarnessThemeBus) {
                window.HarnessThemeBus.ingestState(res.theme, { reason: 'module-rpc' });
              }
            }).catch(() => {});
          });
          unsubThemeBus = window.HarnessThemeBus.subscribe(() => {
            if (inbox && typeof inbox.syncTheme === 'function') inbox.syncTheme();
          });
        }

        if (typeof studio.subscribeHostTheme === 'function') {
          unsubHostTheme = studio.subscribeHostTheme(() => syncSkin());
        }

        if (typeof studio.on === 'function') {
          unsubEvents = studio.on('counts', (data) => {
            if (!data || (data.moduleId && data.moduleId !== MODULE_ID)) return;
            if (data.counts) onCountsUpdate(data.counts);
          });
        }

        // 首次启动拉取未读计数点亮侧栏红点，并在后台预热 UI 资产
        rpc('health').then((r) => {
          if (!disposed && r && r.ok && r.counts) onCountsUpdate(r.counts);
        }).catch(() => {});
        ensureInbox().catch(() => {});

        window.__tinyInbox = {
          codeHash: 'dsh-1',
          open: () => adapter.open(),
          close: () => adapter.close(),
          toggle: () => adapter.toggle(),
          isOpen: () => adapter.isOpen(),
          onCounts: onCountsUpdate,
          stop: () => adapter.stop(),
        };
      },
      async open() {
        const inst = await ensureInbox().catch(() => null);
        if (!inst || disposed) return;
        hostHandle?.bringToFront?.();
        syncSkin();
        if (!inst.isOpen()) inst.open();
      },
      close() {
        if (inbox && inbox.isOpen()) inbox.close();
      },
      async toggle() {
        const inst = await ensureInbox().catch(() => null);
        if (!inst || disposed) return;
        syncSkin();
        if (inst.isOpen()) inst.close();
        else {
          hostHandle?.bringToFront?.();
          inst.open();
        }
      },
      isOpen() {
        return Boolean(inbox && typeof inbox.isOpen === 'function' && inbox.isOpen());
      },
      onThemeChange() {
        syncSkin();
        if (inbox && typeof inbox.syncTheme === 'function') inbox.syncTheme();
      },
      stop() {
        disposed = true;
        if (unsubThemeBus) { try { unsubThemeBus(); } catch {} unsubThemeBus = null; }
        if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
        if (unsubEvents) { try { unsubEvents(); } catch {} unsubEvents = null; }
        if (window.HarnessThemeBus) {
          try { window.HarnessThemeBus.registerModulePersister(MODULE_ID, null); } catch {}
        }
        if (inbox && typeof inbox.destroy === 'function') {
          try { inbox.destroy(); } catch {}
        }
        inbox = null;
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        ctx?.setActive?.(false);
        ctx?.setBadge?.(0);
        ctx = null;
        if (window.__tinyInbox && window.__tinyInbox.codeHash === 'dsh-1') {
          delete window.__tinyInbox;
        }
      },
    };

    return adapter;
  }

  studio.registerModule(MODULE_ID, createAdapter());
})();
})();

    if (typeof window.__DSH_HARNESS_STUDIO_CREATE_PLUGIN__ !== "function") {
      throw new Error("dsh-harness-studio: entry factory 未初始化");
    }
    var plugin = window.__DSH_HARNESS_STUDIO_CREATE_PLUGIN__(require);
    if (window.__DSH_HARNESS_STUDIO__) {
      window.__DSH_HARNESS_STUDIO__.buildHash = "7cb7a123821d";
    }
    return plugin;
  },
});
