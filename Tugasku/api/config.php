<?php
/* =========================================================
   config.php — dipakai SEMUA file API
   Isinya: setting database, sesi login, dan fungsi bantu.
   ========================================================= */

// ---- 1. Setting database (default XAMPP: user root, tanpa password) ----
const DB_HOST = 'localhost';
const DB_NAME = 'tugasku';
const DB_USER = 'root';
const DB_PASS = '';
const MODE_DEBUG = true;   // true = pesan error detail tampil. Ubah ke false saat dikumpulkan/produksi.

// ---- 2. Setting umum ----
date_default_timezone_set('Asia/Jakarta');        // supaya "besok" sesuai WIB
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
ini_set('display_errors', '0');                   // error PHP jangan dicetak, nanti merusak JSON

// Sesi = cara server "mengingat" siapa yang sedang login (lewat cookie)
session_set_cookie_params(['path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
session_start();

// Kalau ada error tak terduga, balas JSON rapi (bukan halaman putih)
set_exception_handler(function ($e) {
    error_log($e);                                // tercatat di xampp/apache/logs/error.log
    gagal(MODE_DEBUG ? 'Error server: ' . $e->getMessage() : 'Terjadi kesalahan di server.', 500);
});

// ---- 3. Koneksi database (PDO) ----
function db() {
    static $pdo = null;                           // dibuat sekali saja, lalu dipakai ulang
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER, DB_PASS,
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // error SQL -> exception
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,       // hasil berupa array ber-nama kolom
                PDO::ATTR_EMULATE_PREPARES   => false,                  // prepared statement asli (lebih aman)
            ]
        );
    }
    return $pdo;
}

// ---- 4. Fungsi bantu untuk membalas request ----
function jawab($data, $kode = 200) {              // balas sukses (JSON) lalu berhenti
    http_response_code($kode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function gagal($pesan, $kode = 400) {             // balas error: {"pesan": "..."}
    jawab(['pesan' => $pesan], $kode);
}
function wajib_post() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') gagal('Metode harus POST.', 405);
}
function input() {                                // baca body JSON yang dikirim JavaScript
    $j = json_decode(file_get_contents('php://input'), true);
    return is_array($j) ? $j : [];
}

// ---- 5. Autentikasi ----
function bentuk_user($u) {                        // password TIDAK PERNAH ikut dikirim
    return [
        'id'     => (int)$u['id'],
        'name'   => $u['name'],
        'email'  => $u['email'],
        'role'   => $u['role'],
        'active' => (bool)$u['active'],
    ];
}
function pengguna_login() {                       // siapa yang login? null kalau belum / sudah dinonaktifkan
    if (empty($_SESSION['uid'])) return null;
    $st = db()->prepare('SELECT id, name, email, role, active FROM users WHERE id = ?');
    $st->execute([$_SESSION['uid']]);
    $u = $st->fetch();
    if ($u && $u['active']) return bentuk_user($u);
    $_SESSION = [];                               // akun hilang/nonaktif -> paksa keluar
    return null;
}
function wajib_login() {
    $u = pengguna_login();
    if (!$u) gagal('Silakan masuk dulu.', 401);
    return $u;
}
function wajib_admin() {
    $u = wajib_login();
    if ($u['role'] !== 'admin') gagal('Khusus admin.', 403);
    return $u;
}

// ---- 6. Bentuk data supaya cocok dengan app.js ----
// (alias SQL "AS" mengubah nama kolom snake_case -> camelCase yang dipakai JavaScript)
const KOLOM_MATKUL = 'id, user_id AS userId, name, code, lecturer';
const KOLOM_TUGAS  = 'id, user_id AS userId, course_id AS courseId, title, description AS `desc`, deadline, priority, status';

function rapikan($baris) {                        // pastikan angka benar-benar angka (bukan teks "5")
    foreach (['id', 'userId', 'courseId', 'status'] as $k) {
        if (isset($baris[$k])) $baris[$k] = (int)$baris[$k];
    }
    return $baris;
}
