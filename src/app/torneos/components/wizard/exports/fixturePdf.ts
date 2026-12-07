import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Table } from "jspdf-autotable";
import { previewFixture } from "../../../utils/wizardEstimate";
import type { StructureMap, TeamMap, WizardData } from "../state/types";

type Rgb = [number, number, number];

const PRIMARY: Rgb = [181, 143, 76]; // B58F4C - Bronce
const TEXT: Rgb = [44, 44, 44];
const MUTED: Rgb = [120, 120, 120];

interface FixturePdfInput {
  data: Pick<WizardData, "nombre" | "deporte" | "temporada" | "categorias">;
  structures: StructureMap;
  teams: TeamMap;
}

/**
 * Descarga el borrador del fixture en PDF.
 * Devuelve `false` sin guardar nada cuando ninguna categoría tiene al menos 2 equipos.
 */
export function downloadFixturePdf({ data, structures, teams }: FixturePdfInput): boolean {
  const doc = new jsPDF();

  const tournamentName = data.nombre || "Sin Nombre";
  const sortedCats = [...data.categorias].sort((a, b) => a.nombre.localeCompare(b.nombre, undefined, { numeric: true }));

  // Header - Marca ALTTEZ
  doc.setFontSize(10);
  doc.setTextColor(...PRIMARY);
  doc.setFont("helvetica", "bold");
  doc.text("ALTTEZ", 14, 15);
  doc.text("CRM DEPORTIVO", 14, 19);

  // Título del Torneo
  doc.setFontSize(24);
  doc.setTextColor(...TEXT);
  doc.setFont("helvetica", "bold");
  doc.text(tournamentName.toUpperCase(), 14, 32);

  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.setFont("helvetica", "normal");
  doc.text(`Fixture Preliminar — ${data.deporte} · Temporada ${data.temporada}`, 14, 39);

  // Línea decorativa
  doc.setDrawColor(...PRIMARY);
  doc.setLineWidth(0.5);
  doc.line(14, 45, 196, 45);

  let currentY = 55;
  let hasContent = false;

  sortedCats.forEach(cat => {
    const key = String(cat.id);
    const tList = teams[key] || [];
    if (tList.length < 2) return;
    hasContent = true;

    // Si nos quedamos sin espacio, nueva página
    if (currentY > 240) {
      doc.addPage();
      currentY = 20;
    }

    // Nombre de la Categoría
    doc.setFontSize(14);
    doc.setTextColor(...PRIMARY);
    doc.setFont("helvetica", "bold");
    doc.text(cat.nombre, 14, currentY);

    const rows = previewFixture(structures[key], tList).flatMap((round, i) =>
      round.map(m => [`Jornada ${i + 1}`, m.home.name, "VS", m.away.name])
    );
    const drawn: { table?: Table } = {};

    autoTable(doc, {
      startY: currentY + 5,
      head: [["Jornada", "Equipo Local", "", "Equipo Visita"]],
      body: rows,
      theme: "striped",
      headStyles: {
        fillColor: PRIMARY,
        textColor: 255,
        fontSize: 10,
        fontStyle: "bold",
        halign: "center",
      },
      styles: {
        fontSize: 9,
        cellPadding: 4,
        textColor: TEXT,
      },
      columnStyles: {
        0: { cellWidth: 30, halign: "center" },
        1: { halign: "right", fontStyle: "bold" },
        2: { cellWidth: 15, halign: "center", textColor: PRIMARY, fontStyle: "bold" },
        3: { halign: "left", fontStyle: "bold" },
      },
      margin: { left: 14, right: 14 },
      didDrawPage: hook => {
        drawn.table = hook.table;
        // Pie de página en cada hoja
        const str = "Página " + doc.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(...MUTED);
        doc.text(str, 196 - doc.getTextWidth(str), 285);
      },
    });

    currentY = (drawn.table?.finalY ?? currentY) + 15;
  });

  if (!hasContent) return false;

  // Pie de página final
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(`Documento generado automáticamente por Alttez CRM — ${new Date().toLocaleDateString()}`, 14, 285);

  doc.save(`Fixture_${tournamentName.replace(/\s+/g, "_")}.pdf`);
  return true;
}
