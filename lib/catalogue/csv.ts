/*
  Reads CSV text (what a spreadsheet saves) into rows of cells.

  Handles what spreadsheets actually produce: cells wrapped in "quotes" (so they can contain
  commas or line breaks), doubled quotes "" inside quoted cells, Windows line endings, and the
  invisible "byte order mark" Excel puts at the start of a file.
*/
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  const input = text.replace(/^﻿/, ""); // drop Excel's byte order mark

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (inQuotes) {
      if (char === '"' && input[i + 1] === '"') {
        cell += '"'; // "" inside quotes means one real quote mark
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[i + 1] === "\n") i++; // treat \r\n as one line break
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  // Ignore completely empty lines (e.g. a blank line at the end of the file).
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}
