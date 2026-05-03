import type { AccountSettings, DocumentTemplate } from "../types/documentPlatform";

export function settingsToTemplateValues(
  settings?: AccountSettings | null
): Record<string, string> {
  if (!settings) return {};

  return {
    empresa: settings.companyName || settings.companyLegalName || "",
    razaoSocial: settings.companyLegalName || settings.companyName || "",
    cnpj: settings.cnpj || "",
    email: settings.companyEmail || "",
    telefone: settings.companyPhone || "",
    endereco: settings.companyAddress || "",
    cidade: settings.companyCity || "",
    site: settings.companySite || "",
    tituloCabecalho: settings.headerTitle || "",
    subtituloCabecalho: settings.headerSubtitle || "",
    rodapeLinha1: settings.footerLine1 || "",
    rodapeLinha2: settings.footerLine2 || "",
    rodapeLinha3: settings.footerLine3 || "",
  };
}

export function mergeTemplateValues(
  values: Record<string, string>,
  settings?: AccountSettings | null
): Record<string, string> {
  return {
    ...settingsToTemplateValues(settings),
    ...values,
  };
}

export function renderTemplate(
  content: string,
  values: Record<string, string>
): string {
  return content.replace(/{{\s*([\w.-]+)\s*}}/g, (_, key: string) => {
    return values[key] || `[${key}]`;
  });
}

function isValidHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9A-Fa-f]{6}$/.test(value);
}

function safeColor(value: unknown, fallback: string): string {
  if (isValidHexColor(value)) {
    return value;
  }

  return fallback;
}

async function blobToCanvasPngDataUrl(blob: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const maxWidth = 900;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;

        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        const ctx = canvas.getContext("2d");

        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/png"));
      } catch {
        resolve(null);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };

    img.src = objectUrl;
  });
}

async function imageToDataUrl(src?: string | null): Promise<string | null> {
  if (!src) return null;

  try {
    if (src.startsWith("data:image/")) {
      const response = await fetch(src);
      const blob = await response.blob();
      return await blobToCanvasPngDataUrl(blob);
    }

    const response = await fetch(src, {
      mode: "cors",
      cache: "force-cache",
    });

    if (!response.ok) return null;

    const blob = await response.blob();
    return await blobToCanvasPngDataUrl(blob);
  } catch {
    return null;
  }
}

async function logoFromSettings(
  settings?: AccountSettings | null
): Promise<string | null> {
  if (settings?.logoDataUrl) {
    const logo = await imageToDataUrl(settings.logoDataUrl);

    if (logo) {
      return logo;
    }
  }

  return await imageToDataUrl("/logoazul.webp");
}

type LogoSize = {
  width: number;
  height: number;
};

function calculateLogoSize(
  doc: {
    getImageProperties?: (imageData: string) => {
      width: number;
      height: number;
    };
  },
  imageData: string,
  maxWidth = 42,
  maxHeight = 14
): LogoSize {
  try {
    const props = doc.getImageProperties?.(imageData);

    const originalWidth = Number(props?.width || 0);
    const originalHeight = Number(props?.height || 0);

    if (!originalWidth || !originalHeight) {
      return {
        width: 32,
        height: maxHeight,
      };
    }

    const scale = Math.min(
      maxWidth / originalWidth,
      maxHeight / originalHeight,
      1
    );

    return {
      width: Math.max(1, originalWidth * scale),
      height: Math.max(1, originalHeight * scale),
    };
  } catch {
    return {
      width: 32,
      height: maxHeight,
    };
  }
}

export async function exportDocumentPdf({
  template,
  values,
  settings,
}: {
  template: DocumentTemplate;
  values: Record<string, string>;
  settings?: AccountSettings | null;
}): Promise<void> {
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF("p", "mm", "a4");

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const marginX = 22;

  const navy = "#041238";
  const muted = "#3C4471";
  const gold = "#D4AF37";
  const white = "#FFFFFF";

  const headerColor: string = safeColor(settings?.headerColor, navy);
  const footerColor: string = safeColor(settings?.footerColor, navy);
  const detailColor: string = safeColor(settings?.detailColor, gold);
  const headerTextColor: string = safeColor(settings?.headerTextColor, white);
  const footerTextColor: string = safeColor(settings?.footerTextColor, white);

  const logo = await logoFromSettings(settings);
  const resolvedValues = mergeTemplateValues(values, settings);

  function drawChrome(page = 1): void {
    doc.setFillColor(headerColor);
    doc.rect(0, 0, pageWidth, 29, "F");

    doc.setDrawColor(detailColor);
    doc.setLineWidth(0.55);
    doc.line(0, 29, pageWidth, 29);

    if (logo) {
      try {
        const logoSize = calculateLogoSize(doc, logo, 42, 14);
        const logoY = 7 + (14 - logoSize.height) / 2;

        doc.addImage(
          logo,
          "PNG",
          marginX,
          logoY,
          logoSize.width,
          logoSize.height,
          undefined,
          "FAST"
        );
      } catch {
        // Mantém o PDF válido mesmo se a imagem não puder ser renderizada.
      }
    }

    doc.setTextColor(headerTextColor);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);

    doc.text(
      settings?.headerTitle || settings?.companyName || "OneRisk Documentos",
      pageWidth - marginX,
      11,
      { align: "right" }
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);

    doc.text(
      settings?.headerSubtitle || template.title || "Documento",
      pageWidth - marginX,
      18,
      { align: "right" }
    );

    const footerY = pageHeight - 22;

    doc.setFillColor(footerColor);
    doc.rect(0, footerY, pageWidth, 22, "F");

    doc.setDrawColor(detailColor);
    doc.line(0, footerY, pageWidth, footerY);

    doc.setTextColor(footerTextColor);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);

    doc.text(
      settings?.footerLine1 || "Documento gerado pelo OneRisk.",
      pageWidth / 2,
      footerY + 7,
      { align: "center" }
    );

    doc.text(
      settings?.footerLine2 || "Uso restrito à conta responsável.",
      pageWidth / 2,
      footerY + 13,
      { align: "center" }
    );

    doc.text(
      settings?.footerLine3 || `Página ${page}`,
      pageWidth / 2,
      footerY + 19,
      { align: "center" }
    );
  }

  drawChrome(1);

  doc.setTextColor(navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);

  doc.text(template.title || "Documento", marginX, 48, {
    maxWidth: pageWidth - marginX * 2,
  });

  doc.setDrawColor(detailColor);
  doc.setLineWidth(0.7);
  doc.line(marginX, 55, pageWidth - marginX, 55);

  const text = renderTemplate(template.content || "", resolvedValues);
  const lines = doc.splitTextToSize(text, pageWidth - marginX * 2);

  let y = 68;
  let page = 1;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(muted);

  for (const line of lines) {
    if (y > pageHeight - 34) {
      doc.addPage();
      page += 1;
      drawChrome(page);

      y = 43;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(muted);
    }

    doc.text(String(line), marginX, y);
    y += 6.2;
  }

  const fileNameBase =
    template.title
      ?.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "documento";

  doc.save(`${fileNameBase}.pdf`);
}