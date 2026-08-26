/* ============================================================
   StickerPeelSystem —— 基于 Three.js 的贴纸圆柱等长卷曲系统

   单 renderer / scene / camera / raycaster，统一管理五张贴纸。
   每张贴纸一个独立 Mesh + ShaderMaterial + uPeel 状态。
   DOM 图片保留为布局占位（opacity:0），WebGL canvas 渲染卷曲。
   ============================================================ */
(function initStickerPeelSystem() {
  // 桌面端才启用（触摸设备由 CSS 显示 DOM 占位图）
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (isTouch) return;

  // 兜底：如果 Three.js 未加载成功（CDN 不可达），恢复贴纸 DOM 可见，
  // 避免贴纸消失或显示异常。
  if (typeof THREE === 'undefined') {
    console.error('[StickerPeel] Three.js 未加载，恢复 DOM 贴纸显示');
    document.querySelectorAll('.sticker img').forEach((img) => {
      img.style.opacity = '1';
    });
    return;
  }

  // =========================================================
  // 0. 基础场景（全局唯一）
  // =========================================================
  const scene = new THREE.Scene();
  scene.background = null; // 透明，让页面背景透出

  // 正交相机：世界单位 = 1 屏幕像素，与 DOM 位置精确对齐
  // 原点在视口中心，x 向右，y 向上
  // 相机放在 +z 远处（z=100），贴纸在 z=0 平面，正面朝向相机。
  // 卷曲 lift 幅度（约 96）小于相机距离（100），
  // 卷起的背面在相机前方，可见且不产生镜像。
  const camera = new THREE.OrthographicCamera(
    -window.innerWidth / 2, window.innerWidth / 2,
    window.innerHeight / 2, -window.innerHeight / 2,
    0.1, 200
  );
  camera.position.set(0, 0, 100);
  camera.lookAt(0, 0, 0);

  const canvasEl = document.getElementById('sticker-peel-canvas');
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,          // 透明背景，露出页面
    canvas: canvasEl,
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  // 保持默认输出（Linear）。ShaderMaterial 直接采样纹理并原样输出，
  // 像素值会直接写入 canvas，颜色与源图一致。

  const raycaster = new THREE.Raycaster();

  // =========================================================
  // 1. 纸张尺寸 / 贴纸数据
  // =========================================================
  const STICKER_ASPECT = 816 / 1248; // 0.653846

  // 正交相机下 1 世界单位 = 1 屏幕像素。
  // 贴纸 DOM 固定显示宽度 220px，高度 = 220 / 0.653846 ≈ 336.47px
  const STICKER_DISPLAY_W = 220;
  const STICKER_DISPLAY_H = STICKER_DISPLAY_W / STICKER_ASPECT; // ≈ 336.47

  const paperWidth = STICKER_DISPLAY_W;
  const paperHeight = STICKER_DISPLAY_H;

  const segmentsX = 140;
  const segmentsY = 214;

  const sharedGeometry = new THREE.PlaneGeometry(
    paperWidth,
    paperHeight,
    segmentsX,
    segmentsY
  );

  // 五张贴纸 DOM 元素
  const stickerEls = Array.from(document.querySelectorAll('.sticker'));

  // 每张贴纸的配置：DOM 选择器、目标纹理
  const stickersData = stickerEls.map((el, i) => ({
    dom: el,
    img: el.querySelector('img'),
    index: i,
  }));

  // =========================================================
  // 2. 纹理加载辅助
  // =========================================================
  function loadTexture(src) {
    return new Promise((resolve) => {
      const loader = new THREE.TextureLoader();
      loader.load(
        src,
        (tex) => {
          // r128 兼容：用 encoding 而非 colorSpace
          if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
          tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
          console.log('[StickerPeel] 纹理加载成功:', src);
          resolve(tex);
        },
        undefined,
        () => {
          console.error('[StickerPeel] 纹理加载失败:', src);
          resolve(null);
        }
      );
    });
  }

  // =========================================================
  // 3. 顶点着色器（圆柱等长卷曲，用户指定，不改写）
  // =========================================================
  const vertexShader = `
    uniform float uPeel;
    uniform float uPaperWidth;
    uniform float uPaperHeight;
    uniform float uPeelLength;
    uniform float uMaxAngle;
    uniform float uUvRotation;

    varying vec2 vUv;
    varying float vCurl;
    varying vec3 vViewPosition;

    void main() {
      // 在 UV 空间内旋转图案（贴纸矩形保持水平，仅图案旋转）
      vUv = uv;
      if (abs(uUvRotation) > 0.001) {
        vec2 c = vec2(0.5);
        float cosR = cos(uUvRotation);
        float sinR = sin(uUvRotation);
        vec2 p = uv - c;
        vUv = vec2(
          p.x * cosR - p.y * sinR,
          p.x * sinR + p.y * cosR
        ) + c;
      }

      vec3 pos = position;

      vec2 corner = vec2(
        uPaperWidth * 0.5,
        -uPaperHeight * 0.5
      );

      vec2 inward =
        normalize(vec2(-1.0, 1.0));

      vec2 axis =
        vec2(inward.y, -inward.x);

      vec2 relative =
        pos.xy - corner;

      float depth =
        dot(relative, inward);

      float axisCoordinate =
        dot(relative, axis);

      float foldDepth =
        uPeelLength * uPeel;

      vCurl = 0.0;

      if (
        uPeel > 0.001 &&
        depth < foldDepth
      ) {
        float arcLength =
          foldDepth - depth;

        float radius =
          foldDepth /
          max(uMaxAngle, 0.001);

        radius =
          max(radius, 0.0001);

        float angle =
          arcLength / radius;

        angle =
          min(angle, uMaxAngle);

        vec2 foldAnchor =
          corner +
          inward * foldDepth +
          axis * axisCoordinate;

        float planarDistance =
          radius * sin(angle);

        float lift =
          radius * (
            1.0 - cos(angle)
          );

        pos.xy =
          foldAnchor -
          inward * planarDistance;

        pos.z += lift; // lift 朝 +z（相机方向，相机在 z=100），背面可见且不镜像

        vCurl =
          clamp(
            arcLength /
            max(foldDepth, 0.0001),
            0.0,
            1.0
          );
      }

      vec4 viewPosition =
        modelViewMatrix *
        vec4(pos, 1.0);

      vViewPosition =
        viewPosition.xyz;

      gl_Position =
        projectionMatrix *
        viewPosition;
    }
  `;

  // =========================================================
  // 4. 片元着色器（alpha 丢弃透明区域 + 背面暖白，无光照）
  // =========================================================
  const fragmentShader = `
    uniform sampler2D uTexture;
    uniform vec3 uBackColor;
    uniform float uAlphaThreshold;

    varying vec2 vUv;
    varying float vCurl;
    varying vec3 vViewPosition;

    void main() {
      vec4 textureColor =
        texture2D(uTexture, vUv);

      // 正反面统一：透明区域丢弃，保证贴纸不规则轮廓。
      // 背面也遵循 alpha，卷起的纸背只在贴纸不透明部分显示。
      if (textureColor.a < uAlphaThreshold) {
        discard;
      }

      vec3 finalColor;

      // 用 gl_FrontFacing（Three.js 基于三角形绕序自动判断）区分正背面
      if (gl_FrontFacing) {
        // 正面：贴纸原色
        finalColor = textureColor.rgb;
      } else {
        // 背面：暖白色纸背（只在贴纸不透明区域显示）
        finalColor = uBackColor;
      }

      gl_FragColor =
        vec4(finalColor, 1.0);
    }
  `;

  // =========================================================
  // 5. 创建贴纸 Mesh（每张贴纸独立 material + uPeel）
  // =========================================================

  // 获取贴纸在屏幕平面内的旋转角（几何层面旋转，避免透视"躺倒"）。
  // 仅贴纸 1 旋转，其他平贴。
  function getStickerPlaneRotation(dom) {
    if (!dom) return 0;
    if (dom.classList.contains('sticker--1')) return THREE.MathUtils.degToRad(15);
    return 0;
  }

  // 创建顶点已在 X-Y 平面旋转过的几何。
  // 旋转在几何层面完成，避免 mesh.rotation.z 产生透视"躺倒"。
  // 旋转后归一化包围盒到 paperWidth×paperHeight，
  // 保证贴纸旋转后大小不变，只改变旋转角度。
  function createRotatedGeometry(angleRad) {
    const g = new THREE.PlaneGeometry(paperWidth, paperHeight, segmentsX, segmentsY);
    const pos = g.attributes.position;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setX(i, x * cos - y * sin);
      pos.setY(i, x * sin + y * cos);
    }

    // 计算旋转后的包围盒，并归一化回 paperWidth×paperHeight，
    // 避免旋转导致贴纸显示大小改变
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const curW = maxX - minX;
    const curH = maxY - minY;
    const sx = curW > 0 ? paperWidth / curW : 1;
    const sy = curH > 0 ? paperHeight / curH : 1;
    for (let i = 0; i < pos.count; i++) {
      pos.setX(i, pos.getX(i) * sx);
      pos.setY(i, pos.getY(i) * sy);
    }

    pos.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }

  const stickerMeshes = [];

  function createStickerMesh(data) {
    // 默认先用透明占位纹理（真实纹理加载前贴纸透明，避免闪红色）
    const placeholderTex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 8;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 8, 8); // 全透明
      return new THREE.CanvasTexture(c);
    })();

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uPeel: { value: 0 },
        uTexture: { value: placeholderTex },
        uBackColor: { value: new THREE.Color(0xeeeae0) }, // 暖白色纸背
        uPaperWidth: { value: paperWidth },
        uPaperHeight: { value: paperHeight },
        uPeelLength: { value: Math.min(paperWidth, paperHeight) * 0.82 }, // ≈1.804
        uMaxAngle: { value: 3.38 },
        uAlphaThreshold: { value: 0.08 },
        uUvRotation: { value: 0 },
      },
      transparent: false,
      side: THREE.DoubleSide,
      extensions: { derivatives: true },
      depthWrite: true,
    });

    // 贴纸 1 平贴（恢复，不旋转）；贴纸 4 用 mesh 绕 Z 轴旋转 5°。
    let meshRotZ = 0;
    if (data.dom) {
      if (data.dom.classList.contains('sticker--4')) meshRotZ = THREE.MathUtils.degToRad(7);
    }
    material.uniforms.uUvRotation.value = 0; // 不使用 UV 旋转

    // 所有贴纸统一用共享几何
    const mesh = new THREE.Mesh(sharedGeometry, material);
    // 卷曲状态
    mesh.userData = {
      dom: data.dom,
      meshRotZ,
      currentPeel: 0,
      targetPeel: 0,
      hovered: false,
      textureReady: false,
      textureAlphaCanvas: null, // 用于 alpha 采样的离屏 canvas
      baseScaleX: 1,
      baseScaleY: 1,
    };

    // 贴纸底部阴影 + 光晕（跟随贴纸位置/尺寸）
    const shadowGroup = new THREE.Group();
    // 阴影（椭圆渐变）
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(paperWidth * 1.1, paperHeight * 1.1),
      new THREE.MeshBasicMaterial({
        map: createRadialShadowTexture(0.22),
        transparent: true,
        depthWrite: false,
      })
    );
    // 光晕（外圈，更大更柔和）。
    // 贴纸 2-5 的光晕更大
    const isSticker25 =
      data.dom && (data.dom.classList.contains('sticker--2') ||
                   data.dom.classList.contains('sticker--3') ||
                   data.dom.classList.contains('sticker--4') ||
                   data.dom.classList.contains('sticker--5'));
    const haloScale = isSticker25 ? 1.8 : 1.5;
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(paperWidth * haloScale, paperHeight * haloScale),
      new THREE.MeshBasicMaterial({
        map: createRadialShadowTexture(0.5),
        transparent: true,
        depthWrite: false,
        opacity: 0,
      })
    );
    shadow.position.z = -0.02;
    halo.position.z = -0.01;
    shadowGroup.add(shadow);
    shadowGroup.add(halo);
    scene.add(shadowGroup);

    mesh.userData.shadowGroup = shadowGroup;
    mesh.userData.shadow = shadow;
    mesh.userData.halo = halo;

    scene.add(mesh);
    stickerMeshes.push(mesh);

    // 加载贴纸纹理
    if (data.img) {
      useDomImgAsTexture(mesh, data.img, data.img.src);
    }

    return mesh;
  }

  /** 创建径向渐变（阴影/光晕）纹理 */
  function createRadialShadowTexture(strength) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
    g.addColorStop(0, `rgba(0,0,0,${strength})`);
    g.addColorStop(0.6, `rgba(0,0,0,${strength * 0.45})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  /**
   * 加载贴纸纹理：用 THREE.TextureLoader 直接加载原始 PNG。
   * Three.js 会自动处理 PNG 的格式/透明，保证颜色与原始一致。
   */
  function useDomImgAsTexture(mesh, imgEl, fallbackSrc) {
    const src = (imgEl && imgEl.src) || fallbackSrc;
    if (!src) return;

    const loader = new THREE.TextureLoader();
    loader.load(
      src,
      (tex) => {
        // 不设 encoding：ShaderMaterial 直接采样并原样输出像素值，
        // 颜色与源图一致（r128 中 ShaderMaterial 不做自动 sRGB 处理）
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        tex.needsUpdate = true;
        // 先同步贴纸位置/尺寸，确保 mesh 以正确 scale 显示，避免"先放大再缩小"
        syncStickerTransforms();
        mesh.material.uniforms.uTexture.value = tex;
        mesh.userData.textureReady = true;
        // 纹理就绪：隐藏 DOM 占位图，由 WebGL 渲染卷曲贴纸
        if (imgEl) imgEl.style.opacity = '0';
        console.log('[StickerPeel] 贴纸纹理加载成功:', src);
        // 为 alpha 采样建立离屏 canvas
        buildAlphaCanvas(mesh, src);
      },
      undefined,
      (err) => {
        console.error('[StickerPeel] 贴纸纹理加载失败:', src, err);
      }
    );
  }

  // =========================================================
  // 6. 建立 alpha 采样离屏 canvas（用于判定透明区域）
  // =========================================================
  function buildAlphaCanvas(mesh, src) {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      mesh.userData.textureAlphaCanvas = c;
    };
    img.src = src;
  }

  // =========================================================
  // 7. 采样纹理 alpha（用于 ray 命中后判定是否真正命中贴纸）
  // =========================================================
  function sampleTextureAlpha(mesh, uv) {
    const canvas = mesh.userData.textureAlphaCanvas;
    if (!canvas) return 1; // 纹理未就绪，视为命中
    const ctx = canvas.getContext('2d');
    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor(uv.x * canvas.width)));
    // UV.y=0 是底部，canvas 的 y 从顶部算，需翻转
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor((1 - uv.y) * canvas.height)));
    const d = ctx.getImageData(x, y, 1, 1).data;
    return d[3] / 255;
  }

  // =========================================================
  // 8. DOM 像素坐标 → 世界坐标
  //    正交相机，原点在视口中心，x 向右、y 向上。
  //    屏幕 y 向下，需取反。
  // =========================================================
  function domRectToWorld(x, y) {
    // 屏幕像素 → 世界：以视口中心为原点
    return {
      x: x - window.innerWidth / 2,
      y: -(y - window.innerHeight / 2),
    };
  }

  // =========================================================
  // 9. 同步每个 Mesh 的位置/尺寸（用 getBoundingClientRect）
  // =========================================================
  function syncStickerTransforms() {
    stickerMeshes.forEach((mesh) => {
      const dom = mesh.userData.dom;
      if (!dom) return;

      const rect = dom.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      // 缓存文档坐标与尺寸，供滚动时快速更新（避免每次 getBoundingClientRect）
      mesh.userData.docX = rect.left + (window.scrollX || 0);
      mesh.userData.docY = rect.top + (window.scrollY || 0);
      mesh.userData.rectW = rect.width;
      mesh.userData.rectH = rect.height;

      // 中心点世界坐标（正交相机像素映射）
      const center = domRectToWorld(rect.left + rect.width / 2, rect.top + rect.height / 2);

      // 整体上移 GLOBAL_Y_OFFSET（px）。世界坐标 y 向上，
      // 屏幕 y 向下，因此正值 = 屏幕上移，负值 = 屏幕下移。
      const GLOBAL_Y_OFFSET = 80;

      // 各贴纸额外下移（负值 = 屏幕下移）
      const dySticker1 = dom.classList.contains('sticker--1');
      const dySticker3 = dom.classList.contains('sticker--3');
      const dySticker4 = dom.classList.contains('sticker--4');
      const dySticker5 = dom.classList.contains('sticker--5');
      // 贴纸 1：下移 15；贴纸 3：下移 45；贴纸 4：下移 100；贴纸 5：下移 25
      const extraY = dySticker1 ? -15
        : (dySticker3 ? -45
        : (dySticker4 ? -100
        : (dySticker5 ? -25 : 0)));

      mesh.position.set(center.x, center.y + GLOBAL_Y_OFFSET + extraY, 0);

      // 尺寸：geometry 为 220×336.47（世界单位=px），缩放匹配 DOM 实际尺寸
      const isSticker3 = dySticker3;
      const isSticker4 = dySticker4;
      const isSticker5 = dySticker5;
      const sizeBoost = isSticker5 ? 1.155 : (isSticker4 ? 1.155 : (isSticker3 ? 1.133 : 1));
      const shrink1 = dySticker1 ? 1.1 : 1;

      const baseScaleX = (rect.width / paperWidth) * sizeBoost * shrink1;
      const baseScaleY = (rect.height / paperHeight) * sizeBoost * shrink1;
      mesh.userData.baseScaleX = baseScaleX;
      mesh.userData.baseScaleY = baseScaleY;
      mesh.scale.set(baseScaleX, baseScaleY, 1);

      mesh.rotation.z = mesh.userData.meshRotZ || 0;

      // 同步阴影/光晕组
      if (mesh.userData.shadowGroup) {
        mesh.userData.shadowGroup.position.copy(mesh.position);
        mesh.userData.shadowGroup.scale.set(baseScaleX, baseScaleY, 1);
        mesh.userData.shadowGroup.rotation.z = 0;
      }
    });
  }

  // =========================================================
  // 9.5 滚动时的快速同步：用缓存的文档坐标 + scroll 偏移纯计算，
  //     避免每次 getBoundingClientRect（强制 reflow），流畅跟手。
  // =========================================================
  function syncStickerByScroll() {
    const scrollX = window.scrollX || 0;
    const scrollY = window.scrollY || 0;
    const GLOBAL_Y_OFFSET = 80;

    stickerMeshes.forEach((mesh) => {
      const data = mesh.userData;
      if (data.rectW == null || data.rectW === 0) return;

      const viewX = data.docX - scrollX;
      const viewY = data.docY - scrollY;
      const center = domRectToWorld(viewX + data.rectW / 2, viewY + data.rectH / 2);

      const dom = data.dom;
      const dySticker1 = dom.classList.contains('sticker--1');
      const dySticker3 = dom.classList.contains('sticker--3');
      const dySticker4 = dom.classList.contains('sticker--4');
      const dySticker5 = dom.classList.contains('sticker--5');
      const extraY = dySticker1 ? -15
        : (dySticker3 ? -45
        : (dySticker4 ? -100
        : (dySticker5 ? -25 : 0)));

      mesh.position.set(center.x, center.y + GLOBAL_Y_OFFSET + extraY, 0);

      // 尺寸不随滚动变化，阴影组只需跟随位置
      if (mesh.userData.shadowGroup) {
        mesh.userData.shadowGroup.position.copy(mesh.position);
      }
    });
  }

  // =========================================================
  // 10. 动画循环
  // =========================================================
  const clock = new THREE.Clock();
  const OPEN_SPEED = 1.25;   // 掀起稍快（约 1.5~2s 接近最大）
  const CLOSE_SPEED = 1.5;   // 收回稍快

  // 滚动期间标志：滚动时每帧同步贴纸位置（跟手），滚动停止后暂停
  let isScrolling = false;
  let scrollIdleTimer = null;

  function animate() {
    requestAnimationFrame(animate);
    const deltaTime = Math.min(clock.getDelta(), 0.05);

    // 每帧快速同步贴纸位置（纯计算，不触发 reflow），确保贴纸绝对跟手
    syncStickerByScroll();

    stickerMeshes.forEach((mesh) => {
      const { currentPeel, targetPeel, hovered, baseScaleX, baseScaleY } = mesh.userData;
      const movementSpeed = targetPeel > currentPeel ? OPEN_SPEED : CLOSE_SPEED;
      const smoothing = 1.0 - Math.exp(-movementSpeed * deltaTime);
      let newPeel = currentPeel + (targetPeel - currentPeel) * smoothing;
      if (Math.abs(targetPeel - newPeel) < 0.0005) newPeel = targetPeel;
      mesh.userData.currentPeel = newPeel;
      mesh.material.uniforms.uPeel.value = newPeel;

      // 轻微放大 + 阴影/光晕（结合 hover 状态与卷曲程度）
      if (baseScaleX && baseScaleY) {
        const grow = 1 + newPeel * 0.08; // 卷起时放大最多 8%
        mesh.scale.set(baseScaleX * grow, baseScaleY * grow, 1);
      }

      // 阴影：随卷曲加深、放大
      const sg = mesh.userData.shadowGroup;
      if (sg && baseScaleX && baseScaleY) {
        const shadowScale = (1 + newPeel * 0.2) * baseScaleX;
        sg.scale.set(shadowScale, shadowScale * baseScaleY / baseScaleX, 1);
        sg.position.z = -0.02 - newPeel * 0.01;

        // 光晕：hover 时显现
        if (mesh.userData.halo) {
          mesh.userData.halo.material.opacity = newPeel * 0.6;
        }
      }
    });

    renderer.render(scene, camera);
  }

  // =========================================================
  // 11. 鼠标交互（统一监听 window，raycaster 判定命中贴纸）
  // =========================================================
  const pointer = new THREE.Vector2();
  const hoveredMesh = { current: null };

  function updatePointer(event) {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObjects(stickerMeshes, false);

    // 先全部复位
    stickerMeshes.forEach((m) => { m.userData.targetPeel = 0; m.userData.hovered = false; });
    hoveredMesh.current = null;

    if (intersects.length > 0) {
      const hit = intersects[0];
      const mesh = hit.object;
      if (hit.uv) {
        // 采样 alpha：透明区域不触发（鼠标悬停在透明部分不卷起）
        const alpha = sampleTextureAlpha(mesh, hit.uv);
        if (alpha < 0.1) return;

        // 只要鼠标悬停在贴纸可见部分就卷起（不限定右下角）
        mesh.userData.targetPeel = 0.92;
        mesh.userData.hovered = true;
        hoveredMesh.current = mesh;
      }
    }
  }

  // 统一 window 鼠标事件（只监听一次）
  window.addEventListener('pointermove', updatePointer, { passive: true });
  window.addEventListener('pointerleave', () => {
    stickerMeshes.forEach((m) => { m.userData.targetPeel = 0; m.userData.hovered = false; });
  });
  window.addEventListener('blur', () => {
    stickerMeshes.forEach((m) => { m.userData.targetPeel = 0; m.userData.hovered = false; });
  });

  // =========================================================
  // 12. resize / scroll / 布局变化时重新同步
  // =========================================================
  function resizeRenderer() {
    // 正交相机范围 = 视口（原点在中心，世界单位 = 像素）
    camera.left = -window.innerWidth / 2;
    camera.right = window.innerWidth / 2;
    camera.top = window.innerHeight / 2;
    camera.bottom = -window.innerHeight / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    syncStickerTransforms();
  }
  window.addEventListener('resize', () => {
    // 延迟执行，确保 hero-canvas 的 CSS scale 已在 script.js 中更新，
    // 避免读到旧的贴纸 rect 导致"再全屏不恢复"。
    setTimeout(() => {
      resizeRenderer();
      syncStickerTransforms();
    }, 20);
  });
  // 滚动期间立即同步贴纸位置并渲染，最小化延迟（不等下一帧 rAF）
  window.addEventListener('scroll', () => {
    isScrolling = true;
    clearTimeout(scrollIdleTimer);
    scrollIdleTimer = setTimeout(() => { isScrolling = false; }, 200);
    syncStickerByScroll();
    renderer.render(scene, camera);
  }, { passive: true });
  // hero-canvas 缩放导致布局变化后也同步
  window.addEventListener('load', () => setTimeout(syncStickerTransforms, 100));

  // =========================================================
  // 13. 初始化：创建所有 Mesh，同步位置，启动动画
  // =========================================================
  stickersData.forEach(createStickerMesh);
  // 等待布局稳定后同步
  setTimeout(syncStickerTransforms, 50);
  setTimeout(syncStickerTransforms, 400);
  syncStickerTransforms();
  animate();
})();
