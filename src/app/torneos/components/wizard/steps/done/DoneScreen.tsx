import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight, CalendarDays, Copy, ExternalLink, Flag, Layers3, Trophy, Users } from "lucide-react";
import { Badge, Button, Dialog, DialogFooter, EmptyState, Field, Input, Notice } from "../../../../ui";
import type { WizardCreated } from "../../state/types";
import { buildWhatsAppShareUrl } from "./clipboard";
import styles from "./DoneScreen.module.css";

export interface DoneSummary {
  teams: number;
  categories: number;
  matches: number;
  jornadas: number;
  startDate: string;
  endDate: string;
}

type DoneScreenProps = {
  created: WizardCreated | null;
  publicUrl: string | null;
  isPublished: boolean;
  summary: DoneSummary;
  copyState: "idle" | "success" | "failure";
  isCopying: boolean;
  isWorking: boolean;
  error: string | null;
  confirmingUnpublish: boolean;
  onCopy: () => void;
  onPublish: () => void;
  onRequestUnpublish: () => void;
  onCancelUnpublish: () => void;
  onConfirmUnpublish: () => void;
  onGoToTournament: () => void;
  onCreateAnother: () => void;
};

const metrics = [
  { key: "teams", singular: "equipo", plural: "equipos", Icon: Users },
  { key: "categories", singular: "categoría", plural: "categorías", Icon: Layers3 },
  { key: "matches", singular: "partido", plural: "partidos", Icon: Flag },
  { key: "jornadas", singular: "jornada", plural: "jornadas", Icon: CalendarDays },
] as const;

export function DoneScreen({
  created,
  publicUrl,
  isPublished,
  summary,
  copyState,
  isCopying,
  isWorking,
  error,
  confirmingUnpublish,
  onCopy,
  onPublish,
  onRequestUnpublish,
  onCancelUnpublish,
  onConfirmUnpublish,
  onGoToTournament,
  onCreateAnother,
}: DoneScreenProps) {
  const publishButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyPublished = useRef(isPublished);

  useEffect(() => {
    if (previouslyPublished.current && !isPublished) {
      requestAnimationFrame(() => publishButtonRef.current?.focus());
    }
    previouslyPublished.current = isPublished;
  }, [isPublished]);

  if (!created) {
    return (
      <section aria-label="Torneo creado" className={styles.root}>
        <EmptyState
          icon={<Trophy />}
          title="Todavía no hay un torneo creado"
          description="Vuelve al asistente para completar los datos y crear tu torneo."
          action={<Button asChild variant="secondary"><Link href="/torneos/crear">Volver a crear un torneo</Link></Button>}
        />
      </section>
    );
  }

  const shareUrl = publicUrl ? buildWhatsAppShareUrl(created.nombre, publicUrl) : null;

  return (
    <section aria-label="Torneo creado" className={styles.root}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>Torneo creado</p>
        <h2 className={styles.title}>{created.nombre}</h2>
        <div className={styles.statusBlock}>
          <Badge tone={isPublished ? "success" : "neutral"}>{isPublished ? "Publicado" : "Borrador"}</Badge>
          <p>{isPublished ? "Cualquier persona con el enlace puede ver el torneo." : "Hoy solo tú puedes ver este torneo."}</p>
        </div>
        <div className={styles.metrics} aria-label="Resumen del torneo">
          {metrics.map(({ key, singular, plural, Icon }) => (
            <div className={styles.metric} key={key}>
              <Icon className={styles.metricIcon} aria-hidden="true" />
              <span className={styles.metricValue}>{summary[key]}</span>
              <span className={styles.metricLabel}>{summary[key] === 1 ? singular : plural}</span>
            </div>
          ))}
        </div>
        <p className={styles.dateLine}>
          <CalendarDays aria-hidden="true" />
          <span aria-label="Fechas del torneo">{summary.startDate} al {summary.endDate}</span>
        </p>
      </header>

      <div className={styles.content}>
        {!confirmingUnpublish && error && <Notice tone="danger">{error}</Notice>}

        {!isPublished && (
          <div className={styles.publishBlock}>
            <p>Al publicar, cualquier persona que tenga el enlace podrá ver el torneo.</p>
            <Button ref={publishButtonRef} variant="primary" leadingIcon={<ArrowUpRight />} onClick={onPublish} loading={isWorking}>Publicar torneo</Button>
          </div>
        )}

        <div className={styles.linkBlock}>
          <Field label="Enlace público" hint={isPublished ? "Comparte este enlace con equipos y familias." : "Al publicarlo, cualquier persona con el enlace podrá verlo."}>
            <Input aria-label="Enlace público" value={publicUrl ?? ""} readOnly />
          </Field>
          <Button variant="secondary" leadingIcon={<Copy />} onClick={onCopy} disabled={!publicUrl || isCopying} loading={isCopying}>
            Copiar enlace
          </Button>
        </div>
        <div aria-live="polite" aria-atomic="true" className={styles.notices}>
          {copyState === "success" && <Notice tone="success">Enlace copiado. Ya puedes compartirlo.</Notice>}
          {copyState === "failure" && <Notice tone="danger">No se pudo copiar el enlace. Selecciónalo y cópialo manualmente.</Notice>}
        </div>

        {isPublished && (
          <div className={styles.publishedActions}>
            {shareUrl ? (
              <Button asChild variant="primary" leadingIcon={<ExternalLink />}>
                <a href={shareUrl} target="_blank" rel="noopener">Compartir por WhatsApp</a>
              </Button>
            ) : (
              <Button variant="primary" leadingIcon={<ExternalLink />} disabled>Compartir por WhatsApp</Button>
            )}
            <Button variant="secondary" onClick={onRequestUnpublish} disabled={isWorking}>Despublicar</Button>
          </div>
        )}

        <div className={styles.footerActions}>
          <Button variant="secondary" onClick={onGoToTournament}>Ir al torneo</Button>
          <Button variant="secondary" onClick={onCreateAnother}>Crear otro</Button>
        </div>
      </div>

      <Dialog
        dismissible={!isWorking}
        open={confirmingUnpublish}
        onOpenChange={open => {
          if (!open) onCancelUnpublish();
        }}
        title="¿Despublicar el torneo?"
        description="El enlace dejará de mostrar el torneo. Podrás volver a publicarlo cuando quieras."
      >
        {error && <Notice tone="danger">{error}</Notice>}
        <DialogFooter>
          <Button variant="secondary" onClick={onCancelUnpublish} disabled={isWorking}>Cancelar</Button>
          <Button variant="danger" onClick={onConfirmUnpublish} loading={isWorking}>Despublicar</Button>
        </DialogFooter>
      </Dialog>
    </section>
  );
}
