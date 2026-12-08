import { CircleCheck, Clock3, Trophy } from "lucide-react";
import { Badge } from "../../ui";
import type { BadgeTone } from "../../ui";

const STATUS: Record<string, { label: string; tone: BadgeTone; icon: React.ReactNode }> = {
  borrador: { label: "Borrador", tone: "neutral", icon: <Clock3 /> },
  activo: { label: "Activo", tone: "success", icon: <CircleCheck /> },
  finalizado: { label: "Finalizado", tone: "info", icon: <Trophy /> },
};

export default function TournamentStatusBadge({ status }: { status: string }) {
  const config = STATUS[status] ?? STATUS.borrador;
  return <Badge tone={config.tone} icon={config.icon}>{config.label}</Badge>;
}
