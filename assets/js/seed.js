/**
 * ============================================================================
 * SISDA PUPR — SEED DATA
 * Data awal saat aplikasi pertama kali dijalankan (sebelum sync GAS).
 * ============================================================================
 */

window.SISDA_SEED = {

  /**
   * Contoh awal bangunan irigasi (6 pintu + 1 bendung).
   * Setelah sync GAS, data ini akan di-merge dengan data dari spreadsheet.
   */
  IRRIGATION_DATA: [
    {
      id: 'DI-BARU-0000',
      nomenklatur: 'Bendung Karangdoro',
      petugas: 'HARI',
      jabatan: 'POB',
      di: 'Baru',
      korsda: 'Bangorejo',
      saluran: 'Saluran Primer Baru (Intake Utama)',
      jenis: 'Bendung Gerak & Pintu Intake',
      lat: -8.4368,
      lng: 114.0945,
      h1: 620, h: 410, b: 350, t: '15',
      k_daun: 'Beroperasi dengan baik',
      k_drat: 'Beroperasi dengan baik',
      k_rangka: 'Beroperasi dengan baik',
      ket: 'Bangunan pengambilan utama Daerah Irigasi Baru. Debit normal & operasi pintu terkendali.',
      url_foto_petugas: '',
      url_foto_pintu1: '',
      url_foto_pintu2: '',
      url_foto_pintu3: '',
      url_foto_pintu4: '',
      iframe_360: '',
      featured: true,
      badgeColor: 'blue'
    },
    {
      id: 'DI-BARU-0001',
      nomenklatur: 'B.BU.1 Penerus',
      petugas: 'IMAM TAUFIK',
      jabatan: 'PPA',
      di: 'Baru',
      korsda: 'Bangorejo',
      saluran: 'Saluran Primer Baru',
      jenis: 'Type A Pintu Plat',
      lat: -8.4417101,
      lng: 114.1010505,
      h1: 540, h: 290, b: 303, t: '1',
      k_daun: 'Beroperasi dengan baik',
      k_drat: 'Beroperasi dengan baik',
      k_rangka: 'Beroperasi dengan baik',
      ket: 'Jumlah pintu 4 dan daun pintu berfungsi dengan baik.',
      url_foto_petugas: '',
      url_foto_pintu1: '',
      url_foto_pintu2: '',
      url_foto_pintu3: '',
      url_foto_pintu4: '',
      iframe_360: '',
      featured: true,
      badgeColor: 'indigo'
    },
    {
      id: 'DI-BARU-0013',
      nomenklatur: 'B.BU.6 Penerus',
      petugas: 'MOHAMAD MISBAHKUL MOENIR',
      jabatan: 'PPA',
      di: 'Baru',
      korsda: 'Bangorejo',
      saluran: 'Saluran Primer Baru',
      jenis: 'Type A Pintu Plat',
      lat: -8.4563265,
      lng: 114.134281,
      h1: 570, h: 370, b: 200, t: '12',
      k_daun: 'Beroperasi terdapat kerusakan',
      k_drat: 'Beroperasi terdapat kerusakan',
      k_rangka: 'Beroperasi terdapat kerusakan',
      ket: 'Jumlah pintu ada 4 kondisi pintu kurang baik minta ganti dari sekot balok ke plat.',
      url_foto_petugas: '',
      url_foto_pintu1: '',
      url_foto_pintu2: '',
      url_foto_pintu3: '',
      url_foto_pintu4: '',
      iframe_360: 'https://www.google.com/maps/embed?pb=!4v1797068688324!6m8!1m7!1sCAoSHENJQUJJaEFBb3p5eU1vU2pONndvMm90Y1JaNkg.!2m2!1d-8.456327975372222!2d114.1344318868705!3f143!4f0!5f0.7820865974627469',
      featured: true,
      badgeColor: 'amber'
    },
    {
      id: 'DI-BARU-0295',
      nomenklatur: 'B.PR.3',
      petugas: 'MOH. RIDWAN',
      jabatan: 'PPA',
      di: 'Baru',
      korsda: 'Cluring',
      saluran: 'Saluran Sekunder Plampangrejo',
      jenis: 'Type C2 Pintu Plat',
      lat: -8.4624753,
      lng: 114.2639916,
      h1: 74, h: 153, b: 70, t: '0.5',
      k_daun: 'Beroperasi dengan baik',
      k_drat: 'Beroperasi dengan baik',
      k_rangka: 'Beroperasi dengan baik',
      ket: 'Beroperasi dengan baik.',
      url_foto_petugas: '',
      url_foto_pintu1: '',
      url_foto_pintu2: '',
      url_foto_pintu3: '',
      url_foto_pintu4: '',
      iframe_360: '',
      featured: true,
      badgeColor: 'emerald'
    },
    {
      id: 'DI-BARU-0413',
      nomenklatur: 'B.SM.2 ki',
      petugas: 'JIWO HADI',
      jabatan: 'PPA',
      di: 'Baru',
      korsda: 'Pesanggaran',
      saluran: 'Saluran Sekunder Sumbermulyo',
      jenis: 'Type B Pintu Plat',
      lat: -8.526215,
      lng: 114.1005881,
      h1: 350, h: 270, b: 110, t: '1',
      k_daun: 'Beroperasi dengan baik',
      k_drat: 'Beroperasi dengan baik',
      k_rangka: 'Beroperasi dengan baik',
      ket: 'Pintu pelimpah B.SM.2 ki Type B dalam kondisi baik dan beroperasi normal.',
      url_foto_petugas: '',
      url_foto_pintu1: '',
      url_foto_pintu2: '',
      url_foto_pintu3: '',
      url_foto_pintu4: '',
      iframe_360: '',
      featured: true,
      badgeColor: 'rose'
    },
    {
      id: 'DI-PORO-0001',
      nomenklatur: 'BP 0 (P 0) Penerus',
      petugas: 'ACHMAD ROFIQ',
      jabatan: 'PPA',
      di: 'Porolinggo',
      korsda: 'Genteng',
      saluran: 'Primer Porolinggo',
      jenis: 'Type B Pintu Plat',
      lat: -8.289381,
      lng: 114.0909239,
      h1: 320, h: 250, b: 102, t: '0.9',
      k_daun: 'Beroperasi dengan baik',
      k_drat: 'Beroperasi dengan baik',
      k_rangka: 'Beroperasi dengan baik',
      ket: 'Jumlah pintu penerus ada 3 pintu, semua dalam kondisi baik dan beroperasi lancar.',
      url_foto_petugas: '',
      url_foto_pintu1: '',
      url_foto_pintu2: '',
      url_foto_pintu3: '',
      url_foto_pintu4: '',
      iframe_360: '',
      featured: true,
      badgeColor: 'cyan'
    }
  ],

  /**
   * Akun pegawai awal.
   */
  ACCOUNTS: [
    {
      id_akun: 'USR-ADMIN-001',
      username: 'admin.pupr',
      nama_lengkap: 'Administrator Pengawasan SDA',
      jabatan: 'ADMIN',
      korsda: 'Semua Korsda',
      url_foto_profil: ''
    },
    {
      id_akun: 'USR-PPA-001',
      username: 'ppa.baru',
      nama_lengkap: 'Mohamad Misbahkul Moenir',
      jabatan: 'PPA',
      korsda: 'Bangorejo',
      url_foto_profil: ''
    },
    {
      id_akun: 'USR-POB-001',
      username: 'pob.karangdoro',
      nama_lengkap: 'Hari POB Bendung',
      jabatan: 'POB',
      korsda: 'Bangorejo',
      url_foto_profil: ''
    },
    {
      id_akun: 'USR-PKY-001',
      username: 'pekarya.sda',
      nama_lengkap: 'Sutrisno Pekarya',
      jabatan: 'PEKARYA',
      korsda: 'Cluring',
      url_foto_profil: ''
    }
  ],

  /**
   * Path saluran default (3 garis).
   */
  CHANNEL_PATHS: [
    {
      id_saluran: 'CH-BARU-PRIMER-01',
      nama_saluran: 'Saluran Primer Baru (Karangdoro - Penerus)',
      jenis_saluran: 'Primer',
      daerah_irigasi: 'Baru',
      korsda: 'Bangorejo',
      id_pegawai: 'USR-PPA-001',
      nama_pegawai: 'Mohamad Misbahkul Moenir',
      jabatan_pegawai: 'PPA',
      panjang_meter: 4892.5,
      coords: [
        [-8.4368, 114.0945],
        [-8.4417101, 114.1010505],
        [-8.4563265, 114.134281]
      ]
    },
    {
      id_saluran: 'CH-PORO-PRIMER-01',
      nama_saluran: 'Primer Porolinggo (BP 0 Penerus)',
      jenis_saluran: 'Primer',
      daerah_irigasi: 'Porolinggo',
      korsda: 'Genteng',
      id_pegawai: 'USR-POB-001',
      nama_pegawai: 'Hari POB Bendung',
      jabatan_pegawai: 'POB',
      panjang_meter: 7115.2,
      coords: [
        [-8.289381, 114.0909239],
        [-8.3125, 114.1082],
        [-8.3410, 114.1290]
      ]
    },
    {
      id_saluran: 'CH-BARU-SEK-CLURING',
      nama_saluran: 'Saluran Sekunder Cluring & Plampangrejo',
      jenis_saluran: 'Sekunder',
      daerah_irigasi: 'Baru',
      korsda: 'Cluring',
      id_pegawai: 'USR-PKY-001',
      nama_pegawai: 'Sutrisno Pekarya',
      jabatan_pegawai: 'PEKARYA',
      panjang_meter: 5534.8,
      coords: [
        [-8.4412, 114.2185],
        [-8.4530, 114.2410],
        [-8.4624753, 114.2639916]
      ]
    }
  ]
};

console.log('[SISDA] seed.js loaded');
