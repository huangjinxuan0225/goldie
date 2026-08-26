/* ============================================================
   cursor.js —— 自定义鼠标光标（LQVE 式橡皮筋回缩拖尾）
   首页与所有详情页共用。
   依赖页面中存在 .cursor 结构（cursor__trail + cursor__circle），
   且 body 有 has-cursor 类（CSS 据此隐藏系统光标）。
   ============================================================ */
(function initCursor() {
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (isTouch) return; // 触摸设备降级，不显示自定义光标

  const cursor = document.getElementById('cursor');
  if (!cursor) return; // 页面未包含光标结构则跳过

  const circle = cursor.querySelector('.cursor__circle');
  const svg = cursor.querySelector('.cursor__trail');
  const pathEl = cursor.querySelector('.cursor__polyline');
  if (!circle || !svg || !pathEl) return;

  // 让 SVG 的坐标系 = 视口像素（1 用户单位 = 1px）。
  // 显式设置 SVG 的 width/height/viewBox 都为视口像素，
  // 并 preserveAspectRatio="none"，彻底消除因 CSS 尺寸与 viewBox
  // 不一致导致的坐标缩放/偏移（尤其垂直方向）。
  function syncViewBox() {
    // 用 clientWidth/Height（不含滚动条），与 .cursor 容器(inset:0) 实际尺寸一致，
    // 确保 SVG 坐标 1:1 映射到容器，无横向/纵向偏移。
    const w = document.documentElement.clientWidth;
    const h = document.documentElement.clientHeight;
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('preserveAspectRatio', 'none');
  }
  syncViewBox();
  window.addEventListener('resize', syncViewBox);

  // 鼠标目标位置
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  // 圆心当前实际位置（手写缓动驱动）
  const circlePos = { x: mouse.x, y: mouse.y };

  // 历史路径点：只记录真实经过的坐标。
  const history = [];
  const MAX_HISTORY = 400; // 历史点上限
  const MIN_DIST = 2; // 采样间距：更小 → 点更密 → 轨迹更圆润
  let lastRecorded = { x: mouse.x, y: mouse.y };

  // 可见长度：小数，决定绘制 history 尾部的多少个点
  let displayLen = 0;
  const MAX_LEN = 70; // 轨迹最大显示长度（点数）
  const GROW = 2.2; // 移动时增长速度
  const SHRINK = 0.88; // 静止时回缩速度

  // --- pointermove：记录真实路径点，驱动轨迹增长 ---
  window.addEventListener('pointermove', (e) => {
    const nx = e.clientX;
    const ny = e.clientY;
    mouse.x = nx;
    mouse.y = ny;

    const dist = Math.hypot(nx - lastRecorded.x, ny - lastRecorded.y);
    if (dist >= MIN_DIST) {
      history.push({ x: nx, y: ny });
      if (history.length > MAX_HISTORY) history.shift();
      lastRecorded.x = nx;
      lastRecorded.y = ny;
    }
  });

  // 圆形缩放（hover 时放大）。
  let circleScale = 1;
  let targetScale = 1;

  // --- 可交互元素 hover 时圆形放大 + 变色 ---
  const interactiveSelector =
    'a, button, .sticker, .menu__links a, .work, .nav__toggle, .overview-card';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveSelector)) {
      targetScale = 1.76; // 10px → ~17.6px 圆环
      document.body.classList.add('cursor--hover');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactiveSelector)) {
      targetScale = 1;
      document.body.classList.remove('cursor--hover');
    }
  });

  // --- 贝塞尔平滑：把一组点转成平滑 path d 字符串 ---
  function pointsToSmoothPath(points) {
    if (points.length < 2) return '';
    let d = `M ${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length - 1; i++) {
      const midX = (points[i].x + points[i + 1].x) / 2;
      const midY = (points[i].y + points[i + 1].y) / 2;
      d += ` Q ${points[i].x},${points[i].y} ${midX},${midY}`;
    }
    const last = points[points.length - 1];
    d += ` L ${last.x},${last.y}`;
    return d;
  }

  // --- rAF 循环：手写缓动 + 绘制平滑轨迹 ---
  let rafId = null;
  let prevFrameX = mouse.x;
  let prevFrameY = mouse.y;
  let lastTime = 0;
  const CIRCLE_EASE = 0.4; // 圆心缓动系数

  function updateCursor(ts) {
    if (!lastTime) lastTime = ts;
    const dt = Math.min((ts - lastTime) / 16.67, 3); // 归一化到 ~60fps
    lastTime = ts;

    // 1. 手写 lerp 缓动驱动圆心 + 缩放
    circlePos.x += (mouse.x - circlePos.x) * CIRCLE_EASE * dt;
    circlePos.y += (mouse.y - circlePos.y) * CIRCLE_EASE * dt;
    circleScale += (targetScale - circleScale) * 0.25 * dt;
    circle.style.transform = `translate(${circlePos.x}px, ${circlePos.y}px) scale(${circleScale})`;

    // 2. 判断是否移动
    const distToMouse = Math.hypot(mouse.x - circlePos.x, mouse.y - circlePos.y);
    const moving = distToMouse > 3;

    if (moving) {
      displayLen += GROW * dt;
      if (displayLen > MAX_LEN) displayLen = MAX_LEN;
    } else {
      displayLen *= Math.pow(SHRINK, dt);
      if (displayLen < 0.3) displayLen = 0;
    }
    prevFrameX = mouse.x;
    prevFrameY = mouse.y;

    // 3. 同步从 history 头部丢弃「超出显示窗口」的旧点
    const n = Math.floor(displayLen);
    let startIdx = Math.max(0, history.length - n);
    if (startIdx > 0) {
      history.splice(0, startIdx);
      startIdx = 0;
    }

    // 4. 取可见的历史点 + 圆心，转为平滑贝塞尔 path
    //    终点直接读取橙点的实际渲染中心（getBoundingClientRect），
    //    无论 transform/margin 如何计算，轨迹终点都精确落在橙点视觉中心。
    const circleRect = circle.getBoundingClientRect();
    const endX = circleRect.left + circleRect.width / 2;
    const endY = circleRect.top + circleRect.height / 2;

    const pts = [];
    for (let i = 0; i < history.length; i++) {
      pts.push(history[i]);
    }
    pts.push({ x: endX, y: endY });
    pathEl.setAttribute('d', pointsToSmoothPath(pts));

    rafId = requestAnimationFrame(updateCursor);
  }
  rafId = requestAnimationFrame(updateCursor);

  // 页面加载完成时，把光标定位到初始位置
  window.addEventListener('load', () => {
    circlePos.x = mouse.x;
    circlePos.y = mouse.y;
    circleScale = 1;
    targetScale = 1;
    circle.style.transform = `translate(${mouse.x}px, ${mouse.y}px) scale(1)`;
  });
})();
