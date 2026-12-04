/* ==========================================================================
   Zhida Xu — Zero-Plaintext Private Research Vault Runtime (Modern UX v2)
   - Envelope Decryption: PBKDF2-HMAC-SHA256 (600k) -> KEK -> catalog.enc -> DEK -> <slug>.enc
   - Headroom.js / Apple Safari scroll-driven auto-hide chrome across Portal & Iframe
   - Runtime Modern Reader Enhancement Layer injected into decrypted modules
     (single-row auto-hiding sub-bar, mobile bottom thumb dock, drawer scrim + swipe-to-close,
      A-/A+ font sizing, 2px reading progress bar, toast feedback, keyboard shortcuts)
   ========================================================================== */
(function () {
  'use strict';

  const SESSION_KEY = 'zx_vault_session_v1';
  const CATALOG_URL = './data/catalog.enc';
  const FLAG_GZIP = 0x01;

  let CATALOG = null;
  let ACTIVE_SLOT = 'all';
  let ACTIVE_MODULE = null;
  let PENDING_CHAPTER = null;
  let FAILED_TRIES = 0;
  let TOAST_TIMER = null;
  let CHROME_HIDDEN = false;
  const MODULE_HTML_CACHE = new Map();

  const $ = (id) => document.getElementById(id);

  /* ---------------- Toast Feedback ---------------- */
  function showToast(msg, durationMs) {
    const el = $('vault-toast');
    if (!el || !msg) return;
    el.textContent = msg;
    el.hidden = false;
    void el.offsetWidth;
    el.classList.add('is-show');
    if (TOAST_TIMER) clearTimeout(TOAST_TIMER);
    TOAST_TIMER = setTimeout(() => {
      el.classList.remove('is-show');
      setTimeout(() => {
        if (!el.classList.contains('is-show')) el.hidden = true;
      }, 220);
    }, durationMs || 2200);
  }

  /* ---------------- Theme Management ---------------- */
  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, silent) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('zx-theme', theme); } catch (e) {}
    syncIframeTheme(theme);
    if (!silent) showToast(theme === 'dark' ? '已切换至深色阅读模式' : '已切换至浅色阅读模式', 1600);
  }

  function toggleTheme() {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  function syncIframeTheme(theme) {
    const frame = $('module-frame');
    if (!frame || !frame.contentDocument) return;
    try {
      frame.contentDocument.documentElement.setAttribute('data-theme', theme);
    } catch (e) {}
  }

  /* ---------------- Viewer Chrome Auto-Hide & Progress ---------------- */
  function syncDockToastOffset() {
    const viewerOpen = !$('viewer-view').hidden;
    const isMobile = window.innerWidth <= 768;
    document.body.classList.toggle('has-viewer-dock', viewerOpen && isMobile && !CHROME_HIDDEN);
  }

  function setViewerChromeHidden(hidden) {
    const shell = $('viewer-view');
    if (!shell) return;
    if (CHROME_HIDDEN === hidden) {
      syncDockToastOffset();
      return;
    }
    CHROME_HIDDEN = hidden;
    shell.classList.toggle('chrome-hidden', hidden);
    syncDockToastOffset();
    const frame = $('module-frame');
    if (frame && frame.contentDocument && frame.contentDocument.documentElement) {
      try {
        frame.contentDocument.documentElement.classList.toggle('zx-chrome-hidden', hidden);
      } catch (e) {}
    }
  }

  function setProgressBar(elId, ratio) {
    const el = $(elId);
    if (!el) return;
    const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
    el.style.transform = `scaleX(${clamped.toFixed(4)})`;
    el.classList.toggle('is-active', clamped > 0.005);
  }

  /* ---------------- Headroom Hysteresis Controller ---------------- */
  function createHeadroomController(onToggle, opts) {
    const topGrace = (opts && opts.topGrace) || 52;
    const downThreshold = (opts && opts.downThreshold) || 14;
    const upThreshold = (opts && opts.upThreshold) || 18;
    let lastY = 0;
    let accum = 0;
    let hidden = false;

    return {
      reset() {
        lastY = 0;
        accum = 0;
        hidden = false;
        onToggle(false);
      },
      update(y, maxScroll) {
        const curY = Math.max(0, y || 0);
        const dy = curY - lastY;
        lastY = curY;

        if (curY <= topGrace) {
          accum = 0;
          if (hidden) {
            hidden = false;
            onToggle(false);
          }
          return;
        }

        // Ignore iOS elastic rubber-band bounce at the very bottom
        if (maxScroll > 0 && curY >= maxScroll - 24 && dy > 0) {
          return;
        }

        if (dy > 0) {
          accum = accum > 0 ? accum + dy : dy;
          if (!hidden && accum >= downThreshold) {
            hidden = true;
            accum = 0;
            onToggle(true);
          }
        } else if (dy < 0) {
          accum = accum < 0 ? accum + dy : dy;
          if (hidden && accum <= -upThreshold) {
            hidden = false;
            accum = 0;
            onToggle(false);
          }
        }
      }
    };
  }

  /* ---------------- Portal Scroll Headroom & Progress ---------------- */
  const portalHeadroom = createHeadroomController((hide) => {
    const hdr = $('portal-header');
    if (hdr) hdr.classList.toggle('is-hidden', hide);
  }, { topGrace: 64, downThreshold: 14, upThreshold: 18 });

  let portalScrollTick = false;
  window.addEventListener('scroll', () => {
    if ($('portal-view').hidden || portalScrollTick) return;
    portalScrollTick = true;
    requestAnimationFrame(() => {
      portalScrollTick = false;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const maxS = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const hdr = $('portal-header');
      if (hdr) hdr.classList.toggle('is-scrolled', y > 8);
      portalHeadroom.update(y, maxS);
      setProgressBar('portal-progress', maxS > 0 ? y / maxS : 0);
    });
  }, { passive: true });

  /* ---------------- Runtime Modern Reader Enhancement Layer (Iframe) ---------------- */
  function enhanceDecryptedIframe(frame) {
    let doc, win;
    try {
      doc = frame.contentDocument;
      win = frame.contentWindow;
      if (!doc || !win || !doc.head || !doc.body) return;
    } catch (e) {
      return;
    }

    // 1. Inject universal modern reader CSS & smooth scroll-hiding behavior
    if (!doc.getElementById('zx-vault-modern-ux')) {
      const style = doc.createElement('style');
      style.id = 'zx-vault-modern-ux';
      style.textContent = `
        :root {
          --zx-vbar-h: calc(48px + env(safe-area-inset-top));
          --zx-ease: cubic-bezier(0.22, 1, 0.36, 1);
        }
        html {
          -webkit-tap-highlight-color: transparent;
          scroll-padding-top: calc(var(--zx-vbar-h) + 56px);
        }
        body {
          padding-top: var(--zx-vbar-h) !important;
          padding-bottom: env(safe-area-inset-bottom);
        }
        /* Smoothly dock sidebar under parent viewer bar on desktop, full height drawer on mobile */
        .reader-layout .sidebar {
          top: var(--zx-vbar-h) !important;
          height: calc(100dvh - var(--zx-vbar-h)) !important;
          transition: transform 0.24s var(--zx-ease), top 0.24s var(--zx-ease), height 0.24s var(--zx-ease) !important;
        }
        html.zx-chrome-hidden .reader-layout .sidebar {
          top: 0 !important;
          height: 100dvh !important;
        }
        /* Modernize Book Reader sub-bar: single-row, translucent, auto-hiding in lockstep */
        .reader-bar {
          position: sticky !important;
          top: var(--zx-vbar-h) !important;
          flex-wrap: nowrap !important;
          height: 44px !important;
          padding: 0 14px !important;
          backdrop-filter: saturate(180%) blur(14px);
          -webkit-backdrop-filter: saturate(180%) blur(14px);
          background: color-mix(in srgb, var(--sidebar-bg, #f6f1e6) 90%, transparent) !important;
          transition: transform 0.24s var(--zx-ease), top 0.24s var(--zx-ease), opacity 0.2s ease !important;
          will-change: transform;
        }
        html.zx-chrome-hidden .reader-bar {
          top: 0 !important;
          transform: translate3d(0, -110%, 0) !important;
          opacity: 0;
          pointer-events: none;
        }
        .reader-bar .rb-left { flex: 1 1 auto; min-width: 0; }
        .reader-bar .rb-right { flex: 0 0 auto; gap: 6px; }
        .reader-bar .rb-crumb { max-width: none !important; flex: 1 1 auto; min-width: 0; }
        .reader-bar .rbtn {
          white-space: nowrap;
          height: 30px;
          padding: 0 9px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease, transform 0.12s ease;
        }
        .reader-bar .rbtn:active { transform: scale(0.96); }
        /* Drawer Scrim Backdrop (Material 3 / Notion standard — sits ABOVE bottom dock!) */
        .zx-drawer-backdrop {
          position: fixed;
          inset: 0;
          z-index: 42;
          background: rgba(15, 20, 28, 0.48);
          backdrop-filter: blur(3px);
          -webkit-backdrop-filter: blur(3px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.22s ease;
        }
        .zx-drawer-backdrop.is-open {
          opacity: 1;
          pointer-events: auto;
        }
        .zx-sb-close {
          display: none;
          appearance: none;
          border: 1px solid var(--rule, #ded5c5);
          background: var(--surface, #fff);
          color: var(--ink, #221f1b);
          width: 30px;
          height: 30px;
          border-radius: 7px;
          font-size: 18px;
          line-height: 1;
          cursor: pointer;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        /* Mobile Thumb-Zone Bottom Frosted Dock (Apple HIG iOS Safari Toolbar standard) */
        .zx-thumb-dock {
          display: none;
        }
        /* Floating Back-to-Top Button */
        .zx-top-fab {
          position: fixed;
          right: 16px;
          bottom: calc(20px + env(safe-area-inset-bottom));
          z-index: 30;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1px solid var(--rule, var(--border, #d8d2c6));
          background: color-mix(in srgb, var(--surface, #ffffff) 92%, transparent);
          color: var(--ink, #17191c);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.14);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transform: translateY(10px) scale(0.92);
          pointer-events: none;
          transition: opacity 0.2s ease, transform 0.24s var(--zx-ease);
        }
        .zx-top-fab.is-visible {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: auto;
        }
        .zx-top-fab:active { transform: scale(0.94); }
        /* Mobile Book Reader Optimization */
        @media (max-width: 920px) {
          .reader-layout .sidebar {
            top: 0 !important;
            height: 100dvh !important;
            width: min(84vw, 320px) !important;
            padding-top: var(--zx-vbar-h) !important;
            z-index: 50 !important;
          }
          .zx-sb-close { display: inline-flex; }
          .sb-head {
            display: flex;
            flex-direction: column;
            gap: 2px;
          }
          .zx-sb-head-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
          }
        }
        @media (max-width: 768px) {
          .reader-bar #prevBtn,
          .reader-bar #nextBtn,
          .reader-bar #markReadBtn,
          .reader-bar #printBtn {
            display: none !important;
          }
          .content-scroll {
            padding-bottom: calc(68px + env(safe-area-inset-bottom)) !important;
          }
          .zx-thumb-dock {
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 32;
            height: calc(48px + env(safe-area-inset-bottom));
            padding: 0 10px env(safe-area-inset-bottom);
            border-top: 1px solid var(--rule, #ded5c5);
            background: color-mix(in srgb, var(--sidebar-bg, var(--surface, #ffffff)) 94%, transparent);
            backdrop-filter: saturate(180%) blur(16px);
            -webkit-backdrop-filter: saturate(180%) blur(16px);
            box-shadow: 0 -4px 18px rgba(0, 0, 0, 0.08);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 4px;
            font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
            transform: translate3d(0, 0, 0);
            transition: transform 0.24s var(--zx-ease), opacity 0.2s ease;
            will-change: transform;
          }
          html.zx-chrome-hidden .zx-thumb-dock {
            transform: translate3d(0, 106%, 0);
            opacity: 0;
            pointer-events: none;
          }
          .zx-dock-btn {
            appearance: none;
            border: none;
            background: transparent;
            color: var(--ink, #221f1b);
            height: 36px;
            padding: 0 8px;
            border-radius: 9px;
            font-size: 12.2px;
            font-weight: 600;
            font-family: inherit;
            display: inline-flex;
            align-items: center;
            gap: 3px;
            cursor: pointer;
            white-space: nowrap;
          }
          .zx-dock-btn.is-done {
            color: var(--green, #256445);
            background: var(--green-soft, rgba(37, 100, 69, 0.12));
          }
          .zx-dock-btn:active { background: var(--paper-deep, rgba(128,128,128,0.14)); }
          .zx-dock-btn:disabled { opacity: 0.35; }
          .zx-dock-font {
            display: inline-flex;
            align-items: center;
            gap: 2px;
            background: var(--paper-deep, rgba(128,128,128,0.1));
            border-radius: 8px;
            padding: 2px;
          }
          .zx-dock-font button {
            appearance: none;
            border: none;
            background: transparent;
            color: var(--ink-soft, var(--ink, #221f1b));
            width: 30px;
            height: 28px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
          }
          .zx-dock-font button:active { background: var(--surface, #fff); }
          .zx-top-fab {
            bottom: calc(66px + env(safe-area-inset-bottom));
          }
          html.zx-chrome-hidden .zx-top-fab {
            bottom: calc(18px + env(safe-area-inset-bottom));
          }
        }
        /* Smooth non-wrapping pill bars in methods handbook & boards on mobile */
        @media (max-width: 680px) {
          .tabs, .pi-filters {
            flex-wrap: nowrap !important;
            overflow-x: auto !important;
            scrollbar-width: none;
            -webkit-overflow-scrolling: touch;
            padding-bottom: 2px;
          }
          .tabs::-webkit-scrollbar, .pi-filters::-webkit-scrollbar { display: none; }
          .tabs > *, .pi-filters > * { flex-shrink: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
        }
      `;
      doc.head.appendChild(style);
    }

    // 2. Book Reader specific enhancements (drawer backdrop + swipe-to-close + thumb dock + A-/A+)
    const sidebar = doc.getElementById('sidebar');
    if (sidebar && !doc.getElementById('zx-drawer-backdrop')) {
      const backdrop = doc.createElement('div');
      backdrop.id = 'zx-drawer-backdrop';
      backdrop.className = 'zx-drawer-backdrop';
      doc.body.appendChild(backdrop);

      const closeSidebar = () => {
        sidebar.classList.remove('open');
        backdrop.classList.remove('is-open');
        doc.body.style.overflow = '';
      };
      const syncSidebarState = () => {
        const isOpen = sidebar.classList.contains('open');
        backdrop.classList.toggle('is-open', isOpen);
        doc.body.style.overflow = isOpen ? 'hidden' : '';
        if (isOpen) {
          setViewerChromeHidden(false);
          const toast = $('vault-toast');
          if (toast) { toast.classList.remove('is-show'); toast.hidden = true; }
        }
      };

      const obs = new MutationObserver(syncSidebarState);
      obs.observe(sidebar, { attributes: true, attributeFilter: ['class'] });
      backdrop.addEventListener('click', closeSidebar);

      // Add explicit close button inside sidebar header
      const sbHead = sidebar.querySelector('.sb-head');
      const sbKicker = sbHead && sbHead.querySelector('.sb-kicker');
      if (sbHead && sbKicker && !sbHead.querySelector('.zx-sb-close')) {
        const row = doc.createElement('div');
        row.className = 'zx-sb-head-row';
        sbKicker.parentNode.insertBefore(row, sbKicker);
        row.appendChild(sbKicker);
        const closeBtn = doc.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'zx-sb-close';
        closeBtn.setAttribute('aria-label', '关闭目录');
        closeBtn.innerHTML = '&times;';
        closeBtn.addEventListener('click', closeSidebar);
        row.appendChild(closeBtn);
      }

      // Touch swipe-left-to-close on sidebar drawer (iOS / Android native feel)
      let sx = 0, sy = 0;
      sidebar.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 1) {
          sx = e.touches[0].clientX;
          sy = e.touches[0].clientY;
        }
      }, { passive: true });
      sidebar.addEventListener('touchend', (e) => {
        if (!sidebar.classList.contains('open') || !e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = Math.abs(e.changedTouches[0].clientY - sy);
        if (dx < -55 && dy < 70) closeSidebar();
      }, { passive: true });

      // Persistent reader typography scale (A- / A+)
      const FONT_KEY = 'zx_reader_font_px';
      const applyFontSize = (px) => {
        const clamped = Math.max(14, Math.min(20, px));
        try { localStorage.setItem(FONT_KEY, String(clamped)); } catch (e) {}
        let fStyle = doc.getElementById('zx-reader-font-style');
        if (!fStyle) {
          fStyle = doc.createElement('style');
          fStyle.id = 'zx-reader-font-style';
          doc.head.appendChild(fStyle);
        }
        fStyle.textContent = `.book-sheet { font-size: ${clamped}px !important; }`;
        return clamped;
      };
      let curFont = 16;
      try {
        const savedPx = parseInt(localStorage.getItem(FONT_KEY) || '', 10);
        if (savedPx >= 14 && savedPx <= 20) curFont = applyFontSize(savedPx);
      } catch (e) {}

      // Mobile Bottom Floating Thumb Dock (Prev · A-/A+ · Mark Read · Next)
      const prevOrig = doc.getElementById('prevBtn');
      const nextOrig = doc.getElementById('nextBtn');
      const markOrig = doc.getElementById('markReadBtn');
      const menuOrig = doc.getElementById('menuBtn');
      if (prevOrig && nextOrig && menuOrig && !doc.getElementById('zx-thumb-dock')) {
        const dock = doc.createElement('nav');
        dock.id = 'zx-thumb-dock';
        dock.className = 'zx-thumb-dock';
        dock.setAttribute('aria-label', '章节快捷导航');
        dock.innerHTML = `
          <button type="button" class="zx-dock-btn" data-act="prev" aria-label="上一章">‹ 上章</button>
          <div class="zx-dock-font" aria-label="字号调整">
            <button type="button" data-act="fdown" aria-label="缩小字号">A-</button>
            <button type="button" data-act="fup" aria-label="放大字号">A+</button>
          </div>
          <button type="button" class="zx-dock-btn" data-act="mark" aria-label="标记本章已读">○ 已读</button>
          <button type="button" class="zx-dock-btn" data-act="next" aria-label="下一章">下章 ›</button>
        `;
        doc.body.appendChild(dock);

        const dPrev = dock.querySelector('[data-act="prev"]');
        const dNext = dock.querySelector('[data-act="next"]');
        const dMark = dock.querySelector('[data-act="mark"]');
        const syncNavState = () => {
          dPrev.disabled = !!prevOrig.disabled;
          dNext.disabled = !!nextOrig.disabled;
          if (markOrig) {
            const hidden = markOrig.style.display === 'none';
            dMark.style.visibility = hidden ? 'hidden' : '';
            const isDone = markOrig.classList.contains('done-on');
            dMark.classList.toggle('is-done', isDone);
            dMark.textContent = isDone ? '✓ 已读' : '○ 已读';
          }
        };
        syncNavState();
        const navObs = new MutationObserver(syncNavState);
        navObs.observe(prevOrig, { attributes: true, attributeFilter: ['disabled'] });
        navObs.observe(nextOrig, { attributes: true, attributeFilter: ['disabled'] });
        if (markOrig) {
          navObs.observe(markOrig, { attributes: true, childList: true, subtree: true, characterData: true });
        }

        dock.addEventListener('click', (ev) => {
          const btn = ev.target.closest('button[data-act]');
          if (!btn) return;
          const act = btn.dataset.act;
          if (act === 'prev') { prevOrig.click(); setViewerChromeHidden(false); }
          else if (act === 'next') { nextOrig.click(); setViewerChromeHidden(false); }
          else if (act === 'mark' && markOrig) {
            markOrig.click();
            setTimeout(() => {
              syncNavState();
              showToast(markOrig.classList.contains('done-on') ? '已标记本章为已读' : '已取消本章已读标记', 1400);
            }, 20);
          }
          else if (act === 'fdown') { curFont = applyFontSize(curFont - 1); showToast(`阅读字号 ${curFont}px`, 1200); }
          else if (act === 'fup') { curFont = applyFontSize(curFont + 1); showToast(`阅读字号 ${curFont}px`, 1200); }
        });
      }

      // Desktop Keyboard shortcuts inside book reader
      doc.addEventListener('keydown', (ev) => {
        const tag = (ev.target && ev.target.tagName) || '';
        const typing = tag === 'INPUT' || tag === 'TEXTAREA' || (ev.target && ev.target.isContentEditable);
        if (ev.key === 'Escape') {
          if (sidebar.classList.contains('open')) closeSidebar();
          return;
        }
        if (typing || ev.metaKey || ev.ctrlKey || ev.altKey) return;
        if (ev.key === 'ArrowLeft' && prevOrig && !prevOrig.disabled) prevOrig.click();
        else if (ev.key === 'ArrowRight' && nextOrig && !nextOrig.disabled) nextOrig.click();
        else if (ev.key === '/') {
          const s = doc.getElementById('bookSearch');
          if (s) {
            ev.preventDefault();
            sidebar.classList.add('open');
            setTimeout(() => s.focus(), 60);
          }
        }
      });
    }

    // 3. Universal Back-to-Top Floating Button inside iframe
    let topFab = doc.getElementById('zx-top-fab');
    if (!topFab) {
      topFab = doc.createElement('button');
      topFab.id = 'zx-top-fab';
      topFab.type = 'button';
      topFab.className = 'zx-top-fab';
      topFab.setAttribute('aria-label', '回到顶部');
      topFab.title = '回到顶部';
      topFab.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';
      doc.body.appendChild(topFab);
    }

    // 4. Unified Scroll-Driven Headroom + Progress Tracker for ANY module scroll target
    const frameHeadroom = createHeadroomController((hide) => {
      // Never hide chrome while book drawer is open
      if (sidebar && sidebar.classList.contains('open')) {
        setViewerChromeHidden(false);
        return;
      }
      setViewerChromeHidden(hide);
    }, { topGrace: 52, downThreshold: 14, upThreshold: 18 });

    let activeScroller = win;
    let rafQueued = false;

    const readScrollMetrics = (target) => {
      if (!target || target === win || target === doc || target === doc.documentElement || target === doc.body) {
        const y = win.scrollY || doc.documentElement.scrollTop || doc.body.scrollTop || 0;
        const maxS = Math.max(0, doc.documentElement.scrollHeight - win.innerHeight);
        return { y, maxS, scroller: win };
      }
      const y = target.scrollTop || 0;
      const maxS = Math.max(0, target.scrollHeight - target.clientHeight);
      return { y, maxS, scroller: target };
    };

    const onAnyScroll = (ev) => {
      const target = ev && ev.target;
      // Ignore sidebar internal TOC scroll so browsing TOC never hides header!
      if (sidebar && target && (target === sidebar || (target.nodeType === 1 && sidebar.contains(target)))) {
        return;
      }
      if (rafQueued) return;
      rafQueued = true;
      win.requestAnimationFrame(() => {
        rafQueued = false;
        const m = readScrollMetrics(target);
        activeScroller = m.scroller;
        frameHeadroom.update(m.y, m.maxS);
        setProgressBar('viewer-progress', m.maxS > 0 ? m.y / m.maxS : 0);
        if (topFab) {
          topFab.classList.toggle('is-visible', m.y > 460 && !CHROME_HIDDEN);
        }
      });
    };

    win.addEventListener('scroll', onAnyScroll, { passive: true });
    doc.addEventListener('scroll', onAnyScroll, { passive: true, capture: true });

    topFab.addEventListener('click', () => {
      setViewerChromeHidden(false);
      if (activeScroller === win) {
        win.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (activeScroller && typeof activeScroller.scrollTo === 'function') {
        activeScroller.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    // Reset chrome & progress cleanly on initial load
    frameHeadroom.reset();
    setViewerChromeHidden(false);
    syncDockToastOffset();
    setProgressBar('viewer-progress', 0);
  }

  /* ---------------- Crypto Helpers ---------------- */
  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function formatBytes(n) {
    if (!Number.isFinite(n)) return '';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  async function gunzipToString(bytes) {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('当前浏览器不支持原生 DecompressionStream，请升级至 Chrome / Safari / Edge / Firefox 最新版。');
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).text();
  }

  async function deriveKek(password, salt, iterations) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Web Crypto API 不可用，请通过 HTTPS 访问本页面。');
    }
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );
    return await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt, iterations: iterations, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
  }

  async function decryptCatalogBytes(buf, password) {
    const bytes = new Uint8Array(buf);
    if (bytes.length < 54) throw new Error('密文目录文件损坏或格式无效。');
    const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    if (magic !== 'ZXC1') throw new Error('不支持的目录加密版本：' + magic);

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const iterations = view.getUint32(4, false);
    const salt = bytes.slice(8, 24);
    const iv = bytes.slice(24, 36);
    const flags = bytes[36];
    const header = bytes.slice(0, 37);
    const ciphertext = bytes.slice(37);

    const kek = await deriveKek(password, salt, iterations);
    let plainBuf;
    try {
      plainBuf = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv, additionalData: header },
        kek,
        ciphertext
      );
    } catch (e) {
      throw new Error('BAD_PASSWORD');
    }

    const plainBytes = new Uint8Array(plainBuf);
    const jsonText = (flags & FLAG_GZIP)
      ? await gunzipToString(plainBytes)
      : new TextDecoder().decode(plainBytes);
    return JSON.parse(jsonText);
  }

  async function decryptModuleBytes(buf, dekB64) {
    const bytes = new Uint8Array(buf);
    if (bytes.length < 34) throw new Error('模块密文损坏。');
    const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    if (magic !== 'ZXM1') throw new Error('不支持的模块加密版本：' + magic);

    const iv = bytes.slice(4, 16);
    const flags = bytes[16];
    const header = bytes.slice(0, 17);
    const ciphertext = bytes.slice(17);

    const rawDek = b64ToBytes(dekB64);
    const aesKey = await crypto.subtle.importKey(
      'raw',
      rawDek,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv, additionalData: header },
      aesKey,
      ciphertext
    );
    const plainBytes = new Uint8Array(plainBuf);
    return (flags & FLAG_GZIP)
      ? await gunzipToString(plainBytes)
      : new TextDecoder().decode(plainBytes);
  }

  function showError(msg) {
    const el = $('lock-error');
    el.textContent = msg;
    el.hidden = false;
    const card = $('lock-card');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }

  function clearError() {
    $('lock-error').hidden = true;
  }

  function showScreen(name) {
    $('lock-view').hidden = name !== 'lock';
    $('portal-view').hidden = name !== 'portal';
    $('viewer-view').hidden = name !== 'viewer';
    if (name === 'portal') {
      portalHeadroom.reset();
      setProgressBar('portal-progress', 0);
    }
    if (name === 'viewer') {
      setViewerChromeHidden(false);
      syncDockToastOffset();
      setProgressBar('viewer-progress', 0);
    } else {
      document.body.classList.remove('has-viewer-dock');
    }
  }

  function lockVault() {
    CATALOG = null;
    ACTIVE_MODULE = null;
    MODULE_HTML_CACHE.clear();
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
    const frame = $('module-frame');
    if (frame) frame.srcdoc = '';
    $('vault-pwd').value = '';
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    clearError();
    showScreen('lock');
    showToast('已清除会话密钥并锁定', 1800);
    $('vault-pwd').focus();
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderPortal() {
    if (!CATALOG) return;
    $('vault-title').textContent = CATALOG.vault_title || 'Private Research Vault';
    $('vault-subtitle').textContent = CATALOG.vault_subtitle || '';
    $('vault-built').textContent = `AES-256-GCM 已解锁 · ${CATALOG.modules.length} 个加密模块 · 更新于 ${CATALOG.built_utc || ''}`;

    const tabsEl = $('slot-tabs');
    const allCount = CATALOG.modules.length;
    const slotBtns = [`<button class="slot-tab ${ACTIVE_SLOT === 'all' ? 'active' : ''}" data-slot="all" type="button">全部 (${allCount})</button>`];
    CATALOG.slots.forEach((sl) => {
      const cnt = CATALOG.modules.filter((m) => m.slot === sl.id).length;
      slotBtns.push(
        `<button class="slot-tab ${ACTIVE_SLOT === sl.id ? 'active' : ''}" data-slot="${esc(sl.id)}" type="button">${esc(sl.code)} · ${esc(sl.title)} (${cnt})</button>`
      );
    });
    tabsEl.innerHTML = slotBtns.join('');
    tabsEl.querySelectorAll('.slot-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        ACTIVE_SLOT = btn.dataset.slot;
        renderPortal();
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
    });

    const searchInp = $('portal-search');
    const q = (searchInp.value || '').trim().toLowerCase();
    const clearBtn = $('portal-search-clear');
    if (clearBtn) clearBtn.hidden = !q;

    const container = $('slots-container');
    const visibleSlots = CATALOG.slots.filter((sl) => ACTIVE_SLOT === 'all' || sl.id === ACTIVE_SLOT);

    container.innerHTML = visibleSlots.map((sl) => {
      const mods = CATALOG.modules.filter((m) => {
        if (m.slot !== sl.id) return false;
        if (!q) return true;
        const hay = `${m.title} ${m.summary} ${(m.tags || []).join(' ')} ${m.slug} ${m.badge}`.toLowerCase();
        return hay.includes(q);
      });

      const bodyHtml = mods.length
        ? `<div class="mod-grid">${mods.map((m) => `
            <article class="mod-card">
              <div class="mod-card-top">
                <span class="mod-badge">${esc(m.badge || 'Encrypted HTML')}</span>
                <span class="mod-date">${esc(m.updated || '')}</span>
              </div>
              <h3 class="mod-title">${esc(m.title)}</h3>
              <p class="mod-summary">${esc(m.summary)}</p>
              <div class="mod-tags">${(m.tags || []).map((t) => `<span class="mod-tag">${esc(t)}</span>`).join('')}</div>
              <div class="mod-foot">
                <span class="mod-size">密文 ${formatBytes(m.enc_bytes)} &middot; 明文 ${formatBytes(m.plain_bytes)}</span>
                <button class="primary-btn" style="padding:7px 13px;font-size:12px" data-open-slug="${esc(m.slug)}" type="button">解密打开 &rarr;</button>
              </div>
            </article>
          `).join('')}</div>`
        : `<div class="slot-empty">
            <span>${esc(q ? '当前检索词在该栏位暂无匹配模块。' : (sl.placeholder || '预留扩展栏位'))}</span>
            <code>vault_tools/vault_sources.json &rarr; slot: "${esc(sl.id)}"</code>
          </div>`;

      return `<section class="slot-sec">
        <div class="slot-head">
          <div class="slot-head-left">
            <span class="slot-code">${esc(sl.code)}</span>
            <h2 class="slot-title">${esc(sl.title)}</h2>
          </div>
          <span class="slot-sub">${esc(sl.subtitle || '')}</span>
        </div>
        ${bodyHtml}
      </section>`;
    }).join('');

    container.querySelectorAll('[data-open-slug]').forEach((btn) => {
      btn.addEventListener('click', () => openModule(btn.dataset.openSlug));
    });
  }

  async function openModule(slug, opts) {
    if (!CATALOG) return;
    const mod = CATALOG.modules.find((m) => m.slug === slug);
    if (!mod) return;
    ACTIVE_MODULE = mod;
    PENDING_CHAPTER = (opts && opts.chapter) ? opts.chapter : null;
    if (window.location.hash !== '#' + slug) {
      history.replaceState(null, '', '#' + slug);
    }

    $('viewer-title').textContent = mod.title;
    $('viewer-badge').textContent = mod.badge || 'Encrypted';
    $('viewer-status').textContent = '';
    showScreen('viewer');

    const frame = $('module-frame');
    const loader = $('viewer-loading');
    const loaderText = $('viewer-loading-text');
    const t0 = performance.now();

    try {
      let html = MODULE_HTML_CACHE.get(slug);
      let fromCache = !!html;
      if (!html) {
        loaderText.textContent = '正在按需拉取密文并在浏览器本地解密…';
        loader.hidden = false;
        frame.hidden = true;
        const url = `${mod.file}?v=${encodeURIComponent(mod.v || '1')}`;
        const res = await fetch(url, { cache: 'default' });
        if (!res.ok) throw new Error('拉取加密模块失败 (HTTP ' + res.status + ')');
        const buf = await res.arrayBuffer();
        html = await decryptModuleBytes(buf, mod.dek_b64);
        MODULE_HTML_CACHE.set(slug, html);
      }

      const curTheme = getTheme();
      const themedHtml = html.replace(/<html(\s|>)/i, `<html data-theme="${curTheme}"$1`);
      loader.hidden = true;
      frame.hidden = false;
      frame.srcdoc = themedHtml;
      const ms = Math.round(performance.now() - t0);
      $('viewer-status').textContent = fromCache ? '缓存秒开' : `已解密 (${ms} ms)`;
      if (!fromCache) showToast(`本地解密完成 · ${ms} ms`, 1800);
    } catch (err) {
      loader.hidden = false;
      loaderText.textContent = '解密打开失败：' + (err && err.message ? err.message : String(err));
      frame.hidden = true;
      $('viewer-status').textContent = '解密失败';
    }
  }

  function closeModule() {
    ACTIVE_MODULE = null;
    setViewerChromeHidden(false);
    $('module-frame').srcdoc = '';
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    showScreen('portal');
  }

  async function handleUnlock(ev) {
    ev.preventDefault();
    clearError();
    const pwd = $('vault-pwd').value;
    if (!pwd) return;

    const btn = $('unlock-btn');
    const btnTxt = $('unlock-btn-text');
    btn.disabled = true;
    btnTxt.textContent = '正在派生密钥并解密...';

    try {
      const t0 = performance.now();
      const res = await fetch(`${CATALOG_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('无法加载加密目录 (HTTP ' + res.status + ')');
      const buf = await res.arrayBuffer();
      const cat = await decryptCatalogBytes(buf, pwd);

      FAILED_TRIES = 0;
      CATALOG = cat;
      $('vault-pwd').value = '';

      if ($('remember-tab').checked) {
        try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(cat)); } catch (e) {}
      }

      renderPortal();
      showScreen('portal');
      const ms = Math.round(performance.now() - t0);
      const slugHash = (window.location.hash || '').replace(/^#/, '');
      if (slugHash && CATALOG.modules.some((m) => m.slug === slugHash)) {
        openModule(slugHash);
      } else {
        showToast(`私人库已解锁 · ${ms} ms`, 2000);
      }
    } catch (err) {
      if (err && err.message === 'BAD_PASSWORD') {
        FAILED_TRIES += 1;
        const delayMs = Math.min(3000, FAILED_TRIES * 500);
        await new Promise((r) => setTimeout(r, delayMs));
        showError('访问密码不正确，或密文完整性校验未通过。请重试。');
      } else {
        showError(err && err.message ? err.message : '解锁异常，请检查网络或浏览器兼容性。');
      }
      $('vault-pwd').select();
    } finally {
      btn.disabled = false;
      btnTxt.textContent = '本地解密进入';
    }
  }

  function tryRestoreSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return false;
      const cat = JSON.parse(raw);
      if (!cat || !Array.isArray(cat.modules) || !Array.isArray(cat.slots)) return false;
      CATALOG = cat;
      renderPortal();
      showScreen('portal');
      const slugHash = (window.location.hash || '').replace(/^#/, '');
      if (slugHash && CATALOG.modules.some((m) => m.slug === slugHash)) {
        openModule(slugHash);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------------- Wire Controls & Keyboard Shortcuts ---------------- */
  $('unlock-form').addEventListener('submit', handleUnlock);
  $('toggle-pwd').addEventListener('click', () => {
    const inp = $('vault-pwd');
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    $('toggle-pwd').textContent = show ? '隐藏' : '显示';
  });
  $('lock-theme-btn').addEventListener('click', toggleTheme);
  $('portal-theme-btn').addEventListener('click', toggleTheme);
  $('viewer-theme-btn').addEventListener('click', toggleTheme);
  $('lock-now-btn').addEventListener('click', lockVault);
  $('viewer-lock-btn').addEventListener('click', lockVault);
  $('viewer-back-btn').addEventListener('click', closeModule);
  $('portal-search').addEventListener('input', renderPortal);
  if ($('portal-search-clear')) {
    $('portal-search-clear').addEventListener('click', () => {
      $('portal-search').value = '';
      renderPortal();
      $('portal-search').focus();
    });
  }

  document.addEventListener('keydown', (ev) => {
    const tag = (ev.target && ev.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA';
    if (!$('portal-view').hidden && ev.key === '/' && !typing && !ev.metaKey && !ev.ctrlKey) {
      ev.preventDefault();
      $('portal-search').focus();
    } else if (!$('portal-view').hidden && ev.key === 'Escape' && document.activeElement === $('portal-search')) {
      $('portal-search').value = '';
      renderPortal();
      $('portal-search').blur();
    }
  });

  $('module-frame').addEventListener('load', () => {
    const frame = $('module-frame');
    syncIframeTheme(getTheme());
    enhanceDecryptedIframe(frame);
    if (PENDING_CHAPTER) {
      const ch = PENDING_CHAPTER;
      PENDING_CHAPTER = null;
      try {
        frame.contentWindow.postMessage({ type: 'zx-goto-chapter', chapter: ch }, '*');
      } catch (e) {}
    }
  });

  window.addEventListener('message', (ev) => {
    const msg = ev && ev.data;
    if (!msg) return;
    if (msg.type === 'zx-open-module' && msg.slug && CATALOG) {
      openModule(msg.slug, { chapter: msg.chapter || null });
    } else if (msg.type === 'zx-scroll-state') {
      if (typeof msg.hidden === 'boolean') setViewerChromeHidden(msg.hidden);
      if (typeof msg.progress === 'number') setProgressBar('viewer-progress', msg.progress);
    }
  });

  if (!tryRestoreSession()) {
    showScreen('lock');
  }
})();
