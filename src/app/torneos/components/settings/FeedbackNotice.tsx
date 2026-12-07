import { Notice } from "../../ui";
import type { SettingsNotice } from "./types";

type FeedbackNoticeProps = {
  notice: SettingsNotice | null | undefined;
  /** Permite enlazar el aviso con la acción que lo causó mediante `aria-describedby`. */
  id?: string;
  onDismiss: () => void;
};

export function FeedbackNotice({ notice, id, onDismiss }: FeedbackNoticeProps) {
  if (!notice) return null;
  return (
    <div id={id}>
      <Notice tone={notice.tone} onDismiss={onDismiss}>{notice.message}</Notice>
    </div>
  );
}
