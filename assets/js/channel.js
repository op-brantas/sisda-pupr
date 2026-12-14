/**
 * ============================================================================
 * SISDA PUPR — CHANNEL PATHS MODULE
 * Path saluran irigasi: save drawn, save from form, edit, delete, import
 * KML/GPX/GeoJSON, render channel manager list, focus, reset form.
 * Bergantung pada: config.js, state.js, api.js, map.js, ui.js, forms.js
 * ============================================================================
 */

window.SISDA_CHANNEL = (function () {
  'use strict';

  const cfg = window.SISDA_CONFIG;
  const ST = window.SISDA_STATE;
  const S = ST.state;
  const save = ST.save;
  const API = window.SISDA_API;
  const MAP = window.SISDA_MAP;
  const UI = window.SISDA_UI;

  // ═════════════════════════════════════════════════════════
  // SAVE DRAWN PATH
  // ═════════════════════════════════════════════════════════

  async function saveDrawnChannelPath() {
    if (S.draftVertices.length < 2) {
      UI.showToast('Klik minimal 2 titik pada peta untuk membentuk path saluran');
      return;
    }
    const nama = (document.getElementById('draw-channel-name')?.value || '').trim()
      || `Trase Saluran (${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })})`;
    const jenis = document.getElementById('draw-channel-tier')?.value || 'Primer';
    const di = document.getElementById('draw-channel-di')?.value || 'Baru';
    const korsda = document.getElementById('draw-channel-korsda')?.value || 'Bangorejo';

    const staffObj = await window.SISDA_FORMS.resolveOrCreateChannelStaff('draw-channel', korsda);
    const meters = Number(MAP.computePathLengthMeters(S.draftVertices).toFixed(2));

    const newChannel = {
      id_saluran: `CH-${di.toUpperCase()}-${Date.now().toString().slice(-5)}`,
      nama_saluran: nama,
      jenis_saluran: jenis,
      daerah_irigasi: di,
      korsda: korsda,
      id_pegawai: staffObj ? staffObj.id_akun : '',
      nama_pegawai: staffObj ? staffObj.nama_lengkap : '',
      jabatan_pegawai: staffObj ? staffObj.jabatan : '',
      panjang_meter: meters,
      jumlah_titik: S.draftVertices.length,
      koordinat_json: JSON.stringify(S.draftVertices),
      coords: [...S.draftVertices]
    };

    S.channelPaths.unshift(newChannel);
    save();
    MAP.renderChannelPaths();
    MAP.cancelDrawing();
    const nameInp = document.getElementById('draw-channel-name');
    if (nameInp) nameInp.value = '';

    UI.showToast(`Path "${newChannel.nama_saluran}" (${MAP.formatLengthMetric(meters)}) disimpan!`);
    await API.post({ action: 'save_channel_path', channel: newChannel });
  }

  // ═════════════════════════════════════════════════════════
  // SAVE FROM FORM (Manual coords)
  // ═════════════════════════════════════════════════════════

  async function saveChannelFromForm(e) {
    e.preventDefault();
    const editId = (document.getElementById('ch-edit-id')?.value || '').trim();
    const nama = document.getElementById('ch-nama').value.trim();
    const jenis = document.getElementById('ch-jenis').value;
    const di = document.getElementById('ch-di').value;
    const korsda = document.getElementById('ch-korsda').value;
    const staffObj = await window.SISDA_FORMS.resolveOrCreateChannelStaff('ch', korsda);
    const rawLines = document.getElementById('ch-coords').value.split(/\r?\n/);

    const coords = [];
    rawLines.forEach(line => {
      const cleaned = line.trim();
      if (!cleaned) return;
      const parts = cleaned.split(/[\s,;]+/).map(Number);
      if (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        coords.push([parts[0], parts[1]]);
      }
    });

    if (coords.length < 2) {
      UI.showToast('Masukkan minimal 2 baris koordinat lat, lng yang valid');
      return;
    }

    const meters = Number(MAP.computePathLengthMeters(coords).toFixed(2));
    const channelRecord = {
      id_saluran: editId || `CH-${di.toUpperCase()}-${Date.now().toString().slice(-5)}`,
      nama_saluran: nama,
      jenis_saluran: jenis,
      daerah_irigasi: di,
      korsda: korsda,
      id_pegawai: staffObj ? staffObj.id_akun : '',
      nama_pegawai: staffObj ? staffObj.nama_lengkap : '',
      jabatan_pegawai: staffObj ? staffObj.jabatan : '',
      panjang_meter: meters,
      jumlah_titik: coords.length,
      koordinat_json: JSON.stringify(coords),
      coords: coords
    };

    const existingIdx = S.channelPaths.findIndex(c => c.id_saluran === channelRecord.id_saluran);
    if (existingIdx >= 0) {
      S.channelPaths[existingIdx] = channelRecord;
      UI.showToast(`Path saluran "${nama}" berhasil diperbarui!`);
    } else {
      S.channelPaths.unshift(channelRecord);
      UI.showToast(`Path saluran "${nama}" berhasil ditambahkan!`);
    }

    save();
    MAP.renderChannelPaths();
    renderChannelManagerList();
    resetChannelForm();
    await API.post({ action: 'save_channel_path', channel: channelRecord });
  }

  // ═════════════════════════════════════════════════════════
  // EDIT / DELETE / FOCUS
  // ═════════════════════════════════════════════════════════

  function editChannelPath(channelId) {
    const ch = S.channelPaths.find(c => c.id_saluran === channelId);
    if (!ch) return;
    const map = MAP.getMap();
    if (map) map.closePopup();
    openChannelManagerModal();

    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.value = v;
    };
    setVal('ch-edit-id', ch.id_saluran);
    setVal('ch-nama', ch.nama_saluran);
    setVal('ch-jenis', ch.jenis_saluran || 'Primer');
    setVal('ch-di', ch.daerah_irigasi || 'Baru');
    setVal('ch-korsda', ch.korsda || 'Bangorejo');
    setVal('ch-staff', ch.id_pegawai || '');
    setVal('ch-coords', ch.coords.map(p => `${p[0]}, ${p[1]}`).join('\n'));

    const titleEl = document.getElementById('ch-form-title');
    if (titleEl) titleEl.textContent = `Edit Trase & Petugas: ${ch.nama_saluran}`;
    const submitBtn = document.getElementById('btn-submit-channel');
    if (submitBtn) submitBtn.textContent = 'Simpan Perubahan Path';
    const cancelBtn = document.getElementById('btn-cancel-edit-ch');
    if (cancelBtn) cancelBtn.classList.remove('hidden');
  }

  function resetChannelForm() {
    const form = document.getElementById('channel-coord-form');
    if (form) form.reset();
    const editInput = document.getElementById('ch-edit-id');
    if (editInput) editInput.value = '';
    const titleEl = document.getElementById('ch-form-title');
    if (titleEl) titleEl.textContent = 'Tambah / Input Koordinat Trase & Penugasan Petugas';
    const submitBtn = document.getElementById('btn-submit-channel');
    if (submitBtn) submitBtn.textContent = 'Simpan Path & Penugasan';
    const cancelBtn = document.getElementById('btn-cancel-edit-ch');
    if (cancelBtn) cancelBtn.classList.add('hidden');
  }

  async function deleteChannelPath(channelId) {
    if (!confirm(`Hapus path saluran "${channelId}"?`)) return;
    S.channelPaths = S.channelPaths.filter(c => c.id_saluran !== channelId);
    save();
    MAP.renderChannelPaths();
    renderChannelManagerList();
    const map = MAP.getMap();
    if (map) map.closePopup();
    UI.showToast('Path saluran dihapus');
    await API.post({ action: 'delete_channel_path', id_saluran: channelId });
  }

  function focusChannelPath(channelId) {
    const ch = S.channelPaths.find(c => c.id_saluran === channelId);
    if (!ch || !Array.isArray(ch.coords) || ch.coords.length === 0) return;
    closeChannelManagerModal();
    UI.switchTab('overview');
    MAP.fitBounds(ch.coords, { padding: [50, 50], maxZoom: 16 });
  }

  // ═════════════════════════════════════════════════════════
  // MODAL OPEN/CLOSE
  // ═════════════════════════════════════════════════════════

  function openChannelManagerModal() {
    window.SISDA_FORMS.populateChannelStaffSelects();
    renderChannelManagerList();
    const modal = document.getElementById('channel-modal');
    if (modal) { modal.classList.remove('panel-hidden'); modal.classList.add('panel-visible'); }
  }

  function closeChannelManagerModal() {
    resetChannelForm();
    const modal = document.getElementById('channel-modal');
    if (!modal) return;
    modal.classList.remove('panel-visible');
    modal.classList.add('panel-hidden');
  }

  // ═════════════════════════════════════════════════════════
  // RENDER CHANNEL MANAGER LIST
  // ═════════════════════════════════════════════════════════

  function renderChannelManagerList() {
    const countEl = document.getElementById('channel-list-count');
    const listEl = document.getElementById('channel-paths-list');
    const staffFilter = document.getElementById('filter-channel-staff')?.value || 'ALL';

    const visibleChannels = S.channelPaths.filter(ch => {
      return staffFilter === 'ALL' || ch.id_pegawai === staffFilter;
    });

    if (countEl) countEl.textContent = String(visibleChannels.length);
    if (!listEl) return;

    if (visibleChannels.length === 0) {
      listEl.innerHTML = `<div class="p-4 rounded-2xl bg-slate-50 text-xs text-slate-500 text-center">Belum ada path saluran untuk kriteria ini. Gunakan tombol "Path Saluran" di peta atau import file KML/GeoJSON.</div>`;
      return;
    }

    listEl.innerHTML = visibleChannels.map(ch => {
      const jenis = ch.jenis_saluran || 'Primer';
      const nama = ch.nama_saluran || 'Saluran Irigasi';
      const di = ch.daerah_irigasi || 'Baru';
      const styleCfg = cfg.CHANNEL_STYLE_MAP[jenis] || cfg.CHANNEL_STYLE_MAP.Primer;
      const meters = ch.panjang_meter > 0 ? ch.panjang_meter : MAP.computePathLengthMeters(ch.coords);
      const lenStr = MAP.formatLengthMetric(meters);
      const staffTag = ch.nama_pegawai
        ? `<span class="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-bold">${ch.nama_pegawai} (${ch.jabatan_pegawai || 'PPA'})</span>`
        : `<span class="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-500 text-[10px] font-semibold">Belum ditugaskan</span>`;

      return `
        <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0 space-y-1">
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${styleCfg.color};"></span>
              <span class="text-xs font-extrabold text-slate-900 truncate">${nama}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              ${staffTag}
              <span class="text-[11px] text-slate-500 font-mono">Saluran ${styleCfg.label} • D.I. ${di} • ${lenStr}</span>
            </div>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="window.SISDA_CHANNEL.focusChannelPath('${ch.id_saluran}')" class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold cursor-pointer border-none">Fokus</button>
            <button type="button" onclick="window.SISDA_CHANNEL.editChannelPath('${ch.id_saluran}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold cursor-pointer border-none">Edit</button>
            <button type="button" onclick="window.SISDA_CHANNEL.deleteChannelPath('${ch.id_saluran}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-[11px] font-bold cursor-pointer border-none">Hapus</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // ═════════════════════════════════════════════════════════
  // FILE IMPORT (KML / GPX / GeoJSON)
  // ═════════════════════════════════════════════════════════

  function handleChannelFileImport(fileInput) {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async function (ev) {
      try {
        const text = String(ev.target.result || '');
        const imported = parseChannelGeoText(text, file.name);
        if (!imported.length) {
          UI.showToast('Tidak ditemukan koordinat garis/path pada file tersebut');
          return;
        }
        imported.forEach(item => S.channelPaths.unshift(item));
        save();
        MAP.renderChannelPaths();
        renderChannelManagerList();
        UI.showToast(`Berhasil mengimpor ${imported.length} path saluran dari ${file.name}`);
        for (const item of imported) {
          await API.post({ action: 'save_channel_path', channel: item });
        }
      } catch (err) {
        console.error('[channel] Import error:', err);
        UI.showToast('Gagal membaca format file trase');
      } finally {
        fileInput.value = '';
      }
    };
    reader.readAsText(file);
  }

  function parseChannelGeoText(text, fileName) {
    const results = [];
    const baseName = fileName.replace(/\.[^/.]+$/, '');

    // ─── GeoJSON ────────────────────────────────────
    if (text.trim().startsWith('{')) {
      try {
        const geo = JSON.parse(text);
        const features = geo.type === 'FeatureCollection'
          ? (geo.features || [])
          : (geo.type === 'Feature' ? [geo] : [{ geometry: geo, properties: {} }]);

        features.forEach((f, idx) => {
          const geom = f.geometry;
          if (!geom) return;
          const lines = geom.type === 'LineString'
            ? [geom.coordinates]
            : (geom.type === 'MultiLineString' ? geom.coordinates : []);

          lines.forEach((lineCoords, lIdx) => {
            const latLngs = lineCoords
              .map(c => [Number(c[1]), Number(c[0])])
              .filter(p => !isNaN(p[0]) && !isNaN(p[1]));
            if (latLngs.length >= 2) {
              const meters = Number(MAP.computePathLengthMeters(latLngs).toFixed(2));
              results.push({
                id_saluran: `CH-IMP-${Date.now().toString().slice(-4)}-${idx}${lIdx}`,
                nama_saluran: (f.properties && (f.properties.name || f.properties.nama)) || `${baseName} #${idx + 1}`,
                jenis_saluran: 'Primer',
                daerah_irigasi: 'Baru',
                korsda: 'Bangorejo',
                id_pegawai: '',
                nama_pegawai: '',
                jabatan_pegawai: '',
                panjang_meter: meters,
                jumlah_titik: latLngs.length,
                koordinat_json: JSON.stringify(latLngs),
                coords: latLngs
              });
            }
          });
        });
        return results;
      } catch (e) {
        console.warn('[channel] GeoJSON parse error:', e);
        return [];
      }
    }

    // ─── KML / GPX (XML) ────────────────────────────
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, 'text/xml');
    const placemarks = Array.from(xml.querySelectorAll('Placemark'));

    if (placemarks.length > 0) {
      placemarks.forEach((pm, idx) => {
        const nameEl = pm.querySelector('name');
        const coordEl = pm.querySelector('LineString coordinates');
        if (!coordEl) return;
        const pts = coordEl.textContent.trim().split(/\s+/).map(token => {
          const [lngStr, latStr] = token.split(',');
          return [parseFloat(latStr), parseFloat(lngStr)];
        }).filter(p => !isNaN(p[0]) && !isNaN(p[1]));

        if (pts.length >= 2) {
          const meters = Number(MAP.computePathLengthMeters(pts).toFixed(2));
          results.push({
            id_saluran: `CH-KML-${Date.now().toString().slice(-4)}-${idx}`,
            nama_saluran: (nameEl && nameEl.textContent.trim()) || `${baseName} #${idx + 1}`,
            jenis_saluran: 'Primer',
            daerah_irigasi: 'Baru',
            korsda: 'Bangorejo',
            id_pegawai: '',
            nama_pegawai: '',
            jabatan_pegawai: '',
            panjang_meter: meters,
            jumlah_titik: pts.length,
            koordinat_json: JSON.stringify(pts),
            coords: pts
          });
        }
      });
    }

    // ─── GPX fallback (<trkpt> / <rtept>) ──────────
    if (results.length === 0) {
      const trkPts = Array.from(xml.querySelectorAll('trkpt, rtept'))
        .map(el => [parseFloat(el.getAttribute('lat')), parseFloat(el.getAttribute('lon'))])
        .filter(p => !isNaN(p[0]) && !isNaN(p[1]));
      if (trkPts.length >= 2) {
        const meters = Number(MAP.computePathLengthMeters(trkPts).toFixed(2));
        results.push({
          id_saluran: `CH-GPX-${Date.now().toString().slice(-4)}`,
          nama_saluran: baseName,
          jenis_saluran: 'Primer',
          daerah_irigasi: 'Baru',
          korsda: 'Bangorejo',
          id_pegawai: '',
          nama_pegawai: '',
          jabatan_pegawai: '',
          panjang_meter: meters,
          jumlah_titik: trkPts.length,
          koordinat_json: JSON.stringify(trkPts),
          coords: trkPts
        });
      }
    }

    return results;
  }

  // ═════════════════════════════════════════════════════════
  // PUBLIC API
  // ═════════════════════════════════════════════════════════

  return {
    saveDrawnChannelPath,
    saveChannelFromForm,
    editChannelPath,
    resetChannelForm,
    deleteChannelPath,
    focusChannelPath,
    openChannelManagerModal,
    closeChannelManagerModal,
    renderChannelManagerList,
    handleChannelFileImport,
    parseChannelGeoText
  };
})();

console.log('[SISDA] channel.js loaded');
