/**
 * 泡泡悬停预览：鼠标移上泡泡时，旁边出现长方形预览卡片，移开消失
 * 支持左右方向自适应（左侧泡泡预览靠右，右侧泡泡预览靠左）
 */
(function initOrbPreview() {
  let preview = document.querySelector('.orb-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'orb-preview';
    preview.hidden = true;
    document.body.appendChild(preview);
  }

  let hideTimer = null;

  // 从 i18n 获取当前语言的预览文本：key='expPrev1' -> 标题键='expPrevT1'，描述键='expPrevD1'
  function previewText(prefix, num, suffix) {
    if (window.__i18n) {
      return window.__i18n.get(prefix + suffix + num) || '';
    }
    return '';
  }

  function showPreview(orb, e) {
    const key = orb.getAttribute('data-preview-key');
    if (!key) return;
    // 从 key（如 expPrev1）解析前缀和数字
    const m = key.match(/^([A-Za-z]+)(\d+)$/);
    if (!m) return;
    const prefix = m[1];
    const num = m[2];
    const title = previewText(prefix, num, 'T');   // expPrevT1
    const desc = previewText(prefix, num, 'D');    // expPrevD1
    if (!title) return;

    const media = orb.querySelector('.story-orb__media');
    const type = orb.querySelector('.story-orb__type');
    preview.innerHTML =
      '<span class="orb-preview__type">' + (type ? type.textContent : '') + '</span>' +
      '<h4 class="orb-preview__title"></h4>' +
      '<p class="orb-preview__desc"></p>' +
      '<span class="orb-preview__media"></span>';
    preview.querySelector('.orb-preview__title').textContent = title;
    preview.querySelector('.orb-preview__desc').textContent = desc || '';
    preview.querySelector('.orb-preview__media').textContent = media ? media.textContent : '';

    // 定位：根据泡泡在页面中的位置决定方向
    preview.hidden = false;
    const pr = preview.getBoundingClientRect();
    const orbRect = orb.getBoundingClientRect();
    const vw = window.innerWidth;

    // 泡泡偏左 -> 预览在泡泡左侧；泡泡偏右 -> 预览在泡泡右侧
    let left;
    if (orbRect.left < vw / 2) {
      left = orbRect.left - pr.width - 16;
    } else {
      left = orbRect.right + 16;
    }
    // 垂直居中于泡泡
    let top = orbRect.top + (orbRect.height - pr.height) / 2;
    // 边界约束
    left = Math.max(12, Math.min(left, vw - pr.width - 12));
    top = Math.max(12, Math.min(top, window.innerHeight - pr.height - 12));

    preview.style.left = left + 'px';
    preview.style.top = top + 'px';
  }

  function hidePreview() {
    preview.hidden = true;
  }

  document.querySelectorAll('.story-orb[data-preview-key]').forEach((orb) => {
    orb.addEventListener('mouseenter', (e) => {
      clearTimeout(hideTimer);
      showPreview(orb, e);
    });
    orb.addEventListener('mousemove', (e) => {
      clearTimeout(hideTimer);
      showPreview(orb, e);
    });
    orb.addEventListener('mouseleave', () => {
      hideTimer = setTimeout(hidePreview, 80);
    });
    orb.addEventListener('focus', (e) => showPreview(orb, e));
    orb.addEventListener('blur', hidePreview);
  });

  // 移到预览卡片上时保持显示
  preview.addEventListener('mouseenter', () => clearTimeout(hideTimer));
  preview.addEventListener('mouseleave', hidePreview);
})();
