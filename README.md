# TWO Event Report (Next.js + Google Sheets + PWA + PDF Export)

Aplikasi berbasis web (PWA-ready) untuk menggantikan penulisan manual Event Report TWO The Wedding Organizer di grup WhatsApp.

## Fitur Utama
- **Template Persis `EVENT REPORT TWO.pdf`**: Logo header, watermark emas TWO transparan, tabel `LIST PROPERTY MALAM TWO` & `LIST PROPERTI PAGI TWO`, kolom `Area 1` + garis tanda tangan, serta tagline footer.
- **Backend Google Sheets**: Tidak perlu database SQL terpisah. Data disimpan di tab `EventReports` (lengkap dengan kolom ringkasan total + JSON slot crew agar utuh 100%).
- **Fitur Edit & Audit History**: Jika salah input data, cukup klik **Edit Data** — semua revisi otomatis tersimpan dan dicatat di tab `EditHistory` (siapa yang mengedit & jam berapa WITA).
- **Soft Delete**: Menghapus laporan hanya mengubah kolom `status` menjadi `DELETED` di Google Sheets sehingga masih aman dipulihkan admin jika salah hapus.
- **Export PDF & Kirim ke WhatsApp**:
  - **Export PDF**: Menghasilkan file `EVENT-REPORT-TWO-*.pdf` ukuran US Letter 1 halaman (konsisten di HP maupun laptop).
  - **Print (Vektor Tajam)**: Menggunakan `@media print` browser untuk cetak/simpan PDF kualitas vektor.
  - **Kirim WA**: Di HP Android/iOS (PWA/Chrome/Safari), langsung membuka Share Sheet untuk mengirim file PDF + teks ringkasan ke grup WhatsApp.
- **PWA Ready**: Dilengkapi `manifest.json`, `sw.js`, dan ikon brand TWO sehingga crew bisa menekan **Install / Tambahkan ke Layar Utama** di HP.
- **Autocomplete Nama Crew**: Nama crew yang pernah diinput sebelumnya otomatis muncul sebagai saran di form berikutnya.
- **Mode Demo Lokal**: Sebelum kredensial Google Sheets diisi di `.env.local`, aplikasi tetap langsung berjalan penuh dengan data contoh `DENIS DEBORA (19 DECEMBER 2026)`.

---

## Cara Menjalankan di Lokal
```bash
npm install
cp .env.example .env.local
npm run dev
```
Buka `http://localhost:3000`.

---

## Setup Google Sheets sebagai Backend (Gratis)
1. Buka [Google Sheets](https://sheets.google.com) dan buat spreadsheet baru, misalnya **"TWO Event Report DB"**.
2. Salin **Spreadsheet ID** dari URL:
   `https://docs.google.com/spreadsheets/d/`**`SPREADSHEET_ID_DI_SINI`**`/edit`
3. Buka [Google Cloud Console](https://console.cloud.google.com/):
   - Buat Project baru (atau pakai yang sudah ada).
   - Aktifkan **Google Sheets API** di menu *APIs & Services > Library*.
   - Masuk ke *APIs & Services > Credentials > Create Credentials > Service Account*.
   - Setelah dibuat, klik Service Account tersebut → tab **Keys** → *Add Key > Create new key > JSON*.
   - Download file JSON-nya.
4. **WAJIB:** Buka file JSON, salin `client_email`, lalu buka Google Spreadsheet Anda → klik **Share** → tambahkan `client_email` tersebut sebagai **Editor**.
5. Masukkan nilai ke `.env.local` (atau Environment Variables di Vercel):
   - `GOOGLE_SPREADSHEET_ID` = ID spreadsheet
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL` = `client_email` dari JSON
   - `GOOGLE_PRIVATE_KEY` = `private_key` dari JSON (biarkan dalam tanda kutip & tetap pakai `\n`)
   - `APP_ACCESS_PIN` = (opsional) PIN tim untuk mengunci aksi Create/Edit/Delete

Tab **`EventReports`** dan **`EditHistory`** beserta seluruh judul kolom akan **otomatis dibuat oleh aplikasi** pada request pertama!

---

## Deploy ke Vercel
1. Push folder ini ke repository GitHub.
2. Import repo di [Vercel](https://vercel.com).
3. Tambahkan Environment Variables yang sama seperti `.env.local` di *Project Settings > Environment Variables*.
4. Klik **Deploy**.
5. Bagikan URL Vercel ke grup WhatsApp TWO — crew tinggal klik **Install / Add to Home Screen**!
