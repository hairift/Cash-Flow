# Panduan Pengembang KasTera (Cash-Flow)

Panduan ini ditujukan bagi pengembang yang ingin menjalankan, memodifikasi, atau menguji kode sumber **KasTera**.

## Prasyarat Lingkungan

- Node.js 20 LTS atau Node.js 22 LTS dan npm 10+
- Java JDK 21 (untuk kompilasi Android Gradle)
- Android SDK (API 34-36, Build-Tools, Platform-Tools `adb`)
- Android Emulator atau perangkat Android fisik dengan USB Debugging aktif

## Menjalankan Proyek Secara Lokal

1. Clone repository dan pasang dependensi:
   ```bash
   git clone https://github.com/hairift/Cash-Flow.git
   cd Cash-Flow
   npm install --legacy-peer-deps
   ```
2. Verifikasi pemeriksaan tipe TypeScript dan pengujian unit/integrasi:
   ```bash
   npm run typecheck
   npm test
   ```
3. Siapkan proyek native Android apabila belum tersedia:
   ```bash
   npx expo prebuild --platform android
   ```
4. Jalankan di emulator atau perangkat Android:
   ```bash
   npx expo run:android
   ```

## Konvensi Penulisan Kode

- **Bahasa Indonesia:** Gunakan Bahasa Indonesia untuk penamaan folder, berkas, kelas, antarmuka, fungsi, variabel, serta komentar yang menjelaskan alasan logika bisnis.
- **Presisi Desimal:** Gunakan `NilaiUang` (`src/domain/nilaiObjek/NilaiUang.ts`) pada seluruh kalkulasi uang. Jangan memakai operator aritmetika JavaScript `number` langsung untuk nominal transaksi.
- **Kepatuhan Antislop & Aksesibilitas:** Pastikan setiap teks dan elemen interaktif memenuhi kontras WCAG AA di tema terang maupun tema gelap, ukuran target sentuh minimal `44x44 dp`, dan memiliki status memuat (`IndikatorMuatDaisy`), kosong (`KeadaanKosongDaisy`), serta galat (`KeadaanErrorDaisy`).
