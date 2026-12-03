/* ==========================================================================
   Zhida Xu — Zero-Plaintext Private Research Vault Runtime
   Envelope Decryption: PBKDF2-HMAC-SHA256 (600k) -> KEK -> catalog.enc -> DEK -> <slug>.enc
   Zero plaintext metadata in HTML/JS. Session-only key caching (no localStorage secrets).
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
  const MODULE_HTML_CACHE = new Map();

  const $ = (id) => document.getElementById(id);

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('zx-theme', theme); } catch (e) {}
    syncIframeTheme(theme);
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
    $('vault-built').textContent = `AES-256-GCM 已解锁 · ${CATALOG.modules.length} 个加密模块 · ${CATALOG.slots.length} 个功能栏位 · 更新于 ${CATALOG.built_utc || ''}`;

    // Render slot tabs
    const tabsEl = $('slot-tabs');
    const allCount = CATALOG.modules.length;
    const slotBtns = [`<button class="slot-tab ${ACTIVE_SLOT === 'all' ? 'active' : ''}" data-slot="all" type="button">全部栏位 (${allCount})</button>`];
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
      });
    });

    const q = ($('portal-search').value || '').trim().toLowerCase();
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
    $('viewer-status').textContent = '加载中...';
    showScreen('viewer');

    const frame = $('module-frame');
    const loader = $('viewer-loading');
    const t0 = performance.now();

    try {
      let html = MODULE_HTML_CACHE.get(slug);
      if (!html) {
        loader.hidden = false;
        frame.hidden = true;
        const url = `${mod.file}?v=${encodeURIComponent(mod.v || '1')}`;
        const res = await fetch(url, { cache: 'default' });
        if (!res.ok) throw new Error('拉取加密模块失败 (HTTP ' + res.status + ')');
        const buf = await res.arrayBuffer();
        html = await decryptModuleBytes(buf, mod.dek_b64);
        MODULE_HTML_CACHE.set(slug, html);
      }

      // Inject initial theme attribute seamlessly so decrypted HTML matches Vault light/dark mode
      const curTheme = getTheme();
      const themedHtml = html.replace(/<html(\s|>)/i, `<html data-theme="${curTheme}"$1`);
      loader.hidden = true;
      frame.hidden = false;
      frame.srcdoc = themedHtml;
      const ms = Math.round(performance.now() - t0);
      $('viewer-status').textContent = `本地解密完成 (${ms} ms)`;
    } catch (err) {
      loader.hidden = false;
      loader.textContent = '解密打开失败：' + (err && err.message ? err.message : String(err));
      frame.hidden = true;
      $('viewer-status').textContent = '解密失败';
    }
  }

  function closeModule() {
    ACTIVE_MODULE = null;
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
      const slugHash = (window.location.hash || '').replace(/^#/, '');
      if (slugHash && CATALOG.modules.some((m) => m.slug === slugHash)) {
        openModule(slugHash);
      } else {
        const ms = Math.round(performance.now() - t0);
        $('vault-built').textContent += ` · 解锁耗时 ${ms} ms`;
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

  // Wire controls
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
  $('module-frame').addEventListener('load', () => {
    syncIframeTheme(getTheme());
    if (PENDING_CHAPTER) {
      const ch = PENDING_CHAPTER;
      PENDING_CHAPTER = null;
      try {
        $('module-frame').contentWindow.postMessage({ type: 'zx-goto-chapter', chapter: ch }, '*');
      } catch (e) {}
    }
  });
  window.addEventListener('message', (ev) => {
    const msg = ev && ev.data;
    if (msg && msg.type === 'zx-open-module' && msg.slug && CATALOG) {
      openModule(msg.slug, { chapter: msg.chapter || null });
    }
  });

  if (!tryRestoreSession()) {
    showScreen('lock');
  }
})();
