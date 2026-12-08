import { Check, Copy, ExternalLink, Globe, Pencil } from "lucide-react";
import { VisuallyHidden } from "radix-ui";
import { Badge, Button, Field, Input } from "../../ui";
import { FeedbackNotice } from "./FeedbackNotice";
import { SettingsSection } from "./SettingsSection";
import type { SettingsNotice } from "./types";
import styles from "./PublicPageSection.module.css";

type PublicPageSectionProps = {
  isPublished: boolean;
  publicUrl: string;
  copied: boolean;
  busy: boolean;
  notice: SettingsNotice | null | undefined;
  onCopy: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  onDismissNotice: () => void;
};

export function PublicPageSection({ isPublished, publicUrl, copied, busy, notice, onCopy, onPublish, onUnpublish, onDismissNotice }: PublicPageSectionProps) {
  return (
    <SettingsSection
      title="Página pública"
      status={isPublished ? <Badge tone="success">Publicado</Badge> : <Badge tone="neutral" icon={<Pencil />}>Borrador</Badge>}
      description={
        isPublished
          ? "El torneo es público. Cualquiera con el enlace puede ver el fixture y la tabla de posiciones."
          : "Publica el torneo para generar un enlace público que puedes compartir con equipos y seguidores."
      }
    >
      {isPublished ? (
        <>
          {publicUrl && (
            <>
              <Field label="Enlace público">
                <Input type="url" readOnly value={publicUrl} onFocus={(event) => event.currentTarget.select()} />
              </Field>
              <div className={styles.actions}>
                <Button variant="secondary" leadingIcon={copied ? <Check /> : <Copy />} onClick={onCopy}>
                  {copied ? "Copiado" : "Copiar enlace"}
                </Button>
                <Button variant="secondary" asChild leadingIcon={<ExternalLink />}>
                  <a href={publicUrl} target="_blank" rel="noreferrer">Abrir página pública</a>
                </Button>
              </div>
              <VisuallyHidden.Root>
                <span role="status">{copied ? "Enlace copiado" : ""}</span>
              </VisuallyHidden.Root>
            </>
          )}
          <div className={styles.actions}>
            <Button variant="ghost" loading={busy} onClick={onUnpublish}>Despublicar torneo</Button>
          </div>
        </>
      ) : (
        <div className={styles.actions}>
          <Button variant="secondary" leadingIcon={<Globe />} loading={busy} onClick={onPublish}>Publicar torneo</Button>
        </div>
      )}
      <FeedbackNotice notice={notice} onDismiss={onDismissNotice} />
    </SettingsSection>
  );
}
