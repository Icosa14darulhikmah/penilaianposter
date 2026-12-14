// Logika export PDF. Memakai data dan fungsi dari script.js.

// Urutan seri: total nilai, Kesesuaian Tema, Kreativitas
function klasemen() {
  const kunci = (i) => [skor(i), Number(nilaiPeserta(i)[0]), Number(nilaiPeserta(i)[1])];
  const banding = (x, y) => {
    const a = kunci(x), b = kunci(y);
    return b[0] - a[0] || b[1] - a[1] || b[2] - a[2];
  };
  const urut = PESERTA.map((_, i) => i).sort(banding);
  let peringkat = 1;
  return urut.map((i, n) => {
    if (n > 0 && banding(urut[n - 1], i) !== 0) peringkat = n + 1;
    return { i, peringkat };
  });
}

function downloadPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const juri = data.juri.trim();
  const tanggal = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const medali = { 1: [253, 230, 138], 2: [226, 232, 240], 3: [254, 215, 170] };
  const hasil = klasemen();

  // Kepala halaman
  doc.setFillColor(3, 105, 161);
  doc.rect(0, 0, 210, 34, "F");
  doc.setTextColor(255);
  doc.setFont("helvetica", "bold").setFontSize(18);
  doc.text("KLASEMEN LOMBA POSTER ICOSA 14", 105, 15, { align: "center" });
  doc.setFont("helvetica", "normal").setFontSize(10);
  doc.text(`Juri: ${juri}  |  ${tanggal}`, 105, 25, { align: "center" });

  doc.autoTable({
    startY: 42,
    margin: { left: 12, right: 12 },
    head: [["Peringkat", "Nama", "Sekolah", "Total Nilai", "Keterangan"]],
    body: hasil.map(({ i, peringkat }) => [
      peringkat, PESERTA[i][0], PESERTA[i][1], total(i).toFixed(2),
      peringkat <= 3 ? "Juara " + peringkat : "-"
    ]),
    theme: "grid",
    rowPageBreak: "avoid",
    styles: { fontSize: 9.5, cellPadding: 2.4, valign: "middle", textColor: [12, 42, 62], lineColor: [186, 230, 253] },
    headStyles: { fillColor: [56, 189, 248], halign: "center" },
    columnStyles: {
      0: { halign: "center", cellWidth: 20 },
      3: { halign: "center", cellWidth: 22 },
      4: { halign: "center", cellWidth: 25 }
    },
    didParseCell: (c) => {
      if (c.section !== "body") return;
      const p = hasil[c.row.index].peringkat;
      if (medali[p]) {
        c.cell.styles.fillColor = medali[p];
        c.cell.styles.fontStyle = "bold";
      }
    }
  });

  // Tanda tangan juri
  let y = doc.lastAutoTable.finalY + 12;
  if (y > 255) { doc.addPage(); y = 25; }
  doc.setTextColor(12, 42, 62).setFont("helvetica", "normal").setFontSize(10);
  doc.text("Juri,", 165, y, { align: "center" });
  doc.text(`( ${juri} )`, 165, y + 26, { align: "center" });

  const namaFile = juri.replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "Juri";
  doc.save(`Klasemen Lomba Poster - ${namaFile}.pdf`);
}

let sudahExport = false;

$("export").addEventListener("click", () => {
  if (!window.jspdf) {
    alert("File di folder lib tidak ditemukan. Ekstrak ZIP dulu, lalu buka index.html.");
    return;
  }
  downloadPDF();
  sudahExport = true;
  $("toast").classList.add("show");
  setTimeout(() => $("toast").classList.remove("show"), 3500);
});

$("form").addEventListener("input", () => { sudahExport = false; });

// Ingatkan kalau semua sudah dinilai tapi belum download
window.addEventListener("beforeunload", (e) => {
  if (!$("export").disabled && !sudahExport) e.preventDefault();
});
