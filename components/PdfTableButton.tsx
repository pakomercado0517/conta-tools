import { Button } from "flowbite-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { CellInput } from "jspdf-autotable";
import {
  ensureJsPdfUnicodeFont,
  JSPDF_UNICODE_FONT,
  setJsPdfUnicodeFont,
} from "@/lib/jspdfUnicodeFont";

interface DataItem {
  empresa: string;
  monto: number;
  percentage: string;
  comision: number;
  total: number;
}

interface DiscountItem {
  total: number;
  date: string;
  concept: string;
}

interface PDFButtonProps {
  data: DataItem[];
  discount: DiscountItem[];
  isChecked: boolean;
}

const SLATE_900: [number, number, number] = [15, 23, 42];
const SLATE_700: [number, number, number] = [51, 65, 85];
const SLATE_500: [number, number, number] = [100, 116, 139];
const SLATE_200: [number, number, number] = [226, 232, 240];
const SLATE_50: [number, number, number] = [248, 250, 252];
const TEAL: [number, number, number] = [13, 148, 136];
const TEAL_DARK: [number, number, number] = [15, 118, 110];
const ROSE: [number, number, number] = [136, 19, 55];
const ROSE_TEXT: [number, number, number] = [159, 18, 57];
const ROSE_ROW: [number, number, number] = [255, 241, 242];

const formatMoney = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

function money(value: number): string {
  return formatMoney.format(value);
}

function formatLongDate(date: Date): string {
  return date.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatFileDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatDiscountDate(value: string): string {
  if (!value) return "—";
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  const parsed = new Date(Number(year), Number(month) - 1, Number(day));
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function safeFilePart(value: string): string {
  return value.replace(/[\\/:*?"<>|]+/g, "").trim() || "devolucion";
}

function hasDiscountContent(item: DiscountItem): boolean {
  return item.total !== 0 || Boolean(item.date) || Boolean(item.concept?.trim());
}

function paintRunningChrome(doc: jsPDF, pageNumber: number): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  if (pageNumber > 1) {
    doc.setFillColor(...SLATE_900);
    doc.rect(0, 0, pageWidth, 12, "F");
    doc.setFillColor(...TEAL);
    doc.rect(0, 12, pageWidth, 0.8, "F");
    setJsPdfUnicodeFont(doc, "bold");
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text("ContaTools  ·  Cálculo de devolución", 14, 8);
  }

  doc.setDrawColor(...SLATE_200);
  doc.setLineWidth(0.2);
  doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);
  setJsPdfUnicodeFont(doc, "normal");
  doc.setFontSize(8);
  doc.setTextColor(...SLATE_500);
  doc.text("Generado con ContaTools", 14, pageHeight - 7);
  doc.text(String(pageNumber), pageWidth - 14, pageHeight - 7, {
    align: "right",
  });
}

function drawMetric(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  value: string,
  tone: "neutral" | "accent" | "discount"
): void {
  if (tone === "accent") {
    doc.setFillColor(...TEAL);
    doc.roundedRect(x, y, w, h, 2, 2, "F");
    doc.setTextColor(204, 251, 241);
  } else if (tone === "discount") {
    doc.setFillColor(...ROSE_ROW);
    doc.setDrawColor(253, 164, 175);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y, w, h, 2, 2, "FD");
    doc.setTextColor(...ROSE_TEXT);
  } else {
    doc.setFillColor(...SLATE_50);
    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y, w, h, 2, 2, "FD");
    doc.setTextColor(...SLATE_500);
  }

  setJsPdfUnicodeFont(doc, "normal");
  doc.setFontSize(7.5);
  doc.text(label, x + 3.5, y + 7);

  if (tone === "accent") doc.setTextColor(255, 255, 255);
  else if (tone === "discount") doc.setTextColor(...ROSE);
  else doc.setTextColor(...SLATE_900);

  setJsPdfUnicodeFont(doc, "bold");
  doc.setFontSize(value.length > 16 ? 8.5 : 10.5);
  doc.text(value, x + 3.5, y + 16);
}

export default function PDFButton({
  data,
  discount,
  isChecked,
}: PDFButtonProps) {
  const handleDownload = async (): Promise<void> => {
    if (data.length === 0) return;

    const doc = new jsPDF();
    await ensureJsPdfUnicodeFont(doc);
    setJsPdfUnicodeFont(doc, "normal");

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;
    const issuedAt = new Date();

    const appliedDiscounts = isChecked
      ? discount.filter(hasDiscountContent)
      : [];
    const discountTotal = isChecked
      ? discount.reduce((sum, item) => sum + (item.total || 0), 0)
      : 0;
    const montoTotal = data.reduce((sum, item) => sum + item.monto, 0);
    const comisionTotal = data.reduce((sum, item) => sum + item.comision, 0);
    const netTotal =
      data.reduce((sum, item) => sum + item.total, 0) - discountTotal;

    const companies = Array.from(
      new Set(data.map((item) => item.empresa).filter(Boolean)),
    );
    const companyLabel =
      companies.length === 0
        ? "Sin empresa"
        : companies.length === 1
          ? companies[0]
          : `${companies[0]} y ${companies.length - 1} más`;

    doc.setFillColor(...SLATE_900);
    doc.rect(0, 0, pageWidth, 40, "F");
    doc.setFillColor(...TEAL);
    doc.rect(0, 40, pageWidth, 1.6, "F");

    setJsPdfUnicodeFont(doc, "bold");
    doc.setFontSize(8);
    doc.setTextColor(153, 246, 228);
    doc.text("CONTATOOLS", margin, 12);

    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text("Cálculo de devolución", margin, 23);

    setJsPdfUnicodeFont(doc, "normal");
    doc.setFontSize(9);
    doc.setTextColor(203, 213, 225);
    const companyLine = doc.splitTextToSize(companyLabel, contentWidth - 62)[0];
    doc.text(companyLine, margin, 32);

    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("A DEVOLVER", pageWidth - margin, 12, { align: "right" });
    setJsPdfUnicodeFont(doc, "bold");
    doc.setFontSize(13);
    doc.setTextColor(153, 246, 228);
    doc.text(money(netTotal), pageWidth - margin, 22, { align: "right" });
    setJsPdfUnicodeFont(doc, "normal");
    doc.setFontSize(8);
    doc.setTextColor(203, 213, 225);
    doc.text(formatLongDate(issuedAt), pageWidth - margin, 32, {
      align: "right",
    });

    const cardY = 50;
    const cardH = 22;
    const cardGap = 3;
    const cardW = (contentWidth - cardGap * 3) / 4;
    const cards: {
      label: string;
      value: string;
      tone: "neutral" | "accent" | "discount";
    }[] = [
      { label: "MONTO", value: money(montoTotal), tone: "neutral" },
      { label: "COMISIONES", value: `-${money(comisionTotal)}`, tone: "neutral" },
      isChecked
        ? {
            label: "DESCUENTOS",
            value: `-${money(discountTotal)}`,
            tone: "discount",
          }
        : {
            label: "REGISTROS",
            value: String(data.length),
            tone: "neutral",
          },
      { label: "A DEVOLVER", value: money(netTotal), tone: "accent" },
    ];

    cards.forEach((card, index) => {
      drawMetric(
        doc,
        margin + index * (cardW + cardGap),
        cardY,
        cardW,
        cardH,
        card.label,
        card.value,
        card.tone
      );
    });

    setJsPdfUnicodeFont(doc, "normal");
    doc.setFontSize(8);
    doc.setTextColor(...SLATE_500);
    const recordLabel =
      data.length === 1 ? "1 registro" : `${data.length} registros`;
    const caption = isChecked
      ? `${recordLabel}. Los importes de cada fila ya restan su comisión.`
      : "Los importes de cada fila ya restan su comisión.";
    doc.text(caption, margin, cardY + cardH + 7);

    setJsPdfUnicodeFont(doc, "bold");
    doc.setFontSize(11);
    doc.setTextColor(...SLATE_900);
    doc.text("Detalle por empresa", margin, 90);

    const detailBody: CellInput[][] = data.map((item) => [
      item.empresa || "—",
      money(item.monto),
      `-${money(item.comision)} (${item.percentage || "0"}%)`,
      money(item.total),
    ]);

    const tableHooks = {
      willDrawPage: () => {
        const pageNumber = doc.getCurrentPageInfo().pageNumber;
        if (pageNumber > 1) paintRunningChrome(doc, pageNumber);
      },
      didDrawPage: () => {
        paintRunningChrome(doc, doc.getCurrentPageInfo().pageNumber);
      },
    };

    autoTable(doc, {
      startY: 95,
      margin: { top: 18, left: margin, right: margin, bottom: 18 },
      head: [["Empresa", "Monto", "Comisión", "A devolver"]],
      body: detailBody,
      styles: {
        font: JSPDF_UNICODE_FONT,
        fontSize: 9,
        textColor: SLATE_900,
        cellPadding: 2.6,
        lineColor: SLATE_200,
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: SLATE_900,
        textColor: 255,
        fontStyle: "bold",
        fontSize: 8,
      },
      alternateRowStyles: { fillColor: [241, 245, 249] },
      columnStyles: {
        0: { halign: "left", cellWidth: 70 },
        1: { halign: "right", cellWidth: 36 },
        2: { halign: "right", cellWidth: 42 },
        3: { halign: "right", cellWidth: 34 },
      },
      didParseCell: (hook) => {
        if (hook.section === "head") {
          hook.cell.styles.halign = hook.column.index === 0 ? "left" : "right";
        }
        if (hook.section !== "body") return;
        if (hook.column.index === 2) hook.cell.styles.textColor = TEAL_DARK;
        if (hook.column.index === 3) hook.cell.styles.fontStyle = "bold";
      },
      ...tableHooks,
    });

    let cursor = doc.lastAutoTable.finalY + 10;

    if (appliedDiscounts.length > 0) {
      if (cursor > pageHeight - 70) {
        doc.addPage();
        paintRunningChrome(doc, doc.getNumberOfPages());
        cursor = 22;
      }

      setJsPdfUnicodeFont(doc, "bold");
      doc.setFontSize(11);
      doc.setTextColor(...SLATE_900);
      doc.text("Descuentos aplicados", margin, cursor);
      cursor += 4;

      autoTable(doc, {
        startY: cursor,
        margin: { top: 18, left: margin, right: margin, bottom: 18 },
        head: [["Fecha", "Concepto", "Importe"]],
        body: appliedDiscounts.map((item) => [
          formatDiscountDate(item.date),
          item.concept?.trim() || "—",
          `-${money(item.total || 0)}`,
        ]),
        styles: {
          font: JSPDF_UNICODE_FONT,
          fontSize: 9,
          textColor: ROSE_TEXT,
          cellPadding: 2.6,
          lineColor: [254, 205, 211],
          lineWidth: 0.1,
        },
        headStyles: {
          fillColor: ROSE,
          textColor: 255,
          fontStyle: "bold",
          fontSize: 8,
        },
        alternateRowStyles: { fillColor: ROSE_ROW },
        columnStyles: {
          0: { halign: "left", cellWidth: 36 },
          1: { halign: "left" },
          2: { halign: "right", fontStyle: "bold", cellWidth: 36 },
        },
        ...tableHooks,
      });

      cursor = doc.lastAutoTable.finalY + 10;
    }

    const bannerH = 20;
    if (cursor + bannerH + 14 > pageHeight - 16) {
      doc.addPage();
      paintRunningChrome(doc, doc.getNumberOfPages());
      cursor = 22;
    }

    doc.setFillColor(...SLATE_900);
    doc.roundedRect(margin, cursor, contentWidth, bannerH, 2, 2, "F");
    doc.setFillColor(...TEAL);
    doc.rect(margin, cursor, 2.2, bannerH, "F");

    setJsPdfUnicodeFont(doc, "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("TOTAL A DEVOLVER", margin + 8, cursor + 8);
    setJsPdfUnicodeFont(doc, "bold");
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text(money(netTotal), pageWidth - margin - 4, cursor + 13, {
      align: "right",
    });

    cursor += bannerH + 6;
    setJsPdfUnicodeFont(doc, "normal");
    doc.setFontSize(8);
    doc.setTextColor(...SLATE_700);
    const breakdown = isChecked
      ? `Monto ${money(montoTotal)}   −   Comisiones ${money(comisionTotal)}   −   Descuentos ${money(discountTotal)}`
      : `Monto ${money(montoTotal)}   −   Comisiones ${money(comisionTotal)}`;
    doc.text(breakdown, margin, cursor);

    const fileCompany = safeFilePart(companies[0] || "devolucion");
    doc.save(`Devolucion-${fileCompany}-${formatFileDate(issuedAt)}.pdf`);
  };

  return (
    <Button
      color="light"
      onClick={() => {
        void handleDownload();
      }}
      className="w-full sm:w-auto"
      disabled={data.length === 0}
    >
      Descargar PDF
    </Button>
  );
}
