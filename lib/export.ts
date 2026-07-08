export function exportToCSV(data: Record<string, unknown>[], filename: string) {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const rows = data.map((row) =>
    headers.map((h) => JSON.stringify(row[h] ?? "")).join(",")
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function exportToPDF(
  columns: string[],
  rows: (string | number)[][],
  title: string,
  filename: string
) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(16);
  doc.setTextColor(150, 17, 42);
  doc.text(title, 14, 20);
  autoTable(doc, {
    head: [columns],
    body: rows,
    startY: 28,
    headStyles: { fillColor: [150, 17, 42], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [247, 247, 213] },
    styles: { fontSize: 9 },
  });
  doc.save(`${filename}.pdf`);
}
