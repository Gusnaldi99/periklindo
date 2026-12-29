# Laporan Progres & Perubahan Website Resmi PERIKLINDO

**Tanggal Laporan:** 29 Desember 2026  
**Referensi Commit Terakhir:** `3d18e1e` (`2026-12-28`)  
**Cakupan Periode:** 30 November 2026 – 28 Desember 2026 (`db5196b` s/d `3d18e1e`)

---

## 1. Ringkasan Eksekutif

Selama periode pengerjaan 30 November – 28 Desember 2026, website resmi PERIKLINDO telah mengalami pembaruan menyeluruh pada tiga area utama:
1. **Sinkronisasi Data Resmi Organisasi:** Visi & Misi AD/ART verbatim, kontak sekretariat resmi (Call Center, WhatsApp, email, Instagram, alamat lengkap + peta), serta struktur kepengurusan Periode 2026–2031 (65 pengurus, Bidang I–VIII).
2. **Pembangunan CMS Admin (Berita & Anggota):** Panel admin terautentikasi untuk manajemen konten Berita dan Anggota yang terhubung dengan Firebase Firestore dan penyimpanan media Cloudflare R2.
3. **Galeri Dokumentasi Resmi & Pembersihan Konten:** Penambahan 3 album dokumentasi kegiatan resmi (total 422 foto WebP) serta pembersihan teks catatan internal/placeholder dan foto lama pengurus dari tampilan publik.

---

## 2. Rincian Perubahan Berdasarkan Modul

### A. Visi, Misi, dan Identitas Kontak Resmi
- **Visi & Misi AD/ART (`db5196b`):**
  - Memasukkan redaksi asli Visi dan 7 butir Misi AD/ART tanpa perubahan ke `visionMissionAdArt` (`adArtVerbatimReceived: true`) di `src/data/site-claims.ts` dan `src/components/about/VisionMissionSection.tsx`.
- **Call Center & WhatsApp Sekretariat:**
  - Menetapkan `+62 877-8970-3728` sebagai saluran resmi **Call Center & WhatsApp Sekretariat** (`tel:+6287789703728` dan `https://wa.me/6287789703728`) pada Footer, ContactHero, SecretariatMapCard, LegalAndContactSection, FaqContactPrompt, FloatingWhatsApp, dan `src/data/mock-data.ts`.
  - Menghapus nomor terpisah `+62 812-9978-7588` (*WhatsApp Pendaftaran Anggota Baru*) dari seluruh halaman dan memusatkan seluruh alur komunikasi ke saluran Sekretariat.
- **Email & Media Sosial Resmi:**
  - Memperbarui email resmi dari `sekretariat@periklindo.com` menjadi `periklindo21@gmail.com`.
  - Memperbarui tautan Instagram resmi ke `https://www.instagram.com/periklindo` serta menghapus kanal YouTube dan LinkedIn placeholder dari Footer, `SocialMediaFeed`, `socialPosts`, dan `contactInfo.socialMedia`.
- **Alamat Kantor Lengkap & Google Maps:**
  - Memperbarui alamat kantor ke **Gedung Pusat Niaga, Lantai 4, Arena Jakarta International Expo (JIExpo), Jl. Benyamin Sueb No. 1, Pademangan Timur, Kecamatan Pademangan, Jakarta Pusat 10620, DKI Jakarta, Indonesia**, termasuk pembaruan metadata `/kontak`, FAQ, Footer, dan embed Google Maps di `SecretariatMapCard.tsx`.

### B. CMS Admin Berita & Anggota (`5402395`, `dd2f744`, `cc8e82a`, `cbf6396`, `595bb5a`, `650e708`, `be14a5b`)
- **Autentikasi & Struktur Admin:**
  - Halaman login admin (`/admin/login`) dan area terproteksi di `/admin`, `/admin/berita`, `/admin/anggota` (daftar, tambah baru, dan edit).
- **Integrasi Backend & Penyimpanan Media:**
  - Koneksi Firebase Admin / Firestore (`src/lib/firebase.ts`, `src/lib/firebase-admin.ts`, `src/lib/news-service.ts`, `src/lib/member-service.ts`, `firestore.rules`, `firestore.indexes.json`).
  - Endpoint unggah media `/api/upload` terhubung ke Cloudflare R2 (`src/lib/r2.ts`), dilengkapi komponen `AdminMediaPicker.tsx` dan `SafeMediaImage.tsx`.
  - Dukungan embed video YouTube (`YouTubeEmbed.tsx`, `src/lib/youtube.ts`, `src/lib/video-url.ts`) pada artikel berita.
  - Utilitas seeding & verifikasi: `scripts/seed-news.mjs`, `scripts/seed-members.mjs`, `scripts/smoke-c03.mjs`.

### C. Struktur Organisasi Periode 2026–2031 (`61a0934`, `3d18e1e`)
- **Data Kepengurusan (`src/data/mock-data.ts`):**
  - Sinkronisasi **65 pengurus** (`om-*`) sesuai bagan resmi Periode 2026–2031: Dewan Pembina (5), Ketua Umum, Dewan Penasihat, 6 Wakil Ketua Umum, Kesekjenan & Bendahara, Dewan Pengawas (Ketua: Dr. H. Bambang Soesatyo, S.H., S.E., M.B.A.), dan Bidang I–VIII.
  - Status `ORG_BIDANG_PENDING_SK_RECONCILIATION` di `src/data/site-claims.ts` diubah menjadi `false`.
- **Tampilan Interaktif & Penyesuaian Tanpa Foto:**
  - Pembaruan `OrgChartInteractive.tsx`, `OrgMemberCard.tsx`, `OrgDutiesAccordion.tsx`, `OrgHero.tsx`, `OrgTierStepper.tsx`, `LeadershipMessage.tsx`, dan `LeadershipSpotlight.tsx`.
  - Penghapusan seluruh `photoUrl` lama pada `orgMembers` (termasuk pembersihan aset foto pengurus lama) sehingga kartu pengurus tampil rapi tanpa placeholder portrait sambil menunggu foto resmi periode 2026–2031.
  - Penghapusan komponen `OrgOfficialDiagramModal` dari `src/app/(public)/struktur-organisasi/page.tsx`.

### D. Galeri Dokumentasi Kegiatan (`c9375d0`)
- **Katalog Album & Manifest (`src/data/gallery-albums.ts`, `src/data/gallery-manifest.json`):**
  - Total **422 foto** WebP terbagi ke dalam 3 album resmi:
    1. **Audiensi Menteri Perindustrian Bersama 3 Asosiasi** — 29 foto (`Audiensi Pemerintah`)
    2. **Pelantikan Pengurus PERIKLINDO 2026–2031** — 88 foto (`Rapat Organisasi`)
    3. **PEVS 2026 (PERIKLINDO Electric Vehicle Show)** — 305 foto, terbagi dalam sub-grup *Day 1* s/d *Day 4* (`PEVS (Pameran)`)
- **Komponen Tampilan:**
  - Penambahan `JustifiedPhotoGrid.tsx`, pembaruan `GalleryGrid.tsx`, `GalleryHero.tsx`, `GalleryLightboxModal.tsx`, serta generator manifest `scripts/generate-gallery-manifest.mjs`.

### E. Pembersihan Teks Placeholder Publik (`3d18e1e`)
- Menghapus label/catatan placeholder (*"Belum dipublikasikan"*, *"Nomor SK & akta belum dipublikasikan"*, catatan izin logo kementerian, catatan info Dewan Pengawas) dari komponen publik `LegalAndContactSection.tsx`, `FoundersSection.tsx`, `StrategicPartnersSection.tsx`, dan `OrgChartInteractive.tsx`.

---

## 3. Status Checklist Kebutuhan Data Klien

| Kategori | Item Kebutuhan | Status | Keterangan / Referensi |
| :--- | :--- | :--- | :--- |
| **Prioritas Utama** | Struktur & nama pengurus 2026–2031 | **Sebagian Selesai** | 65 nama & Bidang I–VIII sudah tayang dari bagan PDF; masih menunggu salinan/nomor & tanggal SK resmi serta konfirmasi daftar Dewan Pengawas. |
| **Prioritas Utama** | Dokumen legalitas (SK Kemenkumham & Akta Notaris) | **Menunggu Klien** | `skKemenkumham.number` & `aktaNotaris.number` masih `null` di `src/data/site-claims.ts`. |
| **Prioritas Utama** | Visi & Misi berdasarkan AD/ART | **Selesai** | Terpasang verbatim di `src/data/site-claims.ts` & `VisionMissionSection.tsx`. |
| **Prioritas Utama** | Identitas & kontak digital resmi | **Selesai (kecuali domain)** | IG (`@periklindo`), email (`periklindo21@gmail.com`), WA/Call Center (`+62 877-8970-3728`), dan alamat JIExpo sudah masuk; konfirmasi domain website resmi masih menunggu (`websiteMetadataBase`: `https://periklindo.or.id`). |
| **Data Pendukung** | Dokumentasi kegiatan | **Selesai (3 Album)** | 422 foto resmi (Audiensi Kemenperin, Pelantikan 2026–2031, PEVS 2026) sudah tayang di `/galeri`. |
| **Data Pendukung** | Foto profil masing-masing pengurus 2026–2031 | **Menunggu Klien** | `photoUrl` pengurus dikosongkan sementara sampai foto resmi tersedia. |
| **Data Pendukung** | Kutipan resmi Ketua Umum (sumber & tanggal) | **Menunggu Klien** | Menunggu pernyataan resmi beserta sumber & tanggal. |
| **Data Pendukung** | Logo mitra Kementerian/Lembaga (Kemenperin, Kemenhub, ESDM, PLN, BRIN) | **Menunggu Klien** | `partnerLogoPolicy.allowOfficialLogos: false` (menunggu file logo & izin resmi). |
| **Opsional** | Data jumlah anggota (`26+`) & izin logo anggota | **Menunggu Klien** | `SHOW_MEMBER_COUNT: false` di `src/data/site-claims.ts`. |
| **Opsional** | Data angka resmi PEVS (Dyandra) | **Menunggu Klien** | `SHOW_PEVS_NUMERIC_STATS: false` di `src/data/site-claims.ts`. |
| **Opsional** | Kepastian & redaksi TKDN 60% Tahun 2027 | **Menunggu Klien** | Dipertahankan sebatas konteks regulasi (`tkdnRegulatoryContext`). |

---

## 4. Riwayat Commit Terkait

| Hash | Tanggal | Deskripsi Commit |
| :--- | :--- | :--- |
| `db5196b` | 2026-11-30 | `feat:add visi misi` |
| `07b0909` | 2026-12-14 | `fix: new layout card and news` |
| `5402395` | 2026-12-21 | `feat: setup cms` |
| `dd2f744` | 2026-12-21 | `wip: login, admin news` |
| `cc8e82a` | 2026-12-21 | `feat: cms anggota` |
| `96285a1` | 2026-12-21 | `Merge branch 'main' of https://github.com/Gusnaldi99/periklindo` |
| `cbf6396` | 2026-12-21 | `fix: design and text` |
| `595bb5a` | 2026-12-23 | `fix: firebase connection` |
| `61a0934` | 2026-12-23 | `chore: structure organization based on client wants` |
| `650e708` | 2026-12-23 | `fix: preview image` |
| `be14a5b` | 2026-12-23 | `fix: image` |
| `c9375d0` | 2026-12-23 | `feat: gallery` |
| `3d18e1e` | 2026-12-28 | `fix: content` |

---

## 5. Daftar Rute Halaman & API Aktif

- **Halaman Publik:** `/`, `/tentang-kami`, `/struktur-organisasi`, `/berita`, `/berita/[slug]`, `/galeri`, `/faq`, `/kontak`
- **Halaman Admin (CMS):** `/admin/login`, `/admin`, `/admin/berita`, `/admin/berita/baru`, `/admin/berita/[id]`, `/admin/anggota`, `/admin/anggota/baru`, `/admin/anggota/[id]`
- **API:** `/api/upload`
