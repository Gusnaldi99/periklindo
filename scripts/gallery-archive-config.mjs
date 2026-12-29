/**
 * Konfigurasi pemetaan arsip galeri PERIKLINDO (83 folder -> 43 album -> 3.475 foto).
 * Dipakai oleh scripts/upload-gallery-r2.mjs untuk upload deterministik ke Cloudflare R2.
 */

export const SOURCE_ARCHIVE_SEGMENTS = [
  'public',
  'assets',
  'gallery',
  'WEB PERIKLINDO-20261229T141950Z-1-001',
  'WEB PERIKLINDO',
];

export const EXPECTED_FOLDER_COUNT = 83;
export const EXPECTED_ALBUM_COUNT = 43;
export const EXPECTED_PHOTO_COUNT = 3475;

/**
 * @typedef {Object} ArchiveSubGroupConfig
 * @property {string} id
 * @property {string} label
 * @property {string} sourceFolder
 * @property {number} expectedCount
 */

/**
 * @typedef {Object} ArchiveAlbumConfig
 * @property {string} slug
 * @property {string} title
 * @property {string} category
 * @property {number} year
 * @property {string} dateLabel
 * @property {string} [location]
 * @property {string} description
 * @property {number} expectedCount
 * @property {string} [sourceFolder]
 * @property {ArchiveSubGroupConfig[]} [subGroups]
 */

/** @type {ArchiveAlbumConfig[]} */
export const ARCHIVE_ALBUMS = [
  // =========================================================================
  // A. 6 Album Seri Multi-Hari (46 Folder -> 2.789 Foto)
  // =========================================================================
  {
    slug: 'pevs-2025',
    title: 'PEVS 2025 (PERIKLINDO Electric Vehicle Show)',
    category: 'PEVS (Pameran)',
    year: 2025,
    dateLabel: '2025',
    location: 'JIExpo Kemayoran, Jakarta',
    description:
      'Dokumentasi rangkaian penyelenggaraan pameran kendaraan listrik PERIKLINDO Electric Vehicle Show (PEVS) 2025 di JIExpo Kemayoran, Jakarta, mulai dari peluncuran, temu media, hingga enam hari pelaksanaan.',
    expectedCount: 719,
    subGroups: [
      { id: 'launching', label: 'Launching', sourceFolder: 'launching-pevs-2025-7408', expectedCount: 60 },
      { id: 'b2b-media-gathering', label: 'B2B & Media Gathering', sourceFolder: 'b2b-media-gathering-pevs-2025-8047', expectedCount: 93 },
      { id: 'press-conference', label: 'Press Conference', sourceFolder: 'press-conference-pevs-2025-8499', expectedCount: 88 },
      { id: 'day-1', label: 'Day 1', sourceFolder: 'day-1-pevs-2025-9038', expectedCount: 139 },
      { id: 'day-2', label: 'Day 2', sourceFolder: 'day-2-pevs-2025-9178', expectedCount: 70 },
      { id: 'day-3', label: 'Day 3', sourceFolder: 'day-3-pevs-2025-9249', expectedCount: 81 },
      { id: 'day-4', label: 'Day 4', sourceFolder: 'day-4-pevs-2025-9331', expectedCount: 57 },
      { id: 'day-5', label: 'Day 5', sourceFolder: 'day-5-pevs-2025-9388', expectedCount: 94 },
      { id: 'day-6', label: 'Day 6', sourceFolder: 'day-6-pevs-2025-9483', expectedCount: 37 },
    ],
  },
  {
    slug: 'pevc-2025',
    title: 'PEVC 2025 (PERIKLINDO Electric Vehicle Conference)',
    category: 'PEVC (Konferensi)',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi penyelenggaraan PERIKLINDO Electric Vehicle Conference (PEVC) 2025, mencakup acara Welcome Dinner serta rangkaian sesi konferensi hari pertama dan kedua.',
    expectedCount: 595,
    subGroups: [
      { id: 'welcome-dinner', label: 'Welcome Dinner', sourceFolder: 'welcome-dinner-pevc-2025-10231', expectedCount: 131 },
      { id: 'day-1', label: 'Day 1', sourceFolder: 'day-1-pevc-2025-10363', expectedCount: 235 },
      { id: 'day-2', label: 'Day 2', sourceFolder: 'day-2-pevc-2025-10610', expectedCount: 229 },
    ],
  },
  {
    slug: 'pevc-2024',
    title: 'PEVC 2024 (PERIKLINDO Electric Vehicle Conference)',
    category: 'PEVC (Konferensi)',
    year: 2024,
    dateLabel: '2024',
    description:
      'Dokumentasi penyelenggaraan PERIKLINDO Electric Vehicle Conference (PEVC) 2024, mencakup rangkaian konferensi hari pertama, hari kedua, dan Culture Night.',
    expectedCount: 116,
    subGroups: [
      { id: 'day-1', label: 'Day 1', sourceFolder: 'pevc-2024-day-1-6666', expectedCount: 63 },
      { id: 'day-2', label: 'Day 2', sourceFolder: 'pevc-2024-day-2-6681', expectedCount: 24 },
      { id: 'culture-night', label: 'Culture Night', sourceFolder: 'pevc-2024-culture-night-6706', expectedCount: 29 },
    ],
  },
  {
    slug: 'pevs-2024',
    title: 'PEVS 2024 (PERIKLINDO Electric Vehicle Show)',
    category: 'PEVS (Pameran)',
    year: 2024,
    dateLabel: '2024',
    location: 'JIExpo Kemayoran, Jakarta',
    description:
      'Dokumentasi lengkap penyelenggaraan PERIKLINDO Electric Vehicle Show (PEVS) 2024 di JIExpo Kemayoran, Jakarta, termasuk rangkaian peluncuran bersama Asia Bike serta kunjungan Presiden RI.',
    expectedCount: 479,
    subGroups: [
      { id: 'launching', label: 'Launching', sourceFolder: 'launching-pevs-2024-in-conjunction-with-asia-bike-5221', expectedCount: 59 },
      { id: 'media-gathering', label: 'Media Gathering', sourceFolder: 'media-gathering-pevs-2024-5507', expectedCount: 38 },
      { id: 'press-conference', label: 'Press Conference', sourceFolder: 'press-conference-pevs-2024-5622', expectedCount: 20 },
      { id: 'day-1', label: 'Day 1', sourceFolder: 'day-1-pevs-2024-5651', expectedCount: 76 },
      { id: 'day-2', label: 'Day 2', sourceFolder: 'day-2-pevs-2024-5804', expectedCount: 75 },
      { id: 'day-3', label: 'Day 3', sourceFolder: 'day-3-pevs-2024-5888', expectedCount: 33 },
      { id: 'day-4', label: 'Day 4 (Kunjungan Presiden RI)', sourceFolder: 'day-4-kunjungan-presiden-ri-5922', expectedCount: 50 },
      // ID WordPress 5980 adalah typo slug lama; secara kronologis merupakan Day 5 PEVS 2024
      { id: 'day-5', label: 'Day 5', sourceFolder: 'day-5-pevs-2025-5980', expectedCount: 79 },
      { id: 'day-6', label: 'Day 6', sourceFolder: 'day-6-pevs-2024-6091', expectedCount: 49 },
    ],
  },
  {
    slug: 'pevs-2023',
    title: 'PEVS 2023 (PERIKLINDO Electric Vehicle Show)',
    category: 'PEVS (Pameran)',
    year: 2023,
    dateLabel: '2023',
    location: 'JIExpo Kemayoran, Jakarta',
    description:
      'Dokumentasi rangkaian pameran kendaraan listrik PERIKLINDO Electric Vehicle Show (PEVS) 2023 di JIExpo Kemayoran, Jakarta, dari tahap peluncuran hingga lima hari pelaksanaan pameran.',
    expectedCount: 497,
    subGroups: [
      { id: 'launching', label: 'Launching', sourceFolder: 'launching-pevs-2023-3537', expectedCount: 41 },
      { id: 'media-gathering', label: 'Media Gathering', sourceFolder: 'media-gathering-pevs-2023-3916', expectedCount: 27 },
      { id: 'press-conference', label: 'Press Conference', sourceFolder: 'press-conference-pevs-2023-4058', expectedCount: 44 },
      { id: 'day-1', label: 'Day 1', sourceFolder: 'day-1-pevs-2023-4320', expectedCount: 71 },
      { id: 'day-2', label: 'Day 2', sourceFolder: 'day-2-pevs-2023-4434', expectedCount: 69 },
      { id: 'day-3', label: 'Day 3', sourceFolder: 'day-3-pevs-2023-4543', expectedCount: 66 },
      { id: 'day-4', label: 'Day 4', sourceFolder: 'day-4-pevs-2023-4618', expectedCount: 31 },
      { id: 'day-5', label: 'Day 5', sourceFolder: 'day-5-pevs-2023-4650', expectedCount: 148 },
    ],
  },
  {
    slug: 'pevs-2022',
    title: 'PEVS 2022 (PERIKLINDO Electric Vehicle Show)',
    category: 'PEVS (Pameran)',
    year: 2022,
    dateLabel: '2022',
    location: 'JIExpo Kemayoran, Jakarta',
    description:
      'Dokumentasi penyelenggaraan perdana PERIKLINDO Electric Vehicle Show (PEVS) 2022 di JIExpo Kemayoran, Jakarta, mulai dari penandatanganan kerja sama, pembukaan resmi, hingga sepuluh hari pameran.',
    expectedCount: 383,
    subGroups: [
      { id: 'pks', label: 'Penandatanganan PKS', sourceFolder: 'penandatanganan-perjanjian-kerjasama-event-pevs-2022-1722', expectedCount: 6 },
      { id: 'gathering', label: 'Gathering', sourceFolder: 'gathering-pevs-2022-1757', expectedCount: 6 },
      { id: 'launching', label: 'Launching', sourceFolder: 'launching-periklindo-electric-vehicle-show-pevs-2022-1799', expectedCount: 10 },
      { id: 'press-conference', label: 'Press Conference', sourceFolder: 'press-conference-periklindo-electric-vehicle-show-pevs-1993', expectedCount: 37 },
      { id: 'opening-ceremony', label: 'Opening Ceremony', sourceFolder: 'opening-ceremony-periklindo-electric-vehicle-show-2022-2130', expectedCount: 17 },
      { id: 'day-2', label: 'Day 2', sourceFolder: 'day-2-periklindo-electric-vehicle-show-2022-2164', expectedCount: 35 },
      { id: 'day-3', label: 'Day 3', sourceFolder: 'day-3-periklindo-electric-vehicle-show-2022-2453', expectedCount: 62 },
      { id: 'day-4', label: 'Day 4', sourceFolder: 'day-4-periklindo-electric-vehicle-show-2022-2841', expectedCount: 36 },
      { id: 'day-5', label: 'Day 5', sourceFolder: 'day-5-periklindo-electric-vehicle-show-2022-3214', expectedCount: 25 },
      { id: 'day-6', label: 'Day 6', sourceFolder: 'day-6-periklindo-electric-vehicle-show-2022-3242', expectedCount: 17 },
      { id: 'day-7', label: 'Day 7', sourceFolder: 'day-7-periklindo-electric-vehicle-show-2022-3263', expectedCount: 34 },
      { id: 'day-8', label: 'Day 8', sourceFolder: 'day-8-periklindo-electric-vehicle-show-2022-3299', expectedCount: 24 },
      { id: 'day-9', label: 'Day 9', sourceFolder: 'day-9-periklindo-electric-vehicle-show-2022-3324', expectedCount: 47 },
      { id: 'day-10', label: 'Day 10', sourceFolder: 'day-10-periklindo-electric-vehicle-show-2022-3372', expectedCount: 27 },
    ],
  },

  // =========================================================================
  // B. 37 Album Kegiatan Tunggal (37 Folder -> 686 Foto)
  // =========================================================================
  {
    slug: 'deloitte-indonesia-narasumber-2026',
    title: 'PERIKLINDO Sebagai Narasumber Undangan Deloitte Indonesia',
    category: 'Kegiatan Lainnya',
    year: 2026,
    dateLabel: '2026',
    description:
      'Dokumentasi partisipasi PERIKLINDO sebagai narasumber atas undangan Deloitte Indonesia dalam forum pembahasan ekosistem kendaraan listrik.',
    sourceFolder: 'deloitte-indonesia-mengundang-periklindo-sebagai-11679',
    expectedCount: 9,
  },
  {
    slug: 'buka-bersama-pengurus-dan-member-2026',
    title: 'Buka Bersama Pengurus & Member PERIKLINDO',
    category: 'Rapat Organisasi',
    year: 2026,
    dateLabel: '2026',
    description:
      'Dokumentasi kegiatan silaturahmi dan buka bersama jajaran pengurus serta anggota PERIKLINDO.',
    sourceFolder: 'acara-buka-bersama-pengurus-dan-member-periklindo-11651',
    expectedCount: 10,
  },
  {
    slug: 'rapat-kerja-tahunan-periklindo-2026',
    title: 'Rapat Kerja Tahunan PERIKLINDO 2026',
    category: 'Rapat Organisasi',
    year: 2026,
    dateLabel: '2026',
    description:
      'Dokumentasi pelaksanaan Rapat Kerja Tahunan PERIKLINDO 2026 bersama jajaran pengurus dan anggota untuk menyelaraskan program kerja organisasi.',
    sourceFolder: 'rapat-kerja-tahunan-periklindo-2026-11436',
    expectedCount: 29,
  },
  {
    slug: 'kegiatan-ketua-umum-periklindo-2025',
    title: 'Dokumentasi Kegiatan Ketua Umum PERIKLINDO',
    category: 'Kegiatan Lainnya',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi agenda dan kegiatan resmi Ketua Umum PERIKLINDO bersama pemangku kepentingan ekosistem kendaraan listrik.',
    sourceFolder: 'ketua-umum-periklindo-bapak-jenderal-tni-purn-dr-11328',
    expectedCount: 14,
  },
  {
    slug: 'mou-periklindo-guangdong-2025',
    title: 'Penandatanganan MoU PERIKLINDO Bersama Guangdong',
    category: 'Kerja Sama Nasional/Internasional',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi penandatanganan nota kesepahaman (MoU) antara PERIKLINDO dan mitra dari Guangdong guna memperkuat kerja sama industri kendaraan listrik.',
    sourceFolder: 'penandatanganan-mou-periklindo-bersama-the-guangdong-11082',
    expectedCount: 8,
  },
  {
    slug: 'kunjungan-kerja-kjri-2025',
    title: 'Kunjungan Kerja PERIKLINDO ke Konsulat Jenderal RI',
    category: 'Audiensi Pemerintah',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi kunjungan kerja jajaran PERIKLINDO ke Konsulat Jenderal Republik Indonesia dalam rangka penguatan jejaring dan dukungan diplomasi industri.',
    sourceFolder: 'kunjungan-kerja-periklindo-ke-konsulat-jenderal-ri-ben-11072',
    expectedCount: 9,
  },
  {
    slug: 'kunjungan-grg-metrology-test-2025',
    title: 'Kunjungan Jajaran PERIKLINDO ke GRG Metrology & Test Co.',
    category: 'Kunjungan Industri',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi kunjungan industri jajaran PERIKLINDO ke fasilitas GRG Metrology & Test Co. untuk meninjau standar pengujian dan sertifikasi teknologi.',
    sourceFolder: 'kunjungan-jajaran-periklindo-ke-grg-metrology-test-co-11043',
    expectedCount: 17,
  },
  {
    slug: 'narasumber-telkomsel-enterprise-2025',
    title: 'Narasumber Telkomsel Enterprise Solution Day 2025',
    category: 'Kegiatan Lainnya',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi kehadiran PERIKLINDO sebagai narasumber dalam acara Telkomsel Enterprise Solution Day 2025.',
    sourceFolder: 'menjadi-narasumber-dalam-acara-telkomsel-enterprise-10940',
    expectedCount: 16,
  },
  {
    slug: 'hut-periklindo-ke-4-2025',
    title: 'HUT PERIKLINDO ke-4 Tahun',
    category: 'Rapat Organisasi',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi peringatan Hari Ulang Tahun (HUT) PERIKLINDO ke-4 bersama pengurus, anggota, dan mitra industri kendaraan listrik nasional.',
    sourceFolder: 'hut-periklindo-ke-4-tahun-8878',
    expectedCount: 18,
  },
  {
    slug: 'kick-off-ceremony-ev-center-indonesia-2025',
    title: 'Kick-Off Ceremony EV Center Indonesia',
    category: 'Kegiatan Lainnya',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi acara Kick-Off Ceremony EV Center Indonesia sebagai bagian dari penguatan ekosistem kendaraan listrik di Tanah Air.',
    sourceFolder: 'acara-kick-off-ceremony-ev-center-indonesia-8588',
    expectedCount: 19,
  },
  {
    slug: 'audiensi-pejabat-qingyuan-2025',
    title: 'PERIKLINDO Menerima Audiensi Pejabat Qingyuan',
    category: 'Kerja Sama Nasional/Internasional',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi pertemuan audiensi PERIKLINDO bersama delegasi pejabat dari Qingyuan untuk membahas peluang kolaborasi industri kendaraan listrik.',
    sourceFolder: 'periklindo-menerima-audiensi-pejabat-qingyuan-country-8379',
    expectedCount: 12,
  },
  {
    slug: 'cimp-auto-ecosystem-expo-shenzhen-2025',
    title: 'The CIMP Auto Ecosystem Expo Shenzhen International',
    category: 'Kunjungan Industri',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi partisipasi dan kunjungan industri PERIKLINDO pada ajang The CIMP Auto Ecosystem Expo Shenzhen International.',
    sourceFolder: 'the-cimp-auto-ecosystem-expo-shenzen-international-7953',
    expectedCount: 8,
  },
  {
    slug: 'gathering-periklindo-asosiasi-motor-listrik-2025',
    title: 'Gathering PERIKLINDO & Asosiasi Sepeda Motor Listrik',
    category: 'Kerja Sama Nasional/Internasional',
    year: 2025,
    dateLabel: '2025',
    description:
      'Dokumentasi kegiatan temu bersama antara PERIKLINDO dan asosiasi sepeda motor listrik guna memperkuat sinergi ekosistem kendaraan listrik roda dua.',
    sourceFolder: 'gathering-periklindo-dan-asosiasi-sepeda-motor-listrik-7896',
    expectedCount: 12,
  },
  {
    slug: 'gathering-dinner-periklindo-2024',
    title: 'Gathering Dinner PERIKLINDO',
    category: 'Rapat Organisasi',
    year: 2024,
    dateLabel: '2024',
    description:
      'Dokumentasi acara Gathering Dinner PERIKLINDO bersama jajaran pengurus, anggota, dan mitra strategis organisasi.',
    sourceFolder: 'gathering-dinner-periklindo-7463',
    expectedCount: 49,
  },
  {
    slug: 'periklindo-untar-2024',
    title: 'Kolaborasi PERIKLINDO & Universitas Tarumanagara (UNTAR)',
    category: 'Kerja Sama Nasional/Internasional',
    year: 2024,
    dateLabel: '2024',
    description:
      'Dokumentasi kegiatan kolaborasi antara PERIKLINDO dan Universitas Tarumanagara (UNTAR) dalam pengembangan wawasan serta edukasi kendaraan listrik.',
    sourceFolder: 'periklindo-untar-5458',
    expectedCount: 43,
  },
  {
    slug: 'kunjungan-periklindo-ke-china-2024',
    title: 'Kunjungan Kerja PERIKLINDO ke Tiongkok',
    category: 'Kunjungan Industri',
    year: 2024,
    dateLabel: '2024',
    description:
      'Dokumentasi kunjungan kerja dan peninjauan industri kendaraan listrik oleh jajaran PERIKLINDO di Tiongkok.',
    sourceFolder: 'periklindo-kunjungan-ke-china-5347',
    expectedCount: 11,
  },
  {
    slug: 'ev-synergies-asean-bangkok-2023',
    title: 'EV Synergies Within ASEAN — Bangkok, Thailand',
    category: 'Kerja Sama Nasional/Internasional',
    year: 2023,
    dateLabel: '2023',
    location: 'Bangkok, Thailand',
    description:
      'Dokumentasi partisipasi PERIKLINDO dalam forum EV Synergies Within ASEAN di Bangkok, Thailand.',
    sourceFolder: 'ev-synergies-within-asean-at-bangkok-thailand-5137',
    expectedCount: 4,
  },
  {
    slug: 'tianneng-global-partner-gathering-2023',
    title: 'Tianneng Global Partner Gathering',
    category: 'Kunjungan Industri',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi kehadiran PERIKLINDO dalam agenda Tianneng Global Partner Gathering bersama pelaku industri baterai dan kendaraan listrik global.',
    sourceFolder: 'tianneng-global-partner-gathering-5036',
    expectedCount: 8,
  },
  {
    slug: 'core-indonesia-periklindo-2023',
    title: 'Diskusi CORE Indonesia & PERIKLINDO',
    category: 'Kerja Sama Nasional/Internasional',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi forum diskusi antara CORE Indonesia dan PERIKLINDO terkait perkembangan kebijakan serta industri kendaraan listrik nasional.',
    sourceFolder: 'core-indonesia-periklindo-5020',
    expectedCount: 11,
  },
  {
    slug: 'rapat-kerja-periklindo-2023',
    title: 'Rapat Kerja PERIKLINDO 2023',
    category: 'Rapat Organisasi',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi pelaksanaan Rapat Kerja PERIKLINDO 2023 guna mengevaluasi capaian serta menyusun agenda strategis organisasi.',
    sourceFolder: 'rapat-kerja-periklindo-2023-4968',
    expectedCount: 19,
  },
  {
    slug: 'mobility-asia-ceo-business-luncheon-2023',
    title: 'Mobility Asia CEO Business Luncheon',
    category: 'Kerja Sama Nasional/Internasional',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi partisipasi PERIKLINDO dalam Mobility Asia CEO Business Luncheon bersama para pimpinan industri mobilitas regional.',
    sourceFolder: 'mobility-asia-ceo-business-luncheon-4901',
    expectedCount: 16,
  },
  {
    slug: 'hut-periklindo-ke-2-2023',
    title: 'HUT PERIKLINDO ke-2 Tahun',
    category: 'Rapat Organisasi',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi peringatan Hari Ulang Tahun (HUT) PERIKLINDO ke-2 bersama pengurus, anggota, dan pemangku kepentingan industri.',
    sourceFolder: 'hut-periklindo-ke-2-tahun-4126',
    expectedCount: 47,
  },
  {
    slug: 'formula-e-dan-periklindo-2023',
    title: 'Formula E & PERIKLINDO',
    category: 'Kegiatan Lainnya',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi kegiatan dan partisipasi PERIKLINDO bersama rangkaian ajang balap kendaraan listrik Formula E.',
    sourceFolder: 'formula-e-dan-periklindo-4108',
    expectedCount: 14,
  },
  {
    slug: 'afeva-periklindo-2023',
    title: 'Asian Federation of Electric Vehicle Associations (AFEVA)',
    category: 'Kerja Sama Nasional/Internasional',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi pertemuan dan kerja sama PERIKLINDO dalam wadah Asian Federation of Electric Vehicle Associations (AFEVA).',
    sourceFolder: 'asian-federation-of-electric-vehicle-association-afeva-3905',
    expectedCount: 14,
  },
  {
    slug: 'international-insurance-seminar-2023',
    title: 'Narasumber 9th International Insurance Seminar',
    category: 'Kegiatan Lainnya',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi partisipasi PERIKLINDO sebagai narasumber dalam forum 9th International Insurance Seminar.',
    sourceFolder: 'narasumber-di-9-tahun-international-insurance-seminar-3761',
    expectedCount: 4,
  },
  {
    slug: 'panel-diskusi-industri-ev-2023',
    title: 'Panel Diskusi Industri Kendaraan Listrik',
    category: 'Kegiatan Lainnya',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi panel diskusi mengenai perkembangan dan tantangan industri kendaraan listrik bersama perwakilan PERIKLINDO.',
    sourceFolder: 'panel-diskusi-industri-kendaraan-listrik-dengan-3749',
    expectedCount: 9,
  },
  {
    slug: 'kunjungan-iims-2023',
    title: 'Kunjungan Indonesia International Motor Show (IIMS) 2023',
    category: 'Kunjungan Industri',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi kunjungan jajaran PERIKLINDO pada pameran otomotif Indonesia International Motor Show (IIMS) 2023.',
    sourceFolder: 'kunjungan-indonesia-international-motor-show-2023-3640',
    expectedCount: 70,
  },
  {
    slug: 'casual-gathering-members-2023',
    title: 'Casual Gathering 2023 PERIKLINDO Members',
    category: 'Rapat Organisasi',
    year: 2023,
    dateLabel: '2023',
    description:
      'Dokumentasi kegiatan Casual Gathering 2023 bersama para anggota PERIKLINDO untuk mempererat komunikasi internal asosiasi.',
    sourceFolder: 'casual-gathering-2023-periklindo-member-s-3520',
    expectedCount: 21,
  },
  {
    slug: 'ev-fun-day-jakarta-2-2022',
    title: 'Electric Vehicle Fun Day Jakarta 2',
    category: 'Kegiatan Lainnya',
    year: 2022,
    dateLabel: '2022',
    location: 'Jakarta',
    description:
      'Dokumentasi kegiatan sosialisasi dan uji coba kendaraan listrik Electric Vehicle Fun Day Jakarta 2.',
    sourceFolder: 'electric-vehicle-fun-day-jakarta-2-3418',
    expectedCount: 22,
  },
  {
    slug: 'ev-fun-day-bandung-2022',
    title: 'Electric Vehicle Fun Day Bandung',
    category: 'Kegiatan Lainnya',
    year: 2022,
    dateLabel: '2022',
    location: 'Bandung',
    description:
      'Dokumentasi kegiatan sosialisasi dan uji coba kendaraan listrik Electric Vehicle Fun Day di Bandung.',
    sourceFolder: 'electric-vehicle-fun-day-bandung-3195',
    expectedCount: 18,
  },
  {
    slug: 'ev-fun-day-jakarta-2022',
    title: 'Electric Vehicle Fun Day Jakarta',
    category: 'Kegiatan Lainnya',
    year: 2022,
    dateLabel: '2022',
    location: 'Jakarta',
    description:
      'Dokumentasi kegiatan sosialisasi dan uji coba kendaraan listrik Electric Vehicle Fun Day di Jakarta.',
    sourceFolder: 'electric-vehicle-fun-day-jakarta-3093',
    expectedCount: 24,
  },
  {
    slug: 'pameran-kblbb-ktt-g20-2022',
    title: 'Pameran KBLBB KTT G20 Indonesia 2022',
    category: 'PEVS (Pameran)',
    year: 2022,
    dateLabel: '2022',
    description:
      'Dokumentasi partisipasi PERIKLINDO pada Pameran Kendaraan Bermotor Listrik Berbasis Baterai (KBLBB) dalam rangkaian KTT G20 Indonesia 2022.',
    sourceFolder: 'pameran-kblbb-ktt-g20-indonesia-2022-3070',
    expectedCount: 31,
  },
  {
    slug: 'audiensi-kompas-gramedia-2022',
    title: 'Audiensi dengan Pimpinan Kompas Gramedia Group',
    category: 'Kerja Sama Nasional/Internasional',
    year: 2022,
    dateLabel: '2022',
    description:
      'Dokumentasi kunjungan audiensi PERIKLINDO bersama pimpinan Kompas Gramedia Group terkait kolaborasi informasi ekosistem kendaraan listrik.',
    sourceFolder: 'audiensi-dengan-pimpinan-kompas-gramedia-group-1955',
    expectedCount: 13,
  },
  {
    slug: 'hut-periklindo-ke-1-2022',
    title: 'HUT PERIKLINDO ke-1 Tahun',
    category: 'Rapat Organisasi',
    year: 2022,
    dateLabel: '2022',
    description:
      'Dokumentasi peringatan Hari Ulang Tahun (HUT) pertama PERIKLINDO bersama jajaran pengurus dan anggota pendiri.',
    sourceFolder: 'hut-periklindo-ke-1-1953',
    expectedCount: 14,
  },
  {
    slug: 'iims-2022',
    title: 'Partisipasi PERIKLINDO di IIMS 2022',
    category: 'Kunjungan Industri',
    year: 2022,
    dateLabel: '2022',
    description:
      'Dokumentasi partisipasi PERIKLINDO pada penyelenggaraan Indonesia International Motor Show (IIMS) 2022.',
    sourceFolder: 'iims-2022-1870',
    expectedCount: 22,
  },
  {
    slug: 'penghargaan-innovator-muda-2021',
    title: 'Penyerahan Penghargaan Innovator Muda 2021',
    category: 'Kegiatan Lainnya',
    year: 2021,
    dateLabel: '2021',
    description:
      'Dokumentasi penyerahan penghargaan Innovator Muda 2021 sebagai bentuk apresiasi terhadap inovasi generasi muda di bidang kendaraan listrik.',
    sourceFolder: 'penyerahan-penghargaan-innovator-muda-2021-1723',
    expectedCount: 17,
  },
  {
    slug: 'deklarasi-periklindo-2021',
    title: 'Deklarasi Pendirian PERIKLINDO',
    category: 'Rapat Organisasi',
    year: 2021,
    dateLabel: '2021',
    description:
      'Dokumentasi momen deklarasi resmi pendirian Perkumpulan Industri Kendaraan Listrik Indonesia (PERIKLINDO) tahun 2021.',
    sourceFolder: 'deklarasi-periklindo-1721',
    expectedCount: 4,
  },
];
