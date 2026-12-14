/**
 * ============================================================================
 * SISDA PUPR — STATE MANAGEMENT
 * ============================================================================
 */

window.SISDA_STATE = (function () {
  'use strict';

  const cfg = window.SISDA_CONFIG;
  const seed = window.SISDA_SEED;

  const state = {
    assets: [],
    filteredAssets: [],
    accounts: [],
    channelPaths: [],
    activeAccountId: 'USR-ADMIN-001',
    roleAccess: { PPA: true, PEKARYA: true, POB: true },
    lockNote: 'Portal pengisian laporan sedang ditutup sementara untuk rekapitulasi data oleh Admin PUPR SDA.',
    gasUrl: cfg.GAS_ENDPOINT,
    basemap: 'satellite',
    activeTab: 'overview',
    selectedStaffRole: 'PPA',
    selectedAsset: null,
    statsMinimized: false,
    hudVisible: true,
    globalLabelsVisible: true,
    channelLayerVisible: true,
    drawingChannel: false,
    draftVertices: []
  };

  function load() {
    try {
      const savedAssets = localStorage.getItem(cfg.STORAGE_KEYS.DATA);
      state.assets = savedAssets ? JSON.parse(savedAssets) : [...seed.IRRIGATION_DATA];
      const savedAccounts = localStorage.getItem(cfg.STORAGE_KEYS.ACCOUNTS);
      state.accounts = savedAccounts ? JSON.parse(savedAccounts) : [...seed.ACCOUNTS];
      const savedActiveAcc = localStorage.getItem(cfg.STORAGE_KEYS.ACTIVE_ACC);
      if (savedActiveAcc) state.activeAccountId = savedActiveAcc;
      const savedAccess = localStorage.getItem(cfg.STORAGE_KEYS.ACCESS);
      if (savedAccess) {
        try { state.roleAccess = JSON.parse(savedAccess); } catch (e) {}
      }
      const savedGas = localStorage.getItem(cfg.STORAGE_KEYS.GAS_URL);
      if (savedGas) state.gasUrl = savedGas;
      const savedNote = localStorage.getItem(cfg.STORAGE_KEYS.LOCK_NOTE);
      if (savedNote) state.lockNote = savedNote;
      const savedChannels = localStorage.getItem(cfg.STORAGE_KEYS.CHANNELS);
      state.channelPaths = savedChannels ? JSON.parse(savedChannels) : [...seed.CHANNEL_PATHS];
      const savedLabels = localStorage.getItem(cfg.STORAGE_KEYS.LABELS);
      if (savedLabels !== null) state.globalLabelsVisible = savedLabels === 'true';
      const customLabels = JSON.parse(localStorage.getItem('sisda_custom_labels') || '{}');
      state.assets.forEach(a => {
        if (customLabels[a.id] !== undefined) {
          a.featured = customLabels[a.id];
        }
      });
    } catch (err) {
      console.warn('[state] Load error:', err);
      state.assets = [...seed.IRRIGATION_DATA];
      state.accounts = [...seed.ACCOUNTS];
      state.channelPaths = [...seed.CHANNEL_PATHS];
      state.gasUrl = cfg.GAS_ENDPOINT;
    }
    state.filteredAssets = [...state.assets];
    console.log(`[state] Loaded ${state.assets.length} assets, ${state.accounts.length} accounts, ${state.channelPaths.length} channels`);
  }

  function save() {
    try {
      localStorage.setItem(cfg.STORAGE_KEYS.DATA, JSON.stringify(state.assets));
      localStorage.setItem(cfg.STORAGE_KEYS.ACCOUNTS, JSON.stringify(state.accounts));
      localStorage.setItem(cfg.STORAGE_KEYS.ACTIVE_ACC, state.activeAccountId);
      localStorage.setItem(cfg.STORAGE_KEYS.ACCESS, JSON.stringify(state.roleAccess));
      localStorage.setItem(cfg.STORAGE_KEYS.GAS_URL, state.gasUrl);
      localStorage.setItem(cfg.STORAGE_KEYS.LOCK_NOTE, state.lockNote);
      localStorage.setItem(cfg.STORAGE_KEYS.CHANNELS, JSON.stringify(state.channelPaths));
      localStorage.setItem(cfg.STORAGE_KEYS.LABELS, String(state.globalLabelsVisible));
    } catch (err) {
      console.warn('[state] Save error:', err);
    }
  }

  function getActiveAccount() {
    return state.accounts.find(a => a.id_akun === state.activeAccountId)
      || state.accounts[0]
      || seed.ACCOUNTS[0];
  }

  function getConditionSeverity(item) {
    const t = `${item.k_daun || ''} ${item.k_drat || ''} ${item.k_rangka || ''}`.toLowerCase();
    if (t.includes('tidak dapat') || t.includes('rusak berat')) return 'RUSAK';
    if (t.includes('terdapat kerusakan') || t.includes('kurang baik')) return 'SEDANG';
    return 'BAIK';
  }

  function resetToSeed() {
    state.assets = [...seed.IRRIGATION_DATA];
    state.accounts = [...seed.ACCOUNTS];
    state.channelPaths = [...seed.CHANNEL_PATHS];
    state.filteredAssets = [...state.assets];
    state.roleAccess = { PPA: true, PEKARYA: true, POB: true };
    state.globalLabelsVisible = true;
    state.channelLayerVisible = true;
    save();
  }

  return { state, load, save, getActiveAccount, getConditionSeverity, resetToSeed };
})();

console.log('[SISDA] state.js loaded');
