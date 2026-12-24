<?php
/* matkul.php — tambah & hapus mata kuliah */
require __DIR__ . '/config.php';
wajib_post();
$me   = wajib_login();
$in   = input();
$aksi = $in['aksi'] ?? '';

switch ($aksi) {

    case 'tambah':
        $name = trim($in['name'] ?? '');
        $code = trim($in['code'] ?? '');
        $dosen = trim($in['lecturer'] ?? '');
        if ($name === '') gagal('Nama mata kuliah wajib diisi.');
        if (mb_strlen($name) > 150 || mb_strlen($code) > 30 || mb_strlen($dosen) > 100) gagal('Ada isian yang terlalu panjang.');

        $st = db()->prepare('INSERT INTO courses (user_id, name, code, lecturer) VALUES (?, ?, ?, ?)');
        $st->execute([$me['id'], $name, $code, $dosen]);

        $id = (int)db()->lastInsertId();
        $st = db()->prepare('SELECT ' . KOLOM_MATKUL . ' FROM courses WHERE id = ?');
        $st->execute([$id]);
        jawab(['matkul' => rapikan($st->fetch())], 201);

    case 'hapus':
        $id = (int)($in['id'] ?? 0);
        // "AND user_id = ?" = jaga-jaga: user hanya boleh menghapus milik SENDIRI
        $st = db()->prepare('DELETE FROM courses WHERE id = ? AND user_id = ?');
        $st->execute([$id, $me['id']]);
        if ($st->rowCount() === 0) gagal('Mata kuliah tidak ditemukan.', 404);
        jawab(['ok' => true]);               // tugas-tugasnya ikut terhapus otomatis (ON DELETE CASCADE)

    default:
        gagal('Aksi tidak dikenal.', 404);
}
