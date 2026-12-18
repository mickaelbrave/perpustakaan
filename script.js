const STORAGE_KEY = "undiksha_lostfound_v3";

const AKUN_DEMO = [
  { username: "petugas1", pass: "1234", nama: "Putu Adi (Petugas Sirkulasi)", peran: "petugas" },
  { username: "admin", pass: "admin123", nama: "Made Putra (Admin Perpustakaan)", peran: "admin" }
];

function hariLalu(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

const DATA_AWAL = {
  sesi: null,
  modePublik: false,
  barang: [
    {
      id: "LF-101",
      jenis: "HILANG",
      namaBarang: "Flashdisk SanDisk 32GB Hitam",
      kategori: "Elektronik",
      deskripsi: "Ada gantungan tali biru, berisi materi kuliah PBO dan proposal",
      lokasi: "Ruang Baca Lt. 2",
      tanggal: hariLalu(3),
      namaKontak: "Kadek Ayu",
      nim: "2515051042",
      noHp: "081239876541",
      lokasiSimpan: "-",
      foto: "",
      status: "MENUNGGU",
      dicatatOleh: "Putu Adi"
    },
    {
      id: "LF-102",
      jenis: "TEMUAN",
      namaBarang: "Flashdisk SanDisk 32GB",
      kategori: "Elektronik",
      deskripsi: "Ditemukan di meja baca dekat jendela dengan tali biru kecil",
      lokasi: "Ruang Baca Lt. 2",
      tanggal: hariLalu(2),
      namaKontak: "Komang Budi",
      nim: "2515051088",
      noHp: "085738112233",
      lokasiSimpan: "Lemari Temuan Sirkulasi #2",
      foto: "",
      status: "MENUNGGU",
      dicatatOleh: "Putu Adi"
    },
    {
      id: "LF-103",
      jenis: "TEMUAN",
      namaBarang: "Tumbler Stainless Navy",
      kategori: "Lainnya",
      deskripsi: "Botol minum warna biru tua tanpa stiker",
      lokasi: "Area Loker Depan",
      tanggal: hariLalu(105),
      namaKontak: "Satpam Kampus",
      nim: "-",
      noHp: "081999001122",
      lokasiSimpan: "Rak Barang Lama #B4",
      foto: "",
      status: "MENUNGGU",
      dicatatOleh: "Made Putra"
    },
    {
      id: "LF-104",
      jenis: "HILANG",
      namaBarang: "Dompet Kulit Cokelat",
      kategori: "Tas & Dompet",
      deskripsi: "Berisi KTM dan kartu ATM",
      lokasi: "Lobby Perpustakaan",
      tanggal: hariLalu(8),
      namaKontak: "Nengah Sari",
      nim: "2515051115",
      noHp: "087861223344",
      lokasiSimpan: "-",
      foto: "",
      status: "DIKEMBALIKAN",
      dicatatOleh: "Putu Adi"
    }
  ],
  serahTerima: [
    {
      id: "ST-201",
      barangId: "LF-104",
      namaBarang: "Dompet Kulit Cokelat",
      namaPenerima: "Nengah Sari",
      nimPenerima: "2515051115",
      tanggal: hariLalu(6),
      catatan: "Terverifikasi dengan KTM asli dan ciri isi dompet",
      petugas: "Putu Adi"
    }
  ]
};

let state = loadState();
let fotoDraftDataUrl = "";
let cameraStream = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DATA_AWAL);
    return JSON.parse(raw);
  } catch {
    return structuredClone(DATA_AWAL);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    toast("Penyimpanan browser penuh. Coba gunakan foto berukuran lebih kecil.");
  }
}

function resetDemoData() {
  const sesiSekarang = state.sesi;
  const modeSekarang = state.modePublik;
  state = structuredClone(DATA_AWAL);
  state.sesi = sesiSekarang;
  state.modePublik = modeSekarang;
  saveState();
  renderAll();
  toast("Data contoh berhasil direset.");
}

function toast(msg) {
  const wrap = document.getElementById("toastWrap");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

// ================= LOGIKA HALAMAN LOGIN =================
function togglePassVisibility(ev) {
  const input = document.getElementById("mainLoginPass");
  const btn = ev?.currentTarget;
  if (input.type === "password") {
    input.type = "text";
    if (btn) btn.textContent = "Tutup";
  } else {
    input.type = "password";
    if (btn) btn.textContent = "Lihat";
  }
}

function prosesLoginUtama(e) {
  e.preventDefault();
  const u = document.getElementById("mainLoginUser").value.trim();
  const p = document.getElementById("mainLoginPass").value;
  const errBox = document.getElementById("loginError");

  const akun = AKUN_DEMO.find((a) => a.username === u && a.pass === p);
  if (!akun) {
    errBox.textContent = "Username atau kata sandi tidak cocok. Coba petugas1 / 1234.";
    errBox.classList.add("show");
    return;
  }

  errBox.classList.remove("show");
  state.sesi = { username: akun.username, nama: akun.nama, peran: akun.peran };
  state.modePublik = false;
  saveState();
  perbaruiTampilanLayar();
  toast("Selamat datang, " + akun.nama);
}

function masukModePublik() {
  state.sesi = null;
  state.modePublik = true;
  saveState();
  perbaruiTampilanLayar();
  toast("Masuk dalam Mode Pengunjung / Pelapor.");
}

function kembaliKeLogin() {
  tutupKamera();
  state.sesi = null;
  state.modePublik = false;
  saveState();
  perbaruiTampilanLayar();
  toast("Anda telah keluar ke halaman login.");
}

function perbaruiTampilanLayar() {
  const loginScreen = document.getElementById("loginScreen");
  const appWrapper = document.getElementById("appWrapper");

  if (state.sesi || state.modePublik) {
    loginScreen.classList.add("hidden");
    appWrapper.classList.remove("hidden");
    renderAll();
  } else {
    loginScreen.classList.remove("hidden");
    appWrapper.classList.add("hidden");
  }
}

function isPetugas() {
  return Boolean(state.sesi);
}

// ================= NAVIGASI TAB =================
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.tab !== "input") {
      tutupKamera();
    }
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
    renderAll();
  });
});

function tutupModal(id) {
  document.getElementById(id).classList.remove("open");
}

// ================= FOTO & KAMERA =================
function kompresDataUrl(src, maxWidth = 800, quality = 0.75, callback) {
  const img = new Image();
  img.onload = () => {
    const scale = Math.min(1, maxWidth / img.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    callback(canvas.toDataURL("image/jpeg", quality));
  };
  img.src = src;
}

function setFotoDraft(dataUrl, labelInfo) {
  fotoDraftDataUrl = dataUrl;
  const box = document.getElementById("fotoPreviewBox");
  const img = document.getElementById("fotoPreviewImg");
  const info = document.getElementById("fotoPreviewInfo");
  const btnHapus = document.getElementById("btnHapusFoto");

  if (dataUrl) {
    img.src = dataUrl;
    info.textContent = labelInfo || "Foto siap disimpan";
    box.classList.remove("hidden");
    btnHapus.classList.remove("hidden");
  } else {
    img.src = "";
    info.textContent = "";
    box.classList.add("hidden");
    btnHapus.classList.add("hidden");
  }
}

function handleFotoUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    toast("Pilih file gambar (JPG, PNG, WEBP).");
    return;
  }
  const reader = new FileReader();
  reader.onload = (ev) => {
    kompresDataUrl(ev.target.result, 800, 0.75, (compressed) => {
      setFotoDraft(compressed, `File: ${file.name}`);
      toast("Foto berhasil dimuat.");
    });
  };
  reader.readAsDataURL(file);
}

async function bukaKamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toast("Kamera tidak didukung di konteks ini. Gunakan tombol Pilih File Foto.");
    return;
  }
  try {
    tutupKamera();
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
      audio: false
    });
    const video = document.getElementById("cameraVideo");
    video.srcObject = cameraStream;
    document.getElementById("cameraBox").classList.remove("hidden");
    document.getElementById("btnAmbilFoto").classList.remove("hidden");
    document.getElementById("btnTutupKamera").classList.remove("hidden");
    toast("Kamera aktif.");
  } catch {
    toast("Izin kamera ditolak atau tidak tersedia. Gunakan Pilih File Foto.");
  }
}

function ambilFotoKamera() {
  const video = document.getElementById("cameraVideo");
  const canvas = document.getElementById("cameraCanvas");
  if (!cameraStream || !video.videoWidth) {
    toast("Video kamera belum siap.");
    return;
  }
  const scale = Math.min(1, 800 / video.videoWidth);
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
  setFotoDraft(dataUrl, "Hasil jepretan kamera");
  tutupKamera();
  toast("Foto berhasil dijepret.");
}

function tutupKamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }
  document.getElementById("cameraBox")?.classList.add("hidden");
  document.getElementById("btnAmbilFoto")?.classList.add("hidden");
  document.getElementById("btnTutupKamera")?.classList.add("hidden");
}

function hapusFotoDraft() {
  document.getElementById("fotoInput").value = "";
  setFotoDraft("", "");
}

function resetFormBarang() {
  tutupKamera();
  hapusFotoDraft();
  document.getElementById("tanggal").valueAsDate = new Date();
  togglePenyimpanan();
}

function lihatFotoModal(id) {
  const b = state.barang.find((x) => x.id === id);
  if (!b || !b.foto) return;
  document.getElementById("fotoModalTitle").textContent = `${b.namaBarang} (${b.id})`;
  document.getElementById("fotoModalImg").src = b.foto;
  document.getElementById("fotoModal").classList.add("open");
}

// ================= FORM INPUT BARANG (KF-02 & KF-03) =================
function togglePenyimpanan() {
  const jenis = document.getElementById("jenis").value;
  const el = document.getElementById("groupSimpan");
  el.style.opacity = jenis === "TEMUAN" ? "1" : "0.55";
}

function simpanBarang(e) {
  e.preventDefault();
  const namaBarang = document.getElementById("namaBarang").value.trim();
  const deskripsi = document.getElementById("deskripsi").value.trim();
  if (!namaBarang || !deskripsi) {
    toast("Nama barang dan deskripsi wajib diisi.");
    return;
  }

  const jenis = document.getElementById("jenis").value;
  const item = {
    id: "LF-" + Math.floor(105 + Math.random() * 895),
    jenis,
    namaBarang,
    kategori: document.getElementById("kategori").value,
    deskripsi,
    lokasi: document.getElementById("lokasi").value.trim(),
    tanggal: document.getElementById("tanggal").value,
    namaKontak: document.getElementById("namaKontak").value.trim(),
    nim: document.getElementById("nim").value.trim() || "-",
    noHp: document.getElementById("noHp").value.trim() || "-",
    lokasiSimpan: jenis === "TEMUAN" ? (document.getElementById("lokasiSimpan").value.trim() || "Meja Sirkulasi") : "-",
    foto: fotoDraftDataUrl || "",
    status: "MENUNGGU",
    dicatatOleh: state.sesi ? state.sesi.nama : "Pengunjung Kampus"
  };

  state.barang.unshift(item);
  saveState();
  document.getElementById("formBarang").reset();
  resetFormBarang();
  renderAll();
  toast(`Laporan ${item.id} (${item.jenis}) berhasil disimpan.`);
}

// ================= BARANG > 90 HARI (KF-07) =================
function umurHari(tglStr) {
  const tgl = new Date(tglStr);
  const now = new Date();
  return Math.floor((now - tgl) / (1000 * 60 * 60 * 24));
}

function tandaiBarangLama() {
  let count = 0;
  state.barang.forEach((b) => {
    if (b.status !== "DIKEMBALIKAN" && umurHari(b.tanggal) > 90) {
      b.ditandaiLama = true;
      count++;
    }
  });
  saveState();
  renderAll();
  toast(count > 0 ? `${count} barang ditandai berusia > 90 hari.` : "Tidak ada barang belum diambil > 90 hari.");
}

// ================= PENCOCOKAN OTOMATIS (KF-04) =================
function cariKecocokan() {
  const hilang = state.barang.filter((b) => b.jenis === "HILANG" && b.status === "MENUNGGU");
  const temuan = state.barang.filter((b) => b.jenis === "TEMUAN" && b.status === "MENUNGGU");
  const pairs = [];

  for (const h of hilang) {
    for (const t of temuan) {
      let skor = 0;
      const alasan = [];
      if (h.kategori === t.kategori) {
        skor += 35;
        alasan.push("Kategori sama");
      }
      if (h.lokasi.toLowerCase() === t.lokasi.toLowerCase()) {
        skor += 25;
        alasan.push("Lokasi sama");
      }
      const kataH = (h.namaBarang + " " + h.deskripsi).toLowerCase().split(/\W+/).filter((w) => w.length > 3);
      const teksT = (t.namaBarang + " " + t.deskripsi).toLowerCase();
      const sama = [...new Set(kataH.filter((w) => teksT.includes(w)))];
      if (sama.length > 0) {
        skor += Math.min(40, sama.length * 20);
        alasan.push("Kata kunci: " + sama.join(", "));
      }
      if (skor >= 35) {
        pairs.push({ hilang: h, temuan: t, skor: Math.min(100, skor), alasan });
      }
    }
  }
  return pairs.sort((a, b) => b.skor - a.skor);
}

function tandaiCocok(idH, idT) {
  state.barang.forEach((b) => {
    if ((b.id === idH || b.id === idT) && b.status === "MENUNGGU") {
      b.status = "COCOK";
    }
  });
  saveState();
  renderAll();
  toast(`Status ${idH} & ${idT} diperbarui menjadi COCOK.`);
}

// ================= SERAH TERIMA BARANG (KF-05) =================
function bukaSerahTerima(id) {
  if (!isPetugas()) {
    toast("Hanya Petugas/Admin yang dapat mencatat serah terima. Silakan login sebagai petugas.");
    return;
  }
  const b = state.barang.find((x) => x.id === id);
  if (!b) return;
  document.getElementById("serahBarangId").value = b.id;
  document.getElementById("infoBarangSerah").textContent =
    `Barang: ${b.namaBarang} (${b.id}) — Verifikasi KTM & ciri khusus sebelum menyerahkan.`;
  document.getElementById("namaPenerima").value = b.jenis === "HILANG" ? b.namaKontak : "";
  document.getElementById("nimPenerima").value = b.jenis === "HILANG" && b.nim !== "-" ? b.nim : "";
  document.getElementById("catatanSerah").value = "";
  document.getElementById("serahModal").classList.add("open");
}

function prosesSerahTerima(e) {
  e.preventDefault();
  const id = document.getElementById("serahBarangId").value;
  const b = state.barang.find((x) => x.id === id);
  if (!b) return;

  const namaPenerima = document.getElementById("namaPenerima").value.trim();
  const nimPenerima = document.getElementById("nimPenerima").value.trim();
  const catatan = document.getElementById("catatanSerah").value.trim() || "Terverifikasi petugas";

  b.status = "DIKEMBALIKAN";
  b.ditandaiLama = false;

  state.serahTerima.unshift({
    id: "ST-" + Math.floor(202 + Math.random() * 797),
    barangId: b.id,
    namaBarang: b.namaBarang,
    namaPenerima,
    nimPenerima,
    tanggal: new Date().toISOString().slice(0, 10),
    catatan,
    petugas: state.sesi.nama
  });

  saveState();
  tutupModal("serahModal");
  renderAll();
  toast(`Barang ${b.id} resmi diserahkan dan berstatus DIKEMBALIKAN.`);
}

function hapusBarang(id) {
  if (!isPetugas()) {
    toast("Hanya petugas yang dapat menghapus data.");
    return;
  }
  state.barang = state.barang.filter((b) => b.id !== id);
  saveState();
  renderAll();
  toast(`Data ${id} dihapus.`);
}

// ================= RENDER TAMPILAN =================
function renderAuth() {
  const box = document.getElementById("authBox");
  if (state.sesi) {
    box.innerHTML = `
      <span class="pill">Petugas: <strong>${esc(state.sesi.nama)}</strong> (${state.sesi.peran})</span>
      <button class="btn-ghost btn-sm" onclick="kembaliKeLogin()">Logout</button>
    `;
  } else {
    box.innerHTML = `
      <span class="pill">Mode Pengunjung (Privasi Aktif)</span>
      <button class="btn-primary btn-sm" onclick="kembaliKeLogin()">Login Petugas</button>
    `;
  }
}

function renderStats() {
  const total = state.barang.length;
  const hilang = state.barang.filter((b) => b.jenis === "HILANG" && b.status !== "DIKEMBALIKAN").length;
  const temuan = state.barang.filter((b) => b.jenis === "TEMUAN" && b.status !== "DIKEMBALIKAN").length;
  const kembali = state.barang.filter((b) => b.status === "DIKEMBALIKAN").length;
  const cocok = cariKecocokan().length;

  document.getElementById("statsGrid").innerHTML = `
    <div class="stat-card"><div class="stat-label">Total Laporan</div><div class="stat-value">${total}</div></div>
    <div class="stat-card"><div class="stat-label">Hilang Aktif</div><div class="stat-value">${hilang}</div></div>
    <div class="stat-card"><div class="stat-label">Temuan Aktif</div><div class="stat-value">${temuan}</div></div>
    <div class="stat-card"><div class="stat-label">Potensi Cocok</div><div class="stat-value">${cocok}</div></div>
    <div class="stat-card"><div class="stat-label">Dikembalikan</div><div class="stat-value">${kembali}</div></div>
  `;
}

function badgeStatus(s) {
  const map = {
    MENUNGGU: "b-menunggu",
    COCOK: "b-cocok",
    DIKEMBALIKAN: "b-dikembalikan"
  };
  return `<span class="badge ${map[s] || "b-menunggu"}">${s}</span>`;
}

function renderTabelBarang() {
  const kw = document.getElementById("filterKeyword").value.trim().toLowerCase();
  const jenis = document.getElementById("filterJenis").value;
  const status = document.getElementById("filterStatus").value;
  const logged = isPetugas();

  const filtered = state.barang.filter((b) => {
    if (jenis !== "SEMUA" && b.jenis !== jenis) return false;
    if (status !== "SEMUA" && b.status !== status) return false;
    if (kw) {
      const hay = `${b.id} ${b.namaBarang} ${b.deskripsi} ${b.lokasi} ${b.kategori}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  const tbody = document.getElementById("tabelBarang");
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:var(--muted);">Tidak ada data barang yang sesuai filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((b) => {
    const fotoHtml = b.foto
      ? `<img src="${b.foto}" alt="Foto ${esc(b.namaBarang)}" class="thumb-img" onclick="lihatFotoModal('${b.id}')" title="Klik untuk memperbesar" />`
      : `<div class="thumb-empty">No Foto</div>`;

    const kontakHtml = logged
      ? `<strong>${esc(b.namaKontak)}</strong><br><small>NIM: ${esc(b.nim)} | HP: ${esc(b.noHp)}</small>`
      : `${esc(b.namaKontak)}<br><span class="masked">NIM &amp; HP disembunyikan</span>`;

    const lamaBadge = b.ditandaiLama || (b.status !== "DIKEMBALIKAN" && umurHari(b.tanggal) > 90)
      ? `<br><span class="badge b-lama">&gt; 90 Hari</span>`
      : "";

    const aksiHtml = b.status !== "DIKEMBALIKAN"
      ? `<button class="btn-navy btn-sm" onclick="bukaSerahTerima('${b.id}')">Serahkan</button>
         ${logged ? `<button class="btn-outline btn-sm" onclick="hapusBarang('${b.id}')">Hapus</button>` : ""}`
      : `<span style="color:var(--ok); font-size:0.8rem; font-weight:600;">Selesai</span>`;

    return `
      <tr>
        <td><strong>${esc(b.id)}</strong></td>
        <td>${fotoHtml}</td>
        <td><span class="badge ${b.jenis === "HILANG" ? "b-hilang" : "b-temuan"}">${b.jenis}</span></td>
        <td>
          <strong>${esc(b.namaBarang)}</strong> <small style="color:var(--muted);">(${esc(b.kategori)})</small>
          <div style="font-size:0.82rem; color:var(--muted); margin-top:2px;">${esc(b.deskripsi)}</div>
        </td>
        <td>${esc(b.lokasi)}<br><small style="color:var(--muted);">${esc(b.tanggal)}</small></td>
        <td>${kontakHtml}</td>
        <td>${esc(b.lokasiSimpan)}</td>
        <td>${badgeStatus(b.status)}${lamaBadge}</td>
        <td style="white-space:nowrap;">${aksiHtml}</td>
      </tr>
    `;
  }).join("");
}

function renderPencocokan() {
  const pairs = cariKecocokan();
  const wrap = document.getElementById("matchList");
  if (pairs.length === 0) {
    wrap.innerHTML = `<p style="color:var(--muted);">Belum ada pasangan barang hilang &amp; temuan yang terdeteksi cocok saat ini.</p>`;
    return;
  }

  wrap.innerHTML = pairs.map((p) => {
    const fotoTemuan = p.temuan.foto
      ? `<img src="${p.temuan.foto}" alt="Foto ${esc(p.temuan.namaBarang)}" class="match-thumb" onclick="lihatFotoModal('${p.temuan.id}')" />`
      : "";
    return `
      <div class="match-card">
        <div class="match-card-top">
          <span class="badge b-cocok">Skor Kecocokan: ${p.skor}%</span>
          <small style="color:var(--muted);">${esc(p.alasan.join(" • "))}</small>
        </div>
        ${fotoTemuan}
        <div class="match-meta">
          <div><strong>HILANG (${esc(p.hilang.id)}):</strong> ${esc(p.hilang.namaBarang)} — <em>${esc(p.hilang.deskripsi)}</em></div>
          <div style="margin-top:4px;"><strong>TEMUAN (${esc(p.temuan.id)}):</strong> ${esc(p.temuan.namaBarang)} — <em>${esc(p.temuan.deskripsi)}</em> (Simpan: ${esc(p.temuan.lokasiSimpan)})</div>
        </div>
        <div class="header-actions">
          <button class="btn-outline btn-sm" onclick="tandaiCocok('${p.hilang.id}', '${p.temuan.id}')">Tandai COCOK</button>
          <button class="btn-primary btn-sm" onclick="bukaSerahTerima('${p.temuan.id}')">Proses Serah Terima</button>
        </div>
      </div>
    `;
  }).join("");
}

function renderSerahTerima() {
  const tbody = document.getElementById("tabelSerahTerima");
  if (state.serahTerima.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--muted);">Belum ada riwayat serah terima.</td></tr>`;
    return;
  }
  tbody.innerHTML = state.serahTerima.map((s) => `
    <tr>
      <td><strong>${esc(s.id)}</strong></td>
      <td>${esc(s.namaBarang)} <small>(${esc(s.barangId)})</small></td>
      <td>${esc(s.namaPenerima)}</td>
      <td>${isPetugas() ? esc(s.nimPenerima) : `<span class="masked">Login petugas</span>`}</td>
      <td>${esc(s.tanggal)}</td>
      <td>${esc(s.catatan)}</td>
      <td>${esc(s.petugas)}</td>
    </tr>
  `).join("");
}

function renderLaporan() {
  const bulanInput = document.getElementById("bulanLaporan");
  if (!bulanInput.value) {
    bulanInput.value = new Date().toISOString().slice(0, 7);
  }
  const bln = bulanInput.value;
  const items = state.barang.filter((b) => b.tanggal && b.tanggal.startsWith(bln));
  const jmlHilang = items.filter((b) => b.jenis === "HILANG").length;
  const jmlTemuan = items.filter((b) => b.jenis === "TEMUAN").length;
  const jmlKembali = items.filter((b) => b.status === "DIKEMBALIKAN").length;

  document.getElementById("ringkasanLaporan").innerHTML = `
    <div class="stat-card"><div class="stat-label">Laporan (${bln})</div><div class="stat-value">${items.length}</div></div>
    <div class="stat-card"><div class="stat-label">Barang Hilang</div><div class="stat-value">${jmlHilang}</div></div>
    <div class="stat-card"><div class="stat-label">Barang Temuan</div><div class="stat-value">${jmlTemuan}</div></div>
    <div class="stat-card"><div class="stat-label">Dikembalikan</div><div class="stat-value">${jmlKembali}</div></div>
  `;
}

// Ekspor Laporan CSV (KF-06)
function exportCSV() {
  const headers = ["ID", "Jenis", "Nama Barang", "Kategori", "Lokasi", "Tanggal", "Status", "Lokasi Simpan", "Ada Foto"];
  const rows = state.barang.map((b) => [
    b.id, b.jenis, b.namaBarang, b.kategori, b.lokasi, b.tanggal, b.status, b.lokasiSimpan, b.foto ? "Ya" : "Tidak"
  ]);
  const csv = [headers, ...rows]
    .map((r) => r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `laporan_lostfound_undiksha_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast("Laporan CSV berhasil diunduh.");
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderAll() {
  renderAuth();
  renderStats();
  renderTabelBarang();
  renderPencocokan();
  renderSerahTerima();
  renderLaporan();
}

// Inisialisasi saat halaman dibuka
document.getElementById("tanggal").valueAsDate = new Date();
togglePenyimpanan();
perbaruiTampilanLayar();