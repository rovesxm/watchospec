/**
 * RFC-4180 compliant CSV parser and serializer with UTF-8 BOM stripping.
 */

export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell !== ""));
}

export function csvToObjects(input: string): {
  headers: string[];
  rows: Array<{ rowNumber: number; data: Record<string, string> }>;
} {
  const matrix = parseCsv(input);
  if (matrix.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = matrix[0]!.map((h) => h.trim().toLowerCase());
  const rows = matrix.slice(1).map((cells, idx) => {
    const record: Record<string, string> = {};
    headers.forEach((header, colIdx) => {
      if (header) {
        record[header] = cells[colIdx] ?? "";
      }
    });
    return {
      rowNumber: idx + 2, // 1-indexed header = row 1
      data: record,
    };
  });

  return { headers, rows };
}

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = Array.isArray(value) ? value.join("; ") : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function stringifyCsv(
  headers: string[],
  rows: Array<Record<string, unknown>>
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => escapeCsvCell(row[h])).join(","));
  }
  return lines.join("\r\n");
}
