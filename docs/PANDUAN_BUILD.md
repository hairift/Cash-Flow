# Panduan Build Rilis Android (APK & AAB)

Dokumen ini menjelaskan langkah menyusun berkas distribusi **APK** dan **Android App Bundle (AAB)** yang ditandatangani dengan aman tanpa menyimpan keystore atau kata sandi ke repository publik.

## 1. Menyiapkan Keystore Lokal (Jangan Commit ke Git)

Buat keystore penandatanganan rilis secara lokal menggunakan `keytool`:

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore kastera-release.jks -alias kastera -keyalg RSA -keysize 2048 -validity 10000
```

Simpan berkas `kastera-release.jks` di lokasi aman atau di `android/app/kastera-release.jks` (pola `*.jks` sudah masuk `.gitignore` sehingga tidak pernah ikut terunggah ke GitHub).

## 2. Konfigurasi Variabel Lingkungan Signing

Atur variabel lingkungan berikut sebelum menjalankan Gradle rilis (atau gunakan GitHub Actions Secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEY_ALIAS`, `ANDROID_STORE_PASSWORD`, `ANDROID_KEY_PASSWORD`):

- `KASTERA_UPLOAD_STORE_FILE` (misal: `kastera-release.jks`)
- `KASTERA_UPLOAD_KEY_ALIAS`
- `KASTERA_UPLOAD_STORE_PASSWORD`
- `KASTERA_UPLOAD_KEY_PASSWORD`

## 3. Kompilasi APK dan AAB Rilis

1. Hasilkan proyek native Android apabila belum ada:
   ```bash
   npx expo prebuild --platform android --non-interactive
   ```
2. Bangun **Release APK** untuk instalasi langsung:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
   Hasil APK berada di `android/app/build/outputs/apk/release/app-release.apk`.
3. Bangun **Release AAB** untuk distribusi Google Play Store:
   ```bash
   ./gradlew bundleRelease
   ```
   Hasil AAB berada di `android/app/build/outputs/bundle/release/app-release.aab`.
