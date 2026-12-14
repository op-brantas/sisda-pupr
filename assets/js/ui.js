/**
 * ============================================================================
 * SISDA PUPR — UI MODULE
 * Splash screen, tab switch, HUD, detail drawer, 360 viewer, toast, filters,
 * search, stats minimize, label toggles.
 * Bergantung pada: config.js, state.js, map.js
 * ============================================================================
 */

window.SISDA_UI = (function () {
  'use strict';

  const cfg = window.SISDA_CONFIG;
  const S = window.SISDA_STATE.state;
  const save = window.SISDA_STATE.save;

  // ═════════════════════════════════════════════════════════
  // TOAST
  // ═════════════════════════════════════════════════════════

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'pointer-events-auto ios-glass-strong rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-900 shadow-lg';
    el.style.cssText = 'opacity:0;transform:translateY(10px);transition:all 0.3s cubic-bezier(0.22,1,0.36,1);max-width:min(420px,92vw);text-align:center;';
    el.textContent = message;
    container.appendChild(el);
    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      setTimeout(() => el.remove(), 320);
    }, cfg.TOAST_TIMEOUT);
  }

  // ═════════════════════════════════════════════════════════
  // SPLASH SCREEN
  // ═════════════════════════════════════════════════════════

  let splashDismissed = false;

  function initSplash() {
    try {
      const canvas = document.getElementById('earth-canvas');
      const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
      if (!canvas || !ctx) { dismissSplash(); return; }

      function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      resize();
      window.addEventListener('resize', resize);

      const stars = Array.from({ length: 140 }, () => ({
        x: Math.random(), y: Math.random(),
        r: Math.random() * 1.5 + 0.3,
        alpha: Math.random() * 0.8 + 0.2
      }));

      let rotation = 0;
      let progress = 0;
      const statusEl = document.getElementById('splash-status');
      const percentEl = document.getElementById('splash-percent');
      const barEl = document.getElementById('splash-bar');

      const milestones = [
        { p: 20, text: 'MENGHUBUNGKAN SATELIT SPASIAL PUPR...' },
        { p: 50, text: 'MEMUAT KORIDOR JAWA TIMUR • BANYUWANGI...' },
        { p: 80, text: 'SINKRONISASI NODE D.I. BARU & POROLINGGO...' },
        { p: 96, text: 'MEMBUKA ANTARMUKA PENGAWASAN SDA...' }
      ];

      function draw() {
        if (splashDismissed) return;
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        stars.forEach(s => {
          ctx.fillStyle = `rgba(226, 232, 240, ${s.alpha})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        });

        const zoomFactor = 1 + Math.pow(progress / 100, 2.2) * 2.1;
        const baseRadius = Math.min(w, h) * 0.23 * zoomFactor;
        const cx = w / 2;
        const cy = h / 2;

        const globeGrad = ctx.createRadialGradient(
          cx - baseRadius * 0.3, cy - baseRadius * 0.3, baseRadius * 0.1,
          cx, cy, baseRadius
        );
        globeGrad.addColorStop(0, '#1D4ED8');
        globeGrad.addColorStop(0.55, '#0F172A');
        globeGrad.addColorStop(1, '#020617');
        ctx.fillStyle = globeGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
        ctx.clip();

        ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 12; i++) {
          const angle = rotation + (i * Math.PI) / 6;
          const rx = Math.abs(Math.cos(angle)) * baseRadius;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, baseRadius, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let j = -3; j <= 3; j++) {
          const yOffset = (j / 4) * baseRadius;
          const latR = Math.sqrt(Math.max(0, baseRadius * baseRadius - yOffset * yOffset));
          ctx.beginPath();
          ctx.ellipse(cx, cy + yOffset, latR, latR * 0.22, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        const beaconX = cx + Math.sin(rotation * 0.6) * (baseRadius * 0.18);
        const beaconY = cy + baseRadius * 0.14;
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(beaconX, beaconY, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        rotation += 0.015;
        progress = Math.min(100, progress + 1.8);
        if (barEl) barEl.style.width = `${progress}%`;
        if (percentEl) percentEl.textContent = `${Math.floor(progress)}%`;

        const currentM = milestones.filter(m => progress >= m.p).pop();
        if (currentM && statusEl) statusEl.textContent = currentM.text;

        if (progress >= 100) setTimeout(dismissSplash, 180);
        else requestAnimationFrame(draw);
      }

      requestAnimationFrame(draw);
    } catch (err) {
      dismissSplash();
    }
  }

  function dismissSplash() {
    if (splashDismissed) return;
    splashDismissed = true;
    const splash = document.getElementById('earth-splash');
    if (splash) {
      splash.classList.add('splash-exit');
      setTimeout(() => {
        splash.style.display = 'none';
        const m = window.SISDA_MAP.getMap();
        if (m) {
          m.invalidateSize();
          window.SISDA_MAP.renderBezierConnections();
        }
      }, 900);
    }
  }

  // ═════════════════════════════════════════════════════════
  // TAB SWITCHING
  // ═════════════════════════════════════════════════════════

  function switchTab(tabName) {
    S.activeTab = tabName;

    document.querySelectorAll('.nav-tab').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.getElementById(`tab-${tabName}`);
    if (activeBtn) activeBtn.classList.add('active');

    document.querySelectorAll('.mob-nav-tab').forEach(btn => btn.classList.remove('active'));
    const activeMobBtn = document.getElementById(`mob-tab-${tabName}`);
    if (activeMobBtn) activeMobBtn.classList.add('active');

    ['view-data', 'view-input', 'view-admin'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.classList.remove('panel-visible'); el.classList.add('panel-hidden'); }
    });

    const hud = document.getElementById('overview-hud');
    if (tabName === 'overview') {
      if (hud) {
        hud.style.opacity = '1';
        hud.style.pointerEvents = 'none';
      }
    } else {
      if (hud) hud.style.opacity = '0.08';
      closeDetailDrawer();
      const targetView = document.getElementById(`view-${tabName}`);
      if (targetView) {
        targetView.classList.remove('panel-hidden');
        targetView.classList.add('panel-visible');
      }
      // Trigger render callbacks
      if (tabName === 'data' && window.SISDA_ADMIN) window.SISDA_ADMIN.renderDataTable();
      if (tabName === 'input' && window.SISDA_FORMS) window.SISDA_FORMS.updateInputRoleUI();
      if (tabName === 'admin' && window.SISDA_ADMIN) window.SISDA_ADMIN.renderAdminView();
    }
  }

  // ═════════════════════════════════════════════════════════
  // STATS MINIMIZE / HUD VISIBILITY
  // ═════════════════════════════════════════════════════════

  function toggleStatsMinimize(minimize) {
    S.statsMinimized = minimize;
    const miniPill = document.getElementById('stats-minimized-pill');
    const expandedBody = document.getElementById('stats-expanded-body');
    if (!miniPill || !expandedBody) return;
    if (minimize) {
      expandedBody.classList.add('hidden');
      miniPill.classList.remove('hidden');
    } else {
      miniPill.classList.add('hidden');
      expandedBody.classList.remove('hidden');
    }
  }

    function toggleHudVisibility() {
    S.hudVisible = !S.hudVisible;
    const hud = document.getElementById('overview-hud');
    const eyeIcon = document.getElementById('hud-eye-icon');
    
    // Cek jika layar HP
    const isMobile = window.innerWidth < 768;

    if (S.hudVisible) {
      if (hud) {
        hud.style.opacity = '1';
        hud.classList.remove('pointer-events-none');
        if (isMobile) hud.style.display = 'block'; // Paksa tampil di HP
      }
      if (eyeIcon) eyeIcon.setAttribute('data-lucide', 'eye');
    } else {
      if (hud) {
        hud.style.opacity = '0';
        hud.classList.add('pointer-events-none');
        if (isMobile) hud.style.display = 'none'; // Sembunyikan total di HP
      }
      if (eyeIcon) eyeIcon.setAttribute('data-lucide', 'eye-off');
    }
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  // ═════════════════════════════════════════════════════════
  // SEARCH & FILTERS
  // ═════════════════════════════════════════════════════════

  function applyMapFilters() {
    const diFilter = document.getElementById('filter-di')?.value || 'ALL';
    const condFilter = document.getElementById('filter-kondisi')?.value || 'ALL';
    const query = (document.getElementById('global-search')?.value || '').toLowerCase().trim();

    S.filteredAssets = S.assets.filter(item => {
      const matchDi = diFilter === 'ALL' || item.di === diFilter;
      const matchCond = condFilter === 'ALL' || window.SISDA_STATE.getConditionSeverity(item) === condFilter;
      const matchQuery = !query ||
        item.nomenklatur.toLowerCase().includes(query) ||
        item.petugas.toLowerCase().includes(query) ||
        item.saluran.toLowerCase().includes(query) ||
        item.korsda.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query);
      return matchDi && matchCond && matchQuery;
    });

    window.SISDA_MAP.renderMarkers();
  }

  function handleSearchFilter(val) {
    const clearBtn = document.getElementById('clear-search-btn');
    if (clearBtn) {
      if (val.trim().length > 0) clearBtn.classList.remove('hidden');
      else clearBtn.classList.add('hidden');
    }
    applyMapFilters();
  }

  function clearSearch() {
    const input = document.getElementById('global-search');
    if (input) input.value = '';
    const clearBtn = document.getElementById('clear-search-btn');
    if (clearBtn) clearBtn.classList.add('hidden');
    applyMapFilters();
  }

  function filterByKorsda(korsdaName) {
    const input = document.getElementById('global-search');
    if (!input) return;
    if (input.value === korsdaName) {
      clearSearch();
      showToast('Filter wilayah direset');
    } else {
      input.value = korsdaName;
      const clearBtn = document.getElementById('clear-search-btn');
      if (clearBtn) clearBtn.classList.remove('hidden');
      applyMapFilters();
      showToast(`Menampilkan aset Korsda ${korsdaName}`);
    }
  }

  function quickConditionFilter(cond) {
    const select = document.getElementById('filter-kondisi');
    if (!select) return;
    select.value = select.value === cond ? 'ALL' : cond;
    applyMapFilters();
  }

  // ═════════════════════════════════════════════════════════
  // DETAIL DRAWER
  // ═════════════════════════════════════════════════════════

  function openDetailDrawer(item) {
    if (!item) return;
    S.selectedAsset = item;
    const drawer = document.getElementById('detail-drawer');
    if (!drawer) return;

    const set = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    set('detail-id', item.id || '-');
    set('detail-di-badge', `D.I. ${item.di || 'Baru'}`);
    set('detail-nomenklatur', item.nomenklatur || 'Bangunan Irigasi');
    set('detail-jabatan', item.jabatan || 'PPA');
    set('detail-petugas', item.petugas || '-');
    set('detail-korsda', `Korsda ${item.korsda || '-'}`);
    set('detail-coords', `${Number(item.lat).toFixed(4)}, ${Number(item.lng).toFixed(4)}`);
    set('detail-saluran', item.saluran || '-');
    set('detail-jenis', item.jenis || '-');
    set('detail-h1', item.h1 ?? '-');
    set('detail-h', item.h ?? '-');
    set('detail-b', item.b ?? '-');
    set('detail-t', item.t ?? '-');
    set('detail-ket', item.ket || 'Tidak ada catatan tambahan.');

    const staffImg = document.getElementById('detail-staff-photo');
    if (staffImg) {
      staffImg.src = window.SISDA_API.formatDriveToLh3(item.url_foto_petugas) || cfg.PLACEHOLDERS.staff;
    }

    const photos = [item.url_foto_pintu1, item.url_foto_pintu2, item.url_foto_pintu3, item.url_foto_pintu4]
      .map(window.SISDA_API.formatDriveToLh3)
      .filter(Boolean);

    const mainPhoto = document.getElementById('detail-photo');
    if (mainPhoto) mainPhoto.src = photos[0] || cfg.PLACEHOLDERS.gate;

    const thumbsEl = document.getElementById('detail-photo-thumbs');
    if (thumbsEl) {
      thumbsEl.innerHTML = photos.map((src, idx) => `
        <button type="button" onclick="window.SISDA_UI.setDetailMainPhoto('${src}')" class="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 p-0 cursor-pointer aspect-video">
          <img src="${src}" alt="Foto ${idx + 1}" class="w-full h-full object-cover" onerror="this.style.display='none'" />
        </button>
      `).join('');
    }

    const btn360 = document.getElementById('btn-open-360');
    const iframeSrc = window.SISDA_API.extractIframeSrc(item.iframe_360 || '');
    if (btn360) {
      if (iframeSrc && iframeSrc.length > 8) btn360.classList.remove('hidden');
      else btn360.classList.add('hidden');
    }

    applyConditionBadge('detail-k-daun', item.k_daun);
    applyConditionBadge('detail-k-drat', item.k_drat);
    applyConditionBadge('detail-k-rangka', item.k_rangka);

    const labelToggle = document.getElementById('detail-toggle-label');
    const labelStatus = document.getElementById('detail-label-status');
    const isLabelOn = Boolean(item.featured);
    if (labelToggle) labelToggle.checked = isLabelOn;
    if (labelStatus) {
      labelStatus.textContent = isLabelOn
        ? 'Kartu label nama sedang ditampilkan di peta'
        : 'Disembunyikan (hanya tampil sebagai titik pin)';
    }

    drawer.classList.remove('panel-hidden');
    drawer.classList.add('panel-visible');
  }

  function closeDetailDrawer() {
    const drawer = document.getElementById('detail-drawer');
    if (!drawer) return;
    drawer.classList.remove('panel-visible');
    drawer.classList.add('panel-hidden');
  }

  function setDetailMainPhoto(src) {
    const el = document.getElementById('detail-photo');
    if (el) el.src = src;
  }

  function applyConditionBadge(elId, text) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = text || 'Beroperasi dengan baik';
    const lower = (text || '').toLowerCase();
    el.className = 'font-bold px-2.5 py-0.5 rounded-full text-[11px] ';
    if (lower.includes('tidak dapat')) el.className += 'bg-rose-100 text-rose-700';
    else if (lower.includes('terdapat kerusakan')) el.className += 'bg-amber-100 text-amber-800';
    else el.className += 'bg-emerald-100 text-emerald-700';
  }

  function flyToCurrentAsset() {
    if (!S.selectedAsset) return;
    window.SISDA_MAP.flyTo(S.selectedAsset.lat, S.selectedAsset.lng, 15);
  }

  // ═════════════════════════════════════════════════════════
  // 360 VIEWER
  // ═════════════════════════════════════════════════════════

  function open360Viewer() {
    if (!S.selectedAsset) return;
    const src = window.SISDA_API.extractIframeSrc(S.selectedAsset.iframe_360 || '');
    if (!src) return;
    const titleEl = document.getElementById('viewer360-title');
    if (titleEl) titleEl.textContent = `Panorama 360° — ${S.selectedAsset.nomenklatur}`;
    const linkEl = document.getElementById('viewer360-external-link');
    if (linkEl) linkEl.href = src;
    const iframe = document.getElementById('viewer360-iframe');
    if (iframe) iframe.src = src;
    const modal = document.getElementById('viewer360-modal');
    if (modal) { modal.classList.remove('panel-hidden'); modal.classList.add('panel-visible'); }
  }

  function close360Viewer() {
    const modal = document.getElementById('viewer360-modal');
    if (!modal) return;
    modal.classList.remove('panel-visible');
    modal.classList.add('panel-hidden');
    const iframe = document.getElementById('viewer360-iframe');
    if (iframe) iframe.src = '';
  }

  function previewInput360(inputId) {
    const raw = document.getElementById(inputId)?.value || '';
    const src = window.SISDA_API.extractIframeSrc(raw);
    if (!src) { showToast('Masukkan link atau kode embed iframe 360° terlebih dahulu'); return; }
    document.getElementById(inputId).value = src;
    const titleEl = document.getElementById('viewer360-title');
    if (titleEl) titleEl.textContent = 'Pratinjau Tampilan 360°';
    const linkEl = document.getElementById('viewer360-external-link');
    if (linkEl) linkEl.href = src;
    const iframe = document.getElementById('viewer360-iframe');
    if (iframe) iframe.src = src;
    const modal = document.getElementById('viewer360-modal');
    if (modal) { modal.classList.remove('panel-hidden'); modal.classList.add('panel-visible'); }
  }

  // ═════════════════════════════════════════════════════════
  // LABEL TOGGLES (global + per-asset)
  // ═════════════════════════════════════════════════════════

  function updateGlobalLabelButtonUI() {
    const btn = document.getElementById('btn-toggle-global-labels');
    const icon = document.getElementById('global-label-icon');
    if (btn) {
      if (S.globalLabelsVisible) {
        btn.classList.remove('bg-slate-100', 'text-slate-500', 'border-slate-200');
        btn.classList.add('bg-indigo-50', 'text-indigo-700', 'border-indigo-200');
      } else {
        btn.classList.remove('bg-indigo-50', 'text-indigo-700', 'border-indigo-200');
        btn.classList.add('bg-slate-100', 'text-slate-500', 'border-slate-200');
      }
    }
    if (icon) {
      icon.setAttribute('data-lucide', S.globalLabelsVisible ? 'tag' : 'eye-off');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
  }

  function toggleGlobalMarkerLabels() {
    S.globalLabelsVisible = !S.globalLabelsVisible;
    updateGlobalLabelButtonUI();
    window.SISDA_MAP.renderMarkers();
    save();
    showToast(S.globalLabelsVisible
      ? 'Semua label titik bangunan ditampilkan'
      : 'Semua label titik disembunyikan (mode titik ringkas)');
  }

  function toggleAssetLabel(isVisible) {
    if (!S.selectedAsset) return;
    S.selectedAsset.featured = Boolean(isVisible);
    const idx = S.assets.findIndex(a => a.id === S.selectedAsset.id);
    if (idx >= 0) S.assets[idx].featured = Boolean(isVisible);

    if (isVisible && !S.globalLabelsVisible) {
      S.globalLabelsVisible = true;
      updateGlobalLabelButtonUI();
    }

    const labelStatus = document.getElementById('detail-label-status');
    if (labelStatus) {
      labelStatus.textContent = isVisible
        ? 'Kartu label nama sedang ditampilkan di peta'
        : 'Disembunyikan (hanya tampil sebagai titik pin)';
    }

    save();
    window.SISDA_MAP.renderMarkers();
    showToast(isVisible
      ? `Label "${S.selectedAsset.nomenklatur}" ditampilkan di peta`
      : `Label "${S.selectedAsset.nomenklatur}" disembunyikan`);
  }

  // ═════════════════════════════════════════════════════════
  // PUBLIC API
  // ═════════════════════════════════════════════════════════

  return {
    showToast,
    initSplash,
    dismissSplash,
    switchTab,
    toggleStatsMinimize,
    toggleHudVisibility,
    applyMapFilters,
    handleSearchFilter,
    clearSearch,
    filterByKorsda,
    quickConditionFilter,
    openDetailDrawer,
    closeDetailDrawer,
    setDetailMainPhoto,
    applyConditionBadge,
    flyToCurrentAsset,
    open360Viewer,
    close360Viewer,
    previewInput360,
    updateGlobalLabelButtonUI,
    toggleGlobalMarkerLabels,
    toggleAssetLabel
  };
})();

console.log('[SISDA] ui.js loaded');
