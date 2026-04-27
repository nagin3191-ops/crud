import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

export interface ReportRow {
  [key: string]: string | number;
}

export function exportToPDF(title: string, columns: string[], rows: ReportRow[]) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(title, 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated ${new Date().toLocaleString()}`, 14, 25);
  autoTable(doc, {
    startY: 32,
    head: [columns],
    body: rows.map((r) => columns.map((c) => String(r[c] ?? ""))),
    headStyles: { fillColor: [40, 100, 70] },
    styles: { fontSize: 9 },
  });
  doc.save(`${title.replace(/\s+/g, "_")}.pdf`);
}

export function exportToExcel(title: string, rows: ReportRow[]) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Report");
  XLSX.writeFile(wb, `${title.replace(/\s+/g, "_")}.xlsx`);
}
