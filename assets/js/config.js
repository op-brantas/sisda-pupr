/**
 * ============================================================================
 * SISDA PUPR — CONFIG
 * Global configuration: endpoint, storage keys, tile providers, channel styles
 * Di-load PERTAMA sebelum semua modul lain.
 * ============================================================================
 */

window.SISDA_CONFIG = {
  /**
   * URL Web App GAS deployment.
   * Ganti dengan URL Anda setelah deploy Code.gs sebagai Web App.
   */
  GAS_ENDPOINT: 'https://script.google.com/macros/s/AKfycbwXEWtb0NrSisgnLaTPn6u_5R0nmcapBMaMqhZ42KD8W3hLNqK3_jhj9SCsbaQbuuPx/exec',

  /**
   * localStorage keys — jangan ubah tanpa migrasi data.
   */
  STORAGE_KEYS: {
    DATA: 'sisda_pupr_assets_v3',
    ACCOUNTS: 'sisda_pupr_accounts_v3',
    ACTIVE_ACC: 'sisda_pupr_active_acc_v3',
    ACCESS: 'sisda_pupr_role_access_v3',
    GAS_URL: 'sisda_pupr_gas_url_v3',
    LOCK_NOTE: 'sisda_pupr_lock_note_v3',
    CHANNELS: 'sisda_pupr_channel_paths_v1',
    LABELS: 'sisda_pupr_global_labels_v1'
  },

  /**
   * Placeholder images lokal (assets/img/placeholders/).
   */
  PLACEHOLDERS: {
    staff: 'assets/img/placeholders/staff-default.svg',
    gate: 'assets/img/placeholders/gate-default.svg',
    admin: 'assets/img/placeholders/admin-default.svg',
    logo: 'assets/img/logo-pupr.svg'
  },

  /**
   * Tile providers untuk basemap Leaflet.
   */
  TILE_PROVIDERS: {
    satellite: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      refUrl: 'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'
    },
    orion: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
    },
    topo: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      refUrl: null
    }
  },

  /**
   * Gaya visual per jenis saluran (untuk polyline di peta).
   */
  CHANNEL_STYLE_MAP: {
    Primer:   { color: '#2563EB', glow: '#93C5FD', label: 'Primer' },
    Sekunder: { color: '#059669', glow: '#6EE7B7', label: 'Sekunder' },
    Tersier:  { color: '#D97706', glow: '#FCD34D', label: 'Tersier' }
  },

  /**
   * Konfigurasi peta.
   */
  MAP_CENTER: [-8.425, 114.155],
  MAP_ZOOM: 11,
  MAP_MAX_ZOOM: 18,

  /**
   * Timeout (ms) untuk toast auto-dismiss.
   */
  TOAST_TIMEOUT: 3200,

  /**
   * Daftar korsda aktif.
   */
  KORSDA_LIST: ['Bangorejo', 'Cluring', 'Pesanggaran', 'Genteng'],

  /**
   * Daftar D.I. (Daerah Irigasi).
   */
  DI_LIST: ['Baru', 'Porolinggo'],

  /**
   * Role list.
   */
  ROLES: ['PPA', 'PEKARYA', 'POB', 'ADMIN'],

  /**
   * Kondisi pintu.
   */
  KONDISI_LIST: [
    'Beroperasi dengan baik',
    'Beroperasi terdapat kerusakan',
    'Rusak tidak dapat dioperasikan'
  ]
};

console.log('[SISDA] config.js loaded');
