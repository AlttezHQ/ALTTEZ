import { Badge } from "../../ui";
import { TEAM_STATUS_LABELS } from "../../domain/constants/teamStatusLabels";
import { TEAM_STATUSES, type TeamOperationalStatus } from "../../domain/constants/teamStatuses";

const STATUS_TONES = {
  [TEAM_STATUSES.ACTIVE]: "success",
  [TEAM_STATUSES.PENDING]: "warning",
  [TEAM_STATUSES.INCOMPLETE]: "danger",
} as const;

type TeamStatusBadgeProps = { status: TeamOperationalStatus };

export default function TeamStatusBadge({ status }: TeamStatusBadgeProps) {
  const tone = STATUS_TONES[status] ?? STATUS_TONES[TEAM_STATUSES.PENDING];
  const label = TEAM_STATUS_LABELS[status] ?? TEAM_STATUS_LABELS[TEAM_STATUSES.PENDING];
  return <Badge tone={tone}>{label}</Badge>;
}
