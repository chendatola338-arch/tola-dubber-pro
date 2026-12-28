// TOLA Dubber PRO — Video Editor & Multi-Sponsor Studio
// Supports: Video filters/flip/zoom, Blur regions, Watermark Logo, Top/Bottom Banner,
// Multi-appearance Sponsor overlays (repeat intervals + custom time slots), and Khmer Subtitle burn-in.
// Preserves Zero-Reencode Direct Stream Copy whenever no visual edit options are enabled.

(function () {
  'use strict';

  const STORAGE_KEY = 'tola_ve_state_v1';

  function createDefaultPosterConfig() {
    return {
      open: false,
      profileDataUrl: '',
      pageName: 'TOLA Dubber PRO',
      followMsg: 'សូមជួយចុច Follow Page ម្នាក់មួយផងណាបងប្អូន ❤️',
      btnLabel: '+ Follow Page',
      platform: 'facebook',
      theme: 'neon'
    };
  }

  function createDefaultSponsorItem(id) {
    return {
      id: id || 1,
      name: 'Sponsor ' + (id || 1),
      dataUrl: '',
      ctaText: '',
      badgeBg: '#7c3aed',
      posPreset: 'bottom-center',
      x: 50,
      y: 78,
      widthPct: 54,
      opacity: 96,
      anim: 'slide',
      scheduleMode: 'repeat',
      repeatStart: 3,
      repeatEvery: 35,
      repeatDur: 12,
      repeatCount: 0,
      slots: [
        { start: 3, dur: 12 },
        { start: 38, dur: 12 }
      ],
      poster: createDefaultPosterConfig()
    };
  }

  function createDefaultState() {
    return {
      activeTab: null,
      video: { enabled: false, brightness: 100, contrast: 100, saturation: 100, zoom: 100, flipH: false },
      blur: {
        enabled: false,
        selectedIdx: 0,
        boxes: [{ id: 1, x: 8, y: 80, w: 84, h: 14, strength: 16, style: 'blur' }]
      },
      logo: { enabled: false, dataUrl: '', preset: 'tr', x: 80, y: 6, size: 15, opacity: 90 },
      banner: {
        enabled: false,
        text: '',
        pos: 'bottom',
        x: 0,
        y: 89,
        w: 100,
        heightPct: 11,
        fontSize: 18,
        bgStyle: 'purple',
        bgColor: '#5b21b6',
        textColor: '#ffffff',
        opacity: 90,
        marquee: false
      },
      sponsor: {
        enabled: false,
        selectedIdx: 0,
        items: [createDefaultSponsorItem(1)]
      },
      sub: {
        burn: false,
        fontSize: 20,
        bottomPct: 9,
        color: '#ffffff',
        bgPill: true
      }
    };
  }

  let state = createDefaultState();
  const imageCache = new Map(); // dataUrl -> { img, loading }
  let blurTempCanvas = null;
  let lastOverlayRenderKey = '';

  const $id = (id) => document.getElementById(id);

  function clamp(v, min, max) {
    const n = Number(v);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function fmtSec(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + String(r).padStart(2, '0');
  }

  function parseTimeInput(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return Math.max(0, raw);
    const str = String(raw || '').trim();
    if (!str) return 0;
    if (/^\d+(?:\.\d+)?$/.test(str)) return Math.max(0, parseFloat(str));
    const parts = str.split(':').map(Number);
    if (parts.some((x) => !Number.isFinite(x) || x < 0)) return 0;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return 0;
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadImageAsset(dataUrl, onReady) {
    if (!dataUrl) return null;
    const cached = imageCache.get(dataUrl);
    if (cached && cached.img && cached.img.complete && cached.img.naturalWidth > 0) {
      return cached.img;
    }
    if (cached && cached.loading) return null;
    const img = new Image();
    imageCache.set(dataUrl, { img, loading: true });
    img.onload = () => {
      imageCache.set(dataUrl, { img, loading: false });
      lastOverlayRenderKey = '';
      updateLiveStage(true);
      if (onReady) onReady(img);
    };
    img.onerror = () => {
      imageCache.delete(dataUrl);
    };
    img.src = dataUrl;
    return null;
  }

  function ensureImageLoaded(dataUrl) {
    return new Promise((resolve) => {
      if (!dataUrl) return resolve(null);
      const cached = imageCache.get(dataUrl);
      if (cached && cached.img && cached.img.complete && cached.img.naturalWidth > 0) {
        return resolve(cached.img);
      }
      const img = new Image();
      img.onload = () => {
        imageCache.set(dataUrl, { img, loading: false });
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  }

  function saveState() {
    try {
      const serializable = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, serializable);
    } catch (_) {
      // Fallback: save without large DataURLs if quota exceeded
      try {
        const slim = JSON.parse(JSON.stringify(state));
        if (slim.logo && slim.logo.dataUrl && slim.logo.dataUrl.length > 200000) slim.logo.dataUrl = '';
        if (slim.sponsor && Array.isArray(slim.sponsor.items)) {
          slim.sponsor.items.forEach((it) => {
            if (it.dataUrl && it.dataUrl.length > 200000) it.dataUrl = '';
          });
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
      } catch (_2) {}
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      const def = createDefaultState();
      state = {
        activeTab: parsed.activeTab || null,
        video: Object.assign(def.video, parsed.video || {}),
        blur: Object.assign(def.blur, parsed.blur || {}),
        logo: Object.assign(def.logo, parsed.logo || {}),
        banner: Object.assign(def.banner, parsed.banner || {}),
        sponsor: Object.assign(def.sponsor, parsed.sponsor || {}),
        sub: Object.assign(def.sub, parsed.sub || {})
      };
      state.activeTab = (parsed.activeTab === 'banner' || parsed.activeTab === 'sub') ? null : (parsed.activeTab || null);
      state.banner.enabled = false;
      state.sub.burn = false;
      if (!Array.isArray(state.blur.boxes) || !state.blur.boxes.length) {
        state.blur.boxes = def.blur.boxes;
      }
      if (!Array.isArray(state.sponsor.items) || !state.sponsor.items.length) {
        state.sponsor.items = [createDefaultSponsorItem(1)];
      }
      state.sponsor.items = state.sponsor.items.map((it, i) => {
        const merged = Object.assign(createDefaultSponsorItem(i + 1), it);
        merged.poster = Object.assign(createDefaultPosterConfig(), (it && it.poster) || {});
        if (!parsed.sponsorDurV2) {
          if (merged.repeatDur === 6) merged.repeatDur = 12;
          if (merged.repeatEvery === 30) merged.repeatEvery = 35;
          if (Array.isArray(merged.slots)) {
            merged.slots = merged.slots.map((sl) => (sl && sl.dur === 6) ? { ...sl, dur: 12 } : sl);
          }
        }
        return merged;
      });
      state.sponsorDurV2 = true;
      if (state.logo.dataUrl) loadImageAsset(state.logo.dataUrl);
      state.sponsor.items.forEach((it) => {
        if (it.dataUrl) loadImageAsset(it.dataUrl);
        if (it.poster && it.poster.profileDataUrl) loadImageAsset(it.poster.profileDataUrl);
      });
    } catch (_) {
      state = createDefaultState();
    }
  }

  function getSponsorWindows(item, videoDur) {
    if (!item) return [];
    const maxHorizon = Number.isFinite(videoDur) && videoDur > 1 ? videoDur : 300;
    if (item.scheduleMode === 'repeat') {
      const first = Math.max(0, Number(item.repeatStart) || 0);
      const every = Math.max(2, Number(item.repeatEvery) || 35);
      const showDur = Math.max(1, Number(item.repeatDur) || 12);
      const cap = Number(item.repeatCount) > 0 ? Math.min(200, Math.floor(item.repeatCount)) : 200;
      const out = [];
      let t = first;
      let count = 0;
      while (t < maxHorizon && count < cap) {
        out.push({ start: t, end: t + showDur, dur: showDur });
        t += every;
        count++;
      }
      return out;
    }
    const slots = Array.isArray(item.slots) ? item.slots : [];
    return slots
      .map((s) => {
        const st = Math.max(0, Number(s && s.start) || 0);
        const du = Math.max(0.5, Number(s && s.dur) || 5);
        return { start: st, end: st + du, dur: du };
      })
      .sort((a, b) => a.start - b.start);
  }

  function evalSponsorAt(item, t, videoDur, precomputedWins) {
    const wins = precomputedWins || getSponsorWindows(item, videoDur);
    for (let i = 0; i < wins.length; i++) {
      const w = wins[i];
      if (t >= w.start && t <= w.end) {
        const inDur = Math.min(0.95, Math.max(0.25, w.dur * 0.4));
        const outDur = Math.min(0.45, Math.max(0.15, w.dur * 0.2));
        const inRaw = clamp((t - w.start) / inDur, 0, 1);
        const outRaw = clamp((w.end - t) / outDur, 0, 1);
        const easeIn = 1 - Math.pow(1 - inRaw, 3);
        const easeOut = 1 - Math.pow(1 - outRaw, 2);
        const ease = Math.min(easeIn, easeOut);
        return { visible: true, windowIndex: i, window: w, easeIn, easeOut, ease };
      }
    }
    return { visible: false, windowIndex: -1, window: null, easeIn: 0, easeOut: 0, ease: 0 };
  }

  function hasVideoAdjustments() {
    const v = state.video;
    return !!(v.enabled && (v.brightness !== 100 || v.contrast !== 100 || v.saturation !== 100 || v.zoom !== 100 || v.flipH));
  }

  function hasBlurActive() {
    return !!(state.blur.enabled && Array.isArray(state.blur.boxes) && state.blur.boxes.length > 0);
  }

  function hasLogoActive() {
    return !!(state.logo.enabled && state.logo.dataUrl);
  }

  function hasBannerActive() {
    return !!(state.banner.enabled && state.banner.text && state.banner.text.trim().length > 0);
  }

  function hasSponsorActive() {
    return !!(state.sponsor.enabled && state.sponsor.items.some((it) => (it.dataUrl || (it.ctaText && it.ctaText.trim())) && getSponsorWindows(it, 600).length > 0));
  }

  function hasSubBurnActive(segs) {
    if (!state.sub.burn) return false;
    if (segs === undefined) return true;
    return Array.isArray(segs) && segs.some((s) => s && s.km && s.km.trim());
  }

  function hasActiveVisualEdits(segs) {
    return hasVideoAdjustments() || hasBlurActive() || hasLogoActive() || hasBannerActive() || hasSponsorActive() || hasSubBurnActive(segs);
  }

  function getActiveSummary(segs) {
    const list = [];
    if (hasVideoAdjustments()) list.push({ tab: 'video', label: 'Video' });
    if (hasBlurActive()) list.push({ tab: 'blur', label: 'Blur (' + state.blur.boxes.length + ')' });
    if (hasLogoActive()) list.push({ tab: 'logo', label: 'Logo' });
    if (hasBannerActive()) list.push({ tab: 'banner', label: 'Banner' });
    if (hasSponsorActive()) {
      const vid = $id('v');
      const d = vid && Number.isFinite(vid.duration) && vid.duration > 1 ? vid.duration : 180;
      const totalOcc = state.sponsor.items.reduce((acc, it) => acc + ((it.dataUrl || (it.ctaText && it.ctaText.trim())) ? getSponsorWindows(it, d).length : 0), 0);
      list.push({ tab: 'sponsor', label: 'Sponsor (' + totalOcc + 'x)' });
    }
    if (hasSubBurnActive(segs)) list.push({ tab: 'sub', label: 'Khmer Sub' });
    return list;
  }

  function getBannerBgGradient(styleName, customBg) {
    if (styleName === 'purple') return ['#5b21b6', '#2563eb'];
    if (styleName === 'gold') return ['#b45309', '#f59e0b'];
    if (styleName === 'red') return ['#991b1b', '#ef4444'];
    if (styleName === 'emerald') return ['#065f46', '#10b981'];
    if (styleName === 'dark') return ['#0f172a', '#1e293b'];
    return [customBg || '#5b21b6', customBg || '#5b21b6'];
  }

  function getVideoFilterCss() {
    if (!hasVideoAdjustments()) return { filter: 'none', transform: 'none' };
    const v = state.video;
    const filter = `brightness(${v.brightness}%) contrast(${v.contrast}%) saturate(${v.saturation}%)`;
    const sx = (v.flipH ? -1 : 1) * (v.zoom / 100);
    const sy = (v.zoom / 100);
    const transform = (sx === 1 && sy === 1) ? 'none' : `scale(${sx}, ${sy})`;
    return { filter, transform };
  }

  function syncOverlayBoundsToVideo(vid, ov) {
    if (!ov) return;
    if (!vid || !vid.videoWidth || !vid.videoHeight || !vid.clientWidth || !vid.clientHeight) {
      ov.style.left = '0px';
      ov.style.top = '0px';
      ov.style.width = '100%';
      ov.style.height = '100%';
      return;
    }
    const vw = vid.videoWidth;
    const vh = vid.videoHeight;
    const cw = vid.clientWidth;
    const ch = vid.clientHeight;
    const vRatio = vw / vh;
    const cRatio = cw / ch;
    let rw = cw, rh = ch, rx = 0, ry = 0;
    if (vRatio < cRatio - 0.005) {
      rh = ch;
      rw = ch * vRatio;
      rx = (cw - rw) / 2;
    } else if (vRatio > cRatio + 0.005) {
      rw = cw;
      rh = cw / vRatio;
      ry = (ch - rh) / 2;
    }
    ov.style.left = rx.toFixed(1) + 'px';
    ov.style.top = ry.toFixed(1) + 'px';
    ov.style.width = rw.toFixed(1) + 'px';
    ov.style.height = rh.toFixed(1) + 'px';
  }

  let activeBlurDrag = null;

  function startOverlayPointerDrag(boxEl, ev, onMoveCb, onEndCb) {
    ev.preventDefault();
    ev.stopPropagation();
    activeBlurDrag = { pointerId: ev.pointerId };
    try { boxEl.setPointerCapture(ev.pointerId); } catch (_) {}

    const onMove = (mEv) => {
      if (!activeBlurDrag || mEv.pointerId !== activeBlurDrag.pointerId) return;
      mEv.preventDefault();
      onMoveCb(mEv);
    };
    const onEnd = (uEv) => {
      if (!activeBlurDrag || uEv.pointerId !== activeBlurDrag.pointerId) return;
      activeBlurDrag = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      try { boxEl.releasePointerCapture(uEv.pointerId); } catch (_) {}
      if (onEndCb) onEndCb(uEv);
    };
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  }

  function syncSliders(pairs, obj) {
    pairs.forEach(([inId, lblId, key]) => {
      const inp = $id(inId);
      const lbl = $id(lblId);
      const val = Math.round((Number(obj[key]) || 0) * 10) / 10;
      if (inp) inp.value = val;
      if (lbl) lbl.textContent = val + '%';
    });
  }

  function syncBlurSlidersFromBox(box) {
    syncSliders([
      ['veBx', 'veBxV', 'x'],
      ['veBy', 'veByV', 'y'],
      ['veBw', 'veBwV', 'w'],
      ['veBh', 'veBhV', 'h']
    ], box);
  }

  function getBannerBoxRect(b) {
    const h = clamp(Number(b && b.heightPct) || 11, 5, 45);
    const w = clamp(Number(b && b.w) || 100, 18, 100);
    const x = clamp(Number(b && b.x) || 0, 0, Math.max(0, 100 - w));
    let y;
    if (b && b.pos === 'top') y = 0;
    else if (b && b.pos === 'bottom') y = Math.max(0, 100 - h);
    else y = clamp(Number(b && b.y) || (100 - h), 0, Math.max(0, 100 - h));
    return { x, y, w, h };
  }

  function applyBoxDragGeometry(mode, startX, startY, startW, startH, dxPct, dyPct, minW, minH) {
    let nx = startX, ny = startY, nw = startW, nh = startH;
    if (mode === 'move') {
      nx = clamp(startX + dxPct, 0, Math.max(0, 100 - nw));
      ny = clamp(startY + dyPct, 0, Math.max(0, 100 - nh));
    } else {
      if (mode.includes('e')) nw = clamp(startW + dxPct, minW, 100 - startX);
      if (mode.includes('s')) nh = clamp(startH + dyPct, minH, 100 - startY);
      if (mode.includes('w')) {
        nx = clamp(startX + dxPct, 0, startX + startW - minW);
        nw = startW + (startX - nx);
      }
      if (mode.includes('n')) {
        ny = clamp(startY + dyPct, 0, startY + startH - minH);
        nh = startH + (startY - ny);
      }
    }
    return {
      x: Math.round(nx * 10) / 10,
      y: Math.round(ny * 10) / 10,
      w: Math.round(nw * 10) / 10,
      h: Math.round(nh * 10) / 10
    };
  }

  function bindBlurBoxInteractions(ov) {
    if (!ov || state.activeTab !== 'blur') return;
    ov.querySelectorAll('.ve-ov-blur.editing[data-blur-idx]').forEach((boxEl) => {
      boxEl.addEventListener('pointerdown', (ev) => {
        const idx = Number(boxEl.dataset.blurIdx);
        const box = state.blur.boxes[idx];
        if (!box) return;
        const rect = ov.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const handleEl = ev.target && ev.target.closest ? ev.target.closest('[data-blur-h]') : null;
        const mode = handleEl ? handleEl.dataset.blurH : 'move';
        const changedSelection = state.blur.selectedIdx !== idx;
        state.blur.selectedIdx = idx;
        state.blur.enabled = true;

        const sx = ev.clientX, sy = ev.clientY;
        const ox = Number(box.x) || 0, oy = Number(box.y) || 0, ow = Number(box.w) || 20, oh = Number(box.h) || 12;

        startOverlayPointerDrag(
          boxEl,
          ev,
          (mEv) => {
            const g = applyBoxDragGeometry(mode, ox, oy, ow, oh, ((mEv.clientX - sx) / rect.width) * 100, ((mEv.clientY - sy) / rect.height) * 100, 6, 4);
            box.x = g.x; box.y = g.y; box.w = g.w; box.h = g.h;
            boxEl.style.left = g.x + '%';
            boxEl.style.top = g.y + '%';
            boxEl.style.width = g.w + '%';
            boxEl.style.height = g.h + '%';
            syncBlurSlidersFromBox(box);
          },
          () => {
            saveState();
            updateStatusChrome();
            if (changedSelection) applyAndPersist(true);
            else lastOverlayRenderKey = '';
          }
        );
      });
    });
  }

  function bindBannerBoxInteractions(ov) {
    if (!ov || state.activeTab !== 'banner') return;
    const banEl = ov.querySelector('.ve-ov-banner.editing[data-banner-box]');
    if (!banEl) return;
    banEl.addEventListener('pointerdown', (ev) => {
      const b = state.banner;
      const rect = ov.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const handleEl = ev.target && ev.target.closest ? ev.target.closest('[data-ban-h]') : null;
      const mode = handleEl ? handleEl.dataset.banH : 'move';
      const cur = getBannerBoxRect(b);
      b.enabled = true;
      b.pos = 'custom';
      const sx = ev.clientX, sy = ev.clientY;

      startOverlayPointerDrag(
        banEl,
        ev,
        (mEv) => {
          const g = applyBoxDragGeometry(mode, cur.x, cur.y, cur.w, cur.h, ((mEv.clientX - sx) / rect.width) * 100, ((mEv.clientY - sy) / rect.height) * 100, 18, 5);
          b.x = g.x; b.y = g.y; b.w = g.w; b.heightPct = g.h;
          banEl.style.left = g.x + '%';
          banEl.style.top = g.y + '%';
          banEl.style.width = g.w + '%';
          banEl.style.height = g.h + '%';
          banEl.style.borderRadius = g.w < 99.5 ? '10px' : '0px';
        },
        () => {
          applyAndPersist(true);
        }
      );
    });
  }

  function bindSponsorBoxInteractions(ov) {
    if (!ov || state.activeTab !== 'sponsor') return;
    ov.querySelectorAll('.ve-ov-sponsor.editing[data-sp-idx]').forEach((spEl) => {
      spEl.addEventListener('pointerdown', (ev) => {
        const idx = Number(spEl.dataset.spIdx);
        const it = state.sponsor.items[idx];
        if (!it) return;
        const rect = ov.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const handleEl = ev.target && ev.target.closest ? ev.target.closest('[data-sp-h]') : null;
        const mode = handleEl ? handleEl.dataset.spH : 'move';
        const changedSel = state.sponsor.selectedIdx !== idx;
        state.sponsor.selectedIdx = idx;
        state.sponsor.enabled = true;
        it.posPreset = 'custom';

        const sx = ev.clientX, sy = ev.clientY;
        const ox = Number(it.x) || 50, oy = Number(it.y) || 78;
        const ow = clamp(Number(it.widthPct) || 54, 14, 95);
        const boxRect = spEl.getBoundingClientRect();
        const ohPct = Math.max(4, (boxRect.height / rect.height) * 100);
        const aspectPerW = ohPct / ow;

        startOverlayPointerDrag(
          spEl,
          ev,
          (mEv) => {
            const dxPct = ((mEv.clientX - sx) / rect.width) * 100;
            const dyPct = ((mEv.clientY - sy) / rect.height) * 100;
            if (mode === 'move') {
              it.x = Math.round(clamp(ox + dxPct, 5, 95) * 10) / 10;
              it.y = Math.round(clamp(oy + dyPct, 5, 95) * 10) / 10;
              spEl.style.left = it.x + '%';
              spEl.style.top = it.y + '%';
            } else {
              const dxDelta = (mode.includes('e') ? dxPct : -dxPct) * 2;
              const dyDelta = ((mode.includes('s') ? dyPct : -dyPct) * 2) / Math.max(0.18, aspectPerW);
              const delta = Math.abs(dxPct) >= Math.abs(dyPct) ? dxDelta : dyDelta;
              it.widthPct = Math.round(clamp(ow + delta, 14, 96) * 10) / 10;
              spEl.style.width = it.widthPct + '%';
            }
            syncSliders([
              ['veSpX', 'veSpXV', 'x'],
              ['veSpY', 'veSpYV', 'y'],
              ['veSpW', 'veSpWV', 'widthPct']
            ], it);
          },
          () => {
            saveState();
            updateStatusChrome();
            if (changedSel) applyAndPersist(true);
            else lastOverlayRenderKey = '';
          }
        );
      });
    });
  }

  function bindLogoBoxInteractions(ov) {
    if (!ov || state.activeTab !== 'logo') return;
    const logoEl = ov.querySelector('.ve-ov-logo-wrap.editing[data-logo-box]');
    if (!logoEl) return;
    logoEl.addEventListener('pointerdown', (ev) => {
      const l = state.logo;
      const ovRect = ov.getBoundingClientRect();
      const boxRect = logoEl.getBoundingClientRect();
      if (!ovRect.width || !ovRect.height) return;

      const handleEl = ev.target && ev.target.closest ? ev.target.closest('[data-logo-h]') : null;
      const mode = handleEl ? handleEl.dataset.logoH : 'move';
      l.enabled = true;
      l.preset = 'custom';

      const startClientX = ev.clientX;
      const startClientY = ev.clientY;
      const startX = Number(l.x) || 0;
      const startY = Number(l.y) || 0;
      const startSize = clamp(Number(l.size) || 15, 5, 60);
      const startHPct = Math.max(2, (boxRect.height / ovRect.height) * 100);
      const aspectPerWidthPct = startHPct / startSize;

      startOverlayPointerDrag(
        logoEl,
        ev,
        (mEv) => {
          const dxPct = ((mEv.clientX - startClientX) / ovRect.width) * 100;
          const dyPct = ((mEv.clientY - startClientY) / ovRect.height) * 100;
          let nx = startX;
          let ny = startY;
          let nSize = startSize;

          if (mode === 'move') {
            nx = clamp(startX + dxPct, 0, Math.max(0, 100 - nSize));
            ny = clamp(startY + dyPct, 0, Math.max(0, 100 - startHPct));
          } else {
            const dxDelta = mode.includes('e') ? dxPct : -dxPct;
            const dyDelta = (mode.includes('s') ? dyPct : -dyPct) / Math.max(0.2, aspectPerWidthPct);
            const delta = Math.abs(dxPct) >= Math.abs(dyPct) ? dxDelta : dyDelta;
            const maxAllowed = mode.includes('w') ? Math.min(60, startX + startSize) : Math.min(60, 100 - startX);
            nSize = clamp(startSize + delta, 5, Math.max(5, maxAllowed));
            if (mode.includes('w')) {
              nx = clamp(startX + (startSize - nSize), 0, 95);
            }
            if (mode.includes('n')) {
              const newHPct = nSize * aspectPerWidthPct;
              ny = clamp(startY + (startHPct - newHPct), 0, 95);
            }
          }

          l.x = Math.round(nx * 10) / 10;
          l.y = Math.round(ny * 10) / 10;
          l.size = Math.round(nSize * 10) / 10;

          logoEl.style.left = l.x + '%';
          logoEl.style.top = l.y + '%';
          logoEl.style.width = l.size + '%';
          syncSliders([
            ['veLx', 'veLxV', 'x'],
            ['veLy', 'veLyV', 'y'],
            ['veLs', 'veLsV', 'size']
          ], l);
        },
        () => {
          saveState();
          updateStatusChrome();
          lastOverlayRenderKey = '';
        }
      );
    });
  }

  // =========================================================================
  // Live Preview inside #stage
  // =========================================================================
  function updateLiveStage(forceDom) {
    const vid = $id('v');
    const ov = $id('veOverlay');
    const cap = $id('cap');
    if (vid) {
      const css = getVideoFilterCss();
      vid.style.filter = css.filter;
      vid.style.transform = css.transform;
    }
    if (cap) {
      const hasCapTxt = !!(cap.textContent && cap.textContent.trim());
      cap.style.fontSize = clamp(state.sub.fontSize, 12, 40) + 'px';
      cap.style.bottom = Math.max(12, clamp(state.sub.bottomPct, 2, 35) * 3.5) + 'px';
      cap.style.color = state.sub.color || '#ffffff';
      cap.style.background = (hasCapTxt && state.sub.bgPill) ? 'rgba(5, 8, 23, 0.72)' : 'transparent';
      cap.style.padding = hasCapTxt ? '' : '0';
      cap.style.borderRadius = state.sub.bgPill ? '10px' : '0';
    }
    if (!ov) return;
    syncOverlayBoundsToVideo(vid, ov);
    if (activeBlurDrag) return;

    const t = vid && Number.isFinite(vid.currentTime) ? vid.currentTime : 0;
    const d = vid && Number.isFinite(vid.duration) && vid.duration > 1 ? vid.duration : 180;

    // Build static + time-active DOM key to avoid thrashing DOM on every 25ms tick
    const spKey = hasSponsorActive()
      ? state.sponsor.items.map((it) => {
          const ev = evalSponsorAt(it, t, d);
          return it.id + ':' + (ev.visible ? '1:' + ev.windowIndex : '0');
        }).join(',')
      : 'off';

    const stateKey = [
      forceDom ? Math.random() : '',
      state.activeTab,
      state.blur.selectedIdx,
      state.sponsor.selectedIdx,
      (vid && vid.paused) ? 'p1' : 'p0',
      hasBlurActive() ? JSON.stringify(state.blur.boxes) : 'nb',
      hasLogoActive() ? [state.logo.dataUrl.slice(-24), state.logo.x, state.logo.y, state.logo.size, state.logo.opacity].join(',') : 'nl',
      hasBannerActive() ? [state.banner.text, state.banner.pos, state.banner.x, state.banner.y, state.banner.w, state.banner.heightPct, state.banner.fontSize, state.banner.bgStyle, state.banner.textColor, state.banner.opacity].join(',') : 'nba',
      hasSponsorActive() ? spKey : 'nsp'
    ].join('|');

    if (!forceDom && stateKey === lastOverlayRenderKey) {
      // Smoothly update live slot pill highlight if Sponsor tab is open
      updateSponsorTimelineLiveHighlight(t, d);
      return;
    }
    lastOverlayRenderKey = stateKey;

    let html = '';
    if (hasBlurActive()) {
      const isEditingBlur = state.activeTab === 'blur';
      state.blur.boxes.forEach((b, bi) => {
        const bg = b.style === 'solid'
          ? 'rgba(8,10,20,0.92)'
          : (b.style === 'dark' ? 'rgba(8,12,24,0.48)' : 'rgba(255,255,255,0.06)');
        const blurPx = clamp(b.strength, 2, 36);
        const isSel = isEditingBlur && bi === state.blur.selectedIdx;
        const handles = isSel
          ? `<span class="ve-blur-tag">Blur #${bi + 1} · អូសរំកិល / ពង្រីក</span>`
            + ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
              .map((h) => `<span class="ve-blur-h ve-blur-h-${h}" data-blur-h="${h}"></span>`)
              .join('')
          : '';
        html += `<div class="ve-ov-blur${isEditingBlur ? ' editing' : ''}${isSel ? ' selected' : ''}" data-blur-idx="${bi}" style="left:${b.x}%;top:${b.y}%;width:${b.w}%;height:${b.h}%;background:${bg};backdrop-filter:blur(${blurPx}px);-webkit-backdrop-filter:blur(${blurPx}px);">${handles}</div>`;
      });
    }

    if (hasBannerActive()) {
      const b = state.banner;
      const g = getBannerBoxRect(b);
      const [c1, c2] = getBannerBgGradient(b.bgStyle, b.bgColor);
      const isEditingBan = state.activeTab === 'banner';
      const banHandles = isEditingBan
        ? `<span class="ve-blur-tag">Banner · អូសរំកិល / ពង្រីក</span>`
          + ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
            .map((h) => `<span class="ve-blur-h ve-blur-h-${h}" data-ban-h="${h}"></span>`)
            .join('')
        : '';
      const radCss = g.w < 99.5 ? 'border-radius:10px;' : '';
      html += `<div class="ve-ov-banner${isEditingBan ? ' editing selected' : ''}" data-banner-box="1" style="left:${g.x}%;top:${g.y}%;width:${g.w}%;height:${g.h}%;${radCss}background:linear-gradient(90deg,${c1},${c2});opacity:${(b.opacity || 90) / 100};color:${escHtml(b.textColor || '#fff')};font-size:${clamp(b.fontSize, 11, 34)}px;"><span class="ve-ov-banner-text">${escHtml(b.text)}</span>${banHandles}</div>`;
    }

    if (hasLogoActive()) {
      const l = state.logo;
      const isEditingLogo = state.activeTab === 'logo';
      const logoHandles = isEditingLogo
        ? `<span class="ve-blur-tag">Logo · អូសរំកិល / ពង្រីក</span>`
          + ['nw', 'ne', 'se', 'sw']
            .map((h) => `<span class="ve-blur-h ve-blur-h-${h}" data-logo-h="${h}"></span>`)
            .join('')
        : '';
      html += `<div class="ve-ov-logo-wrap${isEditingLogo ? ' editing selected' : ''}" data-logo-box="1" style="left:${l.x}%;top:${l.y}%;width:${l.size}%;">`
        + `<img class="ve-ov-logo" src="${l.dataUrl}" alt="" style="opacity:${(l.opacity || 90) / 100};" draggable="false" />`
        + logoHandles
        + `</div>`;
    }

    if (hasSponsorActive()) {
      const isEditingSp = state.activeTab === 'sponsor';
      const isPlaying = !!(vid && !vid.paused);
      state.sponsor.items.forEach((it, si) => {
        if (!it.dataUrl && !(it.ctaText && it.ctaText.trim())) return;
        const ev = evalSponsorAt(it, t, d);
        const forceEditShow = isEditingSp && si === state.sponsor.selectedIdx && (!vid || vid.paused);
        if (!ev.visible && !forceEditShow) return;
        const isSel = isEditingSp && si === state.sponsor.selectedIdx;
        const animType = it.anim || 'slide';
        const animClass = (ev.visible && (!isEditingSp || isPlaying) && animType !== 'none')
          ? (' ve-sp-anim-' + animType)
          : '';
        const spHandles = isSel
          ? `<span class="ve-blur-tag">Sponsor #${si + 1} · អូសរំកិល / ពង្រីក</span>`
            + ['nw', 'ne', 'se', 'sw']
              .map((h) => `<span class="ve-blur-h ve-blur-h-${h}" data-sp-h="${h}"></span>`)
              .join('')
          : '';
        const imgHtml = it.dataUrl ? `<img src="${it.dataUrl}" alt="" draggable="false" />` : '';
        const txtHtml = (it.ctaText && it.ctaText.trim())
          ? `<div class="ve-ov-sponsor-badge" style="background:linear-gradient(135deg,${it.badgeBg || '#7c3aed'},#0ea5e9);font-size:13px;">${escHtml(it.ctaText)}</div>`
          : '';
        html += `<div class="ve-ov-sponsor${isEditingSp ? ' editing' : ''}${isSel ? ' selected' : ''}${animClass}" data-sp-idx="${si}" style="left:${it.x}%;top:${it.y}%;width:${it.widthPct}%;transform:translate(-50%,-50%);opacity:${(it.opacity || 95) / 100};">${imgHtml}${txtHtml}${spHandles}</div>`;
      });
    }

    ov.innerHTML = html;
    bindBlurBoxInteractions(ov);
    bindBannerBoxInteractions(ov);
    bindLogoBoxInteractions(ov);
    bindSponsorBoxInteractions(ov);
    updateSponsorTimelineLiveHighlight(t, d);
  }

  function updateSponsorTimelineLiveHighlight(t, d) {
    const chips = document.querySelectorAll('.ve-tl-chip[data-sp-win]');
    if (!chips.length) return;
    chips.forEach((el) => {
      const st = Number(el.dataset.st);
      const en = Number(el.dataset.en);
      el.classList.toggle('live', t >= st && t <= en);
    });
    const rows = document.querySelectorAll('.ve-slot-row[data-slot-idx]');
    rows.forEach((el) => {
      const st = Number(el.dataset.st);
      const en = Number(el.dataset.en);
      el.classList.toggle('live', t >= st && t <= en);
    });
  }

  // =========================================================================
  // Canvas2D Compositor (Shared Frame Renderer for Export)
  // =========================================================================
  let blurTempCtx = null;

  function getBlurCanvas(w, h) {
    if (!blurTempCanvas) {
      blurTempCanvas = document.createElement('canvas');
      blurTempCtx = blurTempCanvas.getContext('2d', { alpha: false });
    }
    if (blurTempCanvas.width !== w) blurTempCanvas.width = w;
    if (blurTempCanvas.height !== h) blurTempCanvas.height = h;
    return { canvas: blurTempCanvas, ctx: blurTempCtx || blurTempCanvas.getContext('2d') };
  }

  function wrapKhmerLines(ctx, text, maxWidth) {
    const clean = String(text || '').trim();
    if (!clean) return [];
    const paras = clean.split('\n');
    const lines = [];
    for (const para of paras) {
      const words = para.split(/(\s+)/);
      let line = '';
      for (const token of words) {
        if (!token) continue;
        const candidate = line + token;
        if (ctx.measureText(candidate).width <= maxWidth) {
          line = candidate;
        } else if (!line) {
          // Break long unbroken Khmer/word sequence by characters
          let cur = '';
          for (const ch of Array.from(token)) {
            if (ctx.measureText(cur + ch).width <= maxWidth) {
              cur += ch;
            } else {
              if (cur) lines.push(cur);
              cur = ch;
            }
          }
          line = cur;
        } else {
          lines.push(line.trim());
          line = token.trimStart();
        }
      }
      if (line.trim()) lines.push(line.trim());
    }
    return lines;
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function compositeFrame(ctx, canvas, drawSourceFn, W, H, t, dur, segs, assetsMap, renderCache) {
    const vAdj = hasVideoAdjustments();
    if (vAdj && state.video.zoom < 100) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
    }

    // 1. Video Frame + Adjustments (Brightness / Contrast / Saturation / Zoom / FlipH)
    const v = state.video;
    const needFilter = vAdj && (v.brightness !== 100 || v.contrast !== 100 || v.saturation !== 100);
    const needTransform = vAdj && (v.zoom !== 100 || v.flipH);
    if (needFilter || needTransform) {
      ctx.save();
      if (needFilter && 'filter' in ctx) {
        ctx.filter = `brightness(${v.brightness}%) contrast(${v.contrast}%) saturate(${v.saturation}%)`;
      }
      if (needTransform) {
        const zoom = v.zoom / 100;
        const sx = (v.flipH ? -1 : 1) * zoom;
        const sy = zoom;
        ctx.translate(W / 2, H / 2);
        ctx.scale(sx, sy);
        ctx.translate(-W / 2, -H / 2);
      }
      drawSourceFn(ctx, 0, 0, W, H);
      ctx.restore();
      if (needFilter && 'filter' in ctx) ctx.filter = 'none';
    } else {
      drawSourceFn(ctx, 0, 0, W, H);
    }

    // 2. Blur Regions (Universal Pixel-Downsample Blur + Optional Tint)
    if (hasBlurActive()) {
      for (const b of state.blur.boxes) {
        const bx = Math.max(0, Math.round((b.x / 100) * W));
        const by = Math.max(0, Math.round((b.y / 100) * H));
        const bw = Math.min(W - bx, Math.max(4, Math.round((b.w / 100) * W)));
        const bh = Math.min(H - by, Math.max(4, Math.round((b.h / 100) * H)));
        if (bw <= 0 || bh <= 0) continue;

        ctx.save();
        drawRoundedRectPath(ctx, bx, by, bw, bh, Math.min(12, bh * 0.18));
        ctx.clip();
        if (b.style !== 'solid') {
          const factor = Math.max(4, Math.round(clamp(b.strength, 4, 36) * 0.9));
          const tw = Math.max(2, Math.round(bw / factor));
          const th = Math.max(2, Math.round(bh / factor));
          const tmpObj = getBlurCanvas(tw, th);
          const tctx = tmpObj.ctx;
          tctx.drawImage(canvas, bx, by, bw, bh, 0, 0, tw, th);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'medium';
          ctx.drawImage(tmpObj.canvas, 0, 0, tw, th, bx, by, bw, bh);
          if (b.style === 'dark') {
            ctx.fillStyle = 'rgba(8, 12, 24, 0.45)';
            ctx.fillRect(bx, by, bw, bh);
          }
        } else {
          ctx.fillStyle = 'rgba(8, 10, 20, 0.94)';
          ctx.fillRect(bx, by, bw, bh);
        }
        ctx.restore();
      }
    }

    // 3. Banner Bar (Free Position/Size + Top/Bottom)
    if (hasBannerActive()) {
      const b = state.banner;
      const g = getBannerBoxRect(b);
      const bx = Math.round((g.x / 100) * W);
      const bw = Math.max(40, Math.round((g.w / 100) * W));
      const barH = Math.max(28, Math.round((g.h / 100) * H));
      const barY = Math.round((g.y / 100) * H);
      const [c1, c2] = getBannerBgGradient(b.bgStyle, b.bgColor);
      ctx.save();
      ctx.globalAlpha = clamp(b.opacity, 10, 100) / 100;
      const grad = ctx.createLinearGradient(bx, barY, bx + bw, barY);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      if (g.w < 99.5) {
        drawRoundedRectPath(ctx, bx, barY, bw, barH, Math.min(14, barH * 0.25));
        ctx.fill();
        ctx.clip();
      } else {
        ctx.fillRect(bx, barY, bw, barH);
        ctx.beginPath();
        ctx.rect(bx, barY, bw, barH);
        ctx.clip();
      }

      const fSize = Math.round(clamp(b.fontSize, 12, 34) * (H / 540));
      ctx.font = `700 ${fSize}px "Noto Sans Khmer", "Khmer OS", Inter, sans-serif`;
      ctx.fillStyle = b.textColor || '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.textAlign = b.marquee ? 'left' : 'center';
      const textY = barY + barH / 2;
      if (b.marquee) {
        const tw = ctx.measureText(b.text).width + 60;
        const span = bw + tw;
        const x = bx + bw - ((t * Math.max(80, W * 0.14)) % span);
        ctx.fillText(b.text, x, textY);
      } else {
        ctx.fillText(b.text, bx + bw / 2, textY, bw - 24);
      }
      ctx.restore();
    }

    // 4. Watermark Logo
    if (hasLogoActive()) {
      const l = state.logo;
      const img = assetsMap.get(l.dataUrl) || loadImageAsset(l.dataUrl);
      if (img && img.naturalWidth > 0) {
        const lw = Math.max(16, Math.round((clamp(l.size, 4, 65) / 100) * W));
        const lh = Math.round(lw * (img.naturalHeight / img.naturalWidth));
        const lx = clamp((l.x / 100) * W, 0, W - lw);
        const ly = clamp((l.y / 100) * H, 0, H - lh);
        ctx.save();
        ctx.globalAlpha = clamp(l.opacity, 10, 100) / 100;
        ctx.drawImage(img, lx, ly, lw, lh);
        ctx.restore();
      }
    }

    // 5. Timed Multi-Appearance Sponsor Overlays (Cached offscreen card avoids per-frame shadowBlur/gradient)
    if (hasSponsorActive()) {
      const spWinsMap = renderCache && renderCache.spWins;
      const spCards = renderCache && renderCache.spCards;
      for (let sIdx = 0; sIdx < state.sponsor.items.length; sIdx++) {
        const it = state.sponsor.items[sIdx];
        const spImg = it.dataUrl ? (assetsMap.get(it.dataUrl) || loadImageAsset(it.dataUrl)) : null;
        const hasTxt = !!(it.ctaText && it.ctaText.trim());
        if (!spImg && !hasTxt) continue;
        const preWins = spWinsMap ? spWinsMap.get(it.id) : null;
        const ev = evalSponsorAt(it, t, dur, preWins);
        if (!ev.visible) continue;

        const targetW = Math.max(48, Math.round((clamp(it.widthPct, 14, 95) / 100) * W));
        const pad = 20;
        const cardKey = `${it.id}_${targetW}_${W}_${H}`;
        let cachedCard = spCards ? spCards.get(cardKey) : null;
        if (!cachedCard) {
          const imgH = (spImg && spImg.naturalWidth > 0)
            ? Math.round(targetW * (spImg.naturalHeight / spImg.naturalWidth))
            : 0;
          const fontPx = Math.max(13, Math.round((H / 540) * 14));
          let txtH = 0;
          let txtLines = [];
          if (hasTxt) {
            ctx.font = `800 ${fontPx}px "Noto Sans Khmer", "Khmer OS", Inter, sans-serif`;
            txtLines = wrapKhmerLines(ctx, it.ctaText.trim(), targetW - 24);
            txtH = txtLines.length * Math.round(fontPx * 1.35) + 14;
          }
          const gap = (imgH > 0 && txtH > 0) ? 6 : 0;
          const totalH = imgH + gap + txtH;
          const cardCanvas = document.createElement('canvas');
          cardCanvas.width = targetW + pad * 2;
          cardCanvas.height = totalH + pad * 2;
          const cc = cardCanvas.getContext('2d');
          const ox = pad;
          const oy = pad;
          if (imgH > 0 && spImg) {
            cc.save();
            cc.shadowColor = 'rgba(0, 0, 0, 0.55)';
            cc.shadowBlur = 16;
            drawRoundedRectPath(cc, ox, oy, targetW, imgH, 12);
            cc.clip();
            cc.drawImage(spImg, ox, oy, targetW, imgH);
            cc.restore();
          }
          if (txtH > 0 && txtLines.length) {
            const pillY = oy + imgH + gap;
            const grad = cc.createLinearGradient(ox, pillY, ox + targetW, pillY);
            grad.addColorStop(0, it.badgeBg || '#7c3aed');
            grad.addColorStop(1, '#0ea5e9');
            cc.save();
            cc.shadowColor = 'rgba(0,0,0,0.45)';
            cc.shadowBlur = 12;
            drawRoundedRectPath(cc, ox, pillY, targetW, txtH, 10);
            cc.fillStyle = grad;
            cc.fill();
            cc.strokeStyle = 'rgba(255,255,255,0.28)';
            cc.lineWidth = 1.5;
            cc.stroke();
            cc.restore();

            cc.font = `800 ${fontPx}px "Noto Sans Khmer", "Khmer OS", Inter, sans-serif`;
            cc.fillStyle = '#ffffff';
            cc.textAlign = 'center';
            cc.textBaseline = 'middle';
            const lineStep = Math.round(fontPx * 1.35);
            txtLines.forEach((ln, idx) => {
              cc.fillText(ln, ox + targetW / 2, pillY + 7 + (idx + 0.5) * lineStep, targetW - 20);
            });
          }
          cachedCard = { canvas: cardCanvas, targetW, totalH, pad };
          if (spCards) spCards.set(cardKey, cachedCard);
        }

        const cx = clamp((it.x / 100) * W, cachedCard.targetW / 2 + 6, W - cachedCard.targetW / 2 - 6);
        const cy = clamp((it.y / 100) * H, cachedCard.totalH / 2 + 6, H - cachedCard.totalH / 2 - 6);

        ctx.save();
        let alpha = (clamp(it.opacity, 15, 100) / 100);
        let scale = 1;
        let dyOffset = 0;
        const eIn = ev.easeIn !== undefined ? ev.easeIn : ev.ease;
        const eOut = ev.easeOut !== undefined ? ev.easeOut : ev.ease;
        if (it.anim === 'fade') {
          alpha *= Math.min(1, eIn * 1.4) * eOut;
        } else if (it.anim === 'slide') {
          alpha *= Math.min(1, eIn * 1.6) * eOut;
          dyOffset = (1 - eIn) * Math.max(90, Math.round(H * 0.16));
        } else if (it.anim === 'pop') {
          alpha *= Math.min(1, eIn * 1.5) * eOut;
          scale = 0.8 + 0.2 * eIn;
        }

        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.translate(cx, cy + dyOffset);
        if (scale !== 1) ctx.scale(scale, scale);
        ctx.drawImage(
          cachedCard.canvas,
          -cachedCard.targetW / 2 - cachedCard.pad,
          -cachedCard.totalH / 2 - cachedCard.pad
        );
        ctx.restore();
      }
    }

    // 6. Optional Burned Khmer Subtitles
    if (hasSubBurnActive(segs)) {
      let curText = '';
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        const end = Number(s.e) > s.t ? s.e : s.t + 4;
        if (t >= s.t && t < end && s.km) {
          curText = s.km;
          break;
        }
      }
      if (curText.trim()) {
        const fontPx = Math.round(clamp(state.sub.fontSize, 12, 40) * (H / 540));
        ctx.save();
        ctx.font = `700 ${fontPx}px "Noto Sans Khmer", "Khmer OS", Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lines = wrapKhmerLines(ctx, curText, W * 0.86).slice(0, 3);
        const lineH = Math.round(fontPx * 1.45);
        const padX = Math.round(fontPx * 0.75);
        const padY = Math.round(fontPx * 0.35);
        let maxW = 0;
        lines.forEach((ln) => { maxW = Math.max(maxW, ctx.measureText(ln).width); });
        const boxW = Math.min(W - 20, maxW + padX * 2);
        const boxH = lines.length * lineH + padY * 2;
        const bottomMargin = Math.round((clamp(state.sub.bottomPct, 2, 35) / 100) * H);
        const boxY = Math.max(8, H - bottomMargin - boxH);

        if (state.sub.bgPill) {
          ctx.fillStyle = 'rgba(5, 8, 23, 0.78)';
          drawRoundedRectPath(ctx, (W - boxW) / 2, boxY, boxW, boxH, 10);
          ctx.fill();
        }
        ctx.lineWidth = Math.max(3, Math.round(fontPx * 0.16));
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
        ctx.fillStyle = state.sub.color || '#ffffff';
        lines.forEach((ln, idx) => {
          const ly = boxY + padY + (idx + 0.5) * lineH;
          ctx.strokeText(ln, W / 2, ly, W - 28);
          ctx.fillText(ln, W / 2, ly, W - 28);
        });
        ctx.restore();
      }
    }
  }

  // =========================================================================
  // Edited MP4 Export Pipeline (WebCodecs CanvasSource + Pre-Mixed AAC Audio)
  // =========================================================================
  function createPagedTarget(m, mime) {
    const BLOCK = 2 * 1024 * 1024;
    const blocks = [];
    let totalSize = 0;
    const writeAt = (data, pos) => {
      let off = 0;
      const len = data.byteLength;
      while (off < len) {
        const p = pos + off;
        const bi = Math.floor(p / BLOCK);
        while (blocks.length <= bi) blocks.push(new Uint8Array(BLOCK));
        const inOff = p - bi * BLOCK;
        const n = Math.min(len - off, BLOCK - inOff);
        blocks[bi].set(data.subarray(off, off + n), inOff);
        off += n;
      }
      if (pos + len > totalSize) totalSize = pos + len;
    };
    const writable = new WritableStream({
      write(chunk) {
        if (chunk && chunk.type === 'write' && chunk.data) {
          writeAt(chunk.data instanceof Uint8Array ? chunk.data : new Uint8Array(chunk.data), chunk.position || 0);
        }
      }
    });
    return {
      target: new m.StreamTarget(writable),
      toBlob() {
        if (!totalSize) return new Blob([], { type: mime });
        const lastIdx = Math.floor((totalSize - 1) / BLOCK);
        const rem = totalSize - lastIdx * BLOCK;
        const partBlobs = [];
        for (let i = 0; i <= lastIdx; i++) {
          const chunk = (i === lastIdx) ? blocks[i].subarray(0, rem) : blocks[i];
          partBlobs.push(new Blob([chunk]));
          blocks[i] = null;
        }
        blocks.length = 0;
        return new Blob(partBlobs, { type: mime });
      }
    };
  }

  async function exportEditedVideo({ m, file, audioBlob, durHint, segs, onProgress, onLog }) {
    if (!m || !m.VideoSampleSink || !m.CanvasSource) {
      throw new Error('Video editor renderer unavailable on this browser.');
    }

    // Preload Logo & Sponsor bitmap assets + wait for Khmer webfonts
    const assetsMap = new Map();
    const urls = [];
    if (hasLogoActive()) urls.push(state.logo.dataUrl);
    if (hasSponsorActive()) {
      state.sponsor.items.forEach((it) => { if (it.dataUrl) urls.push(it.dataUrl); });
    }
    for (const u of urls) {
      const img = await ensureImageLoaded(u);
      if (img) assetsMap.set(u, img);
    }
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (_) {}

    const input = new m.Input({ source: new m.BlobSource(file), formats: m.ALL_FORMATS });
    const audioInput = new m.Input({ source: new m.BlobSource(audioBlob), formats: m.ALL_FORMATS });
    try {
      const vTrack = await input.getPrimaryVideoTrack();
      if (!vTrack) throw new Error('No video track found in file.');
      if (!(await vTrack.canDecode())) {
        throw new Error('This device/browser cannot decode the source video codec for visual edits. Turn off Video Edits to use fast Direct Stream Copy.');
      }
      let dur = 0;
      try { dur = await vTrack.computeDuration(); } catch (_) {}
      if (!Number.isFinite(dur) || dur <= 0) dur = durHint || 1;

      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      const rawW = Math.max(2, Number(vTrack.displayWidth) || 1280);
      const rawH = Math.max(2, Number(vTrack.displayHeight) || 720);
      const maxDim = isMobile ? 1280 : 1920;
      const scaleDown = Math.min(1, maxDim / Math.max(rawW, rawH));
      const W = Math.max(2, (Math.round(rawW * scaleDown) & ~1));
      const H = Math.max(2, (Math.round(rawH * scaleDown) & ~1));

      const codec = typeof m.getFirstEncodableVideoCodec === 'function'
        ? await m.getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9'], { width: W, height: H })
        : 'avc';
      if (!codec) {
        throw new Error('Hardware/WebCodecs H.264 VideoEncoder is unavailable on this browser for custom visual overlays.');
      }

      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true }) || canvas.getContext('2d', { alpha: false });

      const usePagedOut = !!(m.StreamTarget && typeof WritableStream !== 'undefined' && (isMobile || dur > 60));
      const fmt = new m.Mp4OutputFormat(usePagedOut ? { fastStart: false } : {});
      const paged = usePagedOut ? createPagedTarget(m, 'video/mp4') : null;
      const out = new m.Output({ format: fmt, target: paged ? paged.target : new m.BufferTarget() });

      const bitrate = Math.min(8_000_000, Math.max(2_400_000, Math.round(W * H * 3.0)));
      const encCfg = { codec, bitrate, bitrateMode: 'variable', keyFrameInterval: 2 };
      if (typeof m.canEncodeVideo === 'function') {
        try {
          if (await m.canEncodeVideo(codec, { width: W, height: H, bitrate, hardwareAcceleration: 'prefer-hardware', latencyMode: 'realtime' })) {
            encCfg.hardwareAcceleration = 'prefer-hardware';
            encCfg.latencyMode = 'realtime';
          } else if (await m.canEncodeVideo(codec, { width: W, height: H, bitrate, hardwareAcceleration: 'prefer-hardware' })) {
            encCfg.hardwareAcceleration = 'prefer-hardware';
          }
        } catch (_) {}
      }
      const vsrc = new m.CanvasSource(canvas, encCfg);
      out.addVideoTrack(vsrc);

      const renderCache = {
        spWins: new Map(),
        spCards: new Map()
      };
      if (hasSponsorActive()) {
        state.sponsor.items.forEach((it) => {
          renderCache.spWins.set(it.id, getSponsorWindows(it, dur));
        });
      }

      const aTrack = await audioInput.getPrimaryAudioTrack();
      let asrc = null, aIter = null, aMeta = null, aPkt = null, aPkts = 0;
      if (aTrack) {
        const aDec = await aTrack.getDecoderConfig();
        asrc = new m.EncodedAudioPacketSource(aTrack.codec);
        out.addAudioTrack(asrc);
        aMeta = aDec ? { decoderConfig: aDec } : undefined;
        const aSink = new m.EncodedPacketSink(aTrack);
        aIter = aSink.packets()[Symbol.asyncIterator]();
        const firstA = await aIter.next();
        aPkt = firstA && !firstA.done ? firstA.value : null;
      }

      if (onLog) onLog(`⚡ Fast Hardware Render (${W}×${H}, ${getActiveSummary(segs).map((x) => x.label).join(' + ')})…`, '');
      if (onProgress) onProgress(30, 'Rendering edited video frames…');

      await out.start();

      const vsink = new m.VideoSampleSink(vTrack);
      let frames = 0;
      let shift = 0;
      let lastTs = -1;
      let lastPct = 30;
      let pendingAdd = null;
      for await (const sample of vsink.samples()) {
        try {
          if (frames === 0 && sample.timestamp < 0) shift = -sample.timestamp;
          let ts = Math.max(0, sample.timestamp + shift);
          if (frames > 0 && ts <= lastTs) ts = lastTs + 0.002;
          lastTs = ts;
          const fDur = Math.max(1 / 60, Number.isFinite(sample.duration) && sample.duration > 0 ? sample.duration : 1 / 30);

          compositeFrame(
            ctx,
            canvas,
            (c, dx, dy, dw, dh) => sample.draw(c, dx, dy, dw, dh),
            W, H, ts, dur, segs, assetsMap, renderCache
          );

          // 2-stage pipeline: wait only for previous frame encode backpressure while queuing current canvas frame
          if (pendingAdd) await pendingAdd;
          pendingAdd = vsrc.add(ts, fDur);
          frames++;

          if (aIter && asrc) {
            while (aPkt && aPkt.timestamp <= ts + 0.5) {
              await asrc.add(aPkt, aPkts === 0 ? aMeta : undefined);
              aPkts++;
              const nxt = await aIter.next();
              aPkt = nxt && !nxt.done ? nxt.value : null;
            }
          }

          const pct = Math.min(95, Math.max(30, Math.round(30 + (ts / dur) * 65)));
          if (pct > lastPct) {
            lastPct = pct;
            if (onProgress) onProgress(pct, 'Fast Exporting HD MP4… ' + pct + '%');
          }
        } finally {
          try { sample.close(); } catch (_) {}
        }
      }

      if (pendingAdd) await pendingAdd;
      renderCache.spCards.clear();
      if (!frames) throw new Error('No video frames could be rendered.');
      vsrc.close();
      if (aIter && asrc) {
        while (aPkt) {
          await asrc.add(aPkt, aPkts === 0 ? aMeta : undefined);
          aPkts++;
          const nxt = await aIter.next();
          aPkt = nxt && !nxt.done ? nxt.value : null;
        }
        asrc.close();
      }

      if (onProgress) onProgress(98, 'Packaging edited MP4 file…');
      await out.finalize();
      const blob = paged ? paged.toBlob() : new Blob([out.target.buffer], { type: 'video/mp4' });
      if (!paged && out.target) out.target.buffer = null;
      if (onProgress) onProgress(100, 'Export complete!');
      return { blob, dur, ext: 'mp4' };
    } finally {
      try { audioInput.dispose(); } catch (_) {}
      try { input.dispose(); } catch (_) {}
    }
  }

  // =========================================================================
  // Studio UI Rendering & Event Bindings
  // =========================================================================
  function getVideoDurationEstimate() {
    const vid = $id('v');
    return (vid && Number.isFinite(vid.duration) && vid.duration > 1) ? vid.duration : 180;
  }

  function updateStatusChrome() {
    const segs = window._tolaSegsRef ? window._tolaSegsRef() : undefined;
    const active = hasActiveVisualEdits(segs);
    const summary = getActiveSummary(segs);

    const badge = $id('veModeBadge');
    if (badge) {
      badge.classList.toggle('is-active', active);
      badge.textContent = active
        ? ('✨ Edit Active: ' + summary.map((x) => x.label).join(' · '))
        : '⚡ Zero-Edit (Fast Direct Stream Copy)';
    }
    const expPill = $id('veExportModePill');
    if (expPill) {
      expPill.textContent = active
        ? ('🎨 Visual Edit Render MP4 (' + summary.map((x) => x.label).join(' + ') + ') · AAC 192kbps')
        : '⚡ Direct Stream Copy MP4 (គុណភាពដើម 100% · Export លឿន 2–5s · AAC 192kbps)';
    }

    const resetBtn = $id('veResetAll');
    if (resetBtn) resetBtn.hidden = !active;

    const tabActiveMap = {
      video: hasVideoAdjustments(),
      blur: hasBlurActive(),
      logo: hasLogoActive(),
      banner: hasBannerActive(),
      sponsor: hasSponsorActive(),
      sub: hasSubBurnActive()
    };
    document.querySelectorAll('.ve-tab[data-ve-tab]').forEach((btn) => {
      const t = btn.dataset.veTab;
      btn.classList.toggle('on', state.activeTab === t);
      btn.classList.toggle('has-active', !!tabActiveMap[t]);
      btn.setAttribute('aria-selected', state.activeTab === t ? 'true' : 'false');
    });

    const activePills = $id('veActivePills');
    if (activePills) {
      if (!state.activeTab && summary.length) {
        activePills.hidden = false;
        activePills.innerHTML = summary.map((s) => `<button type="button" class="ve-apill" data-open-tab="${s.tab}">✓ ${escHtml(s.label)}</button>`).join('');
        activePills.querySelectorAll('[data-open-tab]').forEach((el) => {
          el.onclick = () => selectTab(el.dataset.openTab);
        });
      } else {
        activePills.hidden = true;
      }
    }

    const colBtn = $id('veToggleCollapse');
    if (colBtn) {
      colBtn.textContent = state.activeTab ? '▴' : '▾';
      colBtn.setAttribute('aria-expanded', state.activeTab ? 'true' : 'false');
    }
  }

  function applyAndPersist(rerenderPanel) {
    saveState();
    updateStatusChrome();
    updateLiveStage(true);
    if (rerenderPanel) renderActivePanel();
  }

  function renderActivePanel() {
    const body = $id('vePanelBody');
    if (!body) return;
    if (!state.activeTab) {
      body.hidden = true;
      body.innerHTML = '';
      updateStatusChrome();
      return;
    }
    body.hidden = false;

    const tab = state.activeTab;
    if (tab === 'video') renderVideoPanel(body);
    else if (tab === 'blur') renderBlurPanel(body);
    else if (tab === 'logo') renderLogoPanel(body);
    else if (tab === 'banner') renderBannerPanel(body);
    else if (tab === 'sponsor') renderSponsorPanel(body);
    else if (tab === 'sub') renderSubPanel(body);
    updateStatusChrome();
  }

  function renderVideoPanel(body) {
    const v = state.video;
    body.innerHTML = `
      <div class="ve-panel-top">
        <label class="ve-switch-lbl">
          <input type="checkbox" id="veVidEn" ${v.enabled ? 'checked' : ''} />
          <span>បើកការកែពណ៌ &amp; ទម្រង់វីដេអូ (Video Adjustments)</span>
        </label>
        <button type="button" class="ve-mini-btn" id="veVidReset">↺ Default</button>
      </div>
      <div class="ve-grid-2">
        <div class="ve-field">
          <label>ពន្លឺ (Brightness) <b id="veBrVal">${v.brightness}%</b></label>
          <input type="range" id="veBr" min="50" max="150" value="${v.brightness}" />
        </div>
        <div class="ve-field">
          <label>កម្រិតច្បាស់ (Contrast) <b id="veCoVal">${v.contrast}%</b></label>
          <input type="range" id="veCo" min="50" max="150" value="${v.contrast}" />
        </div>
        <div class="ve-field">
          <label>ពណ៌ស្រស់ (Saturation) <b id="veSaVal">${v.saturation}%</b></label>
          <input type="range" id="veSa" min="0" max="200" value="${v.saturation}" />
        </div>
        <div class="ve-field">
          <label>ពង្រីក / កាត់គែម (Zoom) <b id="veZmVal">${v.zoom}%</b></label>
          <input type="range" id="veZm" min="100" max="140" value="${v.zoom}" />
        </div>
      </div>
      <div class="ve-btn-row" style="margin-top:10px;">
        <button type="button" class="ve-mini-btn ${v.flipH ? 'on' : ''}" id="veFlipBtn">⇄ ត្រឡប់ឆ្វេង-ស្តាំ (Flip H): ${v.flipH ? 'ON' : 'OFF'}</button>
      </div>
    `;
    $id('veVidEn').onchange = (e) => { v.enabled = e.target.checked; applyAndPersist(false); };
    $id('veVidReset').onclick = () => {
      state.video = createDefaultState().video;
      applyAndPersist(true);
    };
    const bindSlider = (id, key, valId) => {
      $id(id).oninput = (e) => {
        v[key] = Number(e.target.value);
        v.enabled = true;
        $id('veVidEn').checked = true;
        $id(valId).textContent = v[key] + '%';
        applyAndPersist(false);
      };
    };
    bindSlider('veBr', 'brightness', 'veBrVal');
    bindSlider('veCo', 'contrast', 'veCoVal');
    bindSlider('veSa', 'saturation', 'veSaVal');
    bindSlider('veZm', 'zoom', 'veZmVal');
    $id('veFlipBtn').onclick = () => {
      v.flipH = !v.flipH;
      v.enabled = true;
      applyAndPersist(true);
    };
  }

  function renderBlurPanel(body) {
    const blur = state.blur;
    const idx = clamp(blur.selectedIdx, 0, blur.boxes.length - 1);
    blur.selectedIdx = idx;
    const box = blur.boxes[idx];
    body.innerHTML = `
      <div class="ve-panel-top">
        <label class="ve-switch-lbl">
          <input type="checkbox" id="veBlurEn" ${blur.enabled ? 'checked' : ''} />
          <span>បើកមុខងារ Blur (បាំងអក្សរចិន / ឡូហ្គោដើម)</span>
        </label>
        <div class="ve-btn-row">
          <button type="button" class="ve-mini-btn primary" id="veBlurAdd">+ បន្ថែមប្រអប់ Blur</button>
          ${blur.boxes.length > 1 ? `<button type="button" class="ve-mini-btn danger" id="veBlurDel">✕ លុប</button>` : ''}
        </div>
      </div>
      <div class="ve-sp-tabs">
        ${blur.boxes.map((b, i) => `<button type="button" class="ve-mini-btn ${i === idx ? 'on' : ''}" data-blur-sel="${i}">Blur #${i + 1}</button>`).join('')}
      </div>
      <div class="ve-btn-row" style="margin-bottom:10px;">
        <button type="button" class="ve-mini-btn" data-blur-pre="sub">⬇ បាំងអក្សរខាងក្រោម</button>
        <button type="button" class="ve-mini-btn" data-blur-pre="tl">↖ បាំងឡូហ្គោលើឆ្វេង</button>
        <button type="button" class="ve-mini-btn" data-blur-pre="tr">↗ បាំងឡូហ្គោលើស្តាំ</button>
      </div>
      <p style="font-size:11px;color:var(--mute);margin:0 0 9px;">👆 អូសផ្ទាំង Blur លើវីដេអូដើម្បីរំកិល ឬទាញជ្រុង/គែមដើម្បីពង្រីកពង្រួមដោយដៃ</p>
      <div class="ve-grid-2">
        <div class="ve-field">
          <label>កម្រិតព្រិល (Blur) <b id="veBsV">${box.strength}px</b></label>
          <input type="range" id="veBs" min="4" max="36" value="${box.strength}" />
        </div>
        <div class="ve-field">
          <label>ប្រភេទផ្ទាំង (Style)</label>
          <select id="veBStyle">
            <option value="blur" ${box.style === 'blur' ? 'selected' : ''}>Frosted Blur (ព្រិលធម្មជាតិ)</option>
            <option value="dark" ${box.style === 'dark' ? 'selected' : ''}>Dark Frosted (ព្រិលងងឹត)</option>
            <option value="solid" ${box.style === 'solid' ? 'selected' : ''}>Solid Cover (បាំងខ្មៅជិត)</option>
          </select>
        </div>
      </div>
    `;
    $id('veBlurEn').onchange = (e) => { blur.enabled = e.target.checked; applyAndPersist(false); };
    $id('veBlurAdd').onclick = () => {
      blur.enabled = true;
      blur.boxes.push({ id: Date.now(), x: 68, y: 6, w: 26, h: 12, strength: 16, style: 'blur' });
      blur.selectedIdx = blur.boxes.length - 1;
      applyAndPersist(true);
    };
    if ($id('veBlurDel')) {
      $id('veBlurDel').onclick = () => {
        blur.boxes.splice(idx, 1);
        blur.selectedIdx = Math.max(0, idx - 1);
        applyAndPersist(true);
      };
    }
    body.querySelectorAll('[data-blur-sel]').forEach((el) => {
      el.onclick = () => { blur.selectedIdx = Number(el.dataset.blurSel); renderActivePanel(); };
    });
    body.querySelectorAll('[data-blur-pre]').forEach((el) => {
      el.onclick = () => {
        const p = el.dataset.blurPre;
        blur.enabled = true;
        if (p === 'sub') Object.assign(box, { x: 8, y: 80, w: 84, h: 14 });
        else if (p === 'tl') Object.assign(box, { x: 3, y: 4, w: 26, h: 12 });
        else if (p === 'tr') Object.assign(box, { x: 71, y: 4, w: 26, h: 12 });
        applyAndPersist(true);
      };
    });
    $id('veBs').oninput = (e) => {
      box.strength = Number(e.target.value);
      blur.enabled = true;
      $id('veBlurEn').checked = true;
      $id('veBsV').textContent = box.strength + 'px';
      applyAndPersist(false);
    };
    $id('veBStyle').onchange = (e) => { box.style = e.target.value; blur.enabled = true; applyAndPersist(true); };
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  function resizeAvatarFile(file, maxSide) {
    return readFileAsDataUrl(file).then((rawUrl) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const m = maxSide || 360;
        const scale = Math.min(1, m / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(2, Math.round((img.naturalWidth || m) * scale));
        const h = Math.max(2, Math.round((img.naturalHeight || m) * scale));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const cx = c.getContext('2d');
        cx.drawImage(img, 0, 0, w, h);
        try {
          resolve(c.toDataURL('image/png'));
        } catch (_) {
          resolve(rawUrl);
        }
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    }));
  }

  function getPosterThemePalette(theme) {
    if (theme === 'facebook') {
      return { bg1: '#0f172a', bg2: '#1d4ed8', bg3: '#0284c7', border: '#60a5fa', ring1: '#38bdf8', ring2: '#818cf8', btn1: '#2563eb', btn2: '#0ea5e9', msgCol: '#e0f2fe' };
    }
    if (theme === 'tiktok') {
      return { bg1: '#09090b', bg2: '#1f1024', bg3: '#881337', border: '#fb7185', ring1: '#22d3ee', ring2: '#f43f5e', btn1: '#f43f5e', btn2: '#e11d48', msgCol: '#ffe4e6' };
    }
    if (theme === 'gold') {
      return { bg1: '#1c1004', bg2: '#78350f', bg3: '#b45309', border: '#fbbf24', ring1: '#fde047', ring2: '#f59e0b', btn1: '#f59e0b', btn2: '#d97706', msgCol: '#fef3c7' };
    }
    if (theme === 'emerald') {
      return { bg1: '#022c22', bg2: '#065f46', bg3: '#047857', border: '#34d399', ring1: '#6ee7b7', ring2: '#10b981', btn1: '#10b981', btn2: '#059669', msgCol: '#d1fae5' };
    }
    return { bg1: '#140b38', bg2: '#1e1b4b', bg3: '#0e7490', border: '#a855f7', ring1: '#a855f7', ring2: '#00e5ff', btn1: '#8b2bff', btn2: '#00cfff', msgCol: '#e2e8f0' };
  }

  function renderFollowPosterDataUrl(posterCfg, avatarImg) {
    const cfg = Object.assign(createDefaultPosterConfig(), posterCfg || {});
    const W = 1080;
    const H = 230;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const pal = getPosterThemePalette(cfg.theme);

    const padX = 20;
    const padY = 18;
    const cardW = W - padX * 2;
    const cardH = H - padY * 2;
    const rx = 34;

    // 1. Main glass card with soft glow shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 6;
    drawRoundedRectPath(ctx, padX, padY, cardW, cardH, rx);
    const bgGrad = ctx.createLinearGradient(padX, padY, padX + cardW, padY + cardH);
    bgGrad.addColorStop(0, pal.bg1);
    bgGrad.addColorStop(0.58, pal.bg2);
    bgGrad.addColorStop(1, pal.bg3);
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.restore();

    // Subtle top specular gloss & neon border
    ctx.save();
    drawRoundedRectPath(ctx, padX, padY, cardW, cardH, rx);
    ctx.clip();
    const gloss = ctx.createLinearGradient(0, padY, 0, padY + cardH * 0.5);
    gloss.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gloss;
    ctx.fillRect(padX, padY, cardW, cardH * 0.5);
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, padX, padY, cardW, cardH, rx);
    const brdGrad = ctx.createLinearGradient(padX, padY, padX + cardW, padY);
    brdGrad.addColorStop(0, pal.ring1);
    brdGrad.addColorStop(1, pal.ring2);
    ctx.strokeStyle = brdGrad;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // 2. Left Circle Profile Avatar with Neon Ring
    const avatarR = 66;
    const avatarCx = padX + 30 + avatarR;
    const avatarCy = H / 2;

    ctx.save();
    const ringGrad = ctx.createLinearGradient(avatarCx - avatarR, avatarCy - avatarR, avatarCx + avatarR, avatarCy + avatarR);
    ringGrad.addColorStop(0, pal.ring1);
    ringGrad.addColorStop(1, pal.ring2);
    ctx.beginPath();
    ctx.arc(avatarCx, avatarCy, avatarR + 6, 0, Math.PI * 2);
    ctx.fillStyle = ringGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    if (avatarImg && avatarImg.naturalWidth > 0) {
      // Center-crop square fit inside circle
      const iw = avatarImg.naturalWidth;
      const ih = avatarImg.naturalHeight;
      const side = Math.min(iw, ih);
      const sx = (iw - side) / 2;
      const sy = (ih - side) / 2;
      ctx.drawImage(avatarImg, sx, sy, side, side, avatarCx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);
    } else {
      const avBg = ctx.createLinearGradient(avatarCx - avatarR, avatarCy - avatarR, avatarCx + avatarR, avatarCy + avatarR);
      avBg.addColorStop(0, '#312e81');
      avBg.addColorStop(1, '#0f172a');
      ctx.fillStyle = avBg;
      ctx.fillRect(avatarCx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);
      const initial = String(cfg.pageName || 'P').trim().charAt(0).toUpperCase() || 'P';
      ctx.font = '800 58px Inter, "Noto Sans Khmer", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initial, avatarCx, avatarCy + 3);
    }
    ctx.restore();

    // Platform badge dot bottom-right of avatar
    const platSpec = {
      facebook: { bg: '#1877F2', ch: 'f' },
      tiktok: { bg: '#111827', ch: '♪' },
      youtube: { bg: '#EF4444', ch: '▶' },
      telegram: { bg: '#0EA5E9', ch: '✈' }
    }[cfg.platform];
    if (platSpec) {
      const bx = avatarCx + avatarR * 0.68;
      const by = avatarCy + avatarR * 0.68;
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, 20, 0, Math.PI * 2);
      ctx.fillStyle = '#090d1f';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bx, by, 17, 0, Math.PI * 2);
      ctx.fillStyle = platSpec.bg;
      ctx.fill();
      ctx.font = '800 20px Inter, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(platSpec.ch, bx, by + 1);
      ctx.restore();
    }

    // 3. Right "+ Follow Page" Pill Button
    const btnText = (cfg.btnLabel || '+ Follow Page').trim() || '+ Follow Page';
    ctx.font = '800 26px "Noto Sans Khmer", "Khmer OS", Inter, sans-serif';
    const btnTextW = ctx.measureText(btnText).width;
    const btnW = clamp(Math.round(btnTextW + 56), 195, 290);
    const btnH = 74;
    const btnX = padX + cardW - 26 - btnW;
    const btnY = H / 2 - btnH / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 16;
    drawRoundedRectPath(ctx, btnX, btnY, btnW, btnH, 999);
    const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY);
    btnGrad.addColorStop(0, pal.btn1);
    btnGrad.addColorStop(1, pal.btn2);
    ctx.fillStyle = btnGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.font = '800 26px "Noto Sans Khmer", "Khmer OS", Inter, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(btnText, btnX + btnW / 2, btnY + btnH / 2 + 1, btnW - 20);
    ctx.restore();

    // 4. Center Typography: Page Name + Verified Checkmark + Follow Message
    const textLeft = avatarCx + avatarR + 28;
    const textMaxW = Math.max(180, btnX - 22 - textLeft);
    const pageTitle = (cfg.pageName || 'My Page').trim();
    const followLine = (cfg.followMsg || 'សូមជួយចុច Follow Page ម្នាក់មួយផងណាបងប្អូន ❤️').trim();

    ctx.save();
    ctx.font = '800 34px "Noto Sans Khmer", "Khmer OS", Inter, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const titleMeasured = Math.min(textMaxW - 36, ctx.measureText(pageTitle).width);
    const titleY = followLine ? (padY + 56) : (H / 2);
    ctx.fillText(pageTitle, textLeft, titleY, textMaxW - 38);

    // Blue verified badge beside page name
    const vCx = textLeft + titleMeasured + 18;
    const vCy = titleY - 1;
    ctx.beginPath();
    ctx.arc(vCx, vCy, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(vCx - 5.5, vCy + 0.5);
    ctx.lineTo(vCx - 1.5, vCy + 4.5);
    ctx.lineTo(vCx + 6, vCy - 4);
    ctx.stroke();

    // Follow Message (up to 2 crisp wrapped Khmer lines)
    if (followLine) {
      ctx.font = '600 25px "Noto Sans Khmer", "Khmer OS", Inter, sans-serif';
      ctx.fillStyle = pal.msgCol;
      const lines = wrapKhmerLines(ctx, followLine, textMaxW).slice(0, 2);
      const lineStep = 34;
      const startY = titleY + 46;
      lines.forEach((ln, li) => {
        ctx.fillText(ln, textLeft, startY + li * lineStep, textMaxW);
      });
    }
    ctx.restore();

    return canvas.toDataURL('image/png');
  }

  function renderLogoPanel(body) {
    const l = state.logo;
    body.innerHTML = `
      <div class="ve-panel-top">
        <label class="ve-switch-lbl">
          <input type="checkbox" id="veLogoEn" ${l.enabled ? 'checked' : ''} />
          <span>បើកការដាក់ Logo ផ្ទាល់ខ្លួន</span>
        </label>
        ${l.dataUrl ? `<button type="button" class="ve-mini-btn danger" id="veLogoClear">✕ ដករូប Logo</button>` : ''}
      </div>
      <div class="ve-upload-box">
        ${l.dataUrl ? `<img src="${l.dataUrl}" class="ve-thumb" alt="Logo" />` : `<span style="font-size:22px;">🖼️</span>`}
        <div style="flex:1;min-width:140px;">
          <div style="font-size:12px;font-weight:700;color:var(--ink);">${l.dataUrl ? '✓ បានផ្ទុករូបភាព Logo រួចរាល់' : 'ជ្រើសរើសរូបភាព Logo (PNG / JPG)'}</div>
          <div style="font-size:11px;color:var(--mute);">ណែនាំ PNG ផ្ទៃថ្លា (Transparent) ដើម្បីមើលទៅស្អាត</div>
        </div>
        <label class="ve-mini-btn primary" style="cursor:pointer;">
          📁 ជ្រើសរូប Logo
          <input type="file" id="veLogoFile" accept="image/*" hidden />
        </label>
      </div>
      <div class="ve-btn-row" style="margin-bottom:10px;">
        <button type="button" class="ve-mini-btn ${l.preset === 'tl' ? 'on' : ''}" data-lpos="tl">↖ លើឆ្វេង</button>
        <button type="button" class="ve-mini-btn ${l.preset === 'tr' ? 'on' : ''}" data-lpos="tr">↗ លើស្តាំ</button>
        <button type="button" class="ve-mini-btn ${l.preset === 'bl' ? 'on' : ''}" data-lpos="bl">↙ ក្រោមឆ្វេង</button>
        <button type="button" class="ve-mini-btn ${l.preset === 'br' ? 'on' : ''}" data-lpos="br">↘ ក្រោមស្តាំ</button>
      </div>
      <p style="font-size:11px;color:var(--mute);margin:0 0 9px;">👆 អូសរូប Logo លើវីដេអូដើម្បីរំកិល ឬទាញជ្រុងដើម្បីពង្រីកពង្រួមដោយដៃ</p>
      <div class="ve-field">
        <label>ភាពច្បាស់ (Opacity) <b id="veLoV">${l.opacity}%</b></label>
        <input type="range" id="veLo" min="15" max="100" value="${l.opacity}" />
      </div>
    `;
    $id('veLogoEn').onchange = (e) => { l.enabled = e.target.checked; applyAndPersist(false); };
    if ($id('veLogoClear')) {
      $id('veLogoClear').onclick = () => { l.dataUrl = ''; l.enabled = false; applyAndPersist(true); };
    }
    $id('veLogoFile').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      l.dataUrl = await readFileAsDataUrl(f);
      l.enabled = true;
      loadImageAsset(l.dataUrl, () => applyAndPersist(true));
      applyAndPersist(true);
    };
    body.querySelectorAll('[data-lpos]').forEach((el) => {
      el.onclick = () => {
        const p = el.dataset.lpos;
        l.preset = p;
        if (p === 'tl') { l.x = 4; l.y = 5; }
        else if (p === 'tr') { l.x = Math.max(5, 96 - l.size); l.y = 5; }
        else if (p === 'bl') { l.x = 4; l.y = 78; }
        else if (p === 'br') { l.x = Math.max(5, 96 - l.size); l.y = 78; }
        applyAndPersist(true);
      };
    });
    $id('veLo').oninput = (e) => {
      l.opacity = Number(e.target.value);
      $id('veLoV').textContent = l.opacity + '%';
      applyAndPersist(false);
    };
  }

  function renderBannerPanel(body) {
    const b = state.banner;
    body.innerHTML = `
      <div class="ve-panel-top">
        <label class="ve-switch-lbl">
          <input type="checkbox" id="veBanEn" ${b.enabled ? 'checked' : ''} />
          <span>បើកផ្ទាំងអក្សរ Banner (លើ / ក្រោមវីដេអូ)</span>
        </label>
      </div>
      <div class="ve-field" style="margin-bottom:10px;">
        <label>អក្សរផ្ទាំង Banner (ខ្មែរ ឬ English)</label>
        <input type="text" id="veBanTxt" value="${escHtml(b.text)}" placeholder="ឧ. សូមជួយ Subscribe និង Follow ផេកដើម្បីទស្សនារឿងថ្មីៗ!" />
      </div>
      <div class="ve-btn-row" style="margin-bottom:10px;">
        <button type="button" class="ve-mini-btn ${b.pos === 'top' ? 'on' : ''}" data-bpos="top">⬆ ខាងលើ (Top)</button>
        <button type="button" class="ve-mini-btn ${b.pos === 'bottom' ? 'on' : ''}" data-bpos="bottom">⬇ ខាងក្រោម (Bottom)</button>
        <button type="button" class="ve-mini-btn ${b.marquee ? 'on' : ''}" id="veBanMarq">🏃 រត់អក្សរ (Marquee): ${b.marquee ? 'ON' : 'OFF'}</button>
      </div>
      <div class="ve-btn-row" style="margin-bottom:10px;">
        ${['purple', 'gold', 'red', 'emerald', 'dark'].map((st) => `<button type="button" class="ve-mini-btn ${b.bgStyle === st ? 'on' : ''}" data-bst="${st}">${st.toUpperCase()}</button>`).join('')}
      </div>
      <p style="font-size:11px;color:var(--mute);margin:0 0 9px;">👆 អូសផ្ទាំង Banner លើវីដេអូដើម្បីរំកិល ឬទាញជ្រុង/គែមដើម្បីពង្រីកពង្រួមដោយដៃ</p>
      <div class="ve-grid-2">
        <div class="ve-field">
          <label>ទំហំអក្សរ <b id="veBfsV">${b.fontSize}px</b></label>
          <input type="range" id="veBfs" min="12" max="32" value="${b.fontSize}" />
        </div>
        <div class="ve-field">
          <label>ភាពច្បាស់ផ្ទៃ <b id="veBopV">${b.opacity}%</b></label>
          <input type="range" id="veBop" min="25" max="100" value="${b.opacity}" />
        </div>
      </div>
    `;
    $id('veBanEn').onchange = (e) => { b.enabled = e.target.checked; applyAndPersist(false); };
    $id('veBanTxt').oninput = (e) => {
      b.text = e.target.value;
      if (b.text.trim() && !b.enabled) { b.enabled = true; $id('veBanEn').checked = true; }
      applyAndPersist(false);
    };
    body.querySelectorAll('[data-bpos]').forEach((el) => {
      el.onclick = () => {
        b.pos = el.dataset.bpos;
        b.x = 0;
        b.w = 100;
        b.y = b.pos === 'top' ? 0 : Math.max(0, 100 - (Number(b.heightPct) || 11));
        b.enabled = true;
        applyAndPersist(true);
      };
    });
    body.querySelectorAll('[data-bst]').forEach((el) => {
      el.onclick = () => { b.bgStyle = el.dataset.bst; b.enabled = true; applyAndPersist(true); };
    });
    $id('veBanMarq').onclick = () => { b.marquee = !b.marquee; applyAndPersist(true); };
    $id('veBfs').oninput = (e) => { b.fontSize = Number(e.target.value); $id('veBfsV').textContent = b.fontSize + 'px'; applyAndPersist(false); };
    $id('veBop').oninput = (e) => { b.opacity = Number(e.target.value); $id('veBopV').textContent = b.opacity + '%'; applyAndPersist(false); };
  }

  function renderSponsorPanel(body) {
    const sp = state.sponsor;
    const idx = clamp(sp.selectedIdx, 0, sp.items.length - 1);
    sp.selectedIdx = idx;
    const it = sp.items[idx];
    const durEst = getVideoDurationEstimate();
    const wins = getSponsorWindows(it, durEst);
    const vid = $id('v');
    const curT = vid && Number.isFinite(vid.currentTime) ? vid.currentTime : 0;

    body.innerHTML = `
      <div class="ve-panel-top">
        <label class="ve-switch-lbl">
          <input type="checkbox" id="veSpEn" ${sp.enabled ? 'checked' : ''} />
          <span>បើកមុខងារ Sponsor (ដាក់ផ្ទាំងផ្សព្វផ្សាយបានច្រើនដង)</span>
        </label>
        <div class="ve-btn-row">
          <button type="button" class="ve-mini-btn primary" id="veSpAddCard">+ បន្ថែម Sponsor ថ្មី</button>
          ${sp.items.length > 1 ? `<button type="button" class="ve-mini-btn danger" id="veSpDelCard">✕ លុប</button>` : ''}
        </div>
      </div>

      <div class="ve-sp-tabs">
        ${sp.items.map((x, i) => `<button type="button" class="ve-mini-btn ${i === idx ? 'on' : ''}" data-sp-tab="${i}">📢 ${escHtml(x.name || ('Sponsor #' + (i + 1)))}</button>`).join('')}
      </div>

      <div class="ve-sp-card">
        <div class="ve-upload-box">
          ${it.dataUrl ? `<img src="${it.dataUrl}" class="ve-thumb" alt="Sponsor" />` : `<span style="font-size:22px;">📢</span>`}
          <div style="flex:1;min-width:140px;">
            <div style="font-size:12px;font-weight:700;color:var(--ink);">${it.dataUrl ? '✓ បានដាក់រូបភាព Sponsor រួចរាល់' : 'បញ្ចូលរូបភាពផ្ទាំងផ្សព្វផ្សាយ (Poster / Banner PNG/JPG)'}</div>
            <div style="font-size:11px;color:var(--mute);">អាចជ្រើសរូបស្រាប់ ឬចុចបង្កើត Poster Follow Page ផ្ទាល់ខាងក្រោម</div>
          </div>
          <div class="ve-btn-row">
            <label class="ve-mini-btn primary" style="cursor:pointer;">
              🖼 ជ្រើសរូប Sponsor
              <input type="file" id="veSpImgFile" accept="image/*" hidden />
            </label>
            <button type="button" class="ve-mini-btn ${it.poster && it.poster.open ? 'on' : ''}" id="veTogglePosterBtn">🎨 បង្កើត Poster Follow Page</button>
            ${it.dataUrl ? `<button type="button" class="ve-mini-btn danger" id="veSpClearImg">✕</button>` : ''}
          </div>
        </div>

        ${it.poster && it.poster.open ? `
          <div class="ve-poster-box" id="vePosterStudio">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
              <span style="font-size:12px;font-weight:800;color:#67e8f9;">🎨 បង្កើតផ្ទាំង Poster (Logo Profile Page + ជួយ Follow Page)</span>
              <div class="ve-btn-row">
                <button type="button" class="ve-mini-btn primary" id="vePosterApplyBtn">✅ ប្រើ Poster នេះលើវីដេអូ</button>
                <button type="button" class="ve-mini-btn" id="vePosterDlBtn">⬇ ទាញយក PNG</button>
              </div>
            </div>
            <div class="ve-poster-preview-wrap">
              <img id="vePosterPreviewImg" alt="Poster Preview" />
            </div>
            <div class="ve-upload-box" style="margin-bottom:8px;">
              ${it.poster.profileDataUrl ? `<img src="${it.poster.profileDataUrl}" class="ve-thumb" style="width:42px;height:42px;border-radius:50%;object-fit:cover;" alt="Page Avatar" />` : `<span style="font-size:20px;">👤</span>`}
              <div style="flex:1;min-width:130px;">
                <div style="font-size:11.5px;font-weight:700;color:var(--ink);">រូប Logo / Profile Page របស់អ្នក</div>
                <div style="font-size:10.5px;color:var(--mute);">ប្រព័ន្ធនឹងកាត់ជារង្វង់មូលស្អាតស្វ័យប្រវត្តិ</div>
              </div>
              <label class="ve-mini-btn primary" style="cursor:pointer;">
                📷 ដាក់រូប Profile Page
                <input type="file" id="vePosterAvatarFile" accept="image/*" hidden />
              </label>
              ${it.poster.profileDataUrl ? `<button type="button" class="ve-mini-btn danger" id="vePosterClearAvatar">✕</button>` : ''}
            </div>
            <div class="ve-grid-2" style="margin-bottom:8px;">
              <div class="ve-field">
                <label>ឈ្មោះផេក (Page Name)</label>
                <input type="text" id="vePosterPageName" value="${escHtml(it.poster.pageName)}" placeholder="ឧ. រឿងភាគចិន ខ្មែរ Official" />
              </div>
              <div class="ve-field">
                <label>ប៊ូតុង (Button Label)</label>
                <input type="text" id="vePosterBtnLbl" value="${escHtml(it.poster.btnLabel)}" placeholder="ឧ. + Follow Page" />
              </div>
            </div>
            <div class="ve-field" style="margin-bottom:8px;">
              <label>អក្សរជួយអោយគេ Follow Page</label>
              <input type="text" id="vePosterFollowMsg" value="${escHtml(it.poster.followMsg)}" placeholder="សូមជួយចុច Follow Page ម្នាក់មួយផងណាបងប្អូន ❤️" />
            </div>
            <div class="ve-btn-row" style="margin-bottom:8px;">
              <button type="button" class="ve-mini-btn" data-pmsg="សូមជួយចុច Follow Page ម្នាក់មួយផងណាបងប្អូន ❤️">❤️ Follow ម្នាក់មួយ</button>
              <button type="button" class="ve-mini-btn" data-pmsg="កុំភ្លេចចុច Like &amp; Follow ផេកដើម្បីទស្សនារឿងថ្មីៗ 🔥">🔥 Like &amp; Follow</button>
              <button type="button" class="ve-mini-btn" data-pmsg="សូមអរគុណសម្រាប់ការគាំទ្រ និងចុច Follow ផេក 🙏">🙏 អរគុណគាំទ្រ</button>
            </div>
            <div class="ve-btn-row" style="margin-bottom:6px;">
              ${['facebook', 'tiktok', 'youtube', 'telegram', 'none'].map((pl) => `<button type="button" class="ve-mini-btn ${it.poster.platform === pl ? 'on' : ''}" data-pplat="${pl}">${pl === 'none' ? 'គ្មាន Icon' : pl.toUpperCase()}</button>`).join('')}
            </div>
            <div class="ve-btn-row">
              ${['neon', 'facebook', 'tiktok', 'gold', 'emerald'].map((th) => `<button type="button" class="ve-mini-btn ${it.poster.theme === th ? 'on' : ''}" data-ptheme="${th}">🎨 ${th.toUpperCase()}</button>`).join('')}
            </div>
          </div>
        ` : ''}

        <div class="ve-grid-2" style="margin-bottom:10px;">
          <div class="ve-field">
            <label>អក្សរលើផ្ទាំងផ្សព្វផ្សាយ (Optional CTA / Text)</label>
            <input type="text" id="veSpTxt" value="${escHtml(it.ctaText)}" placeholder="ឧ. 📢 កម្មវិធីពិសេស! ទាក់ទង Telegram @..." />
          </div>
          <div class="ve-field">
            <label>ចលនាបង្ហាញ (Animation) &amp; ពណ៌ផ្ទៃអក្សរ</label>
            <div style="display:flex;gap:6px;">
              <select id="veSpAnim" style="flex:1;">
                <option value="slide" ${it.anim === 'slide' ? 'selected' : ''}>Slide Up (រអិលឡើង)</option>
                <option value="fade" ${it.anim === 'fade' ? 'selected' : ''}>Fade In/Out (រលូន)</option>
                <option value="pop" ${it.anim === 'pop' ? 'selected' : ''}>Zoom Pop (លោតច្បាស់)</option>
                <option value="none" ${it.anim === 'none' ? 'selected' : ''}>Static (ធម្មតា)</option>
              </select>
              <input type="color" id="veSpColor" value="${it.badgeBg || '#7c3aed'}" style="width:42px;height:32px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:transparent;cursor:pointer;" title="ពណ៌ផ្ទៃអក្សរ Sponsor" />
            </div>
          </div>
        </div>

        <div class="ve-btn-row" style="margin-bottom:10px;">
          <button type="button" class="ve-mini-btn ${it.posPreset === 'bottom-center' ? 'on' : ''}" data-sp-pos="bottom-center">⬇ ក្រោមកណ្តាល</button>
          <button type="button" class="ve-mini-btn ${it.posPreset === 'bottom-left' ? 'on' : ''}" data-sp-pos="bottom-left">↙ ក្រោមឆ្វេង</button>
          <button type="button" class="ve-mini-btn ${it.posPreset === 'bottom-right' ? 'on' : ''}" data-sp-pos="bottom-right">↘ ក្រោមស្តាំ</button>
          <button type="button" class="ve-mini-btn ${it.posPreset === 'top-center' ? 'on' : ''}" data-sp-pos="top-center">⬆ លើកណ្តាល</button>
          <button type="button" class="ve-mini-btn ${it.posPreset === 'center' ? 'on' : ''}" data-sp-pos="center">🎯 កណ្តាលអេក្រង់</button>
        </div>

        <p style="font-size:11px;color:var(--mute);margin:0 0 9px;">👆 អូសផ្ទាំង Sponsor លើវីដេអូដើម្បីរំកិល ឬទាញជ្រុងដើម្បីពង្រីកពង្រួមដោយដៃ</p>
        <div class="ve-grid-2" style="margin-bottom:12px;">
          <div class="ve-field">
            <label>ទំហំផ្ទាំង (Width) <b id="veSpWV">${it.widthPct}%</b></label>
            <input type="range" id="veSpW" min="14" max="96" step="0.5" value="${it.widthPct}" />
          </div>
          <div class="ve-field">
            <label>ភាពច្បាស់ (Opacity) <b id="veSpOV">${it.opacity}%</b></label>
            <input type="range" id="veSpO" min="20" max="100" value="${it.opacity}" />
          </div>
          <div class="ve-field">
            <label>ទីតាំង X <b id="veSpXV">${it.x}%</b></label>
            <input type="range" id="veSpX" min="5" max="95" step="0.5" value="${it.x}" />
          </div>
          <div class="ve-field">
            <label>ទីតាំង Y <b id="veSpYV">${it.y}%</b></label>
            <input type="range" id="veSpY" min="5" max="95" step="0.5" value="${it.y}" />
          </div>
        </div>

        <!-- MULTI-APPEARANCE SCHEDULER -->
        <div style="border-top:1px solid rgba(168,85,247,0.28);padding-top:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
            <span style="font-size:12px;font-weight:800;color:#e9d5ff;">🕒 ជម្រើសដាក់ផ្ទាំងផ្សព្វផ្សាយច្រើនដង (${wins.length} ដង)</span>
            <div class="ve-btn-row">
              <button type="button" class="ve-mini-btn ${it.scheduleMode === 'repeat' ? 'on' : ''}" id="veModeRepeat">🔁 លោតស្វ័យប្រវត្តិ (Auto Repeat)</button>
              <button type="button" class="ve-mini-btn ${it.scheduleMode === 'custom' ? 'on' : ''}" id="veModeCustom">⏱️ កំណត់ម៉ោងច្រើនដង (Custom Slots)</button>
            </div>
          </div>

          ${it.scheduleMode === 'repeat' ? `
            <div class="ve-grid-2">
              <div class="ve-field">
                <label>ចាប់ផ្តើមបង្ហាញពី (វិនាទី)</label>
                <input type="number" id="veSpRepStart" min="0" step="1" value="${it.repeatStart}" />
              </div>
              <div class="ve-field">
                <label>បង្ហាញឡើងវិញរៀងរាល់ (វិនាទី)</label>
                <input type="number" id="veSpRepEvery" min="2" step="1" value="${it.repeatEvery}" />
              </div>
              <div class="ve-field">
                <label>រយៈពេលបង្ហាញម្តងៗ (វិនាទី)</label>
                <input type="number" id="veSpRepDur" min="1" step="0.5" value="${it.repeatDur}" />
              </div>
              <div class="ve-field">
                <label>ចំនួនដងអតិបរមា (0 = ដល់ចប់វីដេអូ)</label>
                <input type="number" id="veSpRepCount" min="0" max="200" step="1" value="${it.repeatCount}" />
              </div>
            </div>
            <div class="ve-btn-row" style="margin-top:8px;">
              <span style="font-size:11px;color:var(--mute);align-self:center;">រយៈពេលរហ័ស៖</span>
              ${[8, 12, 15, 20, 30].map((sec) => `<button type="button" class="ve-mini-btn ${Number(it.repeatDur) === sec ? 'on' : ''}" data-rep-dur="${sec}">${sec} វិនាទី</button>`).join('')}
            </div>
          ` : `
            <div class="ve-btn-row" style="margin-bottom:8px;">
              <button type="button" class="ve-mini-btn primary" id="veSpAddSlot">+ បន្ថែមម៉ោងបង្ហាញ</button>
              <button type="button" class="ve-mini-btn" id="veSpPreset3">✨ ដើម + កណ្តាល + ចុង (3 ដង)</button>
              <button type="button" class="ve-mini-btn" id="veSpPresetFull">♾️ បង្ហាញរហូតពេញវីដេអូ</button>
            </div>
            <div class="ve-slot-list">
              ${it.slots.map((sl, si) => {
                const st = Math.max(0, Number(sl.start) || 0);
                const du = Math.max(0.5, Number(sl.dur) || 5);
                const isLive = curT >= st && curT <= (st + du);
                return `
                  <div class="ve-slot-row ${isLive ? 'live' : ''}" data-slot-idx="${si}" data-st="${st}" data-en="${st + du}">
                    <div class="ve-field">
                      <label>ចាប់ពី (ម:វ)</label>
                      <input type="text" data-slot-start="${si}" value="${fmtSec(st)}" />
                    </div>
                    <div class="ve-field">
                      <label>រយៈពេល (វិនាទី)</label>
                      <input type="number" min="0.5" step="0.5" data-slot-dur="${si}" value="${du}" />
                    </div>
                    <button type="button" class="ve-mini-btn" data-slot-jump="${st}" title="Preview at ${fmtSec(st)}">▶</button>
                    ${it.slots.length > 1 ? `<button type="button" class="ve-mini-btn danger" data-slot-del="${si}">✕</button>` : '<span></span>'}
                  </div>
                `;
              }).join('')}
            </div>
          `}

          <div class="ve-tl-chips">
            ${wins.slice(0, 16).map((w, wi) => `
              <button type="button" class="ve-tl-chip ${curT >= w.start && curT <= w.end ? 'live' : ''}" data-sp-win="${wi}" data-st="${w.start}" data-en="${w.end}" title="ចុចដើម្បីលោតទៅមើល Preview">
                #${wi + 1}: ${fmtSec(w.start)}–${fmtSec(w.end)}
              </button>
            `).join('')}
            ${wins.length > 16 ? `<span class="ve-tl-chip">+${wins.length - 16} more</span>` : ''}
          </div>
        </div>
      </div>
    `;

    // Event bindings for Sponsor
    $id('veSpEn').onchange = (e) => { sp.enabled = e.target.checked; applyAndPersist(false); };
    $id('veSpAddCard').onclick = () => {
      sp.enabled = true;
      sp.items.push(createDefaultSponsorItem(sp.items.length + 1));
      sp.selectedIdx = sp.items.length - 1;
      applyAndPersist(true);
    };
    if ($id('veSpDelCard')) {
      $id('veSpDelCard').onclick = () => {
        sp.items.splice(idx, 1);
        sp.selectedIdx = Math.max(0, idx - 1);
        applyAndPersist(true);
      };
    }
    body.querySelectorAll('[data-sp-tab]').forEach((el) => {
      el.onclick = () => { sp.selectedIdx = Number(el.dataset.spTab); renderActivePanel(); };
    });
    $id('veSpImgFile').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      it.dataUrl = await readFileAsDataUrl(f);
      sp.enabled = true;
      loadImageAsset(it.dataUrl, () => applyAndPersist(true));
      applyAndPersist(true);
    };
    if ($id('veSpClearImg')) {
      $id('veSpClearImg').onclick = () => { it.dataUrl = ''; applyAndPersist(true); };
    }
    if ($id('veTogglePosterBtn')) {
      $id('veTogglePosterBtn').onclick = () => {
        if (!it.poster) it.poster = createDefaultPosterConfig();
        it.poster.open = !it.poster.open;
        applyAndPersist(true);
      };
    }
    if (it.poster && it.poster.open && $id('vePosterStudio')) {
      const refreshPosterPreview = async (alsoApplyToVideo) => {
        const avImg = it.poster.profileDataUrl ? await ensureImageLoaded(it.poster.profileDataUrl) : null;
        try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (_) {}
        const pngUrl = renderFollowPosterDataUrl(it.poster, avImg);
        const prevEl = $id('vePosterPreviewImg');
        if (prevEl) prevEl.src = pngUrl;
        if (alsoApplyToVideo) {
          it.dataUrl = pngUrl;
          sp.enabled = true;
          if ($id('veSpEn')) $id('veSpEn').checked = true;
          it.widthPct = Math.max(46, it.widthPct);
          loadImageAsset(pngUrl, () => applyAndPersist(true));
          applyAndPersist(false);
        } else {
          saveState();
        }
        return pngUrl;
      };
      refreshPosterPreview(false);

      $id('vePosterAvatarFile').onchange = async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        it.poster.profileDataUrl = await resizeAvatarFile(f, 360);
        await refreshPosterPreview(true);
        applyAndPersist(true);
      };
      if ($id('vePosterClearAvatar')) {
        $id('vePosterClearAvatar').onclick = async () => {
          it.poster.profileDataUrl = '';
          await refreshPosterPreview(false);
          applyAndPersist(true);
        };
      }
      $id('vePosterPageName').oninput = (e) => { it.poster.pageName = e.target.value; refreshPosterPreview(false); };
      $id('vePosterBtnLbl').oninput = (e) => { it.poster.btnLabel = e.target.value; refreshPosterPreview(false); };
      $id('vePosterFollowMsg').oninput = (e) => { it.poster.followMsg = e.target.value; refreshPosterPreview(false); };
      body.querySelectorAll('[data-pmsg]').forEach((el) => {
        el.onclick = () => {
          it.poster.followMsg = el.dataset.pmsg;
          if ($id('vePosterFollowMsg')) $id('vePosterFollowMsg').value = it.poster.followMsg;
          refreshPosterPreview(true);
        };
      });
      body.querySelectorAll('[data-pplat]').forEach((el) => {
        el.onclick = () => { it.poster.platform = el.dataset.pplat; applyAndPersist(true); };
      });
      body.querySelectorAll('[data-ptheme]').forEach((el) => {
        el.onclick = () => { it.poster.theme = el.dataset.ptheme; applyAndPersist(true); };
      });
      $id('vePosterApplyBtn').onclick = async () => {
        await refreshPosterPreview(true);
        applyAndPersist(true);
      };
      $id('vePosterDlBtn').onclick = async () => {
        const pngUrl = await refreshPosterPreview(false);
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = 'TOLA-Follow-Poster.png';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { try { a.remove(); } catch (_) {} }, 500);
      };
    }
    $id('veSpTxt').oninput = (e) => {
      it.ctaText = e.target.value;
      if (it.ctaText.trim() && !sp.enabled) { sp.enabled = true; $id('veSpEn').checked = true; }
      applyAndPersist(false);
    };
    $id('veSpAnim').onchange = (e) => { it.anim = e.target.value; applyAndPersist(false); };
    $id('veSpColor').oninput = (e) => { it.badgeBg = e.target.value; applyAndPersist(false); };

    body.querySelectorAll('[data-sp-pos]').forEach((el) => {
      el.onclick = () => {
        const p = el.dataset.spPos;
        it.posPreset = p;
        if (p === 'bottom-center') { it.x = 50; it.y = 78; }
        else if (p === 'bottom-left') { it.x = 24; it.y = 78; }
        else if (p === 'bottom-right') { it.x = 76; it.y = 78; }
        else if (p === 'top-center') { it.x = 50; it.y = 18; }
        else if (p === 'center') { it.x = 50; it.y = 50; }
        sp.enabled = true;
        applyAndPersist(true);
      };
    });

    const bindSpSlider = (id, key, valId) => {
      $id(id).oninput = (e) => {
        it[key] = Number(e.target.value);
        if (key === 'x' || key === 'y') it.posPreset = 'custom';
        $id(valId).textContent = it[key] + '%';
        applyAndPersist(false);
      };
    };
    bindSpSlider('veSpW', 'widthPct', 'veSpWV');
    bindSpSlider('veSpO', 'opacity', 'veSpOV');
    bindSpSlider('veSpX', 'x', 'veSpXV');
    bindSpSlider('veSpY', 'y', 'veSpYV');

    $id('veModeRepeat').onclick = () => { it.scheduleMode = 'repeat'; applyAndPersist(true); };
    $id('veModeCustom').onclick = () => { it.scheduleMode = 'custom'; applyAndPersist(true); };

    if (it.scheduleMode === 'repeat') {
      const bindRep = (id, key, minVal) => {
        $id(id).oninput = (e) => {
          it[key] = Math.max(minVal, Number(e.target.value) || 0);
          saveState();
          updateStatusChrome();
          updateLiveStage(true);
          // Re-sync timeline chips without stealing input focus
          const chipsWrap = body.querySelector('.ve-tl-chips');
          if (chipsWrap) {
            const wList = getSponsorWindows(it, getVideoDurationEstimate());
            const vEl = $id('v');
            const nowT = vEl ? vEl.currentTime : 0;
            chipsWrap.innerHTML = wList.slice(0, 16).map((w, wi) => `
              <button type="button" class="ve-tl-chip ${nowT >= w.start && nowT <= w.end ? 'live' : ''}" data-sp-win="${wi}" data-st="${w.start}" data-en="${w.end}">
                #${wi + 1}: ${fmtSec(w.start)}–${fmtSec(w.end)}
              </button>
            `).join('') + (wList.length > 16 ? `<span class="ve-tl-chip">+${wList.length - 16} more</span>` : '');
            bindChipJumpClicks(body);
          }
        };
      };
      bindRep('veSpRepStart', 'repeatStart', 0);
      bindRep('veSpRepEvery', 'repeatEvery', 2);
      bindRep('veSpRepDur', 'repeatDur', 1);
      bindRep('veSpRepCount', 'repeatCount', 0);
      body.querySelectorAll('[data-rep-dur]').forEach((el) => {
        el.onclick = () => {
          it.repeatDur = Number(el.dataset.repDur);
          sp.enabled = true;
          applyAndPersist(true);
        };
      });
    } else {
      $id('veSpAddSlot').onclick = () => {
        const last = it.slots[it.slots.length - 1];
        const nextStart = last ? (Number(last.start) + 35) : 5;
        it.slots.push({ start: nextStart, dur: last ? last.dur : 12 });
        sp.enabled = true;
        applyAndPersist(true);
      };
      $id('veSpPreset3').onclick = () => {
        const d = getVideoDurationEstimate();
        it.slots = [
          { start: Math.min(3, Math.round(d * 0.05)), dur: 12 },
          { start: Math.max(15, Math.round(d * 0.45)), dur: 12 },
          { start: Math.max(25, Math.round(d - 14)), dur: 12 }
        ];
        sp.enabled = true;
        applyAndPersist(true);
      };
      $id('veSpPresetFull').onclick = () => {
        const d = Math.max(60, Math.ceil(getVideoDurationEstimate()));
        it.slots = [{ start: 0, dur: d }];
        sp.enabled = true;
        applyAndPersist(true);
      };
      body.querySelectorAll('[data-slot-start]').forEach((el) => {
        el.onchange = (e) => {
          const i = Number(el.dataset.slotStart);
          it.slots[i].start = parseTimeInput(e.target.value);
          applyAndPersist(true);
        };
      });
      body.querySelectorAll('[data-slot-dur]').forEach((el) => {
        el.onchange = (e) => {
          const i = Number(el.dataset.slotDur);
          it.slots[i].dur = Math.max(0.5, Number(e.target.value) || 5);
          applyAndPersist(true);
        };
      });
      body.querySelectorAll('[data-slot-del]').forEach((el) => {
        el.onclick = () => {
          it.slots.splice(Number(el.dataset.slotDel), 1);
          applyAndPersist(true);
        };
      });
      body.querySelectorAll('[data-slot-jump]').forEach((el) => {
        el.onclick = () => jumpVideoTo(Number(el.dataset.slotJump));
      });
    }
    bindChipJumpClicks(body);
  }

  function jumpVideoTo(sec) {
    const vid = $id('v');
    if (vid && vid.src) {
      vid.currentTime = Math.max(0, sec + 0.15);
      updateLiveStage(true);
    }
  }

  function bindChipJumpClicks(container) {
    container.querySelectorAll('.ve-tl-chip[data-st]').forEach((el) => {
      el.onclick = () => jumpVideoTo(Number(el.dataset.st));
    });
  }

  function renderSubPanel(body) {
    const s = state.sub;
    body.innerHTML = `
      <div class="ve-panel-top">
        <label class="ve-switch-lbl">
          <input type="checkbox" id="veSubBurn" ${s.burn ? 'checked' : ''} />
          <span>🔥 ដាក់អក្សរខ្មែររត់ក្នុងវីដេអូពេល Export (Burn Khmer Subtitles)</span>
        </label>
      </div>
      <p style="font-size:11.5px;color:var(--mute);margin:0 0 10px;line-height:1.5;">
        បើបិទ (Default) ការ Export នឹងប្រើ <b>Direct Stream Copy</b> លឿន 2–5 វិនាទី។ បើបើក ម៉ាស៊ីននឹងគូរអក្សរខ្មែររត់ជាប់ក្នុងវីដេអូ MP4 ដោយមិនឱ្យដាច់អក្សរឡើយ។
      </p>
      <div class="ve-grid-2">
        <div class="ve-field">
          <label>ទំហំអក្សរខ្មែរ <b id="veSubSzV">${s.fontSize}px</b></label>
          <input type="range" id="veSubSz" min="14" max="34" value="${s.fontSize}" />
        </div>
        <div class="ve-field">
          <label>កម្ពស់ពីបាតវីដេអូ <b id="veSubBtV">${s.bottomPct}%</b></label>
          <input type="range" id="veSubBt" min="3" max="30" value="${s.bottomPct}" />
        </div>
      </div>
      <div class="ve-btn-row" style="margin-top:10px;">
        <button type="button" class="ve-mini-btn ${s.color === '#ffffff' ? 'on' : ''}" data-scol="#ffffff">⚪ ពណ៌ស</button>
        <button type="button" class="ve-mini-btn ${s.color === '#facc15' ? 'on' : ''}" data-scol="#facc15">🟡 ពណ៌លឿង</button>
        <button type="button" class="ve-mini-btn ${s.bgPill ? 'on' : ''}" id="veSubPill">⬛ ផ្ទៃខ្មៅពីក្រោយ: ${s.bgPill ? 'ON' : 'OFF'}</button>
      </div>
    `;
    $id('veSubBurn').onchange = (e) => { s.burn = e.target.checked; applyAndPersist(false); };
    $id('veSubSz').oninput = (e) => { s.fontSize = Number(e.target.value); $id('veSubSzV').textContent = s.fontSize + 'px'; applyAndPersist(false); };
    $id('veSubBt').oninput = (e) => { s.bottomPct = Number(e.target.value); $id('veSubBtV').textContent = s.bottomPct + '%'; applyAndPersist(false); };
    body.querySelectorAll('[data-scol]').forEach((el) => {
      el.onclick = () => { s.color = el.dataset.scol; applyAndPersist(true); };
    });
    $id('veSubPill').onclick = () => { s.bgPill = !s.bgPill; applyAndPersist(true); };
  }

  function selectTab(tab) {
    state.activeTab = (state.activeTab === tab) ? null : tab;
    saveState();
    renderActivePanel();
    updateLiveStage(true);
  }

  function init() {
    loadState();
    document.querySelectorAll('.ve-tab[data-ve-tab]').forEach((btn) => {
      btn.addEventListener('click', () => selectTab(btn.dataset.veTab));
    });
    const colBtn = $id('veToggleCollapse');
    if (colBtn) {
      colBtn.addEventListener('click', () => {
        if (state.activeTab) selectTab(state.activeTab);
        else selectTab('sponsor');
      });
    }
    const resetAllBtn = $id('veResetAll');
    if (resetAllBtn) {
      resetAllBtn.addEventListener('click', () => {
        const keepTab = state.activeTab;
        state = createDefaultState();
        state.activeTab = keepTab;
        applyAndPersist(true);
      });
    }
    const vid = $id('v');
    if (vid) {
      ['timeupdate', 'seeked', 'play', 'loadedmetadata', 'loadeddata'].forEach((ev) => {
        vid.addEventListener(ev, () => updateLiveStage(ev !== 'timeupdate'));
      });
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(() => syncOverlayBoundsToVideo(vid, $id('veOverlay'))).observe(vid);
      }
      window.addEventListener('resize', () => syncOverlayBoundsToVideo(vid, $id('veOverlay')));
    }
    renderActivePanel();
    updateLiveStage(true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.TolaVideoEditor = {
    getState: () => state,
    hasActiveVisualEdits,
    getActiveSummary,
    getSponsorWindows,
    evalSponsorAt,
    compositeFrame,
    renderFollowPosterDataUrl,
    exportEditedVideo,
    refreshUI: () => { updateStatusChrome(); updateLiveStage(true); },
    setStateForTest: (patch) => {
      Object.assign(state, patch);
      applyAndPersist(true);
    }
  };
})();
