(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Register Service Worker for Android Chrome WebAPK installability & offline shell fallback
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }

  let deferredPrompt = null;
  const isStandalone = () =>
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isInAppBrowser = () => /Telegram|FBAN|FBAV|Instagram|Line|TikTok/i.test(navigator.userAgent || '');

  function ensureStyles() {
    if (document.getElementById('pwa-install-style')) return;
    const st = document.createElement('style');
    st.id = 'pwa-install-style';
    st.textContent = `
      .pwa-chip-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        padding: 6px 13px;
        border-radius: 999px;
        border: 1px solid rgba(0, 229, 255, 0.45);
        background: linear-gradient(135deg, rgba(139, 43, 255, 0.28), rgba(0, 207, 255, 0.2));
        color: #ffffff;
        font-size: 12px;
        font-weight: 700;
        font-family: inherit;
        white-space: nowrap;
        cursor: pointer;
        box-shadow: 0 4px 16px rgba(0, 207, 255, 0.18);
        transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
      }
      @media (max-width: 720px) {
        .pwa-chip-btn {
          padding: 4px 10px;
          font-size: 10.5px;
        }
      }
      .pwa-chip-btn:hover {
        transform: translateY(-1px);
        border-color: #00e5ff;
        box-shadow: 0 6px 20px rgba(0, 229, 255, 0.28);
      }
      .pwa-guide-bg {
        position: fixed;
        inset: 0;
        z-index: 98;
        background: rgba(5, 8, 23, 0.8);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .pwa-guide-bg.open { display: flex; }
      .pwa-guide-card {
        width: 100%;
        max-width: 420px;
        background: linear-gradient(165deg, rgba(18, 25, 58, 0.96), rgba(9, 13, 33, 0.98));
        border: 1px solid rgba(0, 229, 255, 0.28);
        border-radius: 20px;
        padding: 20px;
        color: #fff;
        box-shadow: 0 22px 54px rgba(0, 0, 0, 0.55);
        font-family: 'Inter', 'Noto Sans Khmer', system-ui, sans-serif;
      }
      .pwa-guide-head {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 14px;
      }
      .pwa-guide-head img {
        width: 46px;
        height: 46px;
        border-radius: 12px;
        box-shadow: 0 6px 18px rgba(139, 43, 255, 0.35);
      }
      .pwa-guide-steps {
        display: grid;
        gap: 10px;
        margin: 12px 0 16px;
      }
      .pwa-step {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.08);
        font-size: 13px;
        line-height: 1.5;
        color: #e2e8f0;
      }
      .pwa-step-num {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: linear-gradient(135deg, #8b2bff, #00cfff);
        color: #fff;
        font-weight: 800;
        font-size: 12px;
        display: grid;
        place-items: center;
        flex-shrink: 0;
        margin-top: 1px;
      }
      .pwa-guide-acts {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
      }
      .pwa-gbtn {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.07);
        color: #fff;
        padding: 9px 14px;
        border-radius: 11px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        font-family: inherit;
      }
      .pwa-gbtn.prim {
        border: none;
        background: linear-gradient(135deg, #8b2bff, #00cfff);
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function updateInstallButtonState() {
    const btn = document.getElementById('pwaInstallBtn');
    if (!btn) return;
    if (isStandalone()) {
      btn.style.display = 'none';
      return;
    }
    btn.style.display = 'inline-flex';
  }

  function showInstallGuideModal() {
    ensureStyles();
    let modal = document.getElementById('pwaGuideModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pwaGuideModal';
      modal.className = 'pwa-guide-bg';
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
      document.body.appendChild(modal);
    }

    const ios = isIOS();
    const inApp = isInAppBrowser();
    const stepsHtml = ios
      ? (
        (inApp
          ? '<div class="pwa-step"><span class="pwa-step-num">!</span><span>បងកំពុងបើកក្នុង Telegram/Facebook — សូមចុច <b>•••</b> ឬរូបត្រីវិស័យ 🧭 ដើម្បី <b>Open in Safari</b> ជាមុនសិន។</span></div>'
          : '') +
        '<div class="pwa-step"><span class="pwa-step-num">1</span><span>បើកវេបសាយនេះក្នុង <b>Safari</b> រួចចុចប៊ូតុង <b>Share (⬆️)</b> នៅខាងក្រោមអេក្រង់ iPhone។</span></div>' +
        '<div class="pwa-step"><span class="pwa-step-num">2</span><span>អូសចុះក្រោម រួចចុចពាក្យ <b>Add to Home Screen</b> (បន្ថែមទៅអេក្រង់ដើម)។</span></div>' +
        '<div class="pwa-step"><span class="pwa-step-num">3</span><span>ចុច <b>Add</b> នៅជ្រុងលើស្តាំ — កម្មវិធី <b>TOLA Dubber PRO</b> នឹងលេចលើអេក្រង់ទូរសព្ទ!</span></div>'
      )
      : (
        (inApp
          ? '<div class="pwa-step"><span class="pwa-step-num">!</span><span>បងកំពុងបើកក្នុង Telegram/Facebook — សូមចុច <b>⋮</b> នៅជ្រុងលើស្តាំ រួចជ្រើស <b>Open in Chrome</b> ដើម្បីតំឡើង។</span></div>'
          : '') +
        '<div class="pwa-step"><span class="pwa-step-num">1</span><span>បើកក្នុង <b>Google Chrome</b> ឬ <b>Samsung Internet</b> រួចចុចម៉ឺនុយ <b>⋮</b> (ជ្រុងលើស្តាំ)។</span></div>' +
        '<div class="pwa-step"><span class="pwa-step-num">2</span><span>ចុច <b>Install app</b> (ដំឡើងកម្មវិធី) ឬ <b>Add to Home screen</b>។</span></div>' +
        '<div class="pwa-step"><span class="pwa-step-num">3</span><span>ចុច <b>Install</b> ដើម្បីដាក់ App លើអេក្រង់ទូរសព្ទ Android របស់បង!</span></div>'
      );

    modal.innerHTML =
      '<div class="pwa-guide-card" role="dialog" aria-modal="true" aria-label="Install TOLA Dubber PRO">' +
        '<div class="pwa-guide-head">' +
          '<img src="/icons/icon-192.png" alt="TOLA Dubber PRO" />' +
          '<div>' +
            '<div style="font-weight:700;font-size:16px;">តំឡើង TOLA Dubber PRO ជា App</div>' +
            '<div style="font-size:12px;color:#aab3d0;margin-top:2px;">' + (ios ? 'សម្រាប់ iPhone / iPad (iOS Safari)' : 'សម្រាប់ទូរសព្ទ Android / Desktop') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="pwa-guide-steps">' + stepsHtml + '</div>' +
        '<div class="pwa-guide-acts">' +
          '<button id="pwaCopyUrlBtn" class="pwa-gbtn" type="button">📋 ចម្លង Link</button>' +
          '<button id="pwaCloseGuideBtn" class="pwa-gbtn prim" type="button">យល់ព្រម</button>' +
        '</div>' +
      '</div>';

    modal.classList.add('open');
    const closeBtn = document.getElementById('pwaCloseGuideBtn');
    const copyBtn = document.getElementById('pwaCopyUrlBtn');
    if (closeBtn) closeBtn.onclick = () => modal.classList.remove('open');
    if (copyBtn) {
      copyBtn.onclick = () => {
        const url = window.location.origin + '/';
        if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
        copyBtn.textContent = '✓ បានចម្លង!';
      };
    }
  }

  async function handleInstallClick() {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          deferredPrompt = null;
          updateInstallButtonState();
          return;
        }
      } catch (_) {}
      deferredPrompt = null;
    }
    showInstallGuideModal();
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    updateInstallButtonState();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    updateInstallButtonState();
  });

  function init() {
    ensureStyles();
    const btn = document.getElementById('pwaInstallBtn');
    if (btn) {
      btn.addEventListener('click', handleInstallClick);
      updateInstallButtonState();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
