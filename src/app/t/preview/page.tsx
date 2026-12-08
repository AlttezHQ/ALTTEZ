import { notFound } from "next/navigation";
import { isDemoMode } from "../../../shared/lib/demoMode.js";
import PublicTournamentPreview from "../../torneos/components/public/PublicTournamentPreview";

export const metadata = { title: "Vista previa pública · ALTTEZ Torneos" };

export default function PublicTournamentPreviewPage() {
  if (!isDemoMode && process.env.NODE_ENV === "production") notFound();
  return <PublicTournamentPreview />;
}
