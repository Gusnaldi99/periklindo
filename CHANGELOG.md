# Changelog Website PERIKLINDO

Seluruh pembaruan konten dan penyesuaian data resmi website PERIKLINDO dicatat pada dokumen ini.

---

## [2026-12-30] — Penyelesaian Revisi Klien Round 3 (`CR01`–`CR10`)

### Ditambahkan & Diperbarui
- **Pembaruan Narasi Verbatim & Sinkronisasi Tanggal Halaman Tentang Kami (`CR10`)**
  - Menerapkan redaksi verbatim klien pada `src/components/about/AboutHero.tsx`: badge `Didirikan 25 April 2021 • Berbadan Hukum Resmi`, paragraf pembuka resmi (termasuk `Wuling Motors`), serta kotak **Landasan Kebijakan Nasional** yang mengacu pada Peraturan Presiden Nomor 55 Tahun 2019 sebagaimana telah diubah dengan Peraturan Presiden Nomor 79 Tahun 2023 tentang Percepatan Program KBLBB.
  - Memperbarui kartu statistik ke-4 di `AboutHero.tsx` menjadi **PEVS & PEVC** (`Pameran & Konferensi EV Tahunan` / `JIExpo Kemayoran & Forum Industri EV`) serta sublabel kartu tahun menjadi `Deklarasi 25 April 2021`.
  - Menyinkronkan tanggal pendirian `25 April 2021` di metadata `src/app/(public)/tentang-kami/page.tsx`, `src/components/about/FoundersSection.tsx`, `src/components/about/HistoryTimeline.tsx`, dan `faq-1` pada `src/data/mock-data.ts` (termasuk penyebutan `Wuling Motors`).
- **Struktur Organisasi Sesuai Bagan Resmi PDF Periode 2026–2031 (`CR01`)**
  - Merancang ulang `/struktur-organisasi` mengikuti susunan bagan resmi PDF (Bagian A–D, total 65 pengurus), responsif di desktop dan mobile, dilengkapi tombol lihat/unduh file PDF resmi (`public/assets/documents/struktur-organisasi-periklindo-2026-2031.pdf`), serta mempertahankan bagian Tugas Pokok & Ruang Lingkup Bidang I–VIII di bawah bagan.
- **Pembaruan Daftar Anggota & Polish Logo (`CR02`–`CR03`)**
  - Menghapus permanen 4 member (`Benelli`, `Molindo`, `Keeway`, `SES`) dari Firestore `member_brands`, `src/data/mock-data.ts`, CMS Admin (`/admin/anggota`), dan direktori aset `public/assets/member/` sehingga tersisa **22 anggota aktif** (catatan konfirmasi: `Aeon` tidak terdaftar pada 26 member sebelumnya).
  - Menormalisasi skala/proporsi logo anggota dan membersihkan background putih logo **EV Power** menjadi transparan kontras agar menyatu di atas kartu biru gelap.
- **Penyesuaian Tema Background Biru Muda Lembut (`CR04`)**
  - Mengganti area background putih polos di seluruh halaman publik (Beranda, Tentang Kami, Struktur Organisasi, Galeri, Berita, FAQ, dan Kontak) ke nuansa biru muda lembut dengan kartu konten kontras yang selaras dengan biru navy PERIKLINDO.
- **Arsip Galeri Dokumentasi Resmi 2021–2026 (`CR05`–`CR06`)**
  - Mengunggah 3.475 foto dokumentasi arsip ke Cloudflare R2 dan menggabungkannya dengan 422 foto lokal menjadi total **3.897 foto dalam 46 album** (`src/data/gallery-archive-manifest.json` 30,02 KB + 46 file JSON di `public/data/gallery/`).
  - Mengelompokkan event multi-hari dengan sub-tab (PEVS 2022–2026, PEVC 2024–2025), serta melengkapi `/galeri` dengan filter Tahun (2021–2026), filter Kategori, pencarian judul album, grid proporsional, dan tautan langsung per album.
- **Perapian Navigasi, Foto Beranda, Logo Pendiri & Copywriting (`CR07`–`CR08`)**
  - Mengganti foto kartu PEVS & PEVC serta kartu dokumentasi media/Instagram di Beranda dengan foto dokumentasi asli beresolusi tinggi yang jernih.
  - Merapikan menu navigasi atas agar tampil 1 baris utuh di desktop, memperbesar 3 logo Inisiator Pendiri (MAB, Wuling, DFSK), dan membersihkan seluruh tanda em-dash (`—` / `&mdash;`) pada teks publik `src/`, manifest galeri, serta koleksi Firestore `news_articles`.
- **Visual QA & Final Gate (`CR09`–`CR10`)**
  - Lulus Visual QA browser Desktop & Mobile (`CR09`), audit konsistensi angka & kebersihan repo, `npm run lint` (0 error), dan `npm run build`.

---

## [2026-11-30] — Pembaruan Data Resmi Klien (Batch 1)

### Ditambahkan & Diperbarui
- **Visi & Misi Resmi AD/ART**
  - Memasukkan teks Visi dan 7 butir Misi berdasarkan AD/ART menggunakan redaksi asli tanpa perubahan pada `src/data/site-claims.ts` (`visionMissionAdArt`, `adArtVerbatimReceived: true`) dan `src/components/about/VisionMissionSection.tsx`.
  - Menghapus catatan sementara mengenai rumusan kerja/penantian salinan verbatim AD/ART.
- **Identitas Media Sosial (Instagram Resmi)**
  - Memperbarui tautan Instagram resmi ke `https://www.instagram.com/periklindo` pada `src/components/layout/Footer.tsx`, `src/components/home/SocialMediaFeed.tsx`, dan `src/data/mock-data.ts`.
- **Call Center & WhatsApp Sekretariat**
  - Menetapkan `+62 877-8970-3728` sebagai nomor **Call Center & WhatsApp Sekretariat** (`tel:+6287789703728` dan `https://wa.me/6287789703728`) pada `Footer`, `ContactHero`, `SecretariatMapCard`, `LegalAndContactSection`, `FaqContactPrompt`, `FloatingWhatsApp`, dan `mock-data.ts`.
- **Alamat Kantor Lengkap**
  - Memperbarui alamat kantor dari alamat lama ke **Gedung Pusat Niaga, Lantai 4, Arena Jakarta International Expo (JIExpo), Jl. Benyamin Sueb No. 1, Pademangan Timur, Kecamatan Pademangan, Jakarta Pusat 10620, DKI Jakarta, Indonesia** pada `mock-data.ts`, `Footer.tsx`, `LegalAndContactSection.tsx`, `ContactHero.tsx`, `SecretariatMapCard.tsx` (termasuk embed Google Maps), dan metadata `src/app/(public)/kontak/page.tsx`.
- **Email Resmi Sekretariat**
  - Memperbarui alamat email dari `sekretariat@periklindo.com` menjadi `periklindo21@gmail.com` pada `mock-data.ts`, `site-claims.ts`, `Footer.tsx`, dan `LegalAndContactSection.tsx`.

### Dihapus / Disederhanakan
- **Kanal YouTube & LinkedIn PERIKLINDO**
  - Menghapus tautan akun YouTube dan LinkedIn dari `Footer.tsx`, `SocialMediaFeed.tsx`, `socialPosts`, `contactInfo.socialMedia`, dan `src/types/index.ts` sehingga hanya menampilkan kanal resmi Instagram.
  - Menyesuaikan grid `SocialMediaFeed` menjadi 2 kolom saat item aktif `<= 2`.
- **Nomor WhatsApp Pendaftaran Anggota Terpisah (`+62 812-9978-7588`)**
  - Menghapus nomor `+62 812-9978-7588` dari `types/index.ts`, `mock-data.ts`, `Footer.tsx`, `LegalAndContactSection.tsx`, `ContactHero.tsx`, `SecretariatMapCard.tsx`, `ContactForm.tsx`, `FaqContactPrompt.tsx`, dan `AboutCta.tsx`.
  - Seluruh CTA keanggotaan dan sekretariat kini terpusat ke `+62 877-8970-3728` dan `periklindo21@gmail.com`.

## [2026-12-23] — Data real struktur organisasi diterima (dokumen; situs belum di-update)

- Ekstraksi bagan `Struktur Organisasi PERIKLINDO 2026-2031 - Website.pdf` disimpan di `prepare/client/struktur-organisasi-2026-2031.md` (65 nama, Bidang I–VIII, Dewan Penasihat, 6 Waketum).
- Nomor SK bagan, tanggal SK, dan foto pengurus **belum** ada di PDF itu.
- Dewan Pengawas di bagan: hanya Ketua Dr. H. Bambang Soesatyo, S.H., S.E., M.B.A.
- Halaman situs `/struktur-organisasi` **belum** disinkronkan — menunggu R02.

### Data yang Masih Menunggu Konfirmasi / Kelengkapan Klien
- **Prioritas Utama:**
  - Nomor + tanggal SK bagan kepengurusan 2026–2031; konfirmasi apakah Dewan Pengawas hanya Ketua; cek ejaan gelar yang meragukan.
  - Nomor SK Kemenkumham dan data Akta Notaris (nama notaris, nomor akta, tanggal penerbitan).
  - Domain resmi website (jika sudah ditetapkan; saat ini metadata menggunakan `periklindo.or.id`).
- **Data Pendukung:**
  - Foto pengurus & foto bersama kepengurusan 2026–2031, serta dokumentasi kegiatan (PEVC, audiensi, rapat, kunjungan, kerja sama).
  - Kutipan resmi Ketua Umum (beserta sumber dan tanggal pernyataan).
  - Logo resmi & izin penggunaan logo mitra Kementerian/Lembaga (Kemenperin, Kemenhub, ESDM, PLN, BRIN).
- **Opsional:**
  - Konfirmasi validitas jumlah anggota (26+ anggota) & izin penggunaan logo anggota.
  - Data angka PEVS resmi dari penyelenggara / Dyandra.
  - Kepastian & redaksi informasi TKDN 60% tahun 2027.
