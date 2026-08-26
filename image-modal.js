/**
 * 图片查看弹窗
 * 点击带 data-img 的泡泡（海报等视觉作品）-> 放大查看图片
 * 打开时隐藏自定义光标（body.has-cursor 的 cursor:none 会失效）
 */
(function initImageModal() {
  const modal = document.querySelector('.img-modal');
  const img = modal && modal.querySelector('.img-modal__img');
  const closeBtn = modal && modal.querySelector('.img-modal__close');
  const backdrop = modal && modal.querySelector('.img-modal__backdrop');
  if (!modal || !img || !closeBtn) return;

  function openImage(src, alt) {
    img.src = src;
    img.alt = alt || '';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('cursor-hidden');
    document.body.classList.remove('has-cursor'); // 让 cursor:none 全部失效，恢复系统光标
    closeBtn.focus();
  }

  function closeImage() {
    modal.hidden = true;
    img.removeAttribute('src');
    document.body.style.overflow = '';
    document.body.classList.remove('cursor-hidden');
    document.body.classList.add('has-cursor');
  }

  document.querySelectorAll('[data-img]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const src = el.getAttribute('data-img');
      if (src) openImage(src, el.getAttribute('data-i18n-tip') || '');
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const src = el.getAttribute('data-img');
        if (src) openImage(src, el.getAttribute('data-i18n-tip') || '');
      }
    });
  });

  closeBtn.addEventListener('click', closeImage);
  backdrop.addEventListener('click', closeImage);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeImage();
  });
})();
