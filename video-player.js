/**
 * 作品视频弹窗播放
 * 点击瀑布流里的 .make-card--video 卡片 -> 全屏遮罩弹窗播放视频
 */
(function initVideoPlayer() {
  const modal = document.querySelector('.video-modal');
  const player = modal && modal.querySelector('.video-modal__player');
  const closeBtn = modal && modal.querySelector('.video-modal__close');
  const backdrop = modal && modal.querySelector('.video-modal__backdrop');
  if (!modal || !player || !closeBtn) return;

  let lastFocused = null;

  function openVideo(src) {
    lastFocused = document.activeElement;
    player.src = src;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    // 隐藏自定义光标，并移除 has-cursor（让 body.has-cursor * 的 cursor:none 全部失效，
    // 彻底恢复系统光标，避免悬停在按钮上时鼠标消失）
    document.body.classList.add('cursor-hidden');
    document.body.classList.remove('has-cursor');
    // 等浏览器加载可播放后再播放
    const tryPlay = () => {
      const p = player.play();
      if (p !== undefined) p.catch(() => {});
    };
    if (player.readyState >= 1) {
      tryPlay();
    } else {
      player.addEventListener('loadedmetadata', tryPlay, { once: true });
    }
    closeBtn.focus();
  }

  function closeVideo() {
    player.pause();
    player.removeAttribute('src');
    player.load(); // 释放视频资源（大文件）
    modal.hidden = true;
    document.body.style.overflow = '';
    document.body.classList.remove('cursor-hidden'); // 恢复自定义光标
    document.body.classList.add('has-cursor'); // 恢复自定义光标所需的 cursor:none 规则
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  // 同时支持首页拍立得卡片与创造力页 Bento 视频卡片
  document.querySelectorAll('.make-card--video, .crea-work--video').forEach((card) => {
    const src = card.getAttribute('data-video');
    if (!src) return;
    card.addEventListener('click', () => openVideo(src));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openVideo(src);
      }
    });
  });

  closeBtn.addEventListener('click', closeVideo);
  backdrop.addEventListener('click', closeVideo);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeVideo();
  });
})();
