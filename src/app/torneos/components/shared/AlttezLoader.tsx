import Image from "next/image";
import styles from "./AlttezLoader.module.css";

type AlttezLoaderProps = {
  text?: string;
  fullScreen?: boolean;
};

export default function AlttezLoader({ text = "Cargando...", fullScreen = false }: AlttezLoaderProps) {
  return (
    <div className={fullScreen ? styles.fullScreen : styles.container} role="status" aria-busy="true" aria-label={text || "Cargando"}>
      <div className={styles.content}>
        <div className={styles.symbolFrame} aria-hidden="true">
          <span className={styles.ring} />
          <Image className={styles.symbol} src="/branding/alttez-symbol-transparent.png" alt="" width={48} height={48} />
        </div>
        {text && <span className={styles.message}>{text}</span>}
      </div>
    </div>
  );
}
