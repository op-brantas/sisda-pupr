/**
 * ============================================================================
 * SISDA PUPR — APP ENTRY POINT
 * Inisialisasi aplikasi, expose window.SISDA_APP, boot sequence.
 * Bergantung pada SEMUA modul sebelumnya.
 * ============================================================================
 */

window.SISDA_APP = (function () {
  'use strict';

  const cfg = window.SISDA_CONFIG;
  const ST = window.SISDA_STATE;
  const S = ST.state;
  const API = window.SISDA_API;
  const MAP = window.SISDA_MAP;
  const UI = window.SISDA_UI;
  const FORMS = window.SISDA_FORMS;
  const ADMIN = window.SISDA_ADMIN;
  const CHANNEL = window.SISDA_CHANNEL;

  // ═════════════════════════════════════════════════════════
  // GAS SYNC (pull from backend)
  // ═════════════════════════════════════════════════════════

  async function pullFromGas(silent) {
    const testEl = document.getElementById('gas-test-result');
    const labelEl = document.getElementById('gas-status-label');
    const dotEl = document.getElementById('gas-status-dot');

    if (!silent) UI.showToast('Menarik data dari Google Apps Script...');

    const data = await API.pull();

    if (!data || !data.ok) {
      if (labelEl) labelEl.textContent = 'GAS Ready';
      if (testEl) testEl.textContent = 'Endpoint aktif tersimpan. Mode lokal/no-cors aktif.';
      if (!silent) UI.showToast('Endpoint GAS aktif; mode lokal tetap berjalan');
      return false;
    }

    const stats = API.mergeGasResponse(data, S);
    ST.save();

    // Update UI setelah sync
    FORMS.populateChannelStaffSelects();
    MAP.renderChannelPaths();
    MAP.renderMarkers();
    UI.applyMapFilters();
    ADMIN.updateDashboardKPIs();
    ADMIN.updateHudAccessSummary();
    ADMIN.updateActiveAccountHud();

    if (S.activeTab === 'admin') ADMIN.renderAdminView();
    if (S.activeTab === 'data') ADMIN.renderDataTable();
    if (S.activeTab === 'input') FORMS.updateInputRoleUI();

    if (labelEl) labelEl.textContent = 'GAS Live';
    if (dotEl) dotEl.style.backgroundColor = '#0284C7';
    if (testEl) {
      testEl.textContent = `Terhubung ke GAS (${stats.records} pintu, ${stats.channels} path saluran, ${stats.accounts} akun).`;
    }
    if (!silent) UI.showToast('Data pintu, akun & path saluran berhasil disinkronkan!');
    return true;
  }

  // ═════════════════════════════════════════════════════════
  // INIT APP
  // ═════════════════════════════════════════════════════════

  function init() {
    console.log('[SISDA] Initializing app...');

    // 1. Load state
    ST.load();

    // 2. Init Lucide icons
    if (typeof lucide !== 'undefined') lucide.createIcons();

    // 3. Init map
    MAP.init();

    // 4. Init splash canvas
    UI.initSplash();

    // 5. Populate staff selects
    FORMS.populateChannelStaffSelects();

    // 6. Initial renders
    ADMIN.updateDashboardKPIs();
    ADMIN.updateHudAccessSummary();
    ADMIN.updateActiveAccountHud();
    UI.updateGlobalLabelButtonUI();
    FORMS.selectStaffRole('PPA');
    MAP.renderMarkers();
    MAP.renderChannelPaths();

    // 7. Pull from GAS (silent)
    pullFromGas(true);

    // 8. Window resize → re-render bezier
    window.addEventListener('resize', () => {
      const m = MAP.getMap();
      if (m) {
        m.invalidateSize();
        MAP.renderBezierConnections();
      }
    });

    // 9. ESC key → close all modals
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        FORMS.closeCrudModal();
        FORMS.closeGasModal();
        UI.close360Viewer();
        CHANNEL.closeChannelManagerModal();
        UI.closeDetailDrawer();
      }
    });

    // 10. Re-render Lucide after async
    setTimeout(() => {
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }, 100);

    console.log('[SISDA] App ready. Endpoint:', S.gasUrl);
  }

  // ═════════════════════════════════════════════════════════
  // PUBLIC API — semua handler yang dipanggil di HTML
  // ═════════════════════════════════════════════════════════

  return {
    // ─── Core
    initApp: init,
    pullFromGas: pullFromGas,
    dismissSplash: UI.dismissSplash,

    // ─── Navigasi & HUD
    switchTab: UI.switchTab,
    toggleStatsMinimize: UI.toggleStatsMinimize,
    toggleHudVisibility: UI.toggleHudVisibility,
    clearSearch: UI.clearSearch,
    handleSearchFilter: UI.handleSearchFilter,

    // ─── Peta & Filter
    setBasemap: MAP.setBasemap,
    locateUserGPS: () => MAP.locateUserGPS(loc => {
      if (loc) UI.showToast(`Lokasi ditemukan: ${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`);
    }),
    resetMapCamera: MAP.resetCamera,
    applyMapFilters: UI.applyMapFilters,
    filterByKorsda: UI.filterByKorsda,
    quickConditionFilter: UI.quickConditionFilter,
    toggleGlobalMarkerLabels: UI.toggleGlobalMarkerLabels,

    // ─── Detail Drawer
    closeDetailDrawer: UI.closeDetailDrawer,
    open360Viewer: UI.open360Viewer,
    close360Viewer: UI.close360Viewer,
    previewInput360: UI.previewInput360,
    editCurrentDetailAsset: FORMS.editCurrentDetailAsset,
    flyToCurrentAsset: UI.flyToCurrentAsset,
    setDetailMainPhoto: UI.setDetailMainPhoto,
    toggleAssetLabel: UI.toggleAssetLabel,

    // ─── Path Saluran
    startDrawingChannelPath: MAP.startDrawing,
    cancelDrawingChannelPath: MAP.cancelDrawing,
    undoChannelVertex: MAP.undoVertex,
    clearDrawingVertices: MAP.clearVertices,
    saveDrawnChannelPath: CHANNEL.saveDrawnChannelPath,
    openChannelManagerModal: CHANNEL.openChannelManagerModal,
    closeChannelManagerModal: CHANNEL.closeChannelManagerModal,
    toggleChannelPathsVisibility: MAP.toggleChannelPathsVisibility,
    toggleNewStaffInline: FORMS.toggleNewStaffInline,
    saveChannelFromForm: CHANNEL.saveChannelFromForm,
    resetChannelForm: CHANNEL.resetChannelForm,
    editChannelPath: CHANNEL.editChannelPath,
    deleteChannelPath: CHANNEL.deleteChannelPath,
    focusChannelPath: CHANNEL.focusChannelPath,
    renderChannelManagerList: CHANNEL.renderChannelManagerList,
    handleChannelFileImport: CHANNEL.handleChannelFileImport,

    // ─── Input Lapangan
    selectStaffRole: FORMS.selectStaffRole,
    submitStaffReport: FORMS.submitStaffReport,
    getGPSLocation: FORMS.getGPSLocation,
    syncDrivePreview: FORMS.syncDrivePreview,
    handleImageFileUpload: FORMS.handleImageFileUpload,

    // ─── Admin & Akun
    switchActiveAccount: FORMS.switchActiveAccount,
    createAccount: FORMS.createAccount,
    deleteAccount: FORMS.deleteAccount,
    toggleRoleAccess: ADMIN.toggleRoleAccess,
    setAllRolesAccess: ADMIN.setAllRolesAccess,
    saveAdminLockNote: ADMIN.saveAdminLockNote,
    openCrudModal: FORMS.openCrudModal,
    closeCrudModal: FORMS.closeCrudModal,
    saveCrudAsset: FORMS.saveCrudAsset,
    deleteCrudAsset: FORMS.deleteCrudAsset,
    resetDefaultDataset: ADMIN.resetDefaultDataset,
    toggleAssetFeatured: ADMIN.toggleAssetFeatured,       // ← TAMBAHKAN INI
    saveLabelSettingsToGas: ADMIN.saveLabelSettingsToGas, // ← TAMBAHKAN INI

    // ─── GAS Modal
    openGasModal: FORMS.openGasModal,
    closeGasModal: FORMS.closeGasModal,
    saveAndSyncGas: FORMS.saveAndSyncGas,
    resetGasToDefault: FORMS.resetGasToDefault,

    // ─── Tabel & Export
    renderDataTable: ADMIN.renderDataTable,
    exportCSV: ADMIN.exportCSV,
    locateFromTable: ADMIN.locateFromTable,

    // ─── Utils (expose untuk debugging)
    showToast: UI.showToast,
    formatDriveToLh3: API.formatDriveToLh3,
    extractIframeSrc: API.extractIframeSrc
  };
})();

// ═════════════════════════════════════════════════════════
// BOOT
// ═════════════════════════════════════════════════════════

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function () {
    window.SISDA_APP.initApp();
    if (typeof lucide !== 'undefined') lucide.createIcons();
  });
} else {
  window.SISDA_APP.initApp();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
