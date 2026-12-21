# Changelog Website PERIKLINDO

Seluruh pembaruan konten dan penyesuaian data resmi website PERIKLINDO dicatat pada dokumen ini.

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

### Data yang Masih Menunggu Konfirmasi / Kelengkapan Klien
- **Prioritas Utama:**
  - Salinan SK kepengurusan Periode 2026–2031 & konfirmasi final nama, gelar, dan jabatan pengurus (termasuk Dewan Pengawas & nomenklatur Ketua Bidang).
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
