/**
 * ============================================================================
 * SISDA PUPR — FORMS MODULE
 * Input lapangan pegawai, CRUD modal, akun manajemen, GAS modal, file upload,
 * GPS, inline new staff, syncDrivePreview.
 * Bergantung pada: config.js, state.js, api.js, map.js, ui.js
 * ============================================================================
 */

window.SISDA_FORMS = (function () {
  'use strict';

  const cfg = window.SISDA_CONFIG;
  const ST = window.SISDA_STATE;
  const S = ST.state;
  const save = ST.save;
  const API = window.SISDA_API;
  const MAP = window.SISDA_MAP;
  const UI = window.SISDA_UI;

  // ═════════════════════════════════════════════════════════
  // STAFF ROLE SELECTION
  // ═════════════════════════════════════════════════════════

  function selectStaffRole(role) {
    S.selectedStaffRole = role;
    document.querySelectorAll('.staff-role-btn').forEach(btn => {
      btn.classList.remove('bg-indigo-600', 'text-white', 'font-extrabold');
      btn.classList.add('text-slate-600', 'font-bold', 'bg-transparent');
    });
    const activeBtn = document.getElementById(`role-btn-${role}`);
    if (activeBtn) {
      activeBtn.classList.add('bg-indigo-600', 'text-white', 'font-extrabold');
      activeBtn.classList.remove('text-slate-600', 'font-bold', 'bg-transparent');
    }
    updateInputRoleUI();
  }

  function updateInputRoleUI() {
    const role = S.selectedStaffRole;
    const isOpen = !!S.roleAccess[role];
    const lockedBox = document.getElementById('input-locked-state');
    const formBox = document.getElementById('staff-input-form');
    if (!lockedBox || !formBox) return;

    const roleFullNames = {
      PPA: 'PPA (Petugas Pintu Air)',
      PEKARYA: 'PEKARYA (Pekarya Saluran Irigasi)',
      POB: 'POB (Petugas Operasi Bendung)'
    };

    if (isOpen) {
      lockedBox.classList.add('hidden');
      formBox.classList.remove('hidden');
      const badge = document.getElementById('active-role-badge');
      if (badge) badge.textContent = roleFullNames[role];
    } else {
      formBox.classList.add('hidden');
      lockedBox.classList.remove('hidden');
      const lockName = document.getElementById('locked-role-name');
      if (lockName) lockName.textContent = role;
      const lockMsg = document.getElementById('locked-admin-message');
      if (lockMsg) lockMsg.textContent = S.lockNote;
    }
  }

  // ═════════════════════════════════════════════════════════
  // GPS
  // ═════════════════════════════════════════════════════════

  function getGPSLocation() {
    if (!navigator.geolocation) {
      UI.showToast('Browser tidak mendukung GPS');
      return;
    }
    UI.showToast('Mengambil titik koordinat satelit...');
    navigator.geolocation.getCurrentPosition(
      pos => {
        const coordInput = document.getElementById('inp-koordinat');
        if (coordInput) coordInput.value = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
        UI.showToast('Koordinat GPS berhasil diperbarui');
      },
      () => UI.showToast('Gagal mengakses GPS, pastikan izin lokasi aktif')
    );
  }

  // ═════════════════════════════════════════════════════════
  // FILE UPLOAD & PREVIEW
  // ═════════════════════════════════════════════════════════

    function handleImageFileUpload(fileInput, targetInputId, previewImgId) {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    
    // Cek ukuran file (maksimal 2MB agar tidak crash browser)
    if (file.size > 2 * 1024 * 1024) {
      UI.showToast('Ukuran file terlalu besar. Maksimal 2MB.');
      fileInput.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = function (ev) {
      const dataUrl = String(ev.target.result || '');
      const targetInp = document.getElementById(targetInputId);
      
      // Simpan string base64 ke input text agar bisa dibaca saat submit
      if (targetInp) targetInp.value = dataUrl; 
      
      const prevImg = document.getElementById(previewImgId);
      if (prevImg && dataUrl) prevImg.src = dataUrl;
      
      UI.showToast(`Foto "${file.name}" siap diunggah`);
    };
    reader.readAsDataURL(file);
  }

  // ═════════════════════════════════════════════════════════
  // INLINE NEW STAFF (dropdown + box)
  // ═════════════════════════════════════════════════════════

  function populateChannelStaffSelects() {
    const staffAccounts = S.accounts.filter(a => ['PPA', 'PEKARYA', 'POB', 'ADMIN'].includes(a.jabatan));
    const optionsHtml = `<option value="">-- Pilih Petugas Pengawas Saluran --</option>` +
      `<option value="__NEW__">+ Tambah Pegawai Baru...</option>` +
      staffAccounts.map(a => `<option value="${a.id_akun}">${a.nama_lengkap} [${a.jabatan} • ${a.korsda}]</option>`).join('');

    ['draw-channel-staff', 'ch-staff'].forEach(selId => {
      const el = document.getElementById(selId);
      if (el) {
        const currentVal = el.value;
        el.innerHTML = optionsHtml;
        if (currentVal && currentVal !== '__NEW__') el.value = currentVal;
      }
    });

    const filterEl = document.getElementById('filter-channel-staff');
    if (filterEl) {
      const prev = filterEl.value || 'ALL';
      filterEl.innerHTML = `<option value="ALL">Semua Petugas</option>` +
        staffAccounts.map(a => `<option value="${a.id_akun}">${a.nama_lengkap} (${a.jabatan})</option>`).join('');
      filterEl.value = prev;
    }
  }

  function toggleNewStaffInline(prefix, val) {
    const box = document.getElementById(`${prefix}-new-staff-box`);
    if (!box) return;
    if (val === '__NEW__') {
      box.classList.remove('hidden');
      const inp = document.getElementById(`${prefix}-new-staff-name`);
      if (inp) inp.focus();
    } else {
      box.classList.add('hidden');
    }
  }

  async function resolveOrCreateChannelStaff(prefix, korsda) {
    const selectEl = document.getElementById(`${prefix}-staff`);
    const selectVal = selectEl?.value || '';

    if (selectVal === '__NEW__') {
      const rawName = (document.getElementById(`${prefix}-new-staff-name`)?.value || '').trim();
      const role = document.getElementById(`${prefix}-new-staff-role`)?.value || 'PPA';
      if (!rawName) return null;

      const slug = rawName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '') || 'petugas';
      const newAcc = {
        id_akun: `USR-${role}-${String(Date.now()).slice(-4)}`,
        username: `${slug}.${String(Date.now()).slice(-2)}`,
        nama_lengkap: rawName,
        jabatan: role,
        korsda: korsda || 'Bangorejo',
        url_foto_profil: ''
      };
      S.accounts.push(newAcc);
      save();
      populateChannelStaffSelects();
      toggleNewStaffInline(prefix, '');
      const nameEl = document.getElementById(`${prefix}-new-staff-name`);
      if (nameEl) nameEl.value = '';
      await API.post({ action: 'create_account', account: newAcc });
      return newAcc;
    }
    return S.accounts.find(a => a.id_akun === selectVal) || null;
  }

  // ═════════════════════════════════════════════════════════
  // SUBMIT STAFF REPORT (Input Lapangan)
  // ═════════════════════════════════════════════════════════

    async function submitStaffReport(e) {
    e.preventDefault();
    const role = S.selectedStaffRole;
    if (!S.roleAccess[role]) { UI.showToast(`Akses input dikunci!`); return; }

    UI.showToast('Mengunggah foto & menyimpan laporan...');

    // Helper Upload Base64
    async function uploadBase64(inputId, category) {
      const val = document.getElementById(inputId)?.value || '';
      if (!val.startsWith('data:image/')) return val; // Bukan file baru, gunakan URL biasa
      
      const mimeMatch = val.match(/^data:([^;]+);base64,/);
      const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
      try {
        const res = await API.post({ action: 'upload_image', base64Data: val, fileName: 'upload_' + Date.now(), mimeType: mime, category: category });
        // Catatan: Karena API.post menggunakan no-cors, kita tidak bisa membaca response langsung.
        // Solusi: Gunakan API.pull untuk mendapatkan URL terbaru, ATAU simpan base64 sementara di localStorage.
        // Untuk saat ini, kita simpan base64-nya agar tetap muncul di UI.
        return val; 
      } catch(err) { return val; }
    }

    // Ambil URL (baik dari input text maupun upload file)
    const urlFotoPetugas = await uploadBase64('inp-foto-petugas', 'PROFILE');
    const urlFoto1 = await uploadBase64('inp-foto1', 'BARU');

    const newRecord = {
      id: `DI-${di.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      nomenklatur: document.getElementById('inp-nomenklatur').value.trim(),
      petugas: document.getElementById('inp-petugas').value.trim().toUpperCase(),
      jabatan: role,
      di: di,
      korsda: document.getElementById('inp-korsda').value,
      saluran: document.getElementById('inp-saluran').value.trim(),
      jenis: document.getElementById('inp-jenis').value,
      lat: lat,
      lng: lng,
      h1: parseFloat(document.getElementById('inp-h1').value) || 0,
      h: parseFloat(document.getElementById('inp-h').value) || 0,
      b: parseFloat(document.getElementById('inp-b').value) || 0,
      t: document.getElementById('inp-t').value || '1',
      k_daun: document.getElementById('inp-k-daun').value,
      k_drat: document.getElementById('inp-k-drat').value,
      k_rangka: document.getElementById('inp-k-rangka').value,
      ket: document.getElementById('inp-ket').value.trim() || 'Laporan lapangan baru',
      url_foto_petugas: API.formatDriveToLh3(document.getElementById('inp-foto-petugas').value),
      url_foto_pintu1: API.formatDriveToLh3(document.getElementById('inp-foto1').value) || '',
      url_foto_pintu2: API.formatDriveToLh3(document.getElementById('inp-foto2').value),
      url_foto_pintu3: API.formatDriveToLh3(document.getElementById('inp-foto3').value),
      url_foto_pintu4: API.formatDriveToLh3(document.getElementById('inp-foto4').value),
      iframe_360: API.extractIframeSrc(document.getElementById('inp-iframe360').value),
      featured: true,
      badgeColor: 'emerald'
    };

    S.assets.unshift(newRecord);
    save();
    UI.applyMapFilters();
    if (window.SISDA_ADMIN) window.SISDA_ADMIN.updateDashboardKPIs();

    // Kirim ke GAS
    const activeAcc = ST.getActiveAccount();
    await API.post({
      action: 'create_record',
      record: {
        id_pintu: newRecord.id,
        nomen_klatur: newRecord.nomenklatur,
        nama_petugas_pob_ppa_pky: newRecord.petugas,
        jabatan: newRecord.jabatan,
        daerah_irigasi: newRecord.di,
        korsda: newRecord.korsda,
        nama_saluran: newRecord.saluran,
        jenis_pintu: newRecord.jenis,
        koordinat: `${newRecord.lat}, ${newRecord.lng}`,
        H1: newRecord.h1,
        H: newRecord.h,
        B: newRecord.b,
        t: newRecord.t,
        k_daun_pintu: newRecord.k_daun,
        'K-drat_stang': newRecord.k_drat,
        k_rangka: newRecord.k_rangka,
        keterangan: newRecord.ket,
        url_foto_petugas: newRecord.url_foto_petugas,
        url_foto_pintu1: newRecord.url_foto_pintu1,
        url_foto_pintu2: newRecord.url_foto_pintu2,
        url_foto_pintu3: newRecord.url_foto_pintu3,
        url_foto_pintu4: newRecord.url_foto_pintu4,
        iframe_360: newRecord.iframe_360
      },
      actor: activeAcc.nama_lengkap,
      actorRole: activeAcc.jabatan,
      isAdmin: activeAcc.jabatan === 'ADMIN'
    });

    e.target.reset();
    const coordInp = document.getElementById('inp-koordinat');
    if (coordInp) coordInp.value = '-8.4520, 114.1320';
    const prevImg = document.getElementById('preview-inp-petugas');
    if (prevImg) prevImg.src = cfg.PLACEHOLDERS.staff;

    UI.showToast(`Laporan ${newRecord.nomenklatur} (${role}) berhasil disimpan!`);
    UI.switchTab('overview');
    MAP.flyTo(newRecord.lat, newRecord.lng, 15);
    setTimeout(() => UI.openDetailDrawer(newRecord), 400);
  }

  // ═════════════════════════════════════════════════════════
  // CRUD MODAL
  // ═════════════════════════════════════════════════════════

  function openCrudModal(index) {
    if (index === undefined) index = -1;
    const modal = document.getElementById('crud-modal');
    if (!modal) return;
    document.getElementById('crud-edit-index').value = index;

    if (index >= 0 && S.assets[index]) {
      const item = S.assets[index];
      const setVal = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.value = v !== undefined && v !== null ? v : '';
      };
      const titleEl = document.getElementById('crud-modal-title');
      if (titleEl) titleEl.textContent = `Edit Bangunan: ${item.nomenklatur}`;
      setVal('crud-id', item.id);
      setVal('crud-nomenklatur', item.nomenklatur);
      setVal('crud-petugas', item.petugas);
      setVal('crud-jabatan', item.jabatan);
      setVal('crud-di', item.di);
      setVal('crud-korsda', item.korsda);
      setVal('crud-saluran', item.saluran);
      setVal('crud-jenis', item.jenis);
      setVal('crud-lat', item.lat);
      setVal('crud-lng', item.lng);
      setVal('crud-h1', item.h1);
      setVal('crud-h', item.h);
      setVal('crud-b', item.b);
      setVal('crud-t', item.t);
      setVal('crud-k-daun', item.k_daun);
      setVal('crud-k-drat', item.k_drat);
      setVal('crud-k-rangka', item.k_rangka);
      setVal('crud-foto-petugas', item.url_foto_petugas);
      setVal('crud-iframe360', item.iframe_360);
      setVal('crud-foto1', item.url_foto_pintu1);
      setVal('crud-foto2', item.url_foto_pintu2);
      setVal('crud-foto3', item.url_foto_pintu3);
      setVal('crud-foto4', item.url_foto_pintu4);
      setVal('crud-ket', item.ket);
    } else {
      const titleEl = document.getElementById('crud-modal-title');
      if (titleEl) titleEl.textContent = 'Tambah Bangunan Pintu Air Baru';
      const newId = `DI-${new Date().getFullYear().toString().slice(-2)}${Math.floor(1000 + Math.random() * 9000)}`;
      const setVal = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.value = v;
      };
      setVal('crud-id', newId);
      setVal('crud-nomenklatur', '');
      setVal('crud-petugas', '');
      setVal('crud-jabatan', 'PPA');
      setVal('crud-di', 'Baru');
      setVal('crud-korsda', 'Bangorejo');
      setVal('crud-saluran', '');
      setVal('crud-jenis', 'Type A Pintu Plat');
      setVal('crud-lat', '');
      setVal('crud-lng', '');
      setVal('crud-h1', '');
      setVal('crud-h', '');
      setVal('crud-b', '');
      setVal('crud-t', '1');
      setVal('crud-k-daun', 'Beroperasi dengan baik');
      setVal('crud-k-drat', 'Beroperasi dengan baik');
      setVal('crud-k-rangka', 'Beroperasi dengan baik');
      setVal('crud-foto-petugas', '');
      setVal('crud-iframe360', '');
      setVal('crud-foto1', '');
      setVal('crud-foto2', '');
      setVal('crud-foto3', '');
      setVal('crud-foto4', '');
      setVal('crud-ket', '');
    }

    modal.classList.remove('panel-hidden');
    modal.classList.add('panel-visible');
  }

  function closeCrudModal() {
    const modal = document.getElementById('crud-modal');
    if (!modal) return;
    modal.classList.remove('panel-visible');
    modal.classList.add('panel-hidden');
  }

  async function saveCrudAsset(e) {
    e.preventDefault();
    const editIndex = parseInt(document.getElementById('crud-edit-index').value, 10);
    const lat = parseFloat(document.getElementById('crud-lat').value);
    const lng = parseFloat(document.getElementById('crud-lng').value);

    if (isNaN(lat) || isNaN(lng)) {
      UI.showToast('Koordinat Lat/Lng wajib berupa angka valid');
      return;
    }

    const record = {
      id: document.getElementById('crud-id').value.trim(),
      nomenklatur: document.getElementById('crud-nomenklatur').value.trim(),
      petugas: document.getElementById('crud-petugas').value.trim().toUpperCase(),
      jabatan: document.getElementById('crud-jabatan').value,
      di: document.getElementById('crud-di').value,
      korsda: document.getElementById('crud-korsda').value,
      saluran: document.getElementById('crud-saluran').value.trim(),
      jenis: document.getElementById('crud-jenis').value.trim(),
      lat: lat,
      lng: lng,
      h1: parseFloat(document.getElementById('crud-h1').value) || 0,
      h: parseFloat(document.getElementById('crud-h').value) || 0,
      b: parseFloat(document.getElementById('crud-b').value) || 0,
      t: document.getElementById('crud-t').value || '1',
      k_daun: document.getElementById('crud-k-daun').value,
      k_drat: document.getElementById('crud-k-drat').value,
      k_rangka: document.getElementById('crud-k-rangka').value,
      ket: document.getElementById('crud-ket').value.trim(),
      url_foto_petugas: API.formatDriveToLh3(document.getElementById('crud-foto-petugas').value),
      url_foto_pintu1: API.formatDriveToLh3(document.getElementById('crud-foto1').value),
      url_foto_pintu2: API.formatDriveToLh3(document.getElementById('crud-foto2').value),
      url_foto_pintu3: API.formatDriveToLh3(document.getElementById('crud-foto3').value),
      url_foto_pintu4: API.formatDriveToLh3(document.getElementById('crud-foto4').value),
      iframe_360: API.extractIframeSrc(document.getElementById('crud-iframe360').value),
      featured: true,
      badgeColor: editIndex >= 0 && S.assets[editIndex] ? S.assets[editIndex].badgeColor : 'indigo'
    };

    const isUpdate = editIndex >= 0 && S.assets[editIndex];
    let originalId = null;
    let originalDi = null;

    if (isUpdate) {
      originalId = S.assets[editIndex].id;
      originalDi = S.assets[editIndex].di;
      S.assets[editIndex] = record;
      UI.showToast(`Data "${record.nomenklatur}" berhasil diperbarui`);
    } else {
      S.assets.unshift(record);
      UI.showToast(`Bangunan "${record.nomenklatur}" berhasil ditambahkan`);
    }

    save();
    closeCrudModal();
    UI.applyMapFilters();
    if (window.SISDA_ADMIN) {
      window.SISDA_ADMIN.updateDashboardKPIs();
      window.SISDA_ADMIN.renderAdminView();
      if (S.activeTab === 'data') window.SISDA_ADMIN.renderDataTable();
    }

    const activeAcc = ST.getActiveAccount();
    const gasPayload = {
      action: isUpdate ? 'update_record' : 'create_record',
      record: {
        id_pintu: record.id,
        nomen_klatur: record.nomenklatur,
        nama_petugas_pob_ppa_pky: record.petugas,
        jabatan: record.jabatan,
        daerah_irigasi: record.di,
        korsda: record.korsda,
        nama_saluran: record.saluran,
        jenis_pintu: record.jenis,
        koordinat: `${record.lat}, ${record.lng}`,
        H1: record.h1, H: record.h, B: record.b, t: record.t,
        k_daun_pintu: record.k_daun,
        'K-drat_stang': record.k_drat,
        k_rangka: record.k_rangka,
        keterangan: record.ket,
        url_foto_petugas: record.url_foto_petugas,
        url_foto_pintu1: record.url_foto_pintu1,
        url_foto_pintu2: record.url_foto_pintu2,
        url_foto_pintu3: record.url_foto_pintu3,
        url_foto_pintu4: record.url_foto_pintu4,
        iframe_360: record.iframe_360
      },
      actor: activeAcc.nama_lengkap,
      actorRole: activeAcc.jabatan
    };

    // Jika ID berubah saat update, hapus record lama dulu
    if (isUpdate && originalId && originalId !== record.id) {
      await API.post({
        action: 'delete_record',
        id_pintu: originalId,
        daerah_irigasi: originalDi || record.di,
        actor: activeAcc.nama_lengkap
      });
    }

    await API.post(gasPayload);
  }

  async function deleteCrudAsset(index) {
    const item = S.assets[index];
    if (!item) return;
    if (!confirm(`Hapus bangunan "${item.nomenklatur}" (${item.id})? Tindakan ini tidak bisa dibatalkan.`)) return;

    S.assets.splice(index, 1);
    save();
    UI.applyMapFilters();
    if (window.SISDA_ADMIN) {
      window.SISDA_ADMIN.updateDashboardKPIs();
      window.SISDA_ADMIN.renderAdminView();
      if (S.activeTab === 'data') window.SISDA_ADMIN.renderDataTable();
    }
    UI.closeDetailDrawer();
    UI.showToast(`Bangunan "${item.nomenklatur}" dihapus`);

    const activeAcc = ST.getActiveAccount();
    await API.post({
      action: 'delete_record',
      id_pintu: item.id,
      daerah_irigasi: item.di,
      actor: activeAcc.nama_lengkap
    });
  }

  function editCurrentDetailAsset() {
    if (!S.selectedAsset) return;
    const idx = S.assets.findIndex(a => a.id === S.selectedAsset.id);
    if (idx >= 0) openCrudModal(idx);
  }

  // ═════════════════════════════════════════════════════════
  // ACCOUNT MANAGEMENT
  // ═════════════════════════════════════════════════════════

  async function createAccount(e) {
    e.preventDefault();
    const nama = document.getElementById('acc-nama').value.trim();
    const username = document.getElementById('acc-user').value.trim();
    const jabatan = document.getElementById('acc-role').value;
    const korsda = document.getElementById('acc-korsda').value;
    const foto = API.formatDriveToLh3(document.getElementById('acc-foto').value);

    const newAcc = {
      id_akun: `USR-${jabatan}-${String(Date.now()).slice(-4)}`,
      username: username,
      nama_lengkap: nama,
      jabatan: jabatan,
      korsda: korsda,
      url_foto_profil: foto
    };

    S.accounts.push(newAcc);
    save();
    if (window.SISDA_ADMIN) window.SISDA_ADMIN.renderAdminView();
    populateChannelStaffSelects();
    e.target.reset();
    UI.showToast(`Akun ${nama} (${jabatan}) ditambahkan`);

    await API.post({ action: 'create_account', account: newAcc });
  }

  async function deleteAccount(idAkun) {
    if (idAkun === 'USR-ADMIN-001') {
      UI.showToast('Akun utama Administrator tidak dapat dihapus');
      return;
    }
    S.accounts = S.accounts.filter(a => a.id_akun !== idAkun);
    if (S.activeAccountId === idAkun) {
      S.activeAccountId = S.accounts[0]?.id_akun || 'USR-ADMIN-001';
    }
    save();
    if (window.SISDA_ADMIN) {
      window.SISDA_ADMIN.renderAdminView();
      window.SISDA_ADMIN.updateActiveAccountHud();
    }
    populateChannelStaffSelects();
    UI.showToast('Akun pegawai dihapus');

    await API.post({ action: 'delete_account', id_akun: idAkun });
  }

  function switchActiveAccount(accId) {
    S.activeAccountId = accId;
    save();
    if (window.SISDA_ADMIN) window.SISDA_ADMIN.updateActiveAccountHud();
    const acc = ST.getActiveAccount();
    if (acc && ['PPA', 'PEKARYA', 'POB'].includes(acc.jabatan)) {
      selectStaffRole(acc.jabatan);
    }
    UI.showToast(`Akun aktif diganti ke ${acc.nama_lengkap} (${acc.jabatan})`);
  }

  // ═════════════════════════════════════════════════════════
  // GAS MODAL
  // ═════════════════════════════════════════════════════════

  function openGasModal() {
    const input = document.getElementById('gas-endpoint-url');
    if (input) input.value = S.gasUrl || cfg.GAS_ENDPOINT;
    const modal = document.getElementById('gas-modal');
    if (modal) { modal.classList.remove('panel-hidden'); modal.classList.add('panel-visible'); }
  }

  function closeGasModal() {
    const modal = document.getElementById('gas-modal');
    if (!modal) return;
    modal.classList.remove('panel-visible');
    modal.classList.add('panel-hidden');
  }

  async function saveAndSyncGas() {
    const input = document.getElementById('gas-endpoint-url');
    const url = (input?.value || '').trim();
    if (!url || !/^https?:\/\//.test(url)) {
      UI.showToast('URL endpoint GAS tidak valid');
      return;
    }
    S.gasUrl = url;
    save();
    UI.showToast('URL endpoint GAS disimpan, memulai sinkronisasi...');
    await window.SISDA_APP.pullFromGas(false);
    closeGasModal();
  }

  function resetGasToDefault() {
    S.gasUrl = cfg.GAS_ENDPOINT;
    save();
    const input = document.getElementById('gas-endpoint-url');
    if (input) input.value = cfg.GAS_ENDPOINT;
    UI.showToast('URL endpoint GAS direset ke default');
  }

  // ═════════════════════════════════════════════════════════
  // PUBLIC API
  // ═════════════════════════════════════════════════════════

  return {
    selectStaffRole,
    updateInputRoleUI,
    getGPSLocation,
    handleImageFileUpload,
    syncDrivePreview,
    populateChannelStaffSelects,
    toggleNewStaffInline,
    resolveOrCreateChannelStaff,
    submitStaffReport,
    openCrudModal,
    closeCrudModal,
    saveCrudAsset,
    deleteCrudAsset,
    editCurrentDetailAsset,
    createAccount,
    deleteAccount,
    switchActiveAccount,
    openGasModal,
    closeGasModal,
    saveAndSyncGas,
    resetGasToDefault
  };
})();

console.log('[SISDA] forms.js loaded');
