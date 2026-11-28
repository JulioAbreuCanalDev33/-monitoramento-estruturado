import { readFile } from "node:fs/promises";
import path from "node:path";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import type { SessionContext } from "@/lib/auth";
import type { EntityDef } from "@/lib/entities";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export type ReportFilters = {
  inicio?: string;
  fim?: string;
  status?: string;
};

export async function fetchReportRows(
  entity: EntityDef,
  session: SessionContext,
  filters: ReportFilters,
): Promise<Record<string, unknown>[]> {
  const supabase = await createClient();
  let query = supabase
    .from(entity.table)
    .select("*")
    .eq("organization_id", session.organizationId)
    .order(entity.defaultSort, { ascending: true });

  if (filters.inicio && entity.fields.some((field) => field.name === "data_hora")) {
    query = query.gte("data_hora", `${filters.inicio}T00:00:00`);
  }
  if (filters.fim && entity.fields.some((field) => field.name === "data_hora")) {
    query = query.lte("data_hora", `${filters.fim}T23:59:59`);
  }
  if (filters.status && entity.statusField) {
    query = query.eq(entity.statusField, filters.status);
  }

  const { data, error } = await query.limit(5000);
  if (error) throw new Error(error.message);
  return (data ?? []) as Record<string, unknown>[];
}

function cellText(entity: EntityDef, row: Record<string, unknown>, fieldName: string): string {
  const field = entity.fields.find((item) => item.name === fieldName);
  const value = row[fieldName];
  if (!field) return value === null || value === undefined ? "—" : String(value);
  if (field.type === "money") return formatCurrency(Number(value ?? 0));
  if (field.type === "datetime" || field.type === "date") return formatDateTime(String(value ?? ""));
  if (field.type === "boolean") return value ? "Sim" : "Não";
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export function reportColumns(entity: EntityDef) {
  return entity.fields.filter((field) => field.list).slice(0, 8);
}

function fileStem(entity: EntityDef, filters: ReportFilters) {
  const suffix = filters.inicio || filters.fim ? `-${filters.inicio ?? "inicio"}-${filters.fim ?? "fim"}` : "";
  return `${entity.slug}${suffix}`;
}

export async function buildXlsx(
  entity: EntityDef,
  rows: Record<string, unknown>[],
  filters: ReportFilters,
): Promise<Uint8Array> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Monitoramento Estruturado";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(entity.title, {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  const columns = reportColumns(entity);
  sheet.columns = columns.map((field) => ({ header: field.label, key: field.name, width: Math.max(16, Math.min(48, field.label.length + 12)) }));
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F4C81" } };
  sheet.getRow(1).alignment = { vertical: "middle" };
  sheet.getRow(1).height = 24;

  for (const row of rows) {
    const values: Record<string, string> = {};
    for (const field of columns) values[field.name] = cellText(entity, row, field.name);
    sheet.addRow(values);
  }

  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: columns.length },
  };

  const meta = workbook.addWorksheet("Informações");
  meta.columns = [{ header: "Propriedade", width: 26 }, { header: "Valor", width: 70 }];
  meta.addRows([
    { Propriedade: "Relatório", Valor: entity.title },
    { Propriedade: "Gerado em", Valor: formatDateTime(new Date().toISOString()) },
    { Propriedade: "Registros", Valor: String(rows.length) },
    { Propriedade: "Período inicial", Valor: filters.inicio ?? "Não informado" },
    { Propriedade: "Período final", Valor: filters.fim ?? "Não informado" },
    { Propriedade: "Status", Valor: filters.status ?? "Todos" },
  ]);
  meta.getRow(1).font = { bold: true };

  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer as ArrayBuffer);
}

export async function buildPdf(
  entity: EntityDef,
  rows: Record<string, unknown>[],
  filters: ReportFilters,
): Promise<Uint8Array> {
  let regular: Buffer | undefined;
  let bold: Buffer | undefined;
  try {
    [regular, bold] = await Promise.all([
      readFile(path.join(process.cwd(), "assets/fonts/LiberationSans-Regular.ttf")),
      readFile(path.join(process.cwd(), "assets/fonts/LiberationSans-Bold.ttf")),
    ]);
  } catch {
    // Em ambientes sem os arquivos TTF, usa as fontes padrão do PDFKit.
  }

  const regularFont = regular ? "Regular" : "Helvetica";
  const boldFont = bold ? "Bold" : "Helvetica-Bold";

  const doc = new PDFDocument({
    size: "A4",
    layout: "landscape",
    margin: 36,
    info: {
      Title: `Relatório de ${entity.title}`,
      Author: "Monitoramento Estruturado",
    },
  });
  if (regular) doc.registerFont("Regular", regular);
  if (bold) doc.registerFont("Bold", bold);

  const chunks: Buffer[] = [];
  const stream = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const columns = reportColumns(entity);
  const pageWidth = doc.page.width - 72;

  const drawHeader = () => {
    doc.font(boldFont).fontSize(16).fillColor("#0f4c81").text(`Relatório de ${entity.title}`, 36, 36);
    doc.font(regularFont).fontSize(9).fillColor("#64748b").text(
      `Gerado em ${formatDateTime(new Date().toISOString())}  |  ${rows.length} registro(s)` +
        `  |  Período: ${filters.inicio ?? "início"} a ${filters.fim ?? "fim"}` +
        `  |  Status: ${filters.status ?? "Todos"}`,
      36,
      58,
    );
    doc.moveTo(36, 76).lineTo(36 + pageWidth, 76).strokeColor("#cbd5e1").stroke();
  };

  const drawTableHeader = (y: number) => {
    doc.font(boldFont).fontSize(8).fillColor("#ffffff");
    const colWidth = pageWidth / columns.length;
    columns.forEach((field, index) => {
      doc.roundedRect(36 + index * colWidth, y, colWidth - 2, 20, 2).fill("#0f4c81");
      doc.text(field.label, 40 + index * colWidth, y + 6, { width: colWidth - 10, ellipsis: true });
    });
    return y + 20;
  };

  drawHeader();
  let y = drawTableHeader(86);

  rows.forEach((row, rowIndex) => {
    if (y > doc.page.height - 60) {
      doc.addPage();
      drawHeader();
      y = drawTableHeader(86);
    }

    if (rowIndex % 2 === 1) {
      doc.rect(36, y, pageWidth, 18).fillOpacity(0.05).fill("#0f4c81").fillOpacity(1);
    }

    const colWidth = pageWidth / columns.length;
    doc.font(regularFont).fontSize(7.5);
    columns.forEach((field, index) => {
      const text = cellText(entity, row, field.name);
      const x = 40 + index * colWidth;
      doc.fillColor("#0f172a").text(text, x, y + 5, {
        width: colWidth - 10,
        height: 15,
        ellipsis: true,
        lineBreak: false,
      });
    });

    y += 18;
    doc.moveTo(36, y).lineTo(36 + pageWidth, y).strokeColor("#e2e8f0").stroke();
  });

  const pageCount = doc.bufferedPageRange().count;
  for (let index = 0; index < pageCount; index += 1) {
    doc.switchToPage(index);
    doc.font(regularFont).fontSize(8).fillColor("#94a3b8").text(
      `Página ${index + 1} de ${pageCount}`,
      36,
      doc.page.height - 28,
      { width: pageWidth, align: "center" },
    );
  }

  doc.end();
  return new Uint8Array(await stream);
}

export function fileName(entity: EntityDef, filters: ReportFilters, extension: "pdf" | "xlsx") {
  return `${fileStem(entity, filters)}.${extension}`;
}
