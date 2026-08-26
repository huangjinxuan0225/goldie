// Goldie 个人网站 · 首页交互脚本
// 注意：自定义光标已独立为 cursor.js（首页与详情页共用）。
// 本文件仅用于首页的菜单、贴纸、音乐、滚动提示等交互。

// ============================================================
// 1. 全屏菜单
// ============================================================
const toggle = document.querySelector('.nav__toggle');
const menu = document.querySelector('#menu');
const body = document.body;

function toggleMenu(open) {
  toggle.classList.toggle('open', open);
  menu.classList.toggle('open', open);
  body.style.overflow = open ? 'hidden' : '';
}

toggle.addEventListener('click', () => {
  const isOpen = menu.classList.contains('open');
  toggleMenu(!isOpen);
});

menu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => toggleMenu(false));
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleMenu(false);
});

// ============================================================
// 2. 贴纸交互：hover 放大由 CSS 控制。
//    贴纸位置/旋转角度已在 CSS 中精确定义（.sticker--N），
//    此处不覆盖其 transform，避免破坏布局。
// ============================================================
// （贴纸 hover 浮起 + 放大效果由 style.css 的 .sticker:hover 实现）

// ============================================================
// 3. 作品列表入场动画（IntersectionObserver）
// ============================================================
const works = document.querySelectorAll('.work');
const tlItems = document.querySelectorAll('.tl-item');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

works.forEach((work) => {
  work.style.opacity = '0';
  work.style.transform = 'translateY(24px)';
  work.style.transition = 'opacity 0.6s ease, transform 0.6s ease, background 0.3s ease, padding-left 0.3s ease';
  observer.observe(work);
});

tlItems.forEach((item) => {
  item.style.opacity = '0';
  item.style.transform = 'translateY(16px)';
  item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(item);
});

// 特色板块入场动画：逐块错开淡入
const featureCards = document.querySelectorAll('.field-notes, .story-block, .make-block');
featureCards.forEach((card, i) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(24px)';
  card.style.transition = `opacity 0.6s ease ${i * 120}ms, transform 0.6s ease ${i * 120}ms`;
  observer.observe(card);
});

// 引言区入场动画：淡入 + 上移
const quoteSection = document.querySelector('.quote-section');
if (quoteSection) {
  quoteSection.style.opacity = '0';
  quoteSection.style.transform = 'translateY(40px)';
  quoteSection.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
  const qObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          quoteSection.style.opacity = '1';
          quoteSection.style.transform = 'translateY(0)';
          qObserver.unobserve(quoteSection);
        }
      });
    },
    { threshold: 0.3 }
  );
  qObserver.observe(quoteSection);
}

// 「关于这个家伙」板块入场动画：各元素错开淡入，呈现层层出现
const introCard = document.querySelector('.intro-card');
if (introCard) {
  const introItems = [
    { sel: '.intro-card__head',   delay: 0,   dy: 24 },
    { sel: '.intro-card__figure', delay: 120, dy: 32 },
    { sel: '.intro-card__name',   delay: 220, dy: 20 },
    { sel: '.intro-card__alias',  delay: 320, dy: 16 },
    { sel: '.intro-card__text',   delay: 400, dy: 16 },
    { sel: '.intro-card__more',   delay: 500, dy: 12 },
  ];
  introItems.forEach((item) => {
    const el = introCard.querySelector(item.sel);
    if (!el) return;
    el.style.opacity = '0';
    el.style.transform = `translateY(${item.dy}px)`;
    el.style.transition = `opacity 0.7s ease ${item.delay}ms, transform 0.7s ease ${item.delay}ms`;
  });
  const introObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          introItems.forEach((item) => {
            const el = introCard.querySelector(item.sel);
            if (el) {
              el.style.opacity = '1';
              el.style.transform = 'translateY(0)';
            }
          });
          introObserver.unobserve(introCard);
        }
      });
    },
    { threshold: 0.2 }
  );
  introObserver.observe(introCard);
}

// ============================================================
// 3.5 Hero 画布等比缩放：固定 1920×1080 设计基准，
//    标题与贴纸相对位置恒定，整体随视口等比缩放（仅桌面端）
// ============================================================
(function initCanvasScale() {
  const hero = document.querySelector('.hero');
  const canvas = document.querySelector('.hero-canvas');
  if (!hero || !canvas) return;

  const BASE_W = 1920;
  const BASE_H = 1080;

  function applyScale() {
    const isMobile = window.matchMedia('(max-width: 860px)').matches
      || document.documentElement.classList.contains('touch');
    if (isMobile) {
      canvas.style.transform = '';
      canvas.style.opacity = '1';
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // 等比缩放，取能完整容纳整个画布的比例（保持相对位置不变）
    const scale = Math.min(vw / BASE_W, vh / BASE_H);
    canvas.style.transform = `scale(${scale})`;
    // scale 已应用，再显示画布，避免"先放大再缩小"
    canvas.style.opacity = '1';
  }

  applyScale();
  window.addEventListener('resize', applyScale);
})();

// ============================================================
// 5. 贴纸单击交互：跳转到对应详情页
// ============================================================
(function initStickerClick() {
  const stickers = document.querySelectorAll('.sticker[data-target]');

  stickers.forEach((sticker) => {
    sticker.addEventListener('click', (e) => {
      e.preventDefault();
      const target = sticker.dataset.target;
      if (!target || target === '#') return;
      // 多页面：target 是详情页文件路径（如 about.html）→ 直接跳转
      if (/\.html$/.test(target)) {
        window.location.href = target;
        return;
      }
      // 兼容旧锚点：页内平滑滚动
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.hash = target;
      }
    });
  });
})();

// ============================================================
// 6. 左下角音乐开关：Music: ▶ ON / ⏸ OFF
// ============================================================
// 音乐逻辑已迁移至 music.js（跨页面循环播放、状态持久化）

// ============================================================
// 7. 滚动提示：一旦用户向下滚动立即淡出消失
// ============================================================
(function initScrollHint() {
  const hint = document.querySelector('.scroll-hint');
  if (!hint) return;

  let lastY = window.scrollY;
  let hidden = false;

  function onScroll() {
    const y = window.scrollY;
    if (y > lastY && !hidden) {
      // 向下滚动 → 淡出
      hidden = true;
      hint.classList.add('is-hidden');
    }
    lastY = y;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// ============================================================
// 7.5 年龄自动计算：每年超过 2 月 25 日自动加一岁
// ============================================================
(function initAge() {
  const ageEl = document.getElementById('introAge');
  if (!ageEl) return;

  const BIRTH_YEAR = 2002;   // 出生年份
  const BIRTH_MONTH = 2;     // 2 月
  const BIRTH_DAY = 25;      // 25 日

  function calcAge() {
    const now = new Date();
    let age = now.getFullYear() - BIRTH_YEAR;
    // 还没到今年的生日（2/25）则年龄减一
    if (
      now.getMonth() + 1 < BIRTH_MONTH ||
      (now.getMonth() + 1 === BIRTH_MONTH && now.getDate() < BIRTH_DAY)
    ) {
      age--;
    }
    return Math.max(age, 0);
  }

  ageEl.textContent = calcAge();
})();

// ============================================================
// 7.6 悬停 ME 角标：插画与真人照片互相切换
// ============================================================
(function initMePhotoToggle() {
  const pin = document.querySelector('.intro-card__pin--1');
  const figure = document.querySelector('.intro-card__figure');
  if (!pin || !figure) return;

  // 鼠标进入 ME 角标：照片淡入替代插画
  pin.addEventListener('mouseenter', () => {
    figure.classList.add('is-show-photo');
  });
  // 鼠标离开 ME 角标：恢复插画
  pin.addEventListener('mouseleave', () => {
    figure.classList.remove('is-show-photo');
  });
})();

// ============================================================
// 8. 纵向分页指示器：检测当前可见章节，高亮对应圆点
// ============================================================
(function initPageDots() {
  const dots = document.querySelectorAll('.page-dot');
  if (!dots.length) return;

  // 收集每个圆点对应的章节元素
  const items = [];
  dots.forEach((dot) => {
    const target = dot.getAttribute('data-target');
    const section = target ? document.querySelector(target) : null;
    items.push({ dot, section });
  });

  function setActive(targetId) {
    items.forEach((item) => {
      const active =
        item.dot.getAttribute('data-target') === targetId;
      item.dot.classList.toggle('is-active', active);
    });
  }

  // 用 IntersectionObserver 检测哪个章节当前位于视口中央
  const sections = items
    .map((item) => item.section)
    .filter(Boolean);
  if (!sections.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      // 找到最接近视口顶部/中心的可见章节
      let best = null;
      let bestDist = Infinity;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const rect = entry.target.getBoundingClientRect();
        // 到视口中心的距离
        const dist = Math.abs(rect.top + rect.height / 2 - window.innerHeight / 2);
        if (dist < bestDist) {
          bestDist = dist;
          best = entry.target;
        }
      });
      if (best) setActive('#' + best.id);
    },
    { threshold: 0.1 }
  );
  sections.forEach((s) => io.observe(s));

  // 点击圆点：平滑滚动到章节（页面已启用 scroll-behavior:smooth），
  // 并立即高亮当前点
  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = dot.getAttribute('data-target');
      if (target) setActive(target);
    });
  });

  // 初始定位
  const firstVisible = sections.find((s) => {
    const r = s.getBoundingClientRect();
    return r.top <= window.innerHeight && r.bottom >= 0;
  });
  if (firstVisible) setActive('#' + firstVisible.id);
})();

// ============================================================
// 9. 首页光晕物理动画：光斑移动 + 边缘/相互碰撞回弹
// ============================================================
(function initHomeGlow() {
  const blobs = document.querySelectorAll('.glow-blob');
  if (!blobs.length) return;

  const items = [];
  blobs.forEach((b, i) => {
    const rw = b.offsetWidth;
    const rh = b.offsetHeight;
    items.push({
      el: b,
      w: rw,
      h: rh,
      x: rw / 2 + (window.innerWidth - rw) * (0.1 + i * (0.8 / (blobs.length - 1))),
      y: rh / 2 + (window.innerHeight - rh) * (0.12 + ((i * 0.37) % 0.75)),
      vx: (Math.random() * 2 - 1) * 150,
      vy: (Math.random() * 2 - 1) * 150
    });
  });

  let frame = 0;
  function tick() {
    frame++;
    // 触屏：每 3 帧移动一次（60fps → ~20fps），降低等比缩放大页面的
    // 合成压力以缓解卡顿闪烁，小球仍保持可见运动
    if (document.documentElement.classList.contains('touch') && frame % 3 !== 0) {
      requestAnimationFrame(tick);
      return;
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dt = document.documentElement.classList.contains('touch') ? 0.048 : 0.016;
    items.forEach((it) => {
      it.x += it.vx * dt;
      it.y += it.vy * dt;
      const halfW = it.w / 2, halfH = it.h / 2;
      if (it.x < halfW) { it.x = halfW; it.vx = Math.abs(it.vx); }
      if (it.x > vw - halfW) { it.x = vw - halfW; it.vx = -Math.abs(it.vx); }
      if (it.y < halfH) { it.y = halfH; it.vy = Math.abs(it.vy); }
      if (it.y > vh - halfH) { it.y = vh - halfH; it.vy = -Math.abs(it.vy); }
    });

    // 光斑间碰撞
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i], b = items[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const minDist = (a.w + b.w) / 2 * 0.8;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist && dist > 0) {
          const nx = dx / dist, ny = dy / dist;
          const vAn = a.vx * nx + a.vy * ny;
          const vBn = b.vx * nx + b.vy * ny;
          a.vx += (vBn - vAn) * nx;
          a.vy += (vBn - vAn) * ny;
          b.vx += (vAn - vBn) * nx;
          b.vy += (vAn - vBn) * ny;
          const overlap = (minDist - dist) / 2;
          a.x -= nx * overlap; a.y -= ny * overlap;
          b.x += nx * overlap; b.y += ny * overlap;
        }
      }
    }

    items.forEach((it) => {
      it.el.style.transform = `translate(${it.x - it.w / 2}px, ${it.y - it.h / 2}px)`;
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

// ============================================================
// 10. 瀑布流作品卡片：进入视口时逐个浮现（带延迟错开）
// ============================================================
(function initMakeCards() {
  const cards = document.querySelectorAll('.make-card');
  if (!cards.length) return;

  // 触屏：不做错开浮现动画（下滑时逐批 transition 会阻塞主线程导致
  // 卡顿与滚动回退），直接全部显示
  if (document.documentElement.classList.contains('touch')) {
    cards.forEach((c) => c.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = Array.prototype.indexOf.call(cards, entry.target);
          entry.target.style.transitionDelay = index * 120 + 'ms';
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  cards.forEach((c) => io.observe(c));
})();
