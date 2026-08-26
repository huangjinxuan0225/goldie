/* ============================================================
   contact.js —— Contact 页交互（仿 LQVE 风格）
   1. 悬浮 3D 卡片：随鼠标翻转，点击翻面
   2. 超大背景：伴随鼠标移动
   3. 正反面统一为同一张"卡牌"尺寸：
      裁掉两张图透明边距，使正反面不透明内容等高（长一致），
      像一张卡牌的正反面。
   ============================================================ */
(function initContactPage() {
  const card = document.getElementById('tiltCard');
  const stage = document.querySelector('.contact-stage');
  const bg = document.getElementById('contactBg');
  if (!card || !stage) return;

  // ---------- 1. 3D 卡片随鼠标翻转 ----------
  // 背景光晕由 CSS animation 负责缓慢漂浮，不在此覆盖其 transform。
  const MAX_TILT = 16;
  stage.addEventListener('mousemove', (e) => {
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const rotY = (nx - 0.5) * 2 * MAX_TILT;
    const rotX = -(ny - 0.5) * 2 * MAX_TILT;
    card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });
  stage.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });

  // ---------- 2. 点击翻面 ----------
  card.addEventListener('click', () => card.classList.toggle('flipped'));

  // ---------- 3. 正反面统一为同一张卡牌 ----------
  const zone = document.querySelector('.contact-card-zone');
  const frontImg = card.querySelector('.tilt-card__face--front');
  const backImg = card.querySelector('.tilt-card__face--back');

  // 裁剪图片透明边距，返回不透明内容尺寸 {w, h}；失败返回 null
  function trim(img) {
    if (!img || !img.complete || !img.naturalWidth) return null;
    try {
      const c = document.createElement('canvas');
      const ctx = c.getContext('2d');
      const w = img.naturalWidth, h = img.naturalHeight;
      c.width = w; c.height = h;
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, w, h).data;
      let minX = w, minY = h, maxX = -1, maxY = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (d[(y * w + x) * 4 + 3] >= 16) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < minX || maxY < minY) return null;
      const bw = maxX - minX + 1, bh = maxY - minY + 1;
      const crop = document.createElement('canvas');
      crop.width = bw; crop.height = bh;
      crop.getContext('2d').drawImage(c, minX, minY, bw, bh, 0, 0, bw, bh);
      img.src = crop.toDataURL('image/png'); // 替换为裁剪后图片
      return { w: bw, h: bh };
    } catch (e) { return null; }
  }

  // 以背面的不透明区域比例为准，设定卡片统一尺寸，
  // 正反面都用 fill 拉伸填满，使两张图长宽完全一致。
  let cardRatio = 0.547; // 默认兜底比例
  function applySize() {
    if (!zone) return;
    const isMobile = window.matchMedia('(max-width: 860px)').matches;
    // 卡片宽度：随视口放大，但上限更小（避免比文字大太多），再缩小 10%
    const W = (isMobile ? 260 : Math.min(window.innerWidth / 4.5, 360)) * 0.9;
    const H = W / cardRatio;
    zone.style.width = W + 'px';
    zone.style.height = H + 'px';
  }

  function setup() {
    // 先确保正面图已解码，再裁剪
    if (!frontImg || !frontImg.complete) { setTimeout(setup, 300); return; }
    // trim 会同步返回裁剪后的 {w,h} 并替换 src。
    // 尺寸只依赖比例，无需等 dataURL 重载——立即应用，
    // 避免刷新时先显示 383×383 占位再停顿跳变到最终比例。
    const b = trim(backImg);
    if (b) cardRatio = b.w / b.h;
    trim(frontImg);
    applySize();
  }
  setup();

  window.addEventListener('resize', applySize);

  // ---------- 3.5 光晕物理动画：光斑移动 + 边缘/相互碰撞回弹 ----------
  (function initBlobPhysics() {
    const blobs = document.querySelectorAll('.contact-bg__blob');
    if (!blobs.length) return;

    // 为每个光斑建立物理状态（位置、速度）
    // 注意：不因 prefers-reduced-motion 减速——用户明确要求光晕移动碰撞效果
    const items = [];
    blobs.forEach((b, i) => {
      // 初始位置：按索引错开分布在视口内
      const rw = b.offsetWidth;
      const rh = b.offsetHeight;
      items.push({
        el: b,
        w: rw,
        h: rh,
        x: rw / 2 + (window.innerWidth - rw) * (0.15 + i * 0.18),
        y: rh / 2 + (window.innerHeight - rh) * (0.15 + ((i * 0.37) % 0.7)),
        vx: (Math.random() * 2 - 1) * 140,  // 初始速度（加大，移动明显）
        vy: (Math.random() * 2 - 1) * 140
      });
    });

    let raf = null;
    function tick() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dt = document.documentElement.classList.contains('touch') ? 0.048 : 0.016;

      items.forEach((it) => {
        it.x += it.vx * dt;
        it.y += it.vy * dt;

        // 边缘回弹（考虑光斑半径）
        const halfW = it.w / 2;
        const halfH = it.h / 2;
        if (it.x < halfW) { it.x = halfW; it.vx = Math.abs(it.vx); }
        if (it.x > vw - halfW) { it.x = vw - halfW; it.vx = -Math.abs(it.vx); }
        if (it.y < halfH) { it.y = halfH; it.vy = Math.abs(it.vy); }
        if (it.y > vh - halfH) { it.y = vh - halfH; it.vy = -Math.abs(it.vy); }
      });

      // 光斑之间碰撞回弹（简易两两检测）
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = (a.w + b.w) / 2 * 0.8; // 碰撞距离（模糊边缘取 0.8 系数）
          const dist = Math.hypot(dx, dy);
          if (dist < minDist && dist > 0) {
            // 交换速度（质量近似相等）
            const nx = dx / dist, ny = dy / dist;
            const vAn = a.vx * nx + a.vy * ny;
            const vBn = b.vx * nx + b.vy * ny;
            a.vx += (vBn - vAn) * nx;
            a.vy += (vBn - vAn) * ny;
            b.vx += (vAn - vBn) * nx;
            b.vy += (vAn - vBn) * ny;
            // 推开避免重叠
            const overlap = (minDist - dist) / 2;
            a.x -= nx * overlap; a.y -= ny * overlap;
            b.x += nx * overlap; b.y += ny * overlap;
          }
        }
      }

      // 应用位置
      items.forEach((it) => {
        it.el.style.transform = `translate(${it.x - it.w / 2}px, ${it.y - it.h / 2}px)`;
      });

      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  })();
})();
