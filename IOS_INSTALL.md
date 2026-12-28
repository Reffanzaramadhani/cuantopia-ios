# Panduan Build & Install CuanTopia di iOS (Tanpa App Store)

Proyek **CuanTopia** sudah dibungkus menggunakan **Capacitor iOS** (`id.cuantopia.app`) dengan dukungan safe-area iPhone (notch/Dynamic Island & Home Indicator) dan ikon aplikasi native `1024x1024`.

Karena kompilasi file `.ipa` iOS secara teknis membutuhkan **Xcode di macOS** (tidak bisa di-compile langsung di Windows), proyek ini sudah dilengkapi workflow **GitHub Actions** (gratis di runner `macos-latest`) untuk menghasilkan file `CuanTopia.ipa` siap install.

---

## Langkah 1: Dapatkan File `CuanTopia.ipa` (Gratis via GitHub Actions)

1. Push folder proyek ini ke repository GitHub Anda (bisa **Private** atau **Public**):
   ```powershell
   git init
   git add .
   git commit -m "Setup CuanTopia iOS app"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
2. Buka tab **Actions** di repository GitHub tersebut.
3. Workflow **Build iOS IPA (CuanTopia)** akan berjalan otomatis (atau klik **Run workflow** secara manual).
4. Setelah selesai (~3-5 menit), buka run yang berhasil, lalu download artifact **`CuanTopia-iOS-IPA`** dan ekstrak untuk mendapatkan file **`CuanTopia.ipa`**.

---

## Langkah 2: Install `CuanTopia.ipa` ke iPhone Tanpa App Store

### Opsi A: Sideloadly di Windows (Paling Praktis)
1. Download dan install **Sideloadly** di Windows (`https://sideloadly.io`) dan pastikan iTunes (versi non-Microsoft Store) + iCloud terpasang.
2. Sambungkan iPhone ke laptop Windows menggunakan kabel USB, lalu ketuk **Trust** di iPhone.
3. Buka Sideloadly:
   - Drag & drop file **`CuanTopia.ipa`** ke ikon IPA di Sideloadly.
   - Masukkan Apple ID gratis Anda.
   - Klik **Start**.
4. Di iPhone, buka **Settings > General > VPN & Device Management**, pilih Apple ID Anda, lalu ketuk **Trust**.
5. Buka **Settings > Privacy & Security > Developer Mode** dan aktifkan (jika diminta iOS 16+).
6. Aplikasi **CuanTopia** siap dibuka langsung dari Home Screen iPhone.

> **Catatan Apple ID Gratis:** Sertifikat sideload Apple ID gratis berlaku 7 hari. Sideloadly mendukung **Wi-Fi Auto-Refresh** otomatis saat iPhone dan laptop di Wi-Fi yang sama, atau Anda bisa memakai **SideStore** untuk refresh langsung dari iPhone tanpa PC.

### Opsi B: AltStore / SideStore / TrollStore
- File `CuanTopia.ipa` (unsigned) juga kompatibel langsung untuk di-import ke **AltStore**, **SideStore**, maupun **TrollStore** (tanpa batas 7 hari pada perangkat yang mendukung TrollStore).

---

## Update Kode Web ke Proyek iOS

Setiap kali mengubah kode React/Tailwind di `src/`, jalankan:
```powershell
npm run ios:sync
```
Lalu `git push` kembali agar GitHub Actions mem-build `CuanTopia.ipa` versi terbaru.
