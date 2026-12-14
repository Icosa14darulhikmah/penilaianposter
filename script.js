const PESERTA = [
  ["Adzkia Edelwies Ayuningtyas", "SMP Huffadz Darul Munir"],
  ["Alzena Shanum", "SMPIT Darul Maza"],
  ["Annisa Early Ramadhani", "SMPIT Al-Ikhlas Pondok Melati"],
  ["Azra Mazieda Ahmad", "SMPI Pelita Alam"],
  ["Bayu Septiajie", "SMP Generasi Rabbani"],
  ["Haikal Malqa Priatama", "SMPI Pelita Alam"],
  ["Hasan Faturrohman", "PTQ IQRA Putra"],
  ["Kyara Alifia Rashya", "SMPIT Al-Ikhlas Pondok Melati"],
  ["Nafeeza Alfinia", "SMP Mardani Leadership School"],
  ["Nameera Asy Syaima", "SMP Tashfia"],
  ["Naura Aqila Ananta", "SMPIT YAPIDH"],
  ["Ourora Diva Yanus", "SMPN 39 Kota Bekasi"],
  ["Qalwiyuda", "SMP PGRI Jatisampurna"],
  ["Rania Almira Firdaus", "Mardani Leadership School"],
  ["Shaviera Aliya Kusnadi", "SMP Generasi Rabbani"],
  ["Syafia Ahmad", "SMP Huffadz Darul Munir"],
  ["Syafira Afia Najah", "SMPIT YAPIDH"],
  ["Zafirratusyaurah Sonia Eugene", "SMPIT Darul Maza"]
];

// [nama aspek, bobot dalam persen]
const ASPEK = [
  ["Kesesuaian Tema", 20],
  ["Kreativitas dan Orisinalitas", 20],
  ["Desain dan Tata Letak", 15],
  ["Tipografi", 10],
  ["Pemilihan Warna", 10],
  ["Pesan dan Informatif", 15],
  ["Kualitas Visual", 10]
];

const KEY = "penilaianPoster.v1";
const $ = (id) => document.getElementById(id);

let data = { juri: "", aktif: 0, nilai: {} };
let bisaSimpan = true;
try {
  const lama = JSON.parse(localStorage.getItem(KEY));
  if (lama) data = { ...data, ...lama };
} catch (e) {
  bisaSimpan = false;
}

function simpan() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    bisaSimpan = true;
  } catch (e) {
    bisaSimpan = false;
  }
  $("warning").hidden = bisaSimpan;
}

const nilaiPeserta = (i) => data.nilai[i] || [];
const lengkap = (i) => ASPEK.every((_, a) => (nilaiPeserta(i)[a] ?? "") !== "");
// Dihitung dalam bilangan bulat (nilai x bobot) supaya pembulatan akurat
const skor = (i) => ASPEK.reduce((s, [, b], a) => s + Math.round(Number(nilaiPeserta(i)[a] || 0) * 100) * b, 0);
const total = (i) => Math.round(skor(i) / 100) / 100;

const inisial = (nama) => nama.split(" ").slice(0, 2).map((k) => k[0]).join("");

function buatForm() {
  $("form").innerHTML = ASPEK.map(([nama, bobot], a) => `
    <label class="row">
      <span class="no">${a + 1}</span>
      <span class="aspek">${nama}
        <small><b>Bobot ${bobot}%</b> <span id="poin${a}"></span></small>
        <span class="meter"><i id="meter${a}"></i></span>
      </span>
      <input type="number" min="0" max="100" step="any" inputmode="decimal" data-a="${a}" placeholder="0-100">
    </label>`).join("");
}

function tampilDaftar() {
  const kata = $("cari").value.trim().toLowerCase();
  const posisi = $("list").scrollTop;
  $("list").innerHTML = PESERTA.map(([nama, sekolah], i) => {
    if (!`${nama} ${sekolah}`.toLowerCase().includes(kata)) return "";
    return `
    <button type="button" class="item ${i === data.aktif ? "active" : ""} ${lengkap(i) ? "done" : ""}" data-i="${i}">
      <span class="avatar">${lengkap(i) ? "✓" : inisial(nama)}</span>
      <span class="who">${nama}<small>${sekolah}</small></span>
      <span class="badge">${lengkap(i) ? total(i).toFixed(2) : ""}</span>
    </button>`;
  }).join("") || `<p class="kosong">Peserta tidak ditemukan.</p>`;
  $("list").scrollTop = posisi;
}

function perbarui() {
  const i = data.aktif;
  const selesai = PESERTA.filter((_, n) => lengkap(n)).length;
  $("total").textContent = total(i).toFixed(2);
  ASPEK.forEach(([, bobot], a) => {
    const v = Number(nilaiPeserta(i)[a] || 0);
    $("meter" + a).style.width = v + "%";
    $("poin" + a).textContent = `· poin ${(v * bobot / 100).toFixed(2)}`;
  });
  $("status").classList.toggle("ok", lengkap(i));
  $("status").textContent = lengkap(i) ? "✓ Sudah dinilai (tersimpan otomatis)" : "Belum lengkap, isi semua 7 aspek.";
  $("bar").style.width = (selesai / PESERTA.length * 100) + "%";
  $("jumlahSelesai").textContent = selesai;
  $("jumlahSisa").textContent = PESERTA.length - selesai;

  const adaJuri = data.juri.trim() !== "";
  const siap = selesai === PESERTA.length && adaJuri;
  $("export").disabled = !siap;
  $("exportHint").textContent = siap
    ? "Semua sudah dinilai. Wajib download PDF klasemen."
    : selesai < PESERTA.length
      ? `Tombol aktif setelah semua peserta dinilai (kurang ${PESERTA.length - selesai}).`
      : "Isi nama juri dulu untuk export.";
  tampilDaftar();
}

function pilih(i) {
  data.aktif = Math.max(0, Math.min(PESERTA.length - 1, i));
  const [nama, sekolah] = PESERTA[data.aktif];
  $("nomor").textContent = `Peserta ${data.aktif + 1} dari ${PESERTA.length}`;
  $("nama").textContent = nama;
  $("sekolah").textContent = sekolah;
  $("avatarBesar").textContent = inisial(nama);
  document.querySelectorAll("#form input").forEach((el) => {
    el.value = nilaiPeserta(data.aktif)[el.dataset.a] ?? "";
  });
  $("prev").disabled = data.aktif === 0;
  $("next").disabled = data.aktif === PESERTA.length - 1;
  simpan();
  perbarui();
}

$("form").addEventListener("input", (e) => {
  const el = e.target;
  let v = el.value;
  if (v !== "") {
    const angka = Math.max(0, Math.min(100, Number(v)));
    if (angka !== Number(v)) el.value = angka;
    v = String(angka);
  }
  const arr = data.nilai[data.aktif] || Array(ASPEK.length).fill("");
  arr[el.dataset.a] = v;
  data.nilai[data.aktif] = arr;
  simpan();
  perbarui();
});

// Enter pindah ke kolom berikutnya
$("form").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  const inputs = [...document.querySelectorAll("#form input")];
  (inputs[inputs.indexOf(e.target) + 1] || $("next")).focus();
});
$("form").addEventListener("submit", (e) => e.preventDefault());

// Scroll mouse tidak mengubah angka tanpa sengaja
document.addEventListener("wheel", () => {
  if (document.activeElement.type === "number") document.activeElement.blur();
});

$("juri").addEventListener("input", (e) => {
  data.juri = e.target.value;
  simpan();
  perbarui();
});
$("list").addEventListener("click", (e) => {
  const btn = e.target.closest(".item");
  if (btn) pilih(Number(btn.dataset.i));
});
$("cari").addEventListener("input", tampilDaftar);
$("prev").addEventListener("click", () => pilih(data.aktif - 1));
$("next").addEventListener("click", () => pilih(data.aktif + 1));

$("reset").addEventListener("click", () => {
  if (!confirm("Hapus SEMUA nilai dan nama juri? Tidak bisa dikembalikan.")) return;
  data = { juri: "", aktif: 0, nilai: {} };
  $("juri").value = "";
  pilih(0);
});

buatForm();
$("juri").value = data.juri;
pilih(data.aktif);
