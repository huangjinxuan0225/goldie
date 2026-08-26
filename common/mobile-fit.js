/**
 * 移动端等比缩小
 * 视口宽度 < 860px 时，将页面按桌面设计宽度 1200px 布局并整体等比缩放，
 * 手机上看到的是与桌面一致的缩小版，避免窄屏响应式重排导致的布局错乱。
 * 视口宽度 >= 860px 时保持原有响应式/桌面布局不变。
 */
(function () {
  'use strict';
  var DESIGN_WIDTH = 1200;     // 内容设计宽度（与容器 max-width 一致）
  var VIEWPORT_WIDTH = 1225;   // 布局视口宽 = 1200/0.98 向上取整，锁死右侧 2% 安全余量
  var BREAKPOINT = 860;        // 低于此宽度启用等比缩放

  // 触屏检测（真实触摸能力或移动端 UA），用于 CSS 触屏降级
  var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) ||
                /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  if (isTouch) document.documentElement.classList.add('touch');

  var meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'viewport';
    document.head.appendChild(meta);
  }

  function fit() {
    var w = window.innerWidth;
    if (w >= BREAKPOINT) {
      // 桌面/平板：恢复默认。若已处于缩放模式（w 读到的是布局视口宽 1225），
      // 保持不变，避免二次缩放破坏比例。
      if (w < VIEWPORT_WIDTH) {
        meta.setAttribute('content', 'width=device-width, initial-scale=1');
      }
      return;
    }
    // 窄屏等比缩放：布局视口固定为 VIEWPORT_WIDTH（> 内容宽 1200），
    // 内容恒居中并留出约 2% 右侧安全余量，杜绝"右边被裁一小条"。
    // 为什么不用 width=1200 + initial-scale×0.98：部分浏览器只认 width、
    // 忽略 initial-scale 的修正系数，导致内容视觉宽恰好等于屏宽、
    // 右侧零余量，亚像素误差下右边被挡住。把余量直接写进 width 最可靠。
    var scale = w / VIEWPORT_WIDTH;
    meta.setAttribute('content', 'width=' + VIEWPORT_WIDTH + ', initial-scale=' + scale.toFixed(4) + ', shrink-to-fit=no');
  }

  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);
})();
