// ============================================================
// music.js —— 跨页面背景音乐
// 功能：
// 1. 左下角 Music 开关（所有页面存在）
// 2. 播放状态与进度保存在 localStorage，页面切换后自动恢复，
//    只要不手动暂停，音乐就会持续循环播放，不被打断。
// 3. 若页面中找不到音频/按钮（如 header 注入失败），会自动创建。
// ============================================================
(function initMusic() {
  // ---------- 确保音频元素存在（没有则创建） ----------
  var audio = document.querySelector('audio.background-music');
  if (!audio) {
    audio = document.createElement('audio');
    audio.className = 'background-music';
    audio.src = 'audio/background.mp3';
    audio.loop = true;           // 循环播放
    audio.preload = 'auto';
    document.body.appendChild(audio);
  }

  // ---------- 确保音乐按钮存在（没有则创建） ----------
  var toggle = document.getElementById('musicToggle');
  if (!toggle) {
    toggle = document.createElement('button');
    toggle.id = 'musicToggle';
    toggle.className = 'music-indicator';
    toggle.setAttribute('aria-label', '音乐开关');
    toggle.innerHTML = '<span class="music-label">Music:</span><span class="music-status"><span class="music-icon">\u25B6</span><span class="music-text">ON</span></span>';
    document.body.appendChild(toggle);
  }

  var icon = toggle.querySelector('.music-icon');
  var text = toggle.querySelector('.music-text');

  var STORAGE_KEY = 'portfolio-music';
  var playing = false;      // 音乐实际是否在播放
  var shouldResume = false; // 是否需要恢复播放（用户没点暂停）
  var resumeTime = 0;       // 需要恢复到的播放进度

  // ---------- 读取保存的状态 ----------
  try {
    var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (e) {}
  if (saved) {
    shouldResume = saved.playing === true;
    // 进度略大于 0 才需要 seek（避免无意义的 0 秒跳转）
    resumeTime = (typeof saved.time === 'number' && isFinite(saved.time) && saved.time > 1) ? saved.time : 0;
  }

  // ---------- 界面状态 ----------
  function setUI(on) {
    if (icon) icon.textContent = on ? '\u25B6' : '\u23F8';
    if (text) text.textContent = on ? 'ON' : 'OFF';
    toggle.classList.toggle('is-off', !on);
  }

  // 切换播放/暂停（保持原逻辑：ON = 暂停，OFF = 播放）
  function setState(on) {
    setUI(on);
    if (!on && !playing) {
      var p = audio.play();
      if (p && p.then) {
        p.then(function () {
          playing = true;
          save(true);   // 播放成功立即落盘，防止跳转瞬间丢失状态
        }).catch(function () {
          playing = false;   // 自动播放被浏览器阻止
        });
      } else {
        playing = true;
      }
    } else if (on && playing) {
      audio.pause();
      playing = false;
      save(true);
    }
  }

  // ---------- 监听音频自身状态，保持 playing 准确 ----------
  audio.addEventListener('play', function () { playing = true; });
  audio.addEventListener('pause', function () { playing = false; });
  audio.addEventListener('ended', function () { playing = false; });

  // ---------- 保存播放状态与进度（节流 + 多事件兜底） ----------
  var lastSave = 0;
  function save(force) {
    if (!force) {
      var now = Date.now();
      if (now - lastSave < 400) return;   // 播放中高频保存，节流 400ms
      lastSave = now;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        playing: playing,
        time: audio.currentTime || 0
      }));
    } catch (e) {}
  }
  // 播放过程中随 timeupdate 高频保存，进度始终是最新的
  audio.addEventListener('timeupdate', function () {
    if (playing) save(false);
  });
  setInterval(function () { save(false); }, 1000);
  function persist() { save(true); }
  window.addEventListener('beforeunload', persist);
  window.addEventListener('pagehide', persist);              // 跳转/关闭时兜底
  document.addEventListener('visibilitychange', function () { // 切后台/切换标签时兜底
    if (document.hidden) persist();
  });

  // ---------- 点击切换 ----------
  toggle.addEventListener('click', function () {
    var isOff = toggle.classList.contains('is-off');
    setState(isOff);   // 当前 OFF（播放中）则切到 ON（暂停）；当前 ON 则切到 OFF（播放）
  });

  // ---------- 恢复播放（确保 seek 到保存位置后再播放） ----------
  function trySeek() {
    if (resumeTime <= 0 || audio.readyState < 1) return;
    var target = resumeTime;
    if (isFinite(audio.duration) && audio.duration > 0) {
      target = Math.min(resumeTime, Math.max(0, audio.duration - 0.5));
    }
    try { audio.currentTime = target; } catch (e) {}
    // 校验 seek 是否生效；慢加载/大文件时首次 seek 可能静默失败，延时重试一次
    setTimeout(function () {
      if (audio.readyState >= 1 && Math.abs(audio.currentTime - target) > 2) {
        try { audio.currentTime = target; } catch (e) {}
      }
    }, 400);
  }

  function resume() {
    trySeek();
    if (shouldResume) {
      setUI(false);   // 显示 OFF（播放中）
      setState(false);   // 尝试自动恢复播放
    } else {
      setUI(true);    // 默认显示 ON（暂停）
    }
  }

  // 等媒体元数据就绪后再恢复，避免 audio.currentTime 设置静默失效导致从头播放
  if (audio.readyState >= 1) {
    resume();
  } else {
    var onMeta = function () {
      audio.removeEventListener('loadedmetadata', onMeta);
      resume();
    };
    audio.addEventListener('loadedmetadata', onMeta);
    // 极端兜底：若元数据迟迟未就绪（网络极慢），到时也尝试恢复
    setTimeout(function () {
      if (audio.readyState < 1 && shouldResume) {
        trySeek();
        setState(false);
      }
    }, 3000);
  }

  // ---------- 兜底：若自动播放被浏览器阻止，用户首次点击页面时补播 ----------
  if (shouldResume) {
    document.addEventListener(
      'click',
      function handler() {
        if (!playing) {
          trySeek();      // 补播前再次确保 seek 到保存位置
          setState(false);
          save(true);
        }
        document.removeEventListener('click', handler);
      },
      { once: true }
    );
  }
})();
