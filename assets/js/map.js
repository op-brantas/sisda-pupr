window.SISDA_MAP = (function () {
  'use strict';
  const cfg = window.SISDA_CONFIG;
  const S = window.SISDA_STATE.state;
  let map = null;
  let currentTileLayer = null;
  let currentRefLayer = null;
  let markersLayer = null;
  let channelPathsLayer = null;
  let draftPathLayer = null;

  // ═════════════════════════════════════════════════════════
  // IKON DINAMIS BERDASARKAN JENIS
  // ═════════════════════════════════════════════════════════
  function getIconSvg(jenis) {
    const lower = (jenis || '').toLowerCase();
    if (lower.includes('bendung')) return '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>';
    if (lower.includes('dam') || lower.includes('waduk')) return '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>';
    if (lower.includes('intake') || lower.includes('pengambilan')) return '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>';
    if (lower.includes('penerus')) return '<path d="M5 12h14M12 5l7 7-7 7"/>';
    if (lower.includes('bagi sadap')) return '<path d="M12 20v-8M12 12l4-4M12 12L8 8"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="6" r="2"/>';
    if (lower.includes('bagi')) return '<path d="M12 20v-8M12 12l4-4M12 12L8 8"/>';
    if (lower.includes('bilas') || lower.includes('penguras')) return '<path d="M4 12h16M4 12l4-4M4 12l4 4M20 12l-4-4M20 12l-4 4"/>';
    // Default: Pintu
    return '<path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>';
  }

  // ═════════════════════════════════════════════════════════
  // RENDER MARKER
  // ═════════════════════════════════════════════════════════
  function renderMarkers() {
    if (!markersLayer) return;
    markersLayer.clearLayers();

    S.filteredAssets.forEach(item => {
      const severity = window.SISDA_STATE.getConditionSeverity(item);
      const pinColor = severity === 'RUSAK' ? '#EF4444' : (severity === 'SEDANG' ? '#F59E0B' : '#6366F1');
      const iconClass = severity === 'RUSAK' ? 'icon-3d-rose' : (severity === 'SEDANG' ? 'icon-3d-amber' : (item.badgeColor ? `icon-3d-${item.badgeColor}` : 'icon-3d-blue'));

      const showLabelCard = S.globalLabelsVisible && Boolean(item.featured);
      const iconSvg = getIconSvg(item.jenis);

      const markerHtml = showLabelCard
        ? `<div class="orion-marker-wrap">
             <div class="orion-marker-card">
               <div class="icon-3d ${iconClass} w-8 h-8 rounded-xl shrink-0">
                 <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${iconSvg}</svg>
               </div>
               <div>
                 <div class="text-[10px] font-bold text-slate-400 leading-none">${item.korsda} • ${item.jabatan}</div>
                 <div class="text-xs font-extrabold text-slate-900 mt-0.5">${item.nomenklatur}</div>
               </div>
             </div>
             <div class="orion-marker-pin" style="background-color: ${pinColor}; color: ${pinColor};"></div>
           </div>`
        : `<div class="orion-dot-marker" style="background-color: ${pinColor};"></div>`;

      const customIcon = L.divIcon({
        className: 'custom-orion-div-icon',
        html: markerHtml,
        iconSize: showLabelCard ? [180, 56] : [14, 14],
        iconAnchor: showLabelCard ? [90, 52] : [7, 7]
      });

      const marker = L.marker([item.lat, item.lng], { icon: customIcon });
      
      // Tooltip saat hover
      marker.bindTooltip(`<b>${item.nomenklatur}</b><br/>${item.jenis}`, {
        direction: 'top',
        offset: [0, -10],
        className: 'bg-white px-2 py-1 rounded shadow text-xs font-bold text-slate-800'
      });

      marker.on('click', () => {
        if (window.SISDA_UI) window.SISDA_UI.openDetailDrawer(item);
      });
      markersLayer.addLayer(marker);
    });

    renderBezierConnections();
  }

  // ═════════════════════════════════════════════════════════
  // RENDER PATH SALURAN BERJALAN
  // ═════════════════════════════════════════════════════════
  function renderChannelPaths() {
    if (!channelPathsLayer) return;
    channelPathsLayer.clearLayers();
    if (!S.channelLayerVisible) return;

    S.channelPaths.forEach(ch => {
      if (!Array.isArray(ch.coords) || ch.coords.length < 2) return;
      const jenis = ch.jenis_saluran || 'Primer';
      const styleCfg = cfg.CHANNEL_STYLE_MAP[jenis] || cfg.CHANNEL_STYLE_MAP.Primer;

      // Base Line
      L.polyline(ch.coords, {
        color: styleCfg.color, weight: 4, opacity: 0.6, lineCap: 'round', lineJoin: 'round'
      }).addTo(channelPathsLayer);

      // Animated Flow Line
      L.polyline(ch.coords, {
        color: styleCfg.glow, weight: 2, opacity: 0.9, lineCap: 'round', lineJoin: 'round', className: 'channel-path-animated'
      }).addTo(channelPathsLayer);
    });
  }

  // ─────────────────────────────────────────────────────────
  // INIT
  // ─────────────────────────────────────────────────────────

  function init() {
    if (typeof L === 'undefined') {
      console.error('[map] Leaflet not loaded');
      return;
    }

    map = L.map('map', {
      center: cfg.MAP_CENTER,
      zoom: cfg.MAP_ZOOM,
      maxZoom: cfg.MAP_MAX_ZOOM,
      zoomControl: false,
      attributionControl: false
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    setBasemap('satellite');

    markersLayer = L.layerGroup().addTo(map);
    channelPathsLayer = L.layerGroup().addTo(map);
    draftPathLayer = L.layerGroup().addTo(map);
    userLocationLayer = L.layerGroup().addTo(map);

    map.on('click', function (e) {
      if (!S.drawingChannel) return;
      addDraftVertex(e.latlng.lat, e.latlng.lng);
    });

    map.on('move zoom moveend zoomend resize', function () {
      renderBezierConnections();
    });

    console.log('[map] Leaflet initialized');
  }

  // ─────────────────────────────────────────────────────────
  // BASEMAP
  // ─────────────────────────────────────────────────────────

  function setBasemap(style) {
    S.basemap = style;
    if (!map) return;

    if (currentTileLayer) map.removeLayer(currentTileLayer);
    if (currentRefLayer) { map.removeLayer(currentRefLayer); currentRefLayer = null; }

    const provider = cfg.TILE_PROVIDERS[style] || cfg.TILE_PROVIDERS.satellite;
    currentTileLayer = L.tileLayer(provider.url, {
      maxZoom: cfg.MAP_MAX_ZOOM,
      maxNativeZoom: cfg.MAP_MAX_ZOOM
    }).addTo(map);

    if (provider.refUrl) {
      currentRefLayer = L.tileLayer(provider.refUrl, {
        maxZoom: cfg.MAP_MAX_ZOOM,
        maxNativeZoom: cfg.MAP_MAX_ZOOM,
        opacity: style === 'satellite' ? 0.78 : 0.9
      }).addTo(map);
    }

    document.querySelectorAll('.map-style-btn').forEach(btn => {
      btn.classList.remove('bg-slate-900', 'text-white', 'shadow-xs', 'font-bold');
      btn.classList.add('text-slate-600', 'font-semibold', 'bg-transparent');
    });
    const activeBtn = document.getElementById(`btn-map-${style}`);
    if (activeBtn) {
      activeBtn.classList.add('bg-slate-900', 'text-white', 'shadow-xs', 'font-bold');
      activeBtn.classList.remove('text-slate-600', 'font-semibold', 'bg-transparent');
    }
  }

  // ─────────────────────────────────────────────────────────
  // CAMERA
  // ─────────────────────────────────────────────────────────

  function resetCamera() {
    if (map) map.flyTo(cfg.MAP_CENTER, cfg.MAP_ZOOM, { duration: 1.1 });
  }

  function flyTo(lat, lng, zoom) {
    if (!map) return;
    map.flyTo([lat, lng], zoom || 15, { duration: 1.1 });
  }

  function fitBounds(coords, opts) {
    if (!map || !Array.isArray(coords) || coords.length === 0) return;
    const bounds = L.latLngBounds(coords);
    map.fitBounds(bounds, opts || { padding: [50, 50], maxZoom: 16 });
  }

  function locateUserGPS(onSuccess) {
    if (!navigator.geolocation) {
      if (typeof onSuccess === 'function') onSuccess(null, 'Perangkat tidak mendukung GPS');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        if (userLocationLayer && map) {
          userLocationLayer.clearLayers();
          const gpsIcon = L.divIcon({
            className: 'user-gps-icon-wrap',
            html: `<div class="user-gps-beacon" title="Lokasi Anda Saat Ini"></div>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9]
          });
          L.marker([lat, lng], { icon: gpsIcon })
            .bindPopup(`<div class="text-xs font-bold text-slate-900">Lokasi GPS Anda</div><div class="text-[11px] font-mono text-slate-500">${lat.toFixed(6)}, ${lng.toFixed(6)}</div>`)
            .addTo(userLocationLayer);
          map.flyTo([lat, lng], 16, { duration: 1.2 });
        }
        if (typeof onSuccess === 'function') onSuccess({ lat, lng });
      },
      () => {
        if (typeof onSuccess === 'function') onSuccess(null, 'Izin lokasi ditolak atau sinyal GPS tidak tersedia');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  // ─────────────────────────────────────────────────────────
  // MARKERS
  // ─────────────────────────────────────────────────────────

  function renderMarkers() {
    if (!markersLayer) return;
    markersLayer.clearLayers();

    S.filteredAssets.forEach(item => {
      const severity = window.SISDA_STATE.getConditionSeverity(item);
      const pinColor = severity === 'RUSAK' ? '#EF4444' : (severity === 'SEDANG' ? '#F59E0B' : '#6366F1');
      const iconClass = severity === 'RUSAK'
        ? 'icon-3d-rose'
        : (severity === 'SEDANG' ? 'icon-3d-amber' : (item.badgeColor ? `icon-3d-${item.badgeColor}` : 'icon-3d-blue'));

      const showLabelCard = S.globalLabelsVisible && Boolean(item.featured);

      const markerHtml = showLabelCard
        ? `
          <div class="orion-marker-wrap">
            <div class="orion-marker-card">
              <div class="icon-3d ${iconClass} w-8 h-8 rounded-xl shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>
              </div>
              <div>
                <div class="text-[10px] font-bold text-slate-400 leading-none">${item.korsda} • ${item.jabatan}</div>
                <div class="text-xs font-extrabold text-slate-900 mt-0.5">${item.nomenklatur}</div>
              </div>
            </div>
            <div class="orion-marker-pin" style="background-color: ${pinColor}; color: ${pinColor};"></div>
          </div>
        `
        : `<div class="orion-dot-marker" style="background-color: ${pinColor};" title="${item.nomenklatur}"></div>`;

      const customIcon = L.divIcon({
        className: 'custom-orion-div-icon',
        html: markerHtml,
        iconSize: showLabelCard ? [180, 56] : [14, 14],
        iconAnchor: showLabelCard ? [90, 52] : [7, 7]
      });

      const marker = L.marker([item.lat, item.lng], { icon: customIcon });
      marker.on('click', () => {
        if (window.SISDA_UI && typeof window.SISDA_UI.openDetailDrawer === 'function') {
          window.SISDA_UI.openDetailDrawer(item);
        }
      });
      markersLayer.addLayer(marker);
    });

    renderBezierConnections();
  }

  // ─────────────────────────────────────────────────────────
  // BEZIER OVERLAY (hub & spokes)
  // ─────────────────────────────────────────────────────────

  function renderBezierConnections() {
    const group = document.getElementById('bezier-paths-group');
    if (!group || !map) return;
    group.innerHTML = '';

    const hub = S.filteredAssets.find(a => a.id === 'DI-BARU-0000') || S.filteredAssets[0];
    if (!hub) return;

    const hubPt = map.latLngToContainerPoint([hub.lat, hub.lng]);
    const targets = S.filteredAssets.filter(a => a.featured && a.id !== hub.id);

    targets.forEach((target, idx) => {
      const endPt = map.latLngToContainerPoint([target.lat, target.lng]);
      const midX = (hubPt.x + endPt.x) / 2;
      const midY = (hubPt.y + endPt.y) / 2;
      const dx = endPt.x - hubPt.x;
      const dy = endPt.y - hubPt.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;

      const archHeight = Math.min(110, dist * 0.28) * (idx % 2 === 0 ? -1 : -0.75);
      const ctrlX = midX - (dy / dist) * archHeight * 0.4;
      const ctrlY = midY + archHeight;

      const d = `M ${hubPt.x} ${hubPt.y} Q ${ctrlX} ${ctrlY} ${endPt.x} ${endPt.y}`;
      const severity = window.SISDA_STATE.getConditionSeverity(target);
      const strokeUrl = severity !== 'BAIK' ? 'url(#orionGradAlert)' : (idx % 2 === 0 ? 'url(#orionGrad1)' : 'url(#orionGrad2)');

      const pathGlow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pathGlow.setAttribute('d', d);
      pathGlow.setAttribute('stroke', strokeUrl);
      pathGlow.setAttribute('stroke-width', '3');
      pathGlow.setAttribute('class', 'bezier-arc-glow');

      const pathFlow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pathFlow.setAttribute('d', d);
      pathFlow.setAttribute('class', 'bezier-arc-flow');

      group.appendChild(pathGlow);
      group.appendChild(pathFlow);
    });
  }

  // ─────────────────────────────────────────────────────────
  // CHANNEL PATHS (polyline saluran irigasi)
  // ─────────────────────────────────────────────────────────

  function computePathLengthMeters(coords) {
    if (!Array.isArray(coords) || coords.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < coords.length; i++) {
      const a = L.latLng(coords[i - 1][0], coords[i - 1][1]);
      const b = L.latLng(coords[i][0], coords[i][1]);
      total += map ? map.distance(a, b) : a.distanceTo(b);
    }
    return total;
  }

  function formatLengthMetric(meters) {
    if (!meters || meters <= 0) return '0.0 m';
    if (meters >= 1000) return `${(meters / 1000).toFixed(2)} km (${Math.round(meters).toLocaleString('id-ID')} m)`;
    return `${meters.toFixed(1)} m`;
  }

  function updateChannelBadge() {
    const badge = document.getElementById('channel-layer-badge');
    if (badge) badge.textContent = String(S.channelPaths.length);
  }

  function renderChannelPaths() {
    updateChannelBadge();
    if (!channelPathsLayer) return;
    channelPathsLayer.clearLayers();
    if (!S.channelLayerVisible) return;

    S.channelPaths.forEach(ch => {
      if (!Array.isArray(ch.coords) || ch.coords.length < 2) return;
      const jenis = ch.jenis_saluran || 'Primer';
      const nama = ch.nama_saluran || 'Saluran Irigasi';
      const di = ch.daerah_irigasi || 'Baru';
      const styleCfg = cfg.CHANNEL_STYLE_MAP[jenis] || cfg.CHANNEL_STYLE_MAP.Primer;
      const meters = ch.panjang_meter > 0 ? ch.panjang_meter : computePathLengthMeters(ch.coords);
      const lengthStr = formatLengthMetric(meters);
      const staffBadge = ch.nama_pegawai
        ? `<div style="margin-top:4px;padding:4px 8px;border-radius:8px;background:#EEF2FF;color:#312E81;font-size:11px;font-weight:700;">Petugas: ${ch.nama_pegawai} (${ch.jabatan_pegawai || 'PPA'})</div>`
        : `<div style="margin-top:4px;font-size:10px;color:#64748B;font-style:italic;">Belum ada petugas ditugaskan</div>`;

      const casing = L.polyline(ch.coords, {
        color: styleCfg.glow, weight: 8, opacity: 0.35, lineCap: 'round', lineJoin: 'round'
      });
      const line = L.polyline(ch.coords, {
        color: styleCfg.color, weight: 4, opacity: 0.92, lineCap: 'round', lineJoin: 'round'
      });

      const popupHtml = `
        <div class="space-y-1.5" style="min-width: 215px;">
          <div class="text-[10px] font-extrabold uppercase tracking-wider" style="color: ${styleCfg.color};">Saluran ${styleCfg.label} • D.I. ${di}</div>
          <div class="text-xs font-extrabold text-slate-900">${nama}</div>
          <div class="text-[11px] text-slate-600 font-semibold">Korsda ${ch.korsda} • ${ch.coords.length} titik</div>
          ${staffBadge}
          <div class="text-[11px] font-mono font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded-lg" style="margin-top:4px;">Panjang: ${lengthStr}</div>
          <div style="display:flex;gap:6px;margin-top:6px;">
            <button type="button" onclick="window.SISDA_APP.editChannelPath('${ch.id_saluran}')" style="flex:1;padding:4px 8px;border-radius:8px;border:none;background:#EEF2FF;color:#4338CA;font-size:11px;font-weight:700;cursor:pointer;">Edit / Tugaskan</button>
            <button type="button" onclick="window.SISDA_APP.deleteChannelPath('${ch.id_saluran}')" style="padding:4px 10px;border-radius:8px;border:none;background:#FFE4E6;color:#BE123C;font-size:11px;font-weight:700;cursor:pointer;">Hapus</button>
          </div>
        </div>
      `;

      line.bindPopup(popupHtml);
      casing.bindPopup(popupHtml);
      channelPathsLayer.addLayer(casing);
      channelPathsLayer.addLayer(line);
    });
  }

  function toggleChannelPathsVisibility() {
    S.channelLayerVisible = !S.channelLayerVisible;
    const icon = document.getElementById('channel-layer-icon');
    if (icon) {
      icon.setAttribute('data-lucide', S.channelLayerVisible ? 'git-commit-horizontal' : 'eye-off');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
    renderChannelPaths();
    if (window.SISDA_UI) {
      window.SISDA_UI.showToast(S.channelLayerVisible ? 'Layer path saluran ditampilkan' : 'Layer path saluran disembunyikan');
    }
  }

  // ─────────────────────────────────────────────────────────
  // DRAWING MODE
  // ─────────────────────────────────────────────────────────

  function startDrawing() {
    if (S.activeTab !== 'overview' && window.SISDA_UI) {
      window.SISDA_UI.switchTab('overview');
    }
    if (window.SISDA_UI) window.SISDA_UI.closeDetailDrawer();

    S.drawingChannel = true;
    S.draftVertices = [];
    if (map && map.getContainer()) {
      map.getContainer().style.cursor = 'crosshair';
    }
    const hud = document.getElementById('channel-draw-hud');
    if (hud) {
      hud.classList.remove('panel-hidden');
      hud.classList.add('panel-visible');
    }
    renderDraftPath();
    if (window.SISDA_UI) window.SISDA_UI.showToast('Mode Gambar Path Saluran aktif — klik titik trase pada peta');
  }

  function addDraftVertex(lat, lng) {
    S.draftVertices.push([Number(lat.toFixed(6)), Number(lng.toFixed(6))]);
    renderDraftPath();
  }

  function removeDraftVertexAt(index) {
    S.draftVertices.splice(index, 1);
    renderDraftPath();
  }

  function undoVertex() {
    if (S.draftVertices.length === 0) return;
    S.draftVertices.pop();
    renderDraftPath();
  }

  function clearVertices() {
    S.draftVertices = [];
    renderDraftPath();
  }

  function cancelDrawing() {
    S.drawingChannel = false;
    S.draftVertices = [];
    if (map && map.getContainer()) {
      map.getContainer().style.cursor = '';
    }
    if (draftPathLayer) draftPathLayer.clearLayers();
    const hud = document.getElementById('channel-draw-hud');
    if (hud) {
      hud.classList.remove('panel-visible');
      hud.classList.add('panel-hidden');
    }
  }

  function renderDraftPath() {
    if (!draftPathLayer) return;
    draftPathLayer.clearLayers();

    const countEl = document.getElementById('draw-point-count');
    const lenEl = document.getElementById('draw-length-display');
    if (countEl) countEl.textContent = String(S.draftVertices.length);
    if (lenEl) lenEl.textContent = formatLengthMetric(computePathLengthMeters(S.draftVertices));

    if (S.draftVertices.length >= 2) {
      L.polyline(S.draftVertices, {
        color: '#FACC15', weight: 4, dashArray: '8 6', opacity: 0.95
      }).addTo(draftPathLayer);
    }

    S.draftVertices.forEach((pt, idx) => {
      const vertexIcon = L.divIcon({
        className: 'channel-vertex-icon',
        html: `<div class="channel-vertex-dot" title="Titik ${idx + 1} (klik untuk hapus)"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
      });
      const marker = L.marker(pt, { icon: vertexIcon });
      marker.on('click', function (ev) {
        L.DomEvent.stopPropagation(ev);
        removeDraftVertexAt(idx);
      });
      draftPathLayer.addLayer(marker);
    });
  }

  // ─────────────────────────────────────────────────────────
  // PUBLIC API
  // ─────────────────────────────────────────────────────────

  return {
    init,
    getMap: () => map,
    setBasemap,
    resetCamera,
    flyTo,
    fitBounds,
    locateUserGPS,
    renderMarkers,
    renderBezierConnections,
    renderChannelPaths,
    toggleChannelPathsVisibility,
    computePathLengthMeters,
    formatLengthMetric,
    startDrawing,
    addDraftVertex,
    removeDraftVertexAt,
    undoVertex,
    clearVertices,
    cancelDrawing,
    renderDraftPath,
    updateChannelBadge
  };
})();

console.log('[SISDA] map.js loaded');
