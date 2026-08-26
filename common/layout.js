/* ============================================================
   layout.js —— 公共布局注入
   负责：
   1. 用 fetch 把 common/header.html、common/footer.html 注入页面
   2. 注入完成后初始化「全屏菜单」开关
   3. 注入完成后动态加载 i18n.js（确保导航/页脚已在 DOM，翻译才生效）
   ============================================================ */
(function initLayout() {
  var base = ''; // 页面均在根目录，公共片段同层

  var headerPlaceholder = document.querySelector('[data-layout="header"]');
  var footerPlaceholder = document.querySelector('[data-layout="footer"]');

  var tasks = [];
  if (headerPlaceholder) {
    tasks.push(fetch(base + 'common/header.html')
      .then(function (r) { return r.text(); })
      .then(function (html) {
        headerPlaceholder.outerHTML = html;
      }));
  }
  if (footerPlaceholder) {
    tasks.push(fetch(base + 'common/footer.html')
      .then(function (r) { return r.text(); })
      .then(function (html) {
        footerPlaceholder.outerHTML = html;
      }));
  }

  Promise.all(tasks).then(function () {
    // 注入完成后：初始化菜单开关
    initMenu();
    // 翻译导航/页脚，并让语言切换可用。
    // 各详情页已静态引入 i18n.js（提前翻译正文，避免英文版刷新先闪中文），
    // 因此这里只需补译刚注入的导航/页脚；若页面未静态引入（如某些页面），
    // 则动态加载 i18n.js。
    if (window.__i18n && window.__i18n.apply) {
      window.__i18n.apply();
    } else {
      loadScript('i18n.js');
    }
    // 加载自定义光标（详情页与首页一致的鼠标体验）
    loadScript('cursor.js');
    // 注：音乐（music.js）与页脚动画（footer-reveal.js）已由各详情页
    // 静态直接引入，确保不受 layout 注入时序影响，故不在此动态加载。
  }).catch(function (err) {
    console.warn('[layout] 公共片段加载失败:', err);
    // 兜底：即便片段加载失败，仍加载语言和光标，避免页面无翻译/无光标
    if (window.__i18n && window.__i18n.apply) {
      window.__i18n.apply();
    } else {
      loadScript('i18n.js');
    }
    loadScript('cursor.js');
  });

  // ---------- 全屏菜单开关 ----------
  function initMenu() {
    var toggle = document.querySelector('.nav__toggle');
    var menu = document.querySelector('#menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function () {
      var open = !menu.classList.contains('open');
      toggle.classList.toggle('open', open);
      menu.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        toggle.classList.remove('open');
        menu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        toggle.classList.remove('open');
        menu.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  // ---------- 动态加载脚本 ----------
  function loadScript(src) {
    var s = document.createElement('script');
    // 固定版本号让浏览器缓存 i18n.js / cursor.js，避免每次刷新重复下载造成延迟。
    // 注意：更新脚本内容后，请手动递增此版本号以让用户拉取新版本。
    s.src = src + '?v=20260903';
    document.body.appendChild(s);
  }
})();
