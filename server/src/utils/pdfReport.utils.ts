import PDFDocument from "pdfkit";

type PdfDocument = InstanceType<typeof PDFDocument>;

export interface CategoryScore {
  label: string;
  earned: number;
  maximum: number;
}

const colors = {
  primary: "#4F46E5",
  dark: "#0F172A",
  text: "#334155",
  muted: "#64748B",
  light: "#EEF2FF",
  border: "#E2E8F0",
  success: "#15803D",
  danger: "#B91C1C",
};

const isRecord = (
  value: unknown
): value is Record<string, unknown> => {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
};

// Built-in Helvetica fonts: English/Latin report text
export const cleanPdfText = (
  value: string
): string => {
  return value
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "-")
    .replace(/\u2026/g, "...")
    .replace(
      /[^\x20-\x7E\u00A0-\u00FF\n]/gu,
      "?"
    );
};

export const getCategoryScores = (
  scoreReport: unknown
): CategoryScore[] => {

  if (!isRecord(scoreReport)) {
    return [];
  }

  const source =
    scoreReport.categories ??
    scoreReport.categoryScores ??
    scoreReport.breakdown;

  const entries: [string, unknown][] =
    Array.isArray(source)
      ? source.map(
          (item, index) => [
            `Category ${index + 1}`,
            item,
          ]
        )
      : isRecord(source)
        ? Object.entries(source)
        : [];

  return entries.flatMap(
    ([key, value]) => {

      if (!isRecord(value)) {
        return [];
      }

      const label =
        value.label ??
        value.name ??
        value.title ??
        key;

      const earned =
        value.earned ??
        value.score ??
        value.points ??
        value.earnedPoints;

      const maximum =
        value.max ??
        value.maxScore ??
        value.maxPoints ??
        value.maximum ??
        value.weight;

      if (
        typeof label !== "string" ||
        typeof earned !== "number" ||
        typeof maximum !== "number" ||
        !Number.isFinite(earned) ||
        !Number.isFinite(maximum) ||
        maximum <= 0 ||
        earned < 0 ||
        earned > maximum
      ) {
        return [];
      }

      return [{
        label,
        earned,
        maximum,
      }];
    }
  );
};

export const formatReportDate = (
  value: string | Date
): string => {

  const date =
    value instanceof Date
      ? value
      : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return date
    .toISOString()
    .slice(0, 16)
    .replace("T", " ") + " UTC";
};

const getContentWidth = (
  doc: PdfDocument
): number => {

  return (
    doc.page.width -
    doc.page.margins.left -
    doc.page.margins.right
  );
};

const ensureSpace = (
  doc: PdfDocument,
  height: number
): void => {

  const bottom =
    doc.page.height -
    doc.page.margins.bottom;

  if (doc.y + height > bottom) {
    doc.addPage();
  }
};

export const writeTitle = (
  doc: PdfDocument,
  title: string,
  subtitle: string
): void => {

  ensureSpace(doc, 80);

  doc
    .font("Helvetica-Bold")
    .fontSize(24)
    .fillColor(colors.dark)
    .text(
      cleanPdfText(title),
      doc.page.margins.left,
      doc.y,
      {
        width: getContentWidth(doc),
      }
    );

  doc.moveDown(0.3);

  doc
    .font("Helvetica")
    .fontSize(11)
    .fillColor(colors.muted)
    .text(
      cleanPdfText(subtitle),
      {
        width: getContentWidth(doc),
        lineGap: 3,
      }
    );

  doc.moveDown(1);
};

export const writeMetadata = (
  doc: PdfDocument,
  label: string,
  value: string
): void => {

  ensureSpace(doc, 24);

  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(colors.text)
    .text(
      cleanPdfText(`${label}: ${value}`),
      doc.page.margins.left,
      doc.y,
      {
        width: getContentWidth(doc),
        lineGap: 2,
      }
    );

  doc.moveDown(0.25);
};

export const writeSection = (
  doc: PdfDocument,
  title: string
): void => {

  ensureSpace(doc, 52);

  doc.moveDown(0.6);

  doc
    .font("Helvetica-Bold")
    .fontSize(15)
    .fillColor(colors.primary)
    .text(
      cleanPdfText(title),
      doc.page.margins.left,
      doc.y,
      {
        width: getContentWidth(doc),
      }
    );

  const lineY = doc.y + 5;

  doc
    .moveTo(doc.page.margins.left, lineY)
    .lineTo(
      doc.page.width -
      doc.page.margins.right,
      lineY
    )
    .lineWidth(0.7)
    .strokeColor(colors.border)
    .stroke();

  doc.y = lineY + 10;
};

export const writeParagraph = (
  doc: PdfDocument,
  value: string
): void => {

  ensureSpace(doc, 25);

  doc
    .font("Helvetica")
    .fontSize(11)
    .fillColor(colors.text)
    .text(
      cleanPdfText(value),
      doc.page.margins.left,
      doc.y,
      {
        width: getContentWidth(doc),
        lineGap: 4,
      }
    );

  doc.moveDown(0.5);
};

export const writeList = (
  doc: PdfDocument,
  items: string[]
): void => {

  if (items.length === 0) {
    writeParagraph(
      doc,
      "None recorded."
    );

    return;
  }

  for (const item of items) {
    writeParagraph(
      doc,
      `- ${item}`
    );
  }
};

export const writeScoreBar = (
  doc: PdfDocument,
  label: string,
  earned: number | null,
  maximum = 100
): void => {

  ensureSpace(doc, 62);

  const valid =
    earned !== null &&
    Number.isFinite(earned) &&
    maximum > 0 &&
    earned >= 0 &&
    earned <= maximum;

  const width =
    getContentWidth(doc);

  const left =
    doc.page.margins.left;

  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor(colors.dark)
    .text(
      cleanPdfText(
        valid
          ? `${label}: ${earned}/${maximum}`
          : `${label}: Unavailable`
      ),
      left,
      doc.y,
      { width }
    );

  const barY = doc.y + 6;

  doc
    .roundedRect(
      left,
      barY,
      width,
      10,
      5
    )
    .fill(colors.light);

  if (valid && earned !== null && earned > 0) {

    const filledWidth =
      (earned / maximum) * width;

    doc
      .roundedRect(
        left,
        barY,
        filledWidth,
        10,
        Math.min(5, filledWidth / 2)
      )
      .fill(colors.primary);
  }

  doc.y = barY + 22;
};

const addPageBranding = (
  doc: PdfDocument
): void => {

  const range =
    doc.bufferedPageRange();

  for (
    let index = 0;
    index < range.count;
    index++
  ) {

    doc.switchToPage(
      range.start + index
    );

    const left =
      doc.page.margins.left;

    const width =
      getContentWidth(doc);

    const right =
      doc.page.width -
      doc.page.margins.right;

    // Brand mark
    doc
      .roundedRect(
        left,
        26,
        28,
        28,
        6
      )
      .fill(colors.primary);

    doc
      .font("Helvetica-Bold")
      .fontSize(17)
      .fillColor("#FFFFFF")
      .text(
        "R",
        left,
        31,
        {
          width: 28,
          align: "center",
          lineBreak: false,
        }
      );

    doc
      .font("Helvetica-Bold")
      .fontSize(15)
      .fillColor(colors.dark)
      .text(
        "ResuMatch AI",
        left + 38,
        30,
        {
          width: width - 38,
          lineBreak: false,
        }
      );

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(colors.muted)
      .text(
        "AI Resume Intelligence",
        left + 38,
        47,
        {
          width: width - 38,
          lineBreak: false,
        }
      );

    doc
      .moveTo(left, 65)
      .lineTo(right, 65)
      .lineWidth(0.7)
      .strokeColor(colors.border)
      .stroke();

    // Temporarily allow writing inside footer margin
    const originalBottom =
      doc.page.margins.bottom;

    doc.page.margins.bottom = 0;

    const footerY =
      doc.page.height - 40;

    doc
      .moveTo(left, footerY - 10)
      .lineTo(right, footerY - 10)
      .strokeColor(colors.border)
      .stroke();

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(colors.muted)
      .text(
        "ResuMatch AI - Confidential report",
        left,
        footerY,
        {
          width,
          lineBreak: false,
        }
      );

    doc
      .text(
        `Page ${index + 1} of ${range.count}`,
        left,
        footerY,
        {
          width,
          align: "right",
          lineBreak: false,
        }
      );

    doc.page.margins.bottom =
      originalBottom;
  }
};

export const createReportPdf = (
  title: string,
  render: (
    doc: PdfDocument
  ) => void
): Promise<Buffer> => {

  return new Promise(
    (resolve, reject) => {

      // Register standard fonts explicitly for Vercel
const { registerStdFonts } = require("pdfkit") as {
  registerStdFonts: (...fonts: unknown[]) => void;
};

const fonts = [
  require("pdfkit/standard-fonts/Helvetica"),
  require("pdfkit/standard-fonts/HelveticaBold"),
  require("pdfkit/standard-fonts/HelveticaOblique"),
  require("pdfkit/standard-fonts/HelveticaBoldOblique"),
];

registerStdFonts(
  ...fonts.map((font) => font.default ?? font)
);

      const doc = new PDFDocument({
        size: "A4",

        margins: {
          top: 86,
          bottom: 68,
          left: 46,
          right: 46,
        },

        bufferPages: true,

        info: {
          Title: cleanPdfText(title),
          Author: "ResuMatch AI",
          Subject: "Resume intelligence report",
        },
      });

      const chunks: Buffer[] = [];

      doc.on(
        "data",
        (chunk: Buffer) => {
          chunks.push(chunk);
        }
      );

      doc.once(
        "end",
        () => {
          resolve(
            Buffer.concat(chunks)
          );
        }
      );

      doc.once(
        "error",
        reject
      );

      try {

        render(doc);

        addPageBranding(doc);

        doc.end();

      } catch (error) {

        doc.destroy();

        reject(error);
      }
    }
  );
};