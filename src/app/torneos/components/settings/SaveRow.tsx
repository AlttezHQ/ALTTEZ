import { Button } from "../../ui";
import { FeedbackNotice } from "./FeedbackNotice";
import type { SettingsNotice } from "./types";
import styles from "./SaveRow.module.css";

type SaveRowProps = {
  noticeId: string;
  saving: boolean;
  notice: SettingsNotice | null | undefined;
  onSave: () => void;
  onDismissNotice: () => void;
};

export function SaveRow({ noticeId, saving, notice, onSave, onDismissNotice }: SaveRowProps) {
  return (
    <div className={styles.row}>
      <Button loading={saving} onClick={onSave} aria-describedby={notice ? noticeId : undefined}>
        Guardar cambios
      </Button>
      <FeedbackNotice id={noticeId} notice={notice} onDismiss={onDismissNotice} />
    </div>
  );
}
