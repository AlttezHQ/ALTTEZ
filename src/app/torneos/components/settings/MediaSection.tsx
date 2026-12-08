import { FeedbackNotice } from "./FeedbackNotice";
import { MediaSlot } from "./MediaSlot";
import { SettingsSection } from "./SettingsSection";
import type { SettingsNotice, SettingsTournament } from "./types";
import styles from "./MediaSection.module.css";

type MediaSectionProps = {
  tournament: SettingsTournament;
  uploading: { perfil: boolean; portada: boolean };
  notice: SettingsNotice | null | undefined;
  onProfileSelect: (file: File) => void;
  onCoverSelect: (file: File) => void;
  onDismissNotice: () => void;
};

export function MediaSection({ tournament, uploading, notice, onProfileSelect, onCoverSelect, onDismissNotice }: MediaSectionProps) {
  return (
    <SettingsSection title="Imagen del torneo" description="El logo y la portada se ven en las listas y en la página pública. Se guardan al elegir el archivo.">
      <div className={styles.grid}>
        <MediaSlot
          title="Logo o foto de perfil"
          hint="PNG, JPG o WEBP."
          shape="round"
          imageUrl={tournament.perfil}
          imageAlt="Logo actual del torneo"
          pickLabel="Elegir logo"
          changeLabel="Cambiar logo"
          uploading={uploading.perfil}
          onSelect={onProfileSelect}
        />
        <MediaSlot
          title="Foto de portada"
          hint="PNG, JPG o WEBP. Se ve mejor en formato horizontal."
          shape="wide"
          imageUrl={tournament.portada}
          imageAlt="Portada actual del torneo"
          pickLabel="Elegir portada"
          changeLabel="Cambiar portada"
          uploading={uploading.portada}
          onSelect={onCoverSelect}
        />
      </div>
      <FeedbackNotice notice={notice} onDismiss={onDismissNotice} />
    </SettingsSection>
  );
}
