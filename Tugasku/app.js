/* =========================================================
   app.js — FRONTEND Tugasku (versi PHP + MySQL)
   Dulu data disimpan di localStorage (di browser).
   Sekarang data diambil/disimpan lewat fetch() ke folder api/.
   ========================================================= */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = d => d.split("-").reverse().join("/");
const cap = s => s[0].toUpperCase() + s.slice(1);
const STATUS = ["Belum Dikerjakan", "Sedang Diproses", "Selesai"];
const BADGE = ["belum", "proses", "selesai"];
const badge = s => `<span class="badge ${BADGE[s]}">${STATUS[s]}</span>`;
const chip = p => `<span class="chip ${p}">${cap(p)}</span>`;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const besok = () => { const d = new Date(); d.setDate(d.getDate() + 1); return iso(d); };
const sisa = d => Math.round((new Date(d + "T00:00:00") - new Date().setHours(0, 0, 0, 0)) / 864e5);

/* ---------- Komunikasi dengan server ---------- */
// api("tugas", {aksi:"tambah", ...})  -> POST JSON ke api/tugas.php
// api("data")                         -> GET  api/data.php
async function api(file, data) {
    const opsi = { cache: "no-store" };
    if (data !== undefined) {
        opsi.method = "POST";
        opsi.headers = { "Content-Type": "application/json" };
        opsi.body = JSON.stringify(data);
    }
    let res;
    try { res = await fetch("api/" + file + ".php", opsi); }
    catch (e) { throw new Error("Tidak bisa terhubung ke server. Pastikan Apache & MySQL di XAMPP menyala dan halaman dibuka lewat http://localhost/..."); }
    let json = null;
    try { json = await res.json(); } catch (e) { /* respons bukan JSON */ }
    if (!res.ok) throw new Error((json && json.pesan) || "Server error (" + res.status + "). Cek api/config.php dan log Apache.");
    return json;
}
// Bungkus event handler: kalau server menolak, tampilkan pesannya lewat alert
const aman = fn => async (...a) => { try { await fn(...a); } catch (e) { alert(e.message); } };

/* ---------- Data di memori (diisi dari server) ---------- */
let users = [], courses = [], tasks = [], me = null;
const myTasks = () => tasks;       // server sudah hanya mengirim milik user yang login
const myCourses = () => courses;
const namaMk = id => (courses.find(c => c.id === id) || { name: "-" }).name;
const ganti = t => { const i = tasks.findIndex(x => x.id === t.id); if (i >= 0) tasks[i] = t; else tasks.push(t); };

async function muatData() {
    const r = await api("data");
    me = r.me; courses = r.courses || []; tasks = r.tasks || []; users = r.users || [];
}

function renderNav() {
    const l = me
        ? [["dashboard.html", "Dashboard"], ["matkul.html", "Mata Kuliah"], ["tugas.html", "Tugas"], ["kalender.html", "Kalender"], ["profil.html", "Profil"]]
        : [["login.html", "Masuk"], ["register.html", "Daftar"]];
    if (me && me.role === "admin") l.splice(4, 0, ["pengguna.html", "Pengguna"]);
    const cur = location.pathname.split("/").pop() || "index.html";
    $("nav").innerHTML = `<a class="brand" href="${me ? "dashboard.html" : "login.html"}">Tugasku</a><span class="gap"></span>` + l.map(([h, t]) => `<a href="${h}" class="${h === cur ? "aktif" : ""}">${t}</a>`).join("") + (me ? `<a href="#" id="keluar">Keluar</a>` : "");
    if (me) $("#keluar").addEventListener("click", aman(async e => {
        e.preventDefault();
        await api("auth", { aksi: "logout" });
        location = "login.html";
    }));
}

function tampilBanner() {
    const belum = myTasks().filter(t => t.status !== 2);
    const telat = belum.filter(t => sisa(t.deadline) < 0).length;
    const hariIni = belum.filter(t => sisa(t.deadline) === 0).length;
    const besok = belum.filter(t => sisa(t.deadline) === 1).length;

    const pesan = [];
    if (telat) pesan.push(telat + " tugas terlambat");
    if (hariIni) pesan.push(hariIni + " tugas jatuh tempo hari ini");
    if (besok) pesan.push(besok + " tugas jatuh tempo besok");
    if (!pesan.length) return;

    const div = document.createElement("div");
    div.className = "banner";
    div.textContent = "Perhatian: " + pesan.join(", ") + ".";
    $("main").prepend(div);
}

const pages = {
    register() {
        $("form").addEventListener("submit", aman(async e => {
            e.preventDefault();
            const name = $("#nama").value.trim(), email = $("#email").value.trim().toLowerCase(), password = $("#sandi").value;
            if (!name || !email || password.length < 6) return alert("Isi semua kolom. Kata sandi minimal 6 karakter.");
            await api("auth", { aksi: "register", name, email, password });
            alert("Akun berhasil dibuat. Silakan masuk."); location = "login.html";
        }));
    },

    login() {
        $("form").addEventListener("submit", aman(async e => {
            e.preventDefault();
            await api("auth", { aksi: "login", email: $("#email").value.trim().toLowerCase(), password: $("#sandi").value });
            location = "dashboard.html";
        }));
    },

    dashboard() {
        const t = myTasks(), sel = t.filter(x => x.status === 2).length;
        $("#salam").textContent = "Halo, " + me.name + "!";
        $("#stat").innerHTML = STATUS.map((s, i) => `<div class="stat s${i}"><b>${t.filter(x => x.status === i).length}</b>${s}</div>`).join("");
        $("#prog").style.width = (t.length ? Math.round(sel / t.length * 100) : 0) + "%";
        $("#progTxt").textContent = `${sel} dari ${t.length} tugas sudah selesai`;
        const dekat = t.filter(x => x.status !== 2 && sisa(x.deadline) <= 7).sort((a, b) => a.deadline.localeCompare(b.deadline));
        $("#isi").innerHTML = dekat.map(x => {
            const s = sisa(x.deadline);
            const ket = s < 0 ? "Terlambat " + (-s) + " hari" : s === 0 ? "Hari ini" : s + " hari lagi";
            return `<tr class="${s < 0 ? "telat" : ""}"><td>${esc(x.title)}</td><td>${esc(namaMk(x.courseId))}</td><td>${fmt(x.deadline)}</td><td>${ket}</td><td>${chip(x.priority)}</td><td>${badge(x.status)}</td></tr>`;
        }).join("") || `<tr><td colspan="6">Tidak ada tugas yang mendesak.</td></tr>`;
    },

    matkul() {
        const tampil = () => {
            $("#isi").innerHTML = myCourses().map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.code)}</td><td>${esc(c.lecturer)}</td><td><button data-hapus="${c.id}">Hapus</button></td></tr>`).join("") || `<tr><td colspan="4">Belum ada mata kuliah.</td></tr>`;
        };
        $("form").addEventListener("submit", aman(async e => {
            e.preventDefault();
            const form = e.target, name = $("#nama").value.trim();
            if (!name) return alert("Nama mata kuliah wajib diisi.");
            const r = await api("matkul", { aksi: "tambah", name, code: $("#kode").value.trim(), lecturer: $("#dosen").value.trim() });
            courses.push(r.matkul);
            form.reset(); tampil();
        }));
        $("#isi").addEventListener("click", aman(async e => {
            const id = Number(e.target.dataset.hapus);
            if (id && confirm("Hapus mata kuliah ini beserta semua tugasnya?")) {
                await api("matkul", { aksi: "hapus", id });
                courses = courses.filter(c => c.id !== id);
                tasks = tasks.filter(t => t.courseId !== id);
                tampil();
            }
        }));
        tampil();
    },

    tugas() {
        const opt = myCourses().map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
        $("#mk").innerHTML = opt || `<option value="">(tambah mata kuliah dulu)</option>`;
        $("#fMk").innerHTML = `<option value="">Semua mata kuliah</option>` + opt;
        $("#fStatus").innerHTML = `<option value="">Semua status</option>` + STATUS.map((s, i) => `<option value="${i}">${s}</option>`).join("");
        const min = besok(); let asli = "";
        $("#deadline").min = min;
        const tgl = new URLSearchParams(location.search).get("tgl");
        if (tgl && tgl >= min) $("#deadline").value = tgl;

        const tampil = () => {
            const q = $("#cari").value.toLowerCase(), fm = $("#fMk").value, fs = $("#fStatus").value;
            const rows = myTasks()
                .filter(t => (!fm || t.courseId === Number(fm)) && (fs === "" || t.status === Number(fs)) && t.title.toLowerCase().includes(q))
                .sort((a, b) => a.deadline.localeCompare(b.deadline));
            const aksi = t => t.status === 0 ? `<button data-st="${t.id}" data-to="1">Mulai</button>` : t.status === 1 ? `<button data-st="${t.id}" data-to="2">Selesai</button>` : `<button class="abu" data-st="${t.id}" data-to="0">Buka lagi</button>`;
            $("#isi").innerHTML = rows.map((t, i) => `<tr class="${t.status === 2 ? "done" : t.status !== 2 && sisa(t.deadline) < 0 ? "telat" : ""}"><td>${i + 1}</td><td><span class="jdl">${esc(t.title)}</span>${t.desc ? `<small class="ket">${esc(t.desc)}</small>` : ""}</td><td>${esc(namaMk(t.courseId))}</td><td>${fmt(t.deadline)}</td><td>${chip(t.priority)}</td><td>${badge(t.status)}</td>
                <td>${aksi(t)} <button data-ubah="${t.id}">Ubah</button> <button data-hapus="${t.id}">Hapus</button></td></tr>`).join("") || `<tr><td colspan="7">Tidak ada tugas.</td></tr>`;
        };
        const reset = () => { $("form").reset(); $("#id").value = ""; asli = ""; $("#batal").hidden = true; $("#simpan").textContent = "Simpan tugas"; };

        $("form").addEventListener("submit", aman(async e => {
            e.preventDefault();
            const data = { courseId: Number($("#mk").value), title: $("#judul").value.trim(), desc: $("#ket").value.trim(), deadline: $("#deadline").value, priority: $("#prioritas").value };
            if (!data.title || !data.courseId || !data.deadline) return alert("Judul, mata kuliah, dan deadline wajib diisi.");
            const id = Number($("#id").value);
            if (data.deadline < min && !(id && data.deadline === asli)) return alert("Deadline hanya bisa dipilih mulai besok (" + fmt(min) + ") dan seterusnya.");
            // Kalau ada id -> ubah, kalau tidak -> tambah. Server tetap memvalidasi ulang.
            const r = await api("tugas", id ? { aksi: "ubah", id, ...data } : { aksi: "tambah", ...data });
            ganti(r.tugas); reset(); tampil();
        }));
        $("#batal").addEventListener("click", reset);
        ["#cari", "#fMk", "#fStatus"].forEach(s => $(s).addEventListener("input", tampil));

        $("#isi").addEventListener("click", aman(async e => {
            const b = e.target.closest("button"); if (!b) return;
            const st = Number(b.dataset.st), ubah = Number(b.dataset.ubah), hapus = Number(b.dataset.hapus);
            if (st) { const r = await api("tugas", { aksi: "status", id: st, status: Number(b.dataset.to) }); ganti(r.tugas); tampil(); }
            if (ubah) {
                const t = tasks.find(x => x.id === ubah); asli = t.deadline;
                $("#id").value = t.id; $("#judul").value = t.title; $("#mk").value = t.courseId; $("#deadline").value = t.deadline;
                $("#prioritas").value = t.priority; $("#ket").value = t.desc;
                $("#batal").hidden = false; $("#simpan").textContent = "Simpan perubahan"; scrollTo(0, 0);
            }
            if (hapus && confirm("Hapus tugas ini?")) { await api("tugas", { aksi: "hapus", id: hapus }); tasks = tasks.filter(t => t.id !== hapus); tampil(); }
        }));
        tampil();
    },

    kalender() {
        const bln = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
        let y = new Date().getFullYear(), m = new Date().getMonth(), pilih = "";
        const min = besok(), hari = iso(new Date());
        const detail = tgl => {
            const ts = myTasks().filter(x => x.deadline === tgl);
            $("#detail").innerHTML = `<h2>${fmt(tgl)}</h2>` + (ts.length
                ? `<ul>${ts.map(x => `<li><b>${esc(x.title)}</b> <small>${esc(namaMk(x.courseId))}</small><br>${chip(x.priority)} ${badge(x.status)}</li>`).join("")}</ul>`
                : `<p>Tidak ada tugas di tanggal ini.</p>`)
                + (tgl >= min ? `<a class="btn" href="tugas.html?tgl=${tgl}">+ Tambah tugas di tanggal ini</a>` : `<p><small>Tanggal ini sudah lewat atau hari ini. Deadline baru hanya bisa dipilih mulai besok.</small></p>`);
        };
        const tampil = () => {
            $("#bulan").textContent = bln[m] + " " + y;
            const awal = (new Date(y, m, 1).getDay() + 6) % 7, jml = new Date(y, m + 1, 0).getDate();
            let h = "<tr>" + "<td></td>".repeat(awal);
            for (let d = 1; d <= jml; d++) {
                if ((awal + d - 1) % 7 === 0 && d > 1) h += "</tr><tr>";
                const tgl = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
                const isi = myTasks().filter(x => x.deadline === tgl).map(x => `<span class="tgs ${x.priority}${x.status === 2 ? " selesai" : ""}"><i class="dot s${x.status}"></i>${esc(x.title)}</span>`).join("");
                h += `<td class="hari${tgl < min ? " lewat" : ""}${tgl === hari ? " hariini" : ""}${tgl === pilih ? " dipilih" : ""}" data-tgl="${tgl}"><b>${d}</b>${isi}</td>`;
            }
            $("#kal").innerHTML = h + "</tr>";
        };
        $("#kal").addEventListener("click", e => {
            const td = e.target.closest("td[data-tgl]"); if (!td) return;
            pilih = td.dataset.tgl; tampil(); detail(pilih);
        });
        $("#prev").addEventListener("click", () => { m--; if (m < 0) { m = 11; y--; } tampil(); });
        $("#next").addEventListener("click", () => { m++; if (m > 11) { m = 0; y++; } tampil(); });
        tampil();
    },

    profil() {
        $("#email").textContent = me.email; $("#nama").value = me.name;
        $("#f1").addEventListener("submit", aman(async e => {
            e.preventDefault();
            const name = $("#nama").value.trim();
            if (!name) return alert("Nama wajib diisi.");
            await api("auth", { aksi: "profil", name });
            me.name = name; alert("Profil disimpan.");
        }));
        $("#f2").addEventListener("submit", aman(async e => {
            e.preventDefault();
            const form = e.target;
            if ($("#baru").value.length < 6) return alert("Kata sandi baru minimal 6 karakter.");
            await api("auth", { aksi: "sandi", lama: $("#lama").value, baru: $("#baru").value });
            form.reset(); alert("Kata sandi diubah.");
        }));
    },

    pengguna() {
        const tampil = () => {
            $("#isi").innerHTML = users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.role}</td><td>${u.active ? "Aktif" : "Nonaktif"}</td>
                <td>${u.id === me.id ? "-" : `<button data-toggle="${u.id}">${u.active ? "Nonaktifkan" : "Aktifkan"}</button>`}</td></tr>`).join("");
        };
        $("#isi").addEventListener("click", aman(async e => {
            const id = Number(e.target.dataset.toggle);
            if (id) { const r = await api("pengguna", { aksi: "toggle", id }); users.find(x => x.id === id).active = r.active; tampil(); }
        }));
        tampil();
    }
};

/* ---------- Mulai: ambil data dari server, lalu tampilkan halaman ---------- */
(async () => {
    try { await muatData(); }
    catch (e) { $("main").innerHTML = `<div class="banner">${esc(e.message)}</div>`; return; }

    const auth = document.body.dataset.auth, halaman = document.body.dataset.page;
    if (halaman === "index" || (me && (halaman === "login" || halaman === "register"))) location.replace(me ? "dashboard.html" : "login.html");
    else if (auth !== "none" && !me) location.replace("login.html");
    else if (auth === "admin" && me.role !== "admin") location.replace("dashboard.html");
    else {
        renderNav();
        if (halaman === "dashboard" || halaman === "tugas") tampilBanner();
        const p = pages[halaman];
        if (p) p();
    }
})();
