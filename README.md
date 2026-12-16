# tenderin.online: situs pembungkus (GitHub Pages)

Repositori ini menampilkan aplikasi tenderin.online (Google Apps Script) secara **layar penuh di domain sendiri** lewat iframe.
Semua data dan proses tetap berjalan di Apps Script dan Google Sheet. Repositori ini hanya berisi halaman pembungkus statis.

## Isi repositori

| File | Fungsi |
|---|---|
| `config.js` | **Satu-satunya file yang perlu diubah**: isi `EXEC_URL` dengan Web App URL Apps Script |
| `index.html` | Halaman utama: iframe layar penuh, layar "Memuat…", meta tag untuk pratinjau link WhatsApp |
| `404.html` | Salinan `index.html`, supaya alamat seperti `tenderin.online/peserta` tetap membuka aplikasi |
| `wrapper.js` | Meneruskan menu dari alamat ke aplikasi, dan menyamakan alamat browser dengan menu yang sedang dibuka |
| `CNAME` | Nama domain: `tenderin.online` |
| `og-image.png` | Gambar pratinjau saat link dibagikan di WhatsApp/Facebook (1200×630) |
| `favicon.svg`, `robots.txt`, `.nojekyll` | Ikon tab, izin mesin pencari, dan agar GitHub tidak memproses file dengan Jekyll |

## Langkah pemasangan

### 1. Siapkan Apps Script
1. Pasang **versi aplikasi terbaru** (kelima file: Code.gs, Index.html, JS_1, JS_2, JS_3), lalu
   **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**.
2. Pastikan deployment memakai **Execute as: Me** dan **Who has access: Anyone**.
   Opsi *"Anyone with Google account"* akan gagal di dalam iframe karena browser memblokir cookie Google pihak ketiga.
3. Salin **Web app URL** (berakhiran `/exec`). Gunakan URL deployment yang sama setiap kali update (edit deployment → New version), jangan membuat deployment baru, supaya URL tidak berubah.

### 2. Buat repositori GitHub
1. Di github.com: **New repository**, misalnya `tenderin-site`, **Public** (GitHub Pages gratis memerlukan repositori publik). Repositori ini tidak berisi data atau rahasia apa pun.
2. **Add file → Upload files**, unggah semua file di folder ini, **termasuk `.nojekyll`** (file tersembunyi; di Windows/Mac aktifkan "tampilkan file tersembunyi"). Commit.
3. Buka `config.js` di GitHub (ikon ✏️), ganti `EXEC_URL` dengan URL dari langkah 1.3, lalu commit.

### 3. Aktifkan GitHub Pages
1. **Settings → Pages**.
2. *Build and deployment* → Source: **Deploy from a branch** → Branch: **main**, folder **/ (root)** → Save.
3. *Custom domain*: isi `tenderin.online` → Save. Tunggu sampai pengecekan DNS hijau, lalu centang **Enforce HTTPS** (sertifikat bisa butuh waktu sampai sekitar 1 jam setelah DNS benar).

### 4. Atur DNS di penyedia domain
Hapus record A/CNAME lama untuk `@` dan `www` (termasuk *URL forwarding/masking* yang mungkin aktif), lalu tambahkan:

| Type | Host | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `USERNAME-GITHUB-ANDA.github.io` |

Opsional (IPv6): AAAA `@` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
Perubahan DNS bisa butuh sampai 24 jam. Disarankan juga **memverifikasi domain** di GitHub (Settings akun → Pages → Add a domain) untuk mencegah pengambilalihan domain.

> Isi Custom domain di GitHub (langkah 3) **sebelum** mengubah DNS.

### 5. Hubungkan link notifikasi
Di aplikasi: **Panel admin → Pengaturan → Alamat situs** isi `https://tenderin.online/` lalu Simpan.
Semua link di WA/email (`#peserta`, `#katalog`, `#lot-…`, `#admin`) akan membuka situs ini dan langsung menuju menu yang dimaksud.

## Alamat yang dikenali

| Alamat | Membuka |
|---|---|
| `tenderin.online/` | Beranda |
| `tenderin.online/#katalog` | Daftar lot |
| `tenderin.online/#daftar` | Formulir pendaftaran |
| `tenderin.online/#peserta` (atau `/peserta`) | Panel peserta. Bila belum login, tampil halaman Masuk, lalu setelah login langsung ke panel |
| `tenderin.online/#admin` (atau `/admin`) | Panel admin (lewat halaman Masuk admin) |
| `tenderin.online/#lot-ID` | Detail barang tertentu |

## Tes setelah pemasangan
1. Buka `https://tenderin.online/`: layar "Memuat…" lalu landing page tampil.
2. Klik **Daftar gratis**: alamat browser berubah menjadi `/#daftar`. Tekan F5, halaman tetap di formulir daftar.
3. Buka `https://tenderin.online/#admin`, login: langsung masuk panel admin.
4. Kirim satu notifikasi tes dari panel admin, lalu klik link-nya dari HP.
5. Bagikan `https://tenderin.online/` di WhatsApp: pratinjau gambar dan judul muncul. WhatsApp menyimpan cache pratinjau, jadi perubahan gambar bisa baru terlihat beberapa waktu kemudian.

## Batasan yang perlu diketahui
- **Situs ini hanya pembungkus.** Kalau Apps Script bermasalah (kuota, deployment dihapus), situs ikut tidak bisa dipakai.
- **Tombol Back browser** tidak berpindah antar-menu di dalam aplikasi. Alamat diperbarui tanpa menambah riwayat, supaya Back tidak "terjebak" di dalam aplikasi.
- **Login peserta disimpan per browser.** Safari (iPhone/Mac) bisa menghapus data situs dalam iframe setelah beberapa hari tidak dibuka, sehingga peserta perlu login ulang. Data tender tidak terpengaruh.
- **Tombol salin nomor rekening** di beberapa browser tidak diizinkan menyalin dari dalam iframe bertingkat. Aplikasi lalu otomatis memblok nomornya supaya bisa disalin manual.
- **Mesin pencari** hanya melihat halaman pembungkus (judul dan deskripsi), bukan isi katalog di dalam iframe.
- Halaman di dalam iframe tetap memuat file dari `script.google.com` / `*.googleusercontent.com`. Jaringan kantor yang memblokir domain Google akan ikut memblokir aplikasi.

## Mengubah tampilan pratinjau / judul
- Judul dan deskripsi: ubah meta tag di `index.html` **dan** `404.html` (isinya harus sama).
- Gambar pratinjau: ganti `og-image.png` (1200×630 px, di bawah 300 KB agar dipakai WhatsApp).
