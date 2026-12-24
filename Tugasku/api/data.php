<?php
/* data.php — dipanggil app.js sekali tiap halaman dibuka.
   Mengembalikan: siapa yang login + semua mata kuliah & tugas miliknya
   (+ daftar semua pengguna kalau dia admin). */
require __DIR__ . '/config.php';

$me = pengguna_login();
if (!$me) jawab(['me' => null]);                  // belum login -> bukan error, cukup me = null

$st = db()->prepare('SELECT ' . KOLOM_MATKUL . ' FROM courses WHERE user_id = ? ORDER BY id');
$st->execute([$me['id']]);
$courses = array_map('rapikan', $st->fetchAll());

$st = db()->prepare('SELECT ' . KOLOM_TUGAS . ' FROM tasks WHERE user_id = ? ORDER BY deadline, id');
$st->execute([$me['id']]);
$tasks = array_map('rapikan', $st->fetchAll());

$users = [];
if ($me['role'] === 'admin') {
    $users = array_map('bentuk_user',
        db()->query('SELECT id, name, email, role, active FROM users ORDER BY id')->fetchAll());
}

jawab(['me' => $me, 'courses' => $courses, 'tasks' => $tasks, 'users' => $users]);
