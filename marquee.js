// ============================================================
// marquee.js —— 首页滚动条：始终无缝循环
// 方案：
// 1. 动态克隆整个 group（内含 Go...Make 循环多份）直到内容足够长，
//    保证始终有内容接上、不断档。
// 2. JS 每帧平移，累计移动到"一个 group 宽度"时回绕。
//    因 group 内容环形（末尾 Make 后接开头 Go），回绕视觉无缝。
// ============================================================
(function initMarquee() {
  const marquee = document.querySelector('.marquee');
  const track = document.querySelector('.marquee__track');
  if (!marquee || !track) return;
  // 触摸设备停用跑马灯（保留静态首组），减少缩放页面滚动开销
  if (document.documentElement.classList.contains('touch')) return;
  const group = track.querySelector('.marquee__group');
  if (!group) return;

  const SPEED = 1;          // 每帧移动像素（速度）
  let x = 0;
  let paused = false;

  // ---------- 动态克隆 group，直到内容足够长 ----------
  function ensureWidth() {
    const total = group.offsetWidth;      // 一个 group 的宽度
    const needed = Math.ceil((window.innerWidth * 2) / total) - 1;
    let guard = 0;
    while (track.querySelectorAll('.marquee__group').length <= needed && guard < 40) {
      track.appendChild(group.cloneNode(true));
      guard++;
    }
  }

  ensureWidth();
  window.addEventListener('resize', ensureWidth);

  // ---------- 悬停暂停 ----------
  marquee.addEventListener('mouseenter', () => { paused = true; });
  marquee.addEventListener('mouseleave', () => { paused = false; });

  // ---------- 动画循环 ----------
  function step() {
    if (!paused) {
      const cycle = group.offsetWidth;    // 循环周期 = 一个 group 宽
      x -= SPEED;
      // 回绕：group 末尾 Make 后接 group 开头 Go，视觉无缝
      if (cycle > 0 && -x >= cycle) {
        x += cycle;
      }
      track.style.transform = 'translateX(' + x + 'px)';
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
})();
