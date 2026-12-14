/**
 * ============================================================================
 * SISDA PUPR — ADMIN MODULE
 * Panel admin, role access toggle, accounts table, CRUD table, data table,
 * CSV export, KPI update, active account HUD.
 * ============================================================================
 */

window.SISDA_ADMIN = (function () {
  'use strict';

  const cfg = window.SISDA_CONFIG;
  const ST = window.SISDA_STATE;
  const S = ST.state;
  const save = ST.save;
  const API = window.SISDA_API;
  const MAP = window.SISDA_MAP;
  const UI = window.SISDA_UI;

  // ═════════════════════════════════════════════════════════
  // ACTIVE ACCOUNT HUD
  // ═════════════════════════════════════════════════════════

  function getActiveAccount() {
    return ST.getActiveAccount();
  }

  function updateActiveAccountHud() {
    const acc = getActiveAccount();
    const el = document.getElementById('hud-active-account');
    if (el && acc) {
      el.textContent = `${acc.nama_lengkap.split(' ')[0]} (${acc.jabatan})`;
    }
    const sel = document.getElementById('active-account-select');
    if (sel) {
      sel.innerHTML = S.accounts.map(a =>
        `<option value="${a.id_akun}" ${a.id_akun === acc.id_akun ? 'selected' : ''}>Aktif: ${a.nama_lengkap} [${a.jabatan}]</option>`
      ).join('');
    }
  }

  function updateHudAccessSummary() {
    const openRoles = Object.entries(S.roleAccess).filter(([, v]) => v).map(([k]) => k);
    const el = document.getElementById('hud-access-summary');
    if (!el) return;
    if (openRoles.length === 0) {
      el.innerHTML = `<span class="w-2 h-2 rounded-full bg-rose-500"></span><span class="text-rose-600">SEMUA INPUT DIKUNCI</span>`;
    } else {
      el.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500"></span><span>${openRoles.join(' • ')} AKTIF</span>`;
    }
  }

  // ═════════════════════════════════════════════════════════
  // ROLE ACCESS TOGGLES
  // ═════════════════════════════════════════════════════════

  async function toggleRoleAccess(role, isOpen) {
    S.roleAccess[role] = isOpen;
    save();
    renderAdminView();
    updateHudAccessSummary();
    if (S.activeTab === 'input' && window.SISDA_FORMS) window.SISDA_FORMS.updateInputRoleUI();
    UI.showToast(`Portal Input ${role} kini ${isOpen ? 'DIBUKA (OPEN)' : 'DIKUNCI (LOCKED)'}`);

    await API.post({
      action: 'toggle_access',
      jabatan: role,
      diizinkan_input: isOpen,
      pesan_status: S.lockNote,
      actor: getActiveAccount().nama_lengkap
    });
  }

  function setAllRolesAccess(isOpen) {
    S.roleAccess = { PPA: isOpen, PEKARYA: isOpen, POB: isOpen };
    save();
    renderAdminView();
    updateHudAccessSummary();
    if (S.activeTab === 'input' && window.SISDA_FORMS) window.SISDA_FORMS.updateInputRoleUI();
    UI.showToast(isOpen ? 'Semua akses input pegawai dibuka' : 'Semua akses input pegawai dikunci');
    ['PPA', 'PEKARYA', 'POB'].forEach(r => {
      API.post({
        action: 'toggle_access',
        jabatan: r,
        diizinkan_input: isOpen,
        pesan_status: S.lockNote,
        actor: getActiveAccount().nama_lengkap
      });
    });
  }

  function saveAdminLockNote() {
    const el = document.getElementById('admin-lock-note');
    if (el) S.lockNote = el.value.trim();
    save();
    UI.showToast('Pesan pengumuman kunci akses disimpan');
  }

  // ═════════════════════════════════════════════════════════
  // RENDER ADMIN VIEW
  // ═════════════════════════════════════════════════════════

  function renderAdminView() {
    // Role toggle UI
    ['PPA', 'PEKARYA', 'POB'].forEach(role => {
      const isOpen = !!S.roleAccess[role];
      const toggle = document.getElementById(`toggle-role-${role}`);
      const statusText = document.getElementById(`status-text-${role}`);
      if (toggle) toggle.checked = isOpen;
      if (statusText) {
        statusText.textContent = isOpen ? 'STATUS: TERBUKA (OPEN)' : 'STATUS: DIKUNCI (LOCKED)';
        statusText.className = `text-[11px] font-bold mt-0.5 ${isOpen ? 'text-emerald-600' : 'text-rose-600'}`;
      }
    });

    const lockNoteEl = document.getElementById('admin-lock-note');
    if (lockNoteEl) lockNoteEl.value = S.lockNote;
    const countEl = document.getElementById('admin-total-count');
    if (countEl) countEl.textContent = S.assets.length;

    updateActiveAccountHud();

    // Render Tabel Akun
    const accTbody = document.getElementById('admin-accounts-tbody');
    if (accTbody) {
      accTbody.innerHTML = S.accounts.map(acc => `
        <tr>
          <td>
            <div class="flex items-center gap-2.5">
              <img src="${API.formatDriveToLh3(acc.url_foto_profil) || cfg.PLACEHOLDERS.staff}" alt="${acc.nama_lengkap}" class="w-8 h-8 rounded-xl object-cover bg-slate-100" onerror="this.src='${cfg.PLACEHOLDERS.staff}'" />
              <span class="font-bold text-slate-900">${acc.nama_lengkap}</span>
            </div>
          </td>
          <td class="font-mono text-slate-600">${acc.username}</td>
          <td><span class="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-extrabold">${acc.jabatan}</span></td>
          <td class="text-slate-600 font-semibold">${acc.korsda}</td>
          <td class="text-right">
            <button type="button" onclick="window.SISDA_FORMS.switchActiveAccount('${acc.id_akun}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold cursor-pointer border-none">Pakai</button>
            ${acc.id_akun !== 'USR-ADMIN-001' ? `<button type="button" onclick="window.SISDA_FORMS.deleteAccount('${acc.id_akun}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-[11px] font-bold cursor-pointer border-none">Hapus</button>` : ''}
          </td>
        </tr>
      `).join('');
    }

    // Render Tabel CRUD Pintu
    const tbody = document.getElementById('admin-crud-tbody');
    if (tbody) {
      tbody.innerHTML = S.assets.map((item, index) => {
        const sev = ST.getConditionSeverity(item);
        const dotColor = sev === 'RUSAK' ? '#EF4444' : (sev === 'SEDANG' ? '#F59E0B' : '#10B981');
        return `
          <tr>
            <td class="font-mono text-[11px] font-bold text-slate-500">${item.id}</td>
            <td class="font-extrabold text-slate-900">${item.nomenklatur}</td>
            <td>
              <span class="font-bold text-slate-800">${item.petugas}</span>
              <span class="ml-1 px-1.5 py-0.5 rounded-lg bg-slate-100 text-[10px] font-bold text-slate-600">${item.jabatan}</span>
            </td>
            <td class="text-slate-600 font-semibold">D.I. ${item.di} • ${item.korsda}</td>
            <td>
              <span class="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                <span class="w-2 h-2 rounded-full" style="background: ${dotColor};"></span>
                ${item.k_daun}
              </span>
            </td>
            <td class="text-right">
              <button type="button" onclick="window.SISDA_FORMS.openCrudModal(${index})" class="px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 font-bold text-[11px] cursor-pointer border-none">Edit</button>
              <button type="button" onclick="window.SISDA_FORMS.deleteCrudAsset(${index})" class="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-bold text-[11px] cursor-pointer border-none">Hapus</button>
            </td>
          </tr>
        `;
      }).join('');
    }

    // Render Tabel Pengaturan Label Default
    const labelTbody = document.getElementById('admin-label-settings-tbody');
    if (labelTbody) {
      labelTbody.innerHTML = S.assets.map((item, idx) => `
        <tr>
          <td class="font-extrabold text-slate-900">${item.nomenklatur}</td>
          <td class="text-slate-500 text-xs">${item.jenis || 'Pintu Air'}</td>
          <td class="text-right">
            <label class="ios-switch">
              <input type="checkbox" ${item.featured ? 'checked' : ''} onchange="window.SISDA_ADMIN.toggleAssetFeatured(${idx}, this.checked)" />
              <span class="ios-slider"></span>
            </label>
          </td>
        </tr>
      `).join('');
    }
  }

  // ═════════════════════════════════════════════════════════
  // TOGGLE LABEL FEATURED
  // ═════════════════════════════════════════════════════════

  function toggleAssetFeatured(index, isFeatured) {
    if (!S.assets[index]) return;
    S.assets[index].featured = isFeatured;
    
    // Sinkronkan dengan state.filteredAssets
    const filteredIdx = S.filteredAssets.findIndex(a => a.id === S.assets[index].id);
    if (filteredIdx >= 0) S.filteredAssets[filteredIdx].featured = isFeatured;
    
    // Simpan ke LocalStorage
    const customLabels = JSON.parse(localStorage.getItem('sisda_custom_labels') || '{}');
    customLabels[S.assets[index].id] = isFeatured;
    localStorage.setItem('sisda_custom_labels', JSON.stringify(customLabels));
    
    ST.save();
    MAP.renderMarkers();
    UI.showToast(`Label "${S.assets[index].nomenklatur}" ${isFeatured ? 'ditampilkan' : 'disembunyikan'}`);
  }

  async function saveLabelSettingsToGas() {
    UI.showToast('Menyinkronkan pengaturan label ke GAS...');
    // Simpan lokal (karena backend GAS mungkin belum punya endpoint khusus)
    save();
    UI.showToast('Pengaturan label berhasil disimpan secara lokal.');
  }

  // ═════════════════════════════════════════════════════════
  // KPI DASHBOARD
  // ═════════════════════════════════════════════════════════

  function updateDashboardKPIs() {
    const seed = window.SISDA_SEED;
    const delta = Math.max(0, S.assets.length - seed.IRRIGATION_DATA.length);
    const totalDisplay = 498 + delta;

    let baikCount = 468;
    let sedangCount = 15;
    let rusakCount = 15;

    S.assets.slice(seed.IRRIGATION_DATA.length).forEach(item => {
      const sev = ST.getConditionSeverity(item);
      if (sev === 'BAIK') baikCount++;
      else if (sev === 'SEDANG') sedangCount++;
      else rusakCount++;
    });

    const totalEl = document.getElementById('stat-total-pintu');
    if (totalEl) totalEl.textContent = totalDisplay.toLocaleString('id-ID');
    const miniTotal = document.getElementById('mini-total-pintu');
    if (miniTotal) miniTotal.textContent = totalDisplay.toLocaleString('id-ID');
    const baikEl = document.getElementById('kpi-baik');
    if (baikEl) baikEl.textContent = baikCount;
    const sedangEl = document.getElementById('kpi-sedang');
    if (sedangEl) sedangEl.textContent = sedangCount;
    const rusakEl = document.getElementById('kpi-rusak');
    if (rusakEl) rusakEl.textContent = rusakCount;
  }

  // ═════════════════════════════════════════════════════════
  // DATA TABLE + CSV
  // ═════════════════════════════════════════════════════════

  function renderDataTable() {
    const tbody = document.getElementById('data-table-body');
    if (!tbody) return;
    const query = (document.getElementById('table-search')?.value || '').toLowerCase();
    const korsda = document.getElementById('table-korsda-filter')?.value || 'ALL';

    const rows = S.assets.filter(item => {
      const mKorsda = korsda === 'ALL' || item.korsda === korsda;
      const mQuery = !query ||
        item.nomenklatur.toLowerCase().includes(query) ||
        item.petugas.toLowerCase().includes(query) ||
        item.saluran.toLowerCase().includes(query);
      return mKorsda && mQuery;
    });

    tbody.innerHTML = rows.map(item => {
      const sev = ST.getConditionSeverity(item);
      const badgeCls = sev === 'RUSAK'
        ? 'bg-rose-100 text-rose-700'
        : (sev === 'SEDANG' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700');

      return `
        <tr>
          <td>
            <div class="font-mono text-[10px] font-bold text-slate-400">${item.id}</div>
            <div class="font-extrabold text-slate-900">${item.nomenklatur}</div>
          </td>
          <td>
            <div class="font-bold text-slate-800">D.I. ${item.di}</div>
            <div class="text-[11px] text-slate-500">Korsda ${item.korsda} • ${item.saluran}</div>
          </td>
          <td>
            <div class="font-bold text-slate-800">${item.petugas}</div>
            <span class="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 text-[10px] font-bold">${item.jabatan}</span>
          </td>
          <td>
            <div class="font-semibold text-slate-700">${item.jenis}</div>
            <div class="text-[11px] font-mono text-slate-500">H1:${item.h1} | H:${item.h} | B:${item.b}</div>
          </td>
          <td>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${badgeCls}">${item.k_daun}</span>
          </td>
          <td class="text-right">
            <button type="button" onclick="window.SISDA_ADMIN.locateFromTable('${item.id}')" class="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-600 font-bold text-[11px] cursor-pointer border-none">Lihat di Peta</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function locateFromTable(id) {
    const item = S.assets.find(a => a.id === id);
    if (!item) return;
    UI.switchTab('overview');
    MAP.flyTo(item.lat, item.lng, 15);
    setTimeout(() => UI.openDetailDrawer(item), 380);
  }

  function exportCSV() {
    const headers = ['id_pintu', 'nomen_klatur', 'nama_petugas', 'jabatan', 'daerah_irigasi', 'korsda', 'nama_saluran', 'jenis_pintu', 'lat', 'lng', 'H1', 'H', 'B', 't', 'k_daun_pintu', 'keterangan'];
    const csvRows = [headers.join(',')];
    S.assets.forEach(r => {
      const vals = [
        r.id, r.nomenklatur, r.petugas, r.jabatan, r.di, r.korsda,
        r.saluran, r.jenis, r.lat, r.lng, r.h1, r.h, r.b, r.t, r.k_daun, r.ket
      ].map(v => `"${String(v || '').replace(/"/g, '""')}"`);
      csvRows.push(vals.join(','));
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SISDA_PUPR_Pengawasan_Irigasi_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    UI.showToast('File CSV berhasil diunduh');
  }

  // ═════════════════════════════════════════════════════════
  // RESET DATASET
  // ═════════════════════════════════════════════════════════

  function resetDefaultDataset() {
    if (!confirm('Reset seluruh data bangunan ke dataset awal? Semua perubahan lokal akan hilang (data Spreadsheet tetap aman).')) return;
    ST.resetToSeed();
    UI.applyMapFilters();
    updateDashboardKPIs();
    renderAdminView();
    renderDataTable();
    UI.closeDetailDrawer();
    UI.showToast('Dataset bangunan direset ke data awal');
  }

  // ═════════════════════════════════════════════════════════
  // PUBLIC API
  // ═════════════════════════════════════════════════════════

  return {
    getActiveAccount,
    updateActiveAccountHud,
    updateHudAccessSummary,
    toggleRoleAccess,
    setAllRolesAccess,
    saveAdminLockNote,
    renderAdminView,
    updateDashboardKPIs,
    renderDataTable,
    locateFromTable,
    exportCSV,
    resetDefaultDataset,
    toggleAssetFeatured,
    saveLabelSettingsToGas
  };
})();

console.log('[SISDA] admin.js loaded');
