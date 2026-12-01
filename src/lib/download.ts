/** Saves text generated in the browser as a file. */
export function downloadText(filename: string, content: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const cell = (value: string | number) => {
    let text = String(value);
    // Spreadsheet apps run cells that start with these characters as formulas.
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  // The byte order mark makes Excel read the ₦ sign correctly.
  downloadText(filename, "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), "text/csv");
}
