import ExcelJS from 'exceljs';

export interface ExcelColumn {
  header: string;
  key: string;
  width?: number;
}

export async function exportToStyledExcel(opts: {
  fileName: string;
  sheetName: string;
  title: string;
  subtitle?: string;
  columns: ExcelColumn[];
  rows: Record<string, string | number>[];
}) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Prestigia Master Admin';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(opts.sheetName, {
    views: [{ state: 'frozen', ySplit: 4 }],
  });

  // Title banner
  const colCount = Math.max(opts.columns.length, 4);
  sheet.mergeCells(1, 1, 1, colCount);
  const titleCell = sheet.getCell(1, 1);
  titleCell.value = opts.title;
  titleCell.font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FFFBBF24' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0B1120' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(1).height = 28;

  // Subtitle / metadata
  sheet.mergeCells(2, 1, 2, colCount);
  const subCell = sheet.getCell(2, 1);
  subCell.value =
    opts.subtitle ||
    `Generado por Prestigia Master • ${new Date().toLocaleDateString('es-CO')} • Total registros: ${opts.rows.length}`;
  subCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FFCBD5E1' } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(2).height = 20;

  // Blank spacer row 3
  sheet.getRow(3).height = 8;

  // Header row 4
  const headerRow = sheet.getRow(4);
  headerRow.height = 24;
  opts.columns.forEach((col, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = col.header;
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF334155' } },
      bottom: { style: 'medium', color: { argb: 'FFF59E0B' } },
      left: { style: 'thin', color: { argb: 'FF334155' } },
      right: { style: 'thin', color: { argb: 'FF334155' } },
    };
  });

  // Data rows
  opts.rows.forEach((rowObj, rIdx) => {
    const row = sheet.getRow(5 + rIdx);
    row.height = 20;
    const isEven = rIdx % 2 === 0;
    opts.columns.forEach((col, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      const rawVal = rowObj[col.key] ?? '';
      // Force phone-like or ID-like strings as text so Excel never uses scientific notation
      cell.value = typeof rawVal === 'number' ? rawVal : String(rawVal);
      if (typeof rawVal !== 'number') {
        cell.numFmt = '@';
      }
      cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isEven ? 'FFF8FAFC' : 'FFFFFFFF' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      };
    });
  });

  // Auto-filter on header row
  sheet.autoFilter = {
    from: { row: 4, column: 1 },
    to: { row: 4 + opts.rows.length, column: opts.columns.length },
  };

  // Column widths
  opts.columns.forEach((col, idx) => {
    const maxLen = Math.max(
      col.header.length + 4,
      ...opts.rows.map((r) => String(r[col.key] ?? '').length + 3)
    );
    sheet.getColumn(idx + 1).width = col.width || Math.min(Math.max(maxLen, 14), 45);
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = opts.fileName.endsWith('.xlsx') ? opts.fileName : `${opts.fileName}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}
