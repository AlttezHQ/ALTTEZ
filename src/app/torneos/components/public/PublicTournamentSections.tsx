import Image from "next/image";
import { CalendarDays, LayoutGrid, MapPin, Phone, Shield, Trophy, Users } from "lucide-react";
import { formatDateShort } from "../../utils/dateOnly";
import { EmptyState, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../ui";
import type { PublicMatch, PublicStandingRow, PublicStandings, PublicTeam, PublicTournament } from "./types";
import styles from "./PublicTournamentSections.module.css";

type SectionProps = {
  tournament: PublicTournament;
  teams: PublicTeam[];
  matches: PublicMatch[];
  standings: PublicStandings | undefined;
};

function TeamMark({ team }: { team: PublicTeam }) {
  const image = team.escudo || team.logo;
  if (image) return <Image className={styles.teamMark} src={image} alt="" width={40} height={40} unoptimized />;
  const initials = team.nombre.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toLocaleUpperCase();
  return <span className={styles.teamInitials} aria-hidden="true">{initials}</span>;
}

function matchStatusLabel(status: string | null | undefined): string {
  if (status === "finalizado") return "Finalizado";
  if (status === "en_curso") return "En curso";
  return "Programado";
}

function matchDate(match: PublicMatch): string | null {
  if (!match.fechaHora) return null;
  const date = match.fechaHora.slice(0, 10);
  const time = match.fechaHora.includes("T")
    ? new Date(match.fechaHora).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })
    : null;
  return `${formatDateShort(date)}${time ? ` · ${time}` : ""}`;
}

export function CalendarSection({ teams, matches }: SectionProps) {
  const sortedMatches = [...matches].sort((left, right) => (left.fechaHora ?? "").localeCompare(right.fechaHora ?? ""));
  const groupMatches = sortedMatches.filter((match) => match.source !== "knockout");
  const knockoutMatches = sortedMatches.filter((match) => match.source === "knockout");
  const teamById = new Map(teams.map((team) => [team.id, team]));

  if (sortedMatches.length === 0) {
    return <EmptyState icon={<CalendarDays />} title="El calendario se publicará pronto" description="La organización compartirá las fechas y los cruces en esta página cuando estén listos." />;
  }

  return (
    <div className={styles.sectionStack}>
      <section aria-labelledby="calendar-heading">
        <h2 id="calendar-heading" className={styles.sectionTitle}>Calendario</h2>
        {groupMatches.length > 0 && <MatchList matches={groupMatches} teamById={teamById} />}
      </section>
      {knockoutMatches.length > 0 && (
        <section aria-labelledby="finals-heading">
          <h2 id="finals-heading" className={styles.sectionTitle}>Fase final</h2>
          <MatchList matches={knockoutMatches} teamById={teamById} />
        </section>
      )}
    </div>
  );
}

function MatchList({ matches, teamById }: { matches: PublicMatch[]; teamById: Map<string, PublicTeam> }) {
  return (
    <ol className={styles.matchList}>
      {matches.map((match) => {
        const local = teamById.get(match.equipoLocalId);
        const visitor = teamById.get(match.equipoVisitaId);
        const finished = match.estado === "finalizado" && match.golesLocal != null && match.golesVisita != null;
        const title = match.ronda ? `Jornada ${match.ronda}` : match.fase?.replaceAll("_", " ") || "Partido";
        return (
          <li key={match.id} className={styles.match}>
            <div className={styles.matchHeader}>
              <span>{title}</span>
              <span className={styles.status}>{matchStatusLabel(match.estado)}</span>
            </div>
            <div className={styles.teamsVersus}>
              <TeamName team={local} fallback={match.equipoLocalId} />
              <strong className={finished ? styles.score : styles.versus}>
                {finished ? `${match.golesLocal} – ${match.golesVisita}` : "vs."}
              </strong>
              <TeamName team={visitor} fallback={match.equipoVisitaId} />
            </div>
            {(matchDate(match) || match.cancha || match.lugar) && (
              <div className={styles.matchDetails}>
                {matchDate(match) && <span><CalendarDays aria-hidden="true" />{matchDate(match)}</span>}
                {(match.cancha || match.lugar) && <span><MapPin aria-hidden="true" />{match.cancha || match.lugar}</span>}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function TeamName({ team, fallback }: { team: PublicTeam | undefined; fallback: string }) {
  return (
    <span className={styles.teamName}>
      {team ? <TeamMark team={team} /> : <span className={styles.teamInitials} aria-hidden="true">?</span>}
      <span>{team?.nombre || (fallback === "TBD" ? "Clasificado por definir" : fallback)}</span>
    </span>
  );
}

function StandingsTable({ label, rows }: { label: string; rows: PublicStandingRow[] }) {
  return (
    <section className={styles.standingsGroup} aria-label={label}>
      {label !== "General" && <h3 className={styles.groupTitle}><LayoutGrid aria-hidden="true" />{label}</h3>}
      <Table aria-label={`Posiciones, ${label}`}>
        <TableHead>
          <TableRow>
            <TableHeaderCell numeric>Pos.</TableHeaderCell>
            <TableHeaderCell>Equipo</TableHeaderCell>
            <TableHeaderCell numeric>PJ</TableHeaderCell>
            <TableHeaderCell numeric>PG</TableHeaderCell>
            <TableHeaderCell numeric>PE</TableHeaderCell>
            <TableHeaderCell numeric>PP</TableHeaderCell>
            <TableHeaderCell numeric>DG</TableHeaderCell>
            <TableHeaderCell numeric>PTS</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={row.equipoId}>
              <TableCell numeric>{index + 1}</TableCell>
              <TableCell>{row.nombre}</TableCell>
              <TableCell numeric>{row.pj}</TableCell>
              <TableCell numeric>{row.pg}</TableCell>
              <TableCell numeric>{row.pe}</TableCell>
              <TableCell numeric>{row.pp}</TableCell>
              <TableCell numeric>{row.dg > 0 ? `+${row.dg}` : row.dg}</TableCell>
              <TableCell numeric>{row.pts}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

export function StandingsSection({ standings }: SectionProps) {
  if (!standings || !standings.hasResults) {
    return <EmptyState icon={<Trophy />} title="Las posiciones aparecerán con los primeros resultados" description="Cuando se jueguen partidos, podrás consultar aquí los puntos y la diferencia de goles." />;
  }
  if (standings.type === "single") return <StandingsTable label="General" rows={standings.data} />;

  const groups = Object.entries(standings.data).sort(([left], [right]) => left.localeCompare(right));
  if (groups.length === 0) {
    return <EmptyState icon={<Trophy />} title="Las posiciones aparecerán con los primeros resultados" description="Todavía no hay resultados para ordenar los equipos." />;
  }
  return <div className={styles.sectionStack}>{groups.map(([group, rows]) => <StandingsTable key={group} label={`Grupo ${group}`} rows={rows} />)}</div>;
}

export function TeamsSection({ teams }: SectionProps) {
  if (teams.length === 0) {
    return <EmptyState icon={<Users />} title="Los equipos se anunciarán pronto" description="La lista de participantes aparecerá aquí cuando se complete la inscripción." />;
  }
  return (
    <section aria-labelledby="teams-heading">
      <h2 id="teams-heading" className={styles.sectionTitle}>Equipos participantes <span>{teams.length}</span></h2>
      <ul className={styles.roster}>
        {teams.map((team) => (
          <li key={team.id} className={styles.rosterItem}>
            <TeamMark team={team} />
            <span className={styles.rosterName}>{team.nombre}</span>
            {team.grupo && <span className={styles.groupLabel}>Grupo {team.grupo}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function InformationSection({ tournament }: SectionProps) {
  return (
    <div className={styles.sectionStack}>
      <section aria-labelledby="about-heading">
        <h2 id="about-heading" className={styles.sectionTitle}>Sobre el torneo</h2>
        <p className={styles.description}>{tournament.descripcion || "La organización compartirá los detalles de la competencia cuando estén disponibles."}</p>
        <dl className={styles.details}>
          <Detail icon={<CalendarDays />} label="Fechas" value={tournamentDates(tournament)} />
          <Detail icon={<Trophy />} label="Deporte y temporada" value={[tournament.deporte || "Deporte por confirmar", tournament.temporada || "Temporada por confirmar"].join(" · ")} />
          <Detail icon={<MapPin />} label="Sede" value={tournament.sedePrincipal || "Sede por confirmar"} />
          <Detail icon={<Shield />} label="Organiza" value={tournament.organizador || "Organizador por confirmar"} />
          <Detail icon={<Trophy />} label="Premios" value={tournament.premios || "Los premios se anunciarán más adelante."} />
          <Detail icon={<Phone />} label="Contacto" value={tournament.contacto || "El contacto se publicará en esta página."} />
        </dl>
        {tournament.reglamentoUrl && <a className={styles.rulebook} href={tournament.reglamentoUrl} target="_blank" rel="noreferrer">Consultar reglamento</a>}
      </section>
    </div>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className={styles.detail}>
      <dt>{icon}<span>{label}</span></dt>
      <dd>{value}</dd>
    </div>
  );
}

function tournamentDates(tournament: PublicTournament): string {
  if (tournament.fechaInicio && tournament.fechaFin) return `${formatDateShort(tournament.fechaInicio)} – ${formatDateShort(tournament.fechaFin)}`;
  if (tournament.fechaInicio) return `Desde ${formatDateShort(tournament.fechaInicio)}`;
  if (tournament.fechaFin) return `Hasta ${formatDateShort(tournament.fechaFin)}`;
  return "Fechas por confirmar";
}
