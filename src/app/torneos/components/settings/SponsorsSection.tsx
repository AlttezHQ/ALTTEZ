import { Plus, Trash2 } from "lucide-react";
import { VisuallyHidden } from "radix-ui";
import { Button } from "../../ui";
import { FeedbackNotice } from "./FeedbackNotice";
import { FilePicker } from "./FilePicker";
import { SettingsSection } from "./SettingsSection";
import type { SettingsNotice, SettingsSponsor } from "./types";
import styles from "./SponsorsSection.module.css";

type SponsorsSectionProps = {
  sponsors: SettingsSponsor[];
  uploading: boolean;
  notice: SettingsNotice | null | undefined;
  onAddSponsor: (file: File) => void;
  onRemoveSponsor: (sponsorId: string) => void;
  onDismissNotice: () => void;
};

export function SponsorsSection({ sponsors, uploading, notice, onAddSponsor, onRemoveSponsor, onDismissNotice }: SponsorsSectionProps) {
  return (
    <SettingsSection
      title="Patrocinadores"
      description="Añade las marcas que patrocinan el torneo. Se muestran en un banner en la página pública."
    >
      {sponsors.length > 0 ? (
        <ul className={styles.list}>
          {sponsors.map((sponsor) => {
            const name = sponsor.nombre || "Patrocinador";
            return (
              <li key={sponsor.id} className={styles.item}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sponsor.logo} alt="" className={styles.logo} />
                <span className={styles.name}>{name}</span>
                <Button variant="ghost" leadingIcon={<Trash2 />} onClick={() => onRemoveSponsor(sponsor.id)}>
                  Quitar
                  <VisuallyHidden.Root>{` a ${name}`}</VisuallyHidden.Root>
                </Button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.empty}>Aún no hay patrocinadores. Sube el logo de la primera marca para empezar.</p>
      )}
      <div className={styles.add}>
        <FilePicker label="Agregar patrocinador" accept="image/*" icon={<Plus />} loading={uploading} onSelect={onAddSponsor} />
      </div>
      <FeedbackNotice notice={notice} onDismiss={onDismissNotice} />
    </SettingsSection>
  );
}
