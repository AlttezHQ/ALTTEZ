import Image from "next/image";
import { CalendarDays, MapPin, Share2, Shield, Trophy, Users } from "lucide-react";
import { formatDateShort } from "../../utils/dateOnly";
import { Button } from "../../ui";
import PageHeader from "../page/PageHeader";
import type { PublicTournament, PublicTeam } from "./types";
import styles from "./PublicTournamentHero.module.css";

type PublicTournamentHeroProps = {
  tournament: PublicTournament;
  teams: PublicTeam[];
  copied: boolean | null;
  onCopyLink: () => void;
  onShareWhatsApp: () => void;
};

function tournamentDates(tournament: PublicTournament): string {
  if (tournament.fechaInicio && tournament.fechaFin) {
    return `${formatDateShort(tournament.fechaInicio)} – ${formatDateShort(tournament.fechaFin)}`;
  }
  if (tournament.fechaInicio) return `Desde ${formatDateShort(tournament.fechaInicio)}`;
  if (tournament.fechaFin) return `Hasta ${formatDateShort(tournament.fechaFin)}`;
  return "Fechas por confirmar";
}

export default function PublicTournamentHero({ tournament, teams, copied, onCopyLink, onShareWhatsApp }: PublicTournamentHeroProps) {
  const description = [tournament.deporte, tournament.temporada].filter(Boolean).join(" · ") || "Competencia deportiva";
  const dateLabel = tournamentDates(tournament);

  return (
    <section className={styles.hero} aria-labelledby="public-tournament-title">
      {tournament.portada && <Image className={styles.cover} src={tournament.portada} alt="" width={1280} height={240} sizes="100vw" unoptimized />}
      <div className={styles.identity}>
        <div className={styles.titleRow}>
          {tournament.perfil ? (
            <Image className={styles.logo} src={tournament.perfil} alt={`Logo de ${tournament.nombre}`} width={56} height={56} unoptimized />
          ) : (
            <span className={styles.mark} aria-hidden="true"><Trophy /></span>
          )}
          <PageHeader titleId="public-tournament-title" title={tournament.nombre} description={description} />
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" leadingIcon={<Share2 />} onClick={onCopyLink}>
            {copied === true ? "Enlace copiado" : "Copiar enlace"}
          </Button>
          <Button variant="ghost" leadingIcon={<Share2 />} onClick={onShareWhatsApp}>
            Compartir por WhatsApp
          </Button>
        </div>
      </div>

      {copied === false && <p className={styles.copyError} role="status">No se pudo copiar. Copia el enlace desde la barra del navegador.</p>}

      <ul className={styles.facts} aria-label="Datos del torneo">
        <li><CalendarDays aria-hidden="true" /><span>{dateLabel}</span></li>
        <li><MapPin aria-hidden="true" /><span>{tournament.sedePrincipal || "Sede por confirmar"}</span></li>
        <li><Shield aria-hidden="true" /><span>{tournament.organizador || "Organizador por confirmar"}</span></li>
        <li><Users aria-hidden="true" /><span>{teams.length} {teams.length === 1 ? "equipo" : "equipos"}</span></li>
      </ul>
    </section>
  );
}
