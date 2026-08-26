// ============================================================
// footer-reveal.js —— 页脚橙红覆盖动画
// 当页面滑到底部、页脚进入视口时，给 <footer> 添加 .is-active，
// 触发橙红底色从左到右覆盖 + 文字变白（橙色镂空效果）。
// 兼容页脚由 layout.js 动态注入的情况（等待 footer 出现后再绑定）。
// 暴露 window.__initFooterReveal，可被重置后二次触发。
// ============================================================
(function initFooterReveal() {
  function setup(footer) {
    // 已触发过就不再重复（保持覆盖状态）
    if (footer.dataset.revealed === 'true') {
      footer.classList.add('is-active');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            footer.classList.add('is-active');
            footer.dataset.revealed = 'true';
            observer.unobserve(footer);
          }
        });
      },
      { threshold: 0.3 }
    );
    observer.observe(footer);
  }

  // 暴露为全局函数：供页面（如 about 页按 ENTER）重置后重新触发
  window.__initFooterReveal = function () {
    const footer = document.querySelector('.footer');
    if (footer) {
      setup(footer);
      return;
    }
    // 页脚由 layout.js 动态注入：监听 DOM 变化，等待 footer 出现
    const mo = new MutationObserver(function () {
      const f = document.querySelector('.footer');
      if (f) {
        mo.disconnect();
        setup(f);
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  };

  window.__initFooterReveal();
})();
