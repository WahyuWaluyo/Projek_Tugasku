-- =====================================================
--  Database Tugasku  —  import lewat phpMyAdmin (tab Import)
-- =====================================================
CREATE DATABASE IF NOT EXISTS tugasku
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tugasku;

-- 1) Tabel pengguna ------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,          -- UNIQUE: tidak boleh ada email kembar
  password   VARCHAR(255) NOT NULL,                 -- isinya HASH, bukan password asli
  role       ENUM('admin','mahasiswa') NOT NULL DEFAULT 'mahasiswa',
  active     TINYINT(1) NOT NULL DEFAULT 1,         -- 1 = aktif, 0 = dinonaktifkan admin
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2) Tabel mata kuliah ---------------------------------
CREATE TABLE IF NOT EXISTS courses (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  name       VARCHAR(150) NOT NULL,
  code       VARCHAR(30)  NOT NULL DEFAULT '',
  lecturer   VARCHAR(100) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_courses_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE          -- user dihapus -> matkulnya ikut terhapus
) ENGINE=InnoDB;

-- 3) Tabel tugas ---------------------------------------
CREATE TABLE IF NOT EXISTS tasks (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  course_id   INT UNSIGNED NOT NULL,
  title       VARCHAR(200) NOT NULL,
  description VARCHAR(500) NOT NULL DEFAULT '',
  deadline    DATE NOT NULL,
  priority    ENUM('rendah','sedang','tinggi') NOT NULL DEFAULT 'rendah',
  status      TINYINT NOT NULL DEFAULT 0,           -- 0 belum, 1 proses, 2 selesai
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tasks_user_deadline (user_id, deadline),
  CONSTRAINT fk_tasks_user   FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
  CONSTRAINT fk_tasks_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB;                                    -- matkul dihapus -> tugasnya ikut terhapus

-- 4) Akun admin awal  (email: admin@tugasku.id | sandi: admin123)
INSERT IGNORE INTO users (id, name, email, password, role, active) VALUES
(1, 'Admin', 'admin@tugasku.id',
 '$2b$12$4uAET2t2wAk2NSnKyo..BeJMmjIcJLyuUXYL0rVX33BvfIzadqLwi', 'admin', 1);
