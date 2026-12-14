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
      nomenklatur: 'B.BU.1 Intake',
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
      korsda: 'Glenmore',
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
      nama_pegawai: 'Imam Taufik''Mohamad Misbahkul Moenir',
      jabatan_pegawai: 'PPA',
      panjang_meter: 4892.5,
      coords: [[-8.441512,114.101338],[-8.441714,114.103451],[-8.441692,114.103757],[-8.439538,114.111203],[-8.439512,114.111782],[-8.439676,114.112528],[-8.440053,114.113241],[-8.440833,114.113998],[-8.446166,114.117925],[-8.446649,114.11859],[-8.446792,114.119024],[-8.446877,114.120027],[-8.446622,114.120886],[-8.446144,114.121728],[-8.445985,114.122377],[-8.446044,114.122812],[-8.446999,114.125102],[-8.447349,114.125445],[-8.447949,114.12581],[-8.448564,114.125896],[-8.449503,114.125714],[-8.449901,114.12566],[-8.450416,114.125741],[-8.450925,114.126036],[-8.451345,114.126529],[-8.451716,114.127167],[-8.451843,114.127564],[-8.452321,114.131534],[-8.452528,114.131953],[-8.452846,114.132323],[-8.453419,114.132671],[-8.454295,114.132784],[-8.455091,114.132816],[-8.45568,114.13316],[-8.45604,114.13353],[-8.456322,114.134173],[-8.456375,114.137371],[-8.456221,114.137939],[-8.455971,114.138492],[-8.455022,114.139811],[-8.454459,114.140831],[-8.454342,114.141501],[-8.454417,114.142252],[-8.4549,114.144618],[-8.455048,114.144999],[-8.457022,114.148663],[-8.457441,114.149226],[-8.458418,114.150417],[-8.458678,114.151007],[-8.460264,114.154998],[-8.460338,114.155728],[-8.460232,114.156387],[-8.460004,114.157197],[-8.459935,114.157734],[-8.460078,114.15856],[-8.461447,114.164917],[-8.461442,114.16526],[-8.461378,114.16555],[-8.46106,114.166199]]
    },

    {
      id_saluran: 'CH-BARU-SEK-BARUREJO',
      nama_saluran: 'Sekunder Barurejo (B.RO.1a)',
      jenis_saluran: 'Sekunder',
      daerah_irigasi: 'Baru',
      korsda: 'Bangorejo',
      id_pegawai: 'USR-PEKARYA-2867',
      nama_pegawai: 'Misdianto',
      jabatan_pegawai: 'Pekarya',
      panjang_meter: 7115.2,
      coords: [[-8.441717,114.101246],[-8.443177,114.102425],[-8.443451,114.102556],[-8.443765,114.102577],[-8.444104,114.102534],[-8.445201,114.102082],[-8.44639,114.10157],[-8.447579,114.101068],[-8.448236,114.100794],[-8.449003,114.100512],[-8.449258,114.10049],[-8.449518,114.100501],[-8.449816,114.100576],[-8.450543,114.100908],[-8.452561,114.101822],[-8.454223,114.102558],[-8.455128,114.102972],[-8.455989,114.103396],[-8.457356,114.104002],[-8.458474,114.104496],[-8.458856,114.104775],[-8.460526,114.105843],[-8.462071,114.106862],[-8.462679,114.107217],[-8.462982,114.107292],[-8.463431,114.107153],[-8.464273,114.107007],[-8.464384,114.107055],[-8.464416,114.107227],[-8.464847,114.109344],[-8.464986,114.109559],[-8.46523,114.109853],[-8.465683,114.110284],[-8.466103,114.110624],[-8.466294,114.110683],[-8.466469,114.110662],[-8.466654,114.110523],[-8.466761,114.110303],[-8.466738,114.109566],[-8.466732,114.108909],[-8.466683,114.107756],[-8.466709,114.107584],[-8.466804,114.107423],[-8.467027,114.107262],[-8.467355,114.107143],[-8.467724,114.106988]]
    },
  ]
};

console.log('[SISDA] seed.js loaded');
