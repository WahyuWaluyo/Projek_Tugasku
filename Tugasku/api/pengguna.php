<?php
/* pengguna.php — khusus ADMIN: aktifkan / nonaktifkan akun */
require __DIR__ . '/config.php';
wajib_post();
$me   = wajib_admin();
$in   = input();
$aksi = $in['aksi'] ?? '';

if ($aksi !== 'toggle') gagal('Aksi tidak dikenal.', 404);

$id = (int)($in['id'] ?? 0);
if ($id === $me['id']) gagal('Tidak bisa menonaktifkan akun sendiri.');

$st = db()->prepare('UPDATE users SET active = 1 - active WHERE id = ?');   // balik 1 <-> 0
$st->execute([$id]);

$st = db()->prepare('SELECT active FROM users WHERE id = ?');
$st->execute([$id]);
$aktif = $st->fetchColumn();
if ($aktif === false) gagal('Pengguna tidak ditemukan.', 404);

jawab(['active' => (bool)$aktif]);
