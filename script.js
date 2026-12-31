(function () {
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const clockEl = document.getElementById('local-clock');
  const toastEl = document.getElementById('toast');
  const shareBtn = document.getElementById('share-card-btn');

  // 1. 亮暗主题切换与本地记忆
  function syncThemeUI(theme) {
    const isDark = theme === 'dark';
    root.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeLabel.textContent = isDark ? '亮色' : '暗色';
  }

  syncThemeUI(root.getAttribute('data-theme') || 'light');

  themeToggle.addEventListener('click', function () {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    localStorage.setItem('site-theme', next);
    syncThemeUI(next);
    showToast(next === 'dark' ? '已切换到暗色模式' : '已切换到亮色模式');
  });

  // 2. 顶部本地时间显示
  function updateClock() {
    const now = new Date();
    const formatted = now.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    clockEl.textContent = formatted;
  }

  updateClock();
  setInterval(updateClock, 15000);

  // 3. 轻提示 Toast
  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2200);
  }

  // 4. 一键复制文本（支持剪贴板 API + 降级方案）
  async function copyText(text, label) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast(`已复制${label}：${text}`);
    } catch (_) {
      showToast(`请手动复制${label}：${text}`);
    }
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-copy'), btn.getAttribute('data-label') || '内容');
    });
  });

  shareBtn.addEventListener('click', function () {
    const shareUrl = window.location.href;
    copyText(shareUrl, '主页网址');
  });

  // 5. 项目详情弹窗
  const projectDetails = {
    'card-site': {
      tag: 'LIVE · 第一阶段作品',
      title: '极简个人电子名片',
      body: '用最轻量的 HTML、CSS 和 JavaScript 完成的个人主页，重点是跑通「提需求 → 预览迭代 → 存入 GitHub → 自动公网上线」的完整 Vibe Coding 闭环。',
      highlights: [
        '支持亮色 / 暗色模式切换，刷新页面会自动记住你的选择',
        '一键复制邮箱、微信号和主页网址，适合直接发给朋友或放进社媒简介',
        '纯静态代码、零服务器费用，推送到 GitHub 后自动更新线上网页',
      ],
    },
    'habit-app': {
      tag: 'NEXT · 第二阶段规划',
      title: '每日灵感与习惯记录本',
      body: '等跑通静态网站上线后，下一阶段会挑战带用户登录和云端数据库的真实 Web 应用，学会前后端交互与基本安全规范。',
      highlights: [
        '支持账号登录，不同用户看到自己专属的数据',
        '数据存在云端数据库，换设备打开也不会丢失',
        '复用第一阶段练熟的需求拆解、验收排错和自动部署流程',
      ],
    },
  };

  const modal = document.getElementById('project-modal');
  const modalTag = document.getElementById('modal-tag');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalHighlights = document.getElementById('modal-highlights');
  const modalClose = document.getElementById('modal-close');
  const modalOk = document.getElementById('modal-ok');

  function openProjectModal(projectId) {
    const data = projectDetails[projectId];
    if (!data) return;
    modalTag.textContent = data.tag;
    modalTitle.textContent = data.title;
    modalBody.textContent = data.body;
    modalHighlights.innerHTML = '';
    data.highlights.forEach(function (item) {
      const li = document.createElement('li');
      li.textContent = item;
      modalHighlights.appendChild(li);
    });
    modal.hidden = false;
    modalClose.focus();
  }

  function closeProjectModal() {
    modal.hidden = true;
  }

  document.querySelectorAll('[data-project-id]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openProjectModal(btn.getAttribute('data-project-id'));
    });
  });

  modalClose.addEventListener('click', closeProjectModal);
  modalOk.addEventListener('click', closeProjectModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeProjectModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeProjectModal();
  });
})();
