# DESIGN.md — KasTera (Cash-Flow)

> Dokumen arah desain resmi untuk aplikasi mobile **KasTera** (repository `Cash-Flow`).

## 1. Design Read & Three Dials

- **Design Read:** Reading this as: personal, family, and UMKM mobile financial ledger app for everyday Indonesian users, in a **Nusantara Ledger Editorial** visual language, dial **ENERGY 2 / RHYTHM 2 / MOTION 2**.
- **ENERGY 2 (Balanced):** Tenang, berwibawa, mudah dibaca oleh pengguna awam maupun pelaku UMKM tanpa gemerlap warna neon atau visual berlebihan.
- **RHYTHM 2 (Consistent with Deliberate Breaks):** Kartu saldo utama memiliki bobot visual editorial tersendiri, diikuti strip dompet horizontal, garis ringkasan arus kas yang ringkas, dan daftar transaksi berkerapatan padat yang mudah dipindai.
- **MOTION 2 (Purposeful Transitions):** Animasi fokus pada ikon loading khas KasTera, umpan balik tekan tombol yang responsif, transisi lembar bawah, dan penghormatan terhadap `AccessibilityInfo.isReduceMotionEnabled()`. Tidak ada loop animasi dekoratif tanpa tujuan.

## 2. Identitas Visual & Alasan Setiap Keputusan (R-31)

- **Mengapa bukan putih murni (`#FFFFFF`):** Latar putih murni terasa menyilaukan pada penggunaan malam atau pencatatan harian yang lama. Tema terang menggunakan kertas buku kas hangat (`#F7F5EF`) agar mata nyaman dan hierarki kartu tetap terasa nyata.
- **Palet Inti (3 Warna Inti + 1 Aksen, R-29):**
  1. **Netral Dasar (Kertas Buku Kas):** Terang `#F7F5EF` (`base-100`), `#EEEAE0` (`base-200`), `#DFD8C8` (`base-300`); Gelap `#111816` (`base-100`), `#192320` (`base-200`), `#24322E` (`base-300`).
  2. **Primer (Hijau Pinus Nusantara):** Terang `#145340`, Gelap `#4DB38C`. Dipilih karena melambangkan stabilitas buku kas, pertumbuhan usaha yang sehat, dan kepercayaan tanpa meniru hijau neon kripto atau gradien biru-ungu generik.
  3. **Sekunder (Slate Teal):** Terang `#2C4C54`, Gelap `#6BA3B0`. Dipilih untuk membedakan elemen struktur sekunder, dompet usaha, dan navigasi filter tanpa bertabrakan dengan warna primer.
  4. **Aksen Tunggal (Terakota Tembaga):** Terang `#B84E1B`, Gelap `#E68A57`. Digunakan hanya pada titik fokus kunci: tombol cepat `+ Catat`, indikator langkah aktif, dan penanda prioritas tindakan.
- **Warna Semantik DaisyUI (dipasangkan ikon & label teks, bukan warna saja):**
  - `success`: Terang `#156E4B` / Gelap `#50C493`
  - `warning`: Terang `#9A5B13` / Gelap `#E6A84C`
  - `error`: Terang `#B32E2E` / Gelap `#EC6B6B`
  - `info`: Terang `#1F5E87` / Gelap `#63AEE0`
- **Verifikasi Kontras WCAG AA (via `contrast-check.py`):**
  - `#16211E` pada `#F7F5EF` = `15.16:1` (PASS)
  - `#4D5B56` pada `#F7F5EF` = `6.54:1` (PASS)
  - `#145340` pada `#F7F5EF` = `8.23:1` (PASS)
  - `#B84E1B` pada `#F7F5EF` = `4.65:1` (PASS)
  - `#F1EFE8` pada `#111816` = `15.65:1` (PASS)
  - `#A7B3AE` pada `#111816` = `8.32:1` (PASS)
  - `#4DB38C` pada `#111816` = `6.98:1` (PASS)
  - `#E68A57` pada `#111816` = `6.98:1` (PASS)
- **Tipografi (R-06):**
  - **Utama:** `Plus Jakarta Sans` (dikembangkan oleh Tokotype Indonesia, berlisensi SIL OFL 1.1; geometris hangat dengan keterbacaan angka dan karakter Indonesia yang sangat jelas).
  - **Angka & Kode Tabular:** `IBM Plex Mono` (berlisensi SIL OFL 1.1) untuk nominal Rupiah besar pada ringkasan saldo/laporan agar kolom angka sejajar presisi, dengan fallback `tabular-nums`.
- **Ikon & Logo (R-04, R-22):**
  - Tidak menggunakan emoji sebagai ikon antarmuka.
  - Tidak mengambil satu set ikon generik apa adanya; komponen `IkonAplikasi` menggambar ikon vektor SVG geometris khusus bertema pembukuan dan keuangan Indonesia dengan bobot garis konsisten (`1.75px`).
  - Logo **KasTera** berupa monogram buku kas terbuka yang membentuk tunas pertumbuhan geometris dalam warna Hijau Pinus dan Terakota.
- **Motif Identitas & Radius (R-11):**
  - Skala radius terukur mengikuti token DaisyUI (`roundedBox: 16`, `roundedBtn: 12`, `roundedBadge: 8`, `roundedInput: 12`), tidak membuat seluruh komponen berbentuk pil seragam.
  - Motif khas: garis penggaris buku kas tipis (`1px` `base-300`) + lekukan aksen terakota terarah pada kartu saldo utama + angka Rupiah rata kanan tabular.
- **Komponen UI Konsisten (Adaptasi Token Semantik DaisyUI di React Native):**
  - Seluruh komponen UI dibangun di `src/presentasi/komponen/` menggunakan nama dan token semantik DaisyUI (`temaDaisy`) yang kompilasi murni ke komponen native React Native sehingga cepat, bebas glitch WebView, dan 100% offline.
