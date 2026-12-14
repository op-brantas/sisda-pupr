/**
 * ============================================================================
 * SISDA PUPR — API LAYER
 * Komunikasi dengan Google Apps Script backend.
 * Bergantung pada: config.js, state.js
 * ============================================================================
 */

window.SISDA_API = (function () {
  'use strict';

  const cfg = window.SISDA_CONFIG;

  // ─────────────────────────────────────────────────────────
  // HELPERS: Google Drive URL → lh3 format
  // ─────────────────────────────────────────────────────────

  /**
   * Konversi berbagai bentuk URL Google Drive ke format lh3.
   * Support:
   * - https://drive.google.com/file/d/{ID}/view
   * - https://drive.google.com/open?id={ID}
   * - https://lh3.googleusercontent.com/d/{ID}
   * - data:image/... (base64) — dibiarkan
   */
  function formatDriveToLh3(url) {
    const str = String(url || '').trim();
    if (!str) return '';
    if (str.startsWith('data:image/')) return str;
    if (str.includes('lh3.googleusercontent.com/d/')) return str;

    const dMatch = str.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
    if (dMatch && dMatch[1]) return `https://lh3.googleusercontent.com/d/${dMatch[1]}`;

    const idMatch = str.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
    if (idMatch && idMatch[1]) return `https://lh3.googleusercontent.com/d/${idMatch[1]}`;

    return str;
  }

  /**
   * Ekstrak src dari string iframe HTML atau URL mentah.
   * - `<iframe src="...">` → `...`
   * - `https://...` → `https://...`
   */
  function extractIframeSrc(raw) {
    const str = String(raw || '').trim();
    if (!str) return '';
    const m = str.match(/src=["']([^"']+)["']/i);
    return m && m[1] ? m[1].trim() : str;
  }

  // ─────────────────────────────────────────────────────────
  // FETCH: POST ke GAS (no-cors, fire-and-forget)
  // ─────────────────────────────────────────────────────────

  /**
   * Kirim payload ke GAS via POST.
   * Menggunakan no-cors karena GAS tidak mengirim CORS header.
   * Response tidak bisa dibaca — untuk baca data gunakan pull().
   */
  async function post(payload) {
    const endpoint = window.SISDA_STATE.state.gasUrl || cfg.GAS_ENDPOINT;
    if (!endpoint) {
      console.warn('[api] POST skipped — no endpoint configured');
      return null;
    }
    try {
      await fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      return true;
    } catch (err) {
      console.warn('[api] POST fallback warning:', err);
      return false;
    }
  }

  // ─────────────────────────────────────────────────────────
  // FETCH: GET ke GAS (dengan CORS)
  // ─────────────────────────────────────────────────────────

  /**
   * Pull data dari GAS via GET ?action=init.
   * Return: { ok, records, channels, accounts, access, folders, timestamp } atau null
   */
  async function pull() {
    const endpoint = window.SISDA_STATE.state.gasUrl || cfg.GAS_ENDPOINT;
    if (!endpoint) return null;
    try {
      const res = await fetch(`${endpoint}?action=init`, { method: 'GET' });
      if (!res.ok) {
        console.warn('[api] Pull HTTP error:', res.status);
        return null;
      }
      const data = await res.json();
      return data;
    } catch (err) {
      console.warn('[api] Pull error (CORS/network):', err);
      return null;
    }
  }

  /**
   * Ping endpoint untuk test koneksi.
   */
  async function ping() {
    const endpoint = window.SISDA_STATE.state.gasUrl || cfg.GAS_ENDPOINT;
    try {
      const res = await fetch(`${endpoint}?action=ping`, { method: 'GET' });
      return await res.json();
    } catch (err) {
      return { ok: false, error: err.message || String(err) };
    }
  }

  // ─────────────────────────────────────────────────────────
  // MERGE HELPERS: Gabungkan data GAS → state
  // ─────────────────────────────────────────────────────────

  /**
   * Konversi 1 record dari GAS (spreadsheet row) ke format asset frontend.
   * Return null jika koordinat invalid.
   */
  function gasRecordToAsset(r, idx) {
    const coordParts = String(r.koordinat || '').split(',');
    const lat = parseFloat(coordParts[0]);
    const lng = parseFloat(coordParts[1]);
    if (isNaN(lat) || isNaN(lng)) return null;

    return {
      id: r.id_pintu || ('GAS-' + (idx + 1)),
      nomenklatur: r.nomen_klatur || 'Bangunan Irigasi',
      petugas: r.nama_petugas_pob_ppa_pky || 'PETUGAS',
      jabatan: String(r.jabatan || 'PPA').toUpperCase(),
      di: String(r.daerah_irigasi || 'Baru').toLowerCase().includes('porolinggo') ? 'Porolinggo' : 'Baru',
      korsda: r.korsda || 'Bangorejo',
      saluran: r.nama_saluran || 'Saluran Irigasi',
      jenis: r.jenis_pintu || 'Pintu Air',
      lat: lat,
      lng: lng,
      h1: r.H1 || 0,
      h: r.H || 0,
      b: r.B || 0,
      t: r.t || '1',
      k_daun: r.k_daun_pintu || 'Beroperasi dengan baik',
      k_drat: r['K-drat_stang'] || 'Beroperasi dengan baik',
      k_rangka: r.k_rangka || 'Beroperasi dengan baik',
      ket: r.keterangan || '',
      url_foto_petugas: formatDriveToLh3(r.url_foto_petugas || ''),
      url_foto_pintu1: formatDriveToLh3(r.url_foto_pintu1 || r['URL Foto'] || ''),
      url_foto_pintu2: formatDriveToLh3(r.url_foto_pintu2 || ''),
      url_foto_pintu3: formatDriveToLh3(r.url_foto_pintu3 || ''),
      url_foto_pintu4: formatDriveToLh3(r.url_foto_pintu4 || ''),
      iframe_360: extractIframeSrc(r.iframe_360 || ''),
      featured: idx < 6,
      badgeColor: 'indigo'
    };
  }

  /**
   * Konversi 1 channel record dari GAS ke format frontend.
   */
  function gasChannelToChannel(raw) {
    let coordsArr = [];
    if (Array.isArray(raw.coords)) {
      coordsArr = raw.coords;
    } else if (typeof raw.koordinat_json === 'string') {
      try { coordsArr = JSON.parse(raw.koordinat_json || '[]'); } catch (e) { coordsArr = []; }
    }
    return {
      id_saluran: String(raw.id_saluran || raw.id || ('CH-' + Date.now())).trim(),
      nama_saluran: raw.nama_saluran || raw.nama || 'Saluran Irigasi',
      jenis_saluran: raw.jenis_saluran || raw.jenis || 'Primer',
      daerah_irigasi: raw.daerah_irigasi || raw.di || 'Baru',
      korsda: raw.korsda || 'Bangorejo',
      id_pegawai: raw.id_pegawai || '',
      nama_pegawai: raw.nama_pegawai || '',
      jabatan_pegawai: raw.jabatan_pegawai || '',
      panjang_meter: Number(raw.panjang_meter || 0),
      coords: coordsArr
    };
  }

  /**
   * Merge response GAS ke state (accounts, access, channels, records).
   * Return jumlah data yang berhasil di-merge.
   */
  function mergeGasResponse(data, state) {
    const stats = { accounts: 0, channels: 0, records: 0 };

    // Merge access role
    if (data.access) {
      ['PPA', 'PEKARYA', 'POB'].forEach(role => {
        if (data.access[role] && typeof data.access[role].diizinkan_input === 'boolean') {
          state.roleAccess[role] = data.access[role].diizinkan_input;
        }
      });
    }

    // Merge accounts
    if (Array.isArray(data.accounts) && data.accounts.length > 0) {
      state.accounts = data.accounts.map(a => ({
        id_akun: a.id_akun || ('USR-' + Date.now()),
        username: a.username || 'petugas',
        nama_lengkap: a.nama_lengkap || a.username || 'Petugas',
        jabatan: String(a.jabatan || 'PPA').toUpperCase(),
        korsda: a.korsda || 'Bangorejo',
        url_foto_profil: formatDriveToLh3(a.url_foto_profil || '')
      }));
      stats.accounts = state.accounts.length;
    }

    // Merge channels (path saluran)
    if (Array.isArray(data.channels) && data.channels.length > 0) {
      const remoteChannels = data.channels
        .map(gasChannelToChannel)
        .filter(c => c.coords.length >= 2);

      if (remoteChannels.length > 0) {
        const merged = [...state.channelPaths];
        remoteChannels.forEach(rc => {
          const pos = merged.findIndex(m => m.id_saluran === rc.id_saluran);
          if (pos >= 0) merged[pos] = rc;
          else merged.unshift(rc);
        });
        state.channelPaths = merged;
        stats.channels = remoteChannels.length;
      }
    }

    // Merge pintu records (BARU + POROLINGGO)
    const listBaru = (data.records && Array.isArray(data.records.baru)) ? data.records.baru : [];
    const listPoro = (data.records && Array.isArray(data.records.porolinggo)) ? data.records.porolinggo : [];
    const allRecords = [...listBaru, ...listPoro];

    if (allRecords.length > 0) {
      const remoteAssets = allRecords
        .map((r, idx) => gasRecordToAsset(r, idx))
        .filter(Boolean);

      if (remoteAssets.length > 0) {
        const merged = [...state.assets];
        remoteAssets.forEach(rr => {
          const pos = merged.findIndex(m => m.id === rr.id);
          if (pos >= 0) merged[pos] = rr;
          else merged.unshift(rr);
        });
        state.assets = merged;
        stats.records = remoteAssets.length;
      }
    }

    state.filteredAssets = [...state.assets];
    return stats;
  }

  return {
    formatDriveToLh3,
    extractIframeSrc,
    post,
    pull,
    ping,
    mergeGasResponse,
    gasRecordToAsset,
    gasChannelToChannel
  };
})();

console.log('[SISDA] api.js loaded');
