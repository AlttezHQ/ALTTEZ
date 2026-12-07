import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { slotForMatch } from "../../../utils/wizardEstimate";
import type { PreviewMatch, WizardEstimate } from "../../../utils/wizardEstimate";
import { formatDateShort } from "../../../utils/dateOnly";
import type { WizardData, WizardTeam } from "../state/types";

const slotDayLabel = (slot: { dia: string; fecha?: string | null }) =>
  (slot.fecha ? `${slot.dia.slice(0, 3)} ${formatDateShort(slot.fecha)}` : slot.dia);

/** jspdf-autotable deja la última tabla dibujada en el documento. */
type DocWithTable = jsPDF & { lastAutoTable: { finalY: number } };

export interface CalendarPdfInput {
  data: WizardData;
  estimate: WizardEstimate;
  fixtures: PreviewMatch<WizardTeam>[][][];
}

const PRIMARY_COLOR: [number, number, number] = [181, 143, 76]; // B58F4C - Bronce
const TEXT_COLOR: [number, number, number] = [44, 44, 44];

/** Descarga el calendario estimado (hasta 15 jornadas) como PDF. */
export function downloadCalendarPdf({ data, estimate, fixtures }: CalendarPdfInput): void {
  const doc = new jsPDF();

  // Logo (Simulado o real si existe la ruta)
  try {
    doc.addImage("/branding/alttez-symbol-transparent.png", "PNG", 15, 10, 15, 15);
  } catch {
    // Fallback si no carga la imagen
    doc.setFillColor(...PRIMARY_COLOR);
    doc.circle(22.5, 17.5, 5, "F");
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(...PRIMARY_COLOR);
  doc.text("ALTTEZ", 35, 22);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text("CALENDARIO DE COMPETENCIA", 195, 22, { align: "right" });

  doc.setDrawColor(...PRIMARY_COLOR);
  doc.setLineWidth(0.5);
  doc.line(15, 30, 195, 30);

  doc.setFontSize(14);
  doc.setTextColor(...TEXT_COLOR);
  doc.text(data.nombre, 15, 45);

  doc.setFontSize(10);
  doc.text(`Temporada: ${data.temporada} | Inicio: ${formatDateShort(data.fechaInicio)}`, 15, 52);

  let currentY = 65;
  const arbitrosList = data.arbitros || [];

  for (const jornada of estimate.windows.slice(0, 15)) {
    const j = jornada.jornada;

    if (currentY > 250) {
      doc.addPage();
      currentY = 20;
    }

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...PRIMARY_COLOR);
    doc.text(`JORNADA ${j} - SEMANA DEL ${jornada.start ? formatDateShort(jornada.start) : "--"}`, 15, currentY);

    const rows: string[][] = [];
    data.categorias.forEach((cat, catIndex) => {
      for (let m = 0; m < (estimate.categories[catIndex].matchesByRound[j - 1] ?? 0); m++) {
        const slot = slotForMatch(estimate, j, catIndex, m);
        const match = fixtures[catIndex][j - 1]?.[m];
        rows.push([
          slot ? slotDayLabel(slot) : "---",
          slot?.inicio ?? "--:--",
          slot ? `C${slot.cancha}` : "-",
          cat.nombre,
          match?.home.name ?? "Por definir",
          match?.away.name ?? "Por definir",
          arbitrosList.length > 0 ? arbitrosList[m % arbitrosList.length].name : "Pendiente",
        ]);
      }
    });

    autoTable(doc, {
      startY: currentY + 5,
      head: [["Día", "Hora", "Cancha", "Categoría", "Equipo A", "Equipo B", "Árbitro"]],
      body: rows,
      theme: "grid",
      headStyles: { fillColor: PRIMARY_COLOR, fontSize: 9 },
      styles: { fontSize: 8 },
      margin: { left: 15, right: 15 },
    });

    currentY = (doc as DocWithTable).lastAutoTable.finalY + 15;
  }

  doc.save(`Calendario_${data.nombre.replace(/\s+/g, "_")}.pdf`);
}
