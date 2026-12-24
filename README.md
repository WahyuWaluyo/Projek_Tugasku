# Projek_Tugasku — Pengumpulan UAS Pemrograman Web Dasar

## Identitas Mahasiswa

- Nama: [Nama Lengkap]
- NIM: 2405101051
- Kelas: 5D
- Program Studi: [Program Studi]
- Mata Kuliah: Pemrograman Web Dasar
- Tahun Akademik: 2026/2027 Ganjil

## Deskripsi Aplikasi

**Tugasku** adalah aplikasi web pencatat tugas kuliah. Mahasiswa sering kesulitan memantau deadline karena
tugas tersebar di banyak tempat. Aplikasi ini mengumpulkan semuanya dalam satu tempat: tugas dikelompokkan per
mata kuliah, diberi prioritas dan status pengerjaan, ditampilkan di kalender, serta diingatkan otomatis ketika
deadline sudah dekat atau terlewat.

Pada UTS aplikasi dibuat sebagai frontend saja dengan data tersimpan di `localStorage` browser. Pada UAS
ditambahkan **backend PHP Native dan database MySQL** sehingga data tersimpan permanen di server, terdapat sistem
autentikasi (daftar, masuk, keluar) dengan dua peran (**admin** dan **mahasiswa**), dan data tiap pengguna
terpisah serta dilindungi di sisi server.

Aturan bisnis yang diterapkan:

- Deadline tugas hanya dapat dipilih mulai besok.
- Akun yang dinonaktifkan admin tidak dapat masuk.
- Menghapus mata kuliah otomatis menghapus semua tugas di dalamnya.
- Setiap pengguna hanya dapat melihat dan mengubah datanya sendiri.

## Teknologi yang Digunakan

- Frontend: HTML5, CSS3 (desain bergaya _hand-drawn_), JavaScript (Fetch API)
- Backend: PHP Native (PDO, session, REST API sederhana berformat JSON)
- Database: MySQL (MariaDB bawaan XAMPP)
- Tools: Visual Studio Code, XAMPP (Apache + MySQL), phpMyAdmin, Git dan GitHub

## Fitur yang Diimplementasikan

1. **Autentikasi**: daftar akun, masuk, keluar, ubah profil, dan ganti kata sandi (password disimpan dalam bentuk hash).
2. **Dashboard**: jumlah tugas per status, progress penyelesaian, dan daftar tugas yang mendekati deadline atau terlambat.
3. **Manajemen mata kuliah**: tambah dan hapus mata kuliah (nama, kode, dosen).
4. **Manajemen tugas (CRUD)**: tambah, lihat, ubah, dan hapus tugas lengkap dengan prioritas, deadline, dan keterangan.
5. **Pencarian dan filter**: cari berdasarkan judul, filter berdasarkan mata kuliah dan status.
6. **Pembaruan status tugas**: Belum Dikerjakan → Sedang Diproses → Selesai (dapat dibuka kembali).
7. **Kalender tugas**: tampilan bulanan, klik tanggal untuk melihat tugas dan menambah tugas pada tanggal tersebut.
8. **Pengingat deadline**: banner untuk tugas yang terlambat, jatuh tempo hari ini, atau besok.
9. **Manajemen pengguna (admin)**: melihat seluruh pengguna serta mengaktifkan atau menonaktifkan akun.
10. **Keamanan**: prepared statement (anti SQL Injection), hash password, session, pembatasan akses data per pengguna, validasi di sisi server, dan proteksi XSS pada tampilan.

## Struktur Folder

```
Projek_Tugasku/
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── matkul.html
│   ├── tugas.html
│   ├── kalender.html
│   ├── profil.html
│   ├── pengguna.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js           # logika tampilan dan pemanggilan API
│   └── assets/
│
├── backend/
│   ├── config/
│   │   └── database.php        # pengaturan dan koneksi database (PDO)
│   ├── api/
│   │   ├── helpers.php         # session dan fungsi bantu (dipakai semua endpoint)
│   │   ├── auth.php            # register, login, logout, profil, ganti sandi
│   │   ├── data.php            # data milik pengguna yang sedang login
│   │   ├── matkul.php          # tambah dan hapus mata kuliah
│   │   ├── tugas.php           # tambah, ubah, ubah status, dan hapus tugas
│   │   └── pengguna.php        # (admin) aktif/nonaktifkan akun
│   ├── controllers/            # tidak digunakan (logika berada di api/)
│   ├── models/                 # tidak digunakan (query berada di api/)
│   └── index.php               # pengecekan status backend dan koneksi database
│
├── database/
│   ├── database.sql            # file export database
│   └── README.md               # informasi database
│
├── screenshots/
│   ├── 01-dashboard.png
│   ├── 02-halaman-data.png
│   ├── 03-tambah-data.png
│   ├── 04-edit-data.png
│   ├── 05-hasil-implementasi.png
│   ├── 06-login.png            # tambahan
│   ├── 07-kelola-pengguna.png  # tambahan
│   └── 08-profil.png           # tambahan
│
├── README.md
└── .gitignore
```

## Cara Instalasi dan Menjalankan Aplikasi

1. Clone repository GitHub.
   ```bash
   git clone https://github.com/WahyuWaluyo/Projek_Tugasku.git
   ```
2. Pindahkan folder aplikasi ke direktori web server.
   Untuk XAMPP, salin folder `Projek_Tugasku` ke `C:\xampp\htdocs\`
   sehingga hasilnya `C:\xampp\htdocs\Projek_Tugasku\`.
3. Jalankan web server dan database server.
   Buka **XAMPP Control Panel**, lalu klik **Start** pada **Apache** dan **MySQL**.
4. Buat database sesuai konfigurasi aplikasi.
   Buka `http://localhost/phpmyadmin`. Database `tugasku` dibuat otomatis oleh file SQL pada langkah berikutnya
   (atau buat manual dengan nama `tugasku` dan collation `utf8mb4_unicode_ci`).
5. Import file `database/database.sql` menggunakan phpMyAdmin:
   tab **Import** → **Choose File** → pilih `database/database.sql` → klik **Import**.
6. Sesuaikan konfigurasi koneksi database pada `backend/config/database.php`.
   ```php
   const DB_HOST = 'localhost';
   const DB_NAME = 'tugasku';
   const DB_USER = 'root';   // bawaan XAMPP
   const DB_PASS = '';       // bawaan XAMPP: kosong
   ```
7. Jalankan aplikasi melalui browser:
   - Cek backend: `http://localhost/Projek_Tugasku/backend/`
     (jika berhasil tampil `"status":"ok"` dan `"database":"terhubung (tugasku)"`)
   - Aplikasi: **`http://localhost/Projek_Tugasku/frontend/`**

> Aplikasi harus dibuka melalui `http://localhost/...`, bukan dengan membuka file HTML langsung (`file://`),
> karena backend PHP hanya berjalan melalui web server. Nama folder pada alamat harus sama dengan nama folder
> di `htdocs`.

### Akun Demo

| Peran | Email | Kata Sandi |
|---|---|---|
| Admin | `admin@tugasku.id` | `admin123` |
| Mahasiswa | Buat sendiri melalui halaman **Daftar** | — |

## Database

- DBMS: MySQL (MariaDB bawaan XAMPP)
- Versi Database: [Versi, contoh: MariaDB 10.4.32 — lihat di halaman utama phpMyAdmin]
- Nama Database: `tugasku`
- File Database: `database/database.sql`

Tabel yang digunakan:

| Tabel | Keterangan |
|---|---|
| `users` | Akun pengguna (nama, email unik, password hash, peran, status aktif) |
| `courses` | Mata kuliah milik pengguna |
| `tasks` | Tugas (judul, deskripsi, deadline, prioritas, status) yang terhubung ke pengguna dan mata kuliah |

Relasi: `users` (1) → (N) `courses` (1) → (N) `tasks`, menggunakan _foreign key_ dengan `ON DELETE CASCADE`.
Penjelasan lengkap ada di `database/README.md`.

## Dokumentasi API

Seluruh endpoint berada di `backend/api/` dan menggunakan format JSON. Pada metode POST, aksi dikirim melalui field `aksi`.

| Endpoint | Metode | Aksi | Akses |
|---|---|---|---|
| `data.php` | GET | — | Login |
| `auth.php` | POST | `register`, `login`, `logout`, `profil`, `sandi` | Publik / Login |
| `matkul.php` | POST | `tambah`, `hapus` | Login |
| `tugas.php` | POST | `tambah`, `ubah`, `status`, `hapus` | Login |
| `pengguna.php` | POST | `toggle` | Admin |

## Screenshot Hasil Implementasi

Seluruh screenshot hasil implementasi aplikasi tersedia di folder `screenshots/`.

| No | Keterangan | File |
|---|---|---|
| 1 | Dashboard | `screenshots/01-dashboard.png` |
| 2 | Halaman data (daftar mata kuliah) | `screenshots/02-halaman-data.png` |
| 3 | Tambah data (form tambah tugas) | `screenshots/03-tambah-data.png` |
| 4 | Edit data (ubah tugas) | `screenshots/04-edit-data.png` |
| 5 | Hasil implementasi (kalender tugas) | `screenshots/05-hasil-implementasi.png` |
| 6 | Tambahan: halaman masuk | `screenshots/06-login.png` |
| 7 | Tambahan: kelola pengguna (admin) | `screenshots/07-kelola-pengguna.png` |
| 8 | Tambahan: profil dan ubah kata sandi | `screenshots/08-profil.png` |

### Dashboard
![Dashboard](screenshots/01-dashboard.png)

### Halaman Data
![Halaman Data](screenshots/02-halaman-data.png)

### Tambah Data
![Tambah Data](screenshots/03-tambah-data.png)

### Edit Data
![Edit Data](screenshots/04-edit-data.png)

### Hasil Implementasi
![Hasil Implementasi](screenshots/05-hasil-implementasi.png)

## Referensi

- PHP Manual — PDO, `password_hash()`, dan Sessions: https://www.php.net/manual/
- MDN Web Docs — Fetch API, HTML, CSS, dan JavaScript: https://developer.mozilla.org/
- Dokumentasi phpMyAdmin: https://docs.phpmyadmin.net/
- Dokumentasi MySQL dan MariaDB: https://dev.mysql.com/doc/ dan https://mariadb.com/kb/
- XAMPP: https://www.apachefriends.org/
- Google Fonts — Kalam dan Patrick Hand (font tampilan): https://fonts.google.com/
- Materi dan modul perkuliahan Pemrograman Web Dasar.
