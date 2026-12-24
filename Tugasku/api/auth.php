<?php
/* auth.php — daftar, masuk, keluar, ubah profil, ganti kata sandi */
require __DIR__ . '/config.php';
wajib_post();
$in   = input();
$aksi = $in['aksi'] ?? '';

switch ($aksi) {

    case 'register':
        $name  = trim($in['name'] ?? '');
        $email = strtolower(trim($in['email'] ?? ''));
        $pw    = (string)($in['password'] ?? '');

        if ($name === '' || $email === '' || strlen($pw) < 6) gagal('Isi semua kolom. Kata sandi minimal 6 karakter.');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL))        gagal('Format email tidak valid.');
        if (mb_strlen($name) > 100 || strlen($email) > 150)    gagal('Nama atau email terlalu panjang.');

        $cek = db()->prepare('SELECT 1 FROM users WHERE email = ?');
        $cek->execute([$email]);
        if ($cek->fetch()) gagal('Email sudah terdaftar.', 409);

        // password_hash = mengacak password jadi hash satu arah (tidak bisa dikembalikan)
        $st = db()->prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, "mahasiswa")');
        $st->execute([$name, $email, password_hash($pw, PASSWORD_DEFAULT)]);
        jawab(['pesan' => 'Akun berhasil dibuat.'], 201);

    case 'login':
        $email = strtolower(trim($in['email'] ?? ''));
        $pw    = (string)($in['password'] ?? '');

        $st = db()->prepare('SELECT * FROM users WHERE email = ?');
        $st->execute([$email]);
        $u = $st->fetch();

        // password_verify membandingkan password yang diketik dengan hash di database
        if (!$u || !password_verify($pw, $u['password'])) gagal('Email atau kata sandi salah.', 401);
        if (!$u['active'])                                 gagal('Akun dinonaktifkan. Hubungi admin.', 403);

        session_regenerate_id(true);              // ganti ID sesi -> cegah session fixation
        $_SESSION['uid'] = (int)$u['id'];         // inilah "tanda sudah login"
        jawab(['user' => bentuk_user($u)]);

    case 'logout':
        $_SESSION = [];
        session_destroy();
        jawab(['ok' => true]);

    case 'profil':
        $me   = wajib_login();
        $name = trim($in['name'] ?? '');
        if ($name === '')           gagal('Nama wajib diisi.');
        if (mb_strlen($name) > 100) gagal('Nama terlalu panjang.');
        $st = db()->prepare('UPDATE users SET name = ? WHERE id = ?');
        $st->execute([$name, $me['id']]);
        jawab(['name' => $name]);

    case 'sandi':
        $me   = wajib_login();
        $lama = (string)($in['lama'] ?? '');
        $baru = (string)($in['baru'] ?? '');

        $st = db()->prepare('SELECT password FROM users WHERE id = ?');
        $st->execute([$me['id']]);
        $hash = $st->fetchColumn();

        if (!password_verify($lama, $hash)) gagal('Kata sandi lama salah.');
        if (strlen($baru) < 6)              gagal('Kata sandi baru minimal 6 karakter.');

        $st = db()->prepare('UPDATE users SET password = ? WHERE id = ?');
        $st->execute([password_hash($baru, PASSWORD_DEFAULT), $me['id']]);
        jawab(['ok' => true]);

    default:
        gagal('Aksi tidak dikenal.', 404);
}
