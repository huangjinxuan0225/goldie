/* ============================================================
   MouseRevealText —— LQVE 风格鼠标颜色交互组件（原生 JS，可复用）

   作用：当鼠标（自定义圆形光标）经过文字时，
         - 圆内背景：circleColor（黄）
         - 圆内文字：activeColor（红）
         - 圆外文字：保持 color（黑）
         其它所有元素完全不受影响（效果严格限制在文字元素内部）。

   同步策略：黄色圆与页面自定义鼠标光标圆（.cursor__circle）
   完全同步 —— 每帧读取鼠标圆的实时位置与大小（含 hover 放大），
   黄圆位置、直径始终与鼠标圆一致，不会"从远处窜出来"或分离。

   原理：对每个目标文字构建三层（完全重合）：
         1) 黑色文字（底层，始终显示）
         2) 黄色实心圆（与鼠标圆同步）
         3) 红色文字（顶层，用圆形 clip-path 裁剪，仅圆内可见）
         图层：背景 → 黑色文字 → 黄色圆 → 红色文字(仅圆内)。

   自动识别元素的下划线（border-bottom）并将其迁移到文字层，
   使下划线也能随圆变色（否则下划线永远是黑色）。

   不使用 mix-blend-mode，颜色为固定值，不会因混色变化。

   用法（HTML）：
     <h1 class="hero__title" data-mouse-reveal="GOLDIE">GOLDIE</h1>
     <a href="#home" class="nav__logo" data-mouse-reveal="Goldie.Huang">Goldie.Huang</a>

   可覆盖参数（data-* 属性，均为可选）：
     data-color="#0b0b0d"           圆外文字色
     data-active-color="#ff4d4f"    圆内文字色
     data-circle-color="#ffde59"    圆背景色
     data-circle-size="190"         初始圆直径(px，实际随鼠标圆同步)
   ============================================================ */
(function initMouseRevealText(root) {
  root = root || document;
  var DEFAULTS = {
    selector: '[data-mouse-reveal]',
    color: '#0b0b0d',
    activeColor: '#ff4d4f',
    circleColor: '#ffde59',
    circleSize: 190,
    easing: 0.1,      // lerp 惯性系数（越小越慢）
  };

  // 记录每个文字实例
  var instances = [];

  // ---------- 读取鼠标光标圆（.cursor__circle）的实时位置与大小 ----------
  // 让黄圆与鼠标圆始终同步：位置、大小、惯性都跟随鼠标圆本身，
  // 黄圆不会再"从远处窜出来"，也不会与鼠标圆分离。
  function readCursor() {
    var c = document.querySelector('.cursor__circle');
    if (!c) return { x: -9999, y: -9999, size: 10 };
    var rect = c.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,   // 光标圆心（视口坐标）
      y: rect.top + rect.height / 2,
      size: rect.width,                // 光标圆当前实际直径（含 hover 缩放）
    };
  }

  // 给文字层应用与原文一致的下划线（padding-bottom + border-bottom）
  function applyUnderline(layer, pad, width, color) {
    layer.style.paddingBottom = pad;
    layer.style.borderBottom = width + ' solid ' + color;
    layer.style.display = 'block';
  }

  // ---------- 构建单个文字的三层结构 ----------
  function build(el) {
    var text = el.getAttribute('data-mouse-reveal') || el.textContent;
    var color = el.getAttribute('data-color') || DEFAULTS.color;
    var activeColor = el.getAttribute('data-active-color') || DEFAULTS.activeColor;
    var circleColor = el.getAttribute('data-circle-color') || DEFAULTS.circleColor;
    var circleSize = parseFloat(el.getAttribute('data-circle-size')) || DEFAULTS.circleSize;

    // 记录原始样式，便于复原/换肤
    el.setAttribute('data-mrt-inline-font', el.style.fontFamily || '');
    el.setAttribute('data-mrt-original-text', text);

    // 清空元素原内容，改为包裹容器
    el.textContent = '';
    el.classList.add('mrt');

    // 提取元素上的下划线（border-bottom）与 padding-bottom，
    // 使其跟随文字一起参与变色（否则下划线永远是黑色）。
    var cs = window.getComputedStyle(el);
    var hasUnderline =
      parseFloat(cs.borderBottomWidth) > 0 &&
      cs.borderBottomStyle !== 'none';
    var ulWidth = cs.borderBottomWidth;
    var ulColor = cs.borderBottomColor;
    var ulPad = cs.paddingBottom;
    var ulOffset = (parseFloat(ulPad) || 0) + (parseFloat(ulWidth) || 0);

    // 外层定位容器（承接原元素的定位/字体）
    var shell = document.createElement('span');
    shell.className = 'mrt__shell';
    shell.setAttribute('aria-hidden', 'true');
    el.appendChild(shell);

    // 1) 黑色文字层
    var black = document.createElement('span');
    black.className = 'mrt__layer mrt__layer--black';
    black.textContent = text;
    if (hasUnderline) applyUnderline(black, ulPad, ulWidth, ulColor);
    shell.appendChild(black);

    // 2) 红色文字层（仅圆内可见，通过 clip-path 裁剪）
    var red = document.createElement('span');
    red.className = 'mrt__layer mrt__layer--red';
    red.textContent = text;
    red.style.color = activeColor;
    if (hasUnderline) applyUnderline(red, ulPad, ulWidth, activeColor);
    shell.appendChild(red);

    // 把下划线从原元素上移除，避免黑线下划线永远盖在红字下方
    if (hasUnderline) {
      el.style.paddingBottom = '0';
      el.style.borderBottom = 'none';
    }

    // 3) 黄色圆（跟随鼠标，位于黑字之上、红字之下）
    var circle = document.createElement('span');
    circle.className = 'mrt__circle';
    circle.style.width = circleSize + 'px';
    circle.style.height = circleSize + 'px';
    circle.style.background = circleColor;
    shell.appendChild(circle);

    // 记录实例状态
    var state = {
      el: el,
      shell: shell,
      red: red,
      circle: circle,
      circleSize: circleSize,
      baseSize: circleSize,   // 初始圆直径（兜底）
      // 圆当前中心位置（视口坐标），初始在屏幕外
      cx: -9999,
      cy: -9999,
    };

    // 记录容器 rect（供绘制循环读取/更新）
    state.getRect = function () {
      return el.getBoundingClientRect();
    };

    // 把全局鼠标视口坐标换算成元素本地坐标（用于 clip-path 与圆定位）
    // 注意：clip-path / 圆定位用的是元素本地 CSS 像素（未缩放），
    // 需把视口差值除以缩放比例，才能与 getBoundingClientRect 对齐。
    state.toLocal = function (vx, vy) {
      var rect = state.getRect();
      var scaleX = rect.width ? (el.offsetWidth / rect.width) : 1;
      var scaleY = rect.height ? (el.offsetHeight / rect.height) : 1;
      var lx = (vx - rect.left) * scaleX;
      var ly = (vy - rect.top) * scaleY;
      return { x: lx, y: ly };
    };

    instances.push(state);
    return state;
  }

  // ---------- 更新单个实例的圆位置与裁剪 ----------
  function updateInstance(s) {
    var local = s.toLocal(s.cx, s.cy);
    var r = s.circleSize / 2;

    // 黄色圆：尺寸与鼠标圆同步，定位到鼠标圆中心（元素本地坐标）
    s.circle.style.width = s.circleSize + 'px';
    s.circle.style.height = s.circleSize + 'px';
    s.circle.style.transform =
      'translate(' + (local.x - r) + 'px,' + (local.y - r) + 'px)';

    // 红色文字：圆形裁剪，仅显示圆内部分（半径与鼠标圆同步）
    s.red.style.clipPath =
      'circle(' + r + 'px at ' + local.x + 'px ' + local.y + 'px)';
  }

  // ---------- 初始化 ----------
  function init() {
    var els = root.querySelectorAll(DEFAULTS.selector);
    els.forEach(function (el) {
      // 防止重复初始化
      if (el.classList.contains('mrt')) return;
      build(el);
    });
  }

  // ---------- 动画循环（requestAnimationFrame） ----------
  function tick() {
    // 每帧读取鼠标圆当前实际位置/大小，黄圆完全同步跟随，
    // 不再有独立的慢 lerp，避免黄圆"从远处窜出来"或与鼠标分离。
    var cur = readCursor();

    var active = false;
    for (var i = 0; i < instances.length; i++) {
      var s = instances[i];
      if (!s.el || !s.el.isConnected) continue; // 元素被移除则跳过
      var rect = s.getRect();
      if (rect.width === 0 || rect.height === 0) continue; // 隐藏/未布局
      active = true;

      // 用鼠标圆当前的实际大小（含 hover 放大）驱动黄圆尺寸
      s.circleSize = cur.size || s.baseSize;
      // 直接用鼠标圆心位置
      s.cx = cur.x;
      s.cy = cur.y;
      updateInstance(s);
    }
    if (active) {
      requestAnimationFrame(tick);
    }
  }

  init();
  requestAnimationFrame(tick);

  // 窗口缩放 / 滚动后需重算 rect，循环本身每次 getRect 已实时读取，无需额外监听。
  // 但缩放会改变元素尺寸，clip-path 坐标依赖 offsetWidth/rect 比例，循环自动适应。

  return { init: init };
})(window.document);
