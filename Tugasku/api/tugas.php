<?php
/* tugas.php — tambah, ubah, ganti status, hapus tugas */
require __DIR__ . '/config.php';
wajib_post();
$me   = wajib_login();
$in   = input();
$aksi = $in['aksi'] ?? '';

// Ambil 1 tugas milik user ini (null kalau tidak ada / bukan miliknya)
function ambil_tugas($id, $uid) {
    $st = db()->prepare('SELECT ' . KOLOM_TUGAS . ' FROM tasks WHERE id = ? AND user_id = ?');
    $st->execute([$id, $uid]);
    $t = $st->fetch();
    return $t ? rapikan($t) : null;
}

// Validasi isian tugas. $deadlineLama dipakai saat mengubah (deadline lama boleh tetap).
function cek_tugas($in, $uid, $deadlineLama = null) {
    $courseId = (int)($in['courseId'] ?? 0);
    $title    = trim($in['title'] ?? '');
    $desc     = trim($in['desc'] ?? '');
    $deadline = (string)($in['deadline'] ?? '');
    $priority = (string)($in['priority'] ?? '');

    if ($title === '' || !$courseId || $deadline === '') gagal('Judul, mata kuliah, dan deadline wajib diisi.');
    if (mb_strlen($title) > 200 || mb_strlen($desc) > 500) gagal('Judul/keterangan terlalu panjang.');
    if (!in_array($priority, ['rendah', 'sedang', 'tinggi'], true)) gagal('Prioritas tidak valid.');

    $d = DateTime::createFromFormat('Y-m-d', $deadline);
    if (!$d || $d->format('Y-m-d') !== $deadline) gagal('Format tanggal tidak valid.');

    $besok = date('Y-m-d', strtotime('+1 day'));
    if ($deadline < $besok && $deadline !== $deadlineLama) {
        gagal('Deadline hanya bisa dipilih mulai besok (' . date('d/m/Y', strtotime($besok)) . ') dan seterusnya.');
    }

    // mata kuliah yang dipilih harus milik user ini
    $st = db()->prepare('SELECT 1 FROM courses WHERE id = ? AND user_id = ?');
    $st->execute([$courseId, $uid]);
    if (!$st->fetch()) gagal('Mata kuliah tidak valid.');

    return [$courseId, $title, $desc, $deadline, $priority];
}

switch ($aksi) {

    case 'tambah':
        [$courseId, $title, $desc, $deadline, $priority] = cek_tugas($in, $me['id']);
        $st = db()->prepare(
            'INSERT INTO tasks (user_id, course_id, title, description, deadline, priority) VALUES (?, ?, ?, ?, ?, ?)'
        );
        $st->execute([$me['id'], $courseId, $title, $desc, $deadline, $priority]);
        jawab(['tugas' => ambil_tugas((int)db()->lastInsertId(), $me['id'])], 201);

    case 'ubah':
        $id  = (int)($in['id'] ?? 0);
        $lama = ambil_tugas($id, $me['id']);
        if (!$lama) gagal('Tugas tidak ditemukan.', 404);

        [$courseId, $title, $desc, $deadline, $priority] = cek_tugas($in, $me['id'], $lama['deadline']);
        $st = db()->prepare(
            'UPDATE tasks SET course_id = ?, title = ?, description = ?, deadline = ?, priority = ?
             WHERE id = ? AND user_id = ?'
        );
        $st->execute([$courseId, $title, $desc, $deadline, $priority, $id, $me['id']]);
        jawab(['tugas' => ambil_tugas($id, $me['id'])]);

    case 'status':
        $id     = (int)($in['id'] ?? 0);
        $status = (int)($in['status'] ?? -1);
        if ($status < 0 || $status > 2) gagal('Status tidak valid.');
        $st = db()->prepare('UPDATE tasks SET status = ? WHERE id = ? AND user_id = ?');
        $st->execute([$status, $id, $me['id']]);
        $t = ambil_tugas($id, $me['id']);
        if (!$t) gagal('Tugas tidak ditemukan.', 404);
        jawab(['tugas' => $t]);

    case 'hapus':
        $id = (int)($in['id'] ?? 0);
        $st = db()->prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?');
        $st->execute([$id, $me['id']]);
        if ($st->rowCount() === 0) gagal('Tugas tidak ditemukan.', 404);
        jawab(['ok' => true]);

    default:
        gagal('Aksi tidak dikenal.', 404);
}
