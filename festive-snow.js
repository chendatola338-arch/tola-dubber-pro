(function () {
  if (typeof document === 'undefined' || document.getElementById('festiveOverlay')) return;

  const STYLE_ID = 'festive-overlay-style';
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      .festive-overlay {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        pointer-events: none;
        z-index: 50;
        user-select: none;
      }
      .festive-drop {
        position: absolute;
        top: -36px;
        left: 0;
        pointer-events: none;
        will-change: transform;
        animation: festiveFall linear infinite;
      }
      .festive-sway {
        display: block;
        pointer-events: none;
        will-change: transform, opacity;
      }
      .festive-flake {
        animation: festiveSwaySpin ease-in-out infinite alternate;
        filter: drop-shadow(0 0 6px rgba(165, 216, 255, 0.35));
      }
      .festive-star {
        animation: festiveStarDrift ease-in-out infinite alternate, festiveTwinkle ease-in-out infinite alternate;
        filter: drop-shadow(0 0 7px rgba(250, 204, 21, 0.58));
      }
      @keyframes festiveFall {
        0% {
          transform: translate3d(0, -40px, 0);
        }
        100% {
          transform: translate3d(0, calc(100vh + 64px), 0);
        }
      }
      @keyframes festiveSwaySpin {
        0% {
          transform: translate3d(calc(var(--drift, 20px) * -1), 0, 0) rotate(calc(var(--rot, 120deg) * -0.5));
        }
        100% {
          transform: translate3d(var(--drift, 20px), 0, 0) rotate(var(--rot, 120deg));
        }
      }
      @keyframes festiveStarDrift {
        0% {
          transform: translate3d(calc(var(--drift, 16px) * -1), 0, 0) rotate(-18deg) scale(0.92);
        }
        100% {
          transform: translate3d(var(--drift, 16px), 0, 0) rotate(24deg) scale(1.08);
        }
      }
      @keyframes festiveTwinkle {
        0% { opacity: 0.32; }
        50% { opacity: 0.78; }
        100% { opacity: 0.42; }
      }
      @media (prefers-reduced-motion: reduce) {
        .festive-overlay { display: none !important; }
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  const SNOWFLAKE_COLORS = ['#A5D8FF', '#BAE6FD'];
  const STAR_COLORS = ['#FACC15', '#FEF08A'];

  function makeSnowflakeSvg(size, color) {
    return (
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<g stroke="' + color + '" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">' +
      '<line x1="12" y1="2" x2="12" y2="22"/>' +
      '<line x1="3.34" y1="7" x2="20.66" y2="17"/>' +
      '<line x1="20.66" y1="7" x2="3.34" y2="17"/>' +
      '<path d="M9.6 4.4L12 6.8L14.4 4.4"/>' +
      '<path d="M9.6 19.6L12 17.2L14.4 19.6"/>' +
      '<path d="M4.8 9.2L7.7 9.5L6.5 6.4"/>' +
      '<path d="M19.2 14.8L16.3 14.5L17.5 17.6"/>' +
      '<path d="M17.5 6.4L16.3 9.5L19.2 9.2"/>' +
      '<path d="M6.5 17.6L7.7 14.5L4.8 14.8"/>' +
      '</g></svg>'
    );
  }

  function makeStarSvg(size, color) {
    return (
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M12 1.5L14.45 9.55L22.5 12L14.45 14.45L12 22.5L9.55 14.45L1.5 12L9.55 9.55L12 1.5Z" fill="' + color + '"/>' +
      '</svg>'
    );
  }

  // Deterministic pseudo-random helper so distribution across the viewport is balanced
  let seed = 20261224;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function mountOverlay() {
    if (!document.body || document.getElementById('festiveOverlay')) return;
    const container = document.createElement('div');
    container.id = 'festiveOverlay';
    container.className = 'festive-overlay';
    container.setAttribute('aria-hidden', 'true');

    const totalParticles = 26; // 20 snowflakes + 6 golden 4-point sparkles
    const starIndices = new Set([2, 6, 11, 16, 20, 24]);
    const frag = document.createDocumentFragment();

    for (let i = 0; i < totalParticles; i++) {
      const isStar = starIndices.has(i);
      const drop = document.createElement('div');
      drop.className = 'festive-drop';

      const leftPct = ((i + 0.25 + rand() * 0.55) / totalParticles) * 97;
      const fallDur = (8.5 + rand() * 9.5).toFixed(2); // 8.5s to 18s
      const fallDelay = (-rand() * Number(fallDur)).toFixed(2);
      drop.style.left = leftPct.toFixed(2) + '%';
      drop.style.animationDuration = fallDur + 's';
      drop.style.animationDelay = fallDelay + 's';

      const sway = document.createElement('span');
      const driftPx = Math.round(14 + rand() * 24);
      const swayDur = (3.4 + rand() * 3.2).toFixed(2);
      sway.style.setProperty('--drift', driftPx + 'px');

      if (isStar) {
        const size = Math.round(10 + rand() * 7); // 10px to 17px
        const color = STAR_COLORS[i % STAR_COLORS.length];
        sway.className = 'festive-sway festive-star';
        sway.style.animationDuration = swayDur + 's, ' + (1.8 + rand() * 1.6).toFixed(2) + 's';
        sway.style.animationDelay = (-rand() * 4).toFixed(2) + 's';
        sway.innerHTML = makeStarSvg(size, color);
      } else {
        const size = Math.round(14 + rand() * 14); // 14px to 28px
        const opacity = (0.3 + rand() * 0.4).toFixed(2); // 0.30 to 0.70
        const color = SNOWFLAKE_COLORS[i % SNOWFLAKE_COLORS.length];
        const rotDeg = Math.round((rand() > 0.5 ? 1 : -1) * (90 + rand() * 130));
        sway.className = 'festive-sway festive-flake';
        sway.style.opacity = opacity;
        sway.style.setProperty('--rot', rotDeg + 'deg');
        sway.style.animationDuration = swayDur + 's';
        sway.style.animationDelay = (-rand() * 4).toFixed(2) + 's';
        sway.innerHTML = makeSnowflakeSvg(size, color);
      }

      drop.appendChild(sway);
      frag.appendChild(drop);
    }

    container.appendChild(frag);
    document.body.appendChild(container);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountOverlay, { once: true });
  } else {
    mountOverlay();
  }
})();
