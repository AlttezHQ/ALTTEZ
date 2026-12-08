import { useId } from "react";
import { ImageIcon, Upload } from "lucide-react";
import { FilePicker } from "./FilePicker";
import styles from "./MediaSlot.module.css";

type MediaSlotProps = {
  title: string;
  hint: string;
  shape: "round" | "wide";
  imageUrl: string | null | undefined;
  imageAlt: string;
  pickLabel: string;
  changeLabel: string;
  uploading: boolean;
  onSelect: (file: File) => void;
};

/** Vista previa más el botón para elegir o cambiar una imagen. */
export function MediaSlot({ title, hint, shape, imageUrl, imageAlt, pickLabel, changeLabel, uploading, onSelect }: MediaSlotProps) {
  const titleId = useId();
  const hintId = useId();
  return (
    <div className={styles.slot} role="group" aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.title}>{title}</h3>
      <div className={styles.preview} data-shape={shape}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={imageAlt} className={styles.image} />
        ) : (
          <ImageIcon className={styles.placeholder} aria-hidden="true" />
        )}
      </div>
      <p id={hintId} className={styles.hint}>{imageUrl ? hint : `Aún no hay imagen. ${hint}`}</p>
      <FilePicker
        label={imageUrl ? changeLabel : pickLabel}
        accept="image/*"
        icon={<Upload />}
        loading={uploading}
        describedBy={hintId}
        onSelect={onSelect}
      />
    </div>
  );
}
