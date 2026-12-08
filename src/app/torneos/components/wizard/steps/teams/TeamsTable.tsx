"use client";

import { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { Badge, Button, Field, Input, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../../../ui";
import type { CategoryId, WizardTeam } from "../../state/types";
import { useWizard } from "../../WizardProvider";
import styles from "./TeamsStep.module.css";

const PAGE_SIZE = 50;
const EMPTY_TEAMS: WizardTeam[] = [];

export default function TeamsTable({ catId, onRemoveTeam }: { catId: CategoryId; onRemoveTeam: (team: WizardTeam) => void }) {
  const { state } = useWizard();
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const teams = state.teams[String(catId)] ?? EMPTY_TEAMS;
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return query ? teams.filter(team => team.name.toLocaleLowerCase().includes(query) || team.delegate?.toLocaleLowerCase().includes(query)) : teams;
  }, [teams, search]);
  const visible = filtered.slice(0, visibleCount);

  return (
    <section className={styles.teamList} aria-label="Equipos de la categoría">
      <div className={styles.listHeader}>
        <h3>Equipos <span className={styles.count}>{teams.length}</span></h3>
        {teams.length > 15 && <Field label="Buscar equipos">
          <div className={styles.searchControl}><Search aria-hidden="true" /><Input value={search} onChange={event => { setSearch(event.target.value); setVisibleCount(PAGE_SIZE); }} placeholder="Nombre o delegado" /></div>
        </Field>}
      </div>
      {filtered.length === 0 ? <p className={styles.noResults} role="status">No encontramos equipos con esa búsqueda.</p> : <>
        <Table aria-label="Tabla de equipos de la categoría">
          <TableHead><TableRow><TableHeaderCell>Equipo</TableHeaderCell><TableHeaderCell>Delegado</TableHeaderCell><TableHeaderCell>Estado</TableHeaderCell><TableHeaderCell><span className={styles.visuallyHidden}>Acciones</span></TableHeaderCell></TableRow></TableHead>
          <TableBody>{visible.map(team => {
            const withdrawn = team.estado === "retirado" || team.status === "retirado";
            return <TableRow key={team.id}>
              <TableHeaderCell scope="row" data-label="Equipo">{team.name}</TableHeaderCell>
              <TableCell data-label="Delegado">{team.delegate?.trim() || "Sin delegado"}</TableCell>
              <TableCell data-label="Estado"><Badge tone={withdrawn ? "warning" : "success"}>{withdrawn ? "Retirado" : "Activo"}</Badge></TableCell>
              <TableCell data-label="Acciones"><Button type="button" variant="ghost" size="sm" aria-label={`${withdrawn ? "Quitar" : "Quitar o dar de baja a"} ${team.name}`} onClick={() => onRemoveTeam(team)}><Trash2 aria-hidden="true" /> Quitar</Button></TableCell>
            </TableRow>;
          })}</TableBody>
        </Table>
        {filtered.length > visible.length && <div className={styles.showMore}><Button type="button" variant="secondary" onClick={() => setVisibleCount(count => count + PAGE_SIZE)}>Mostrar más ({filtered.length - visible.length} restantes)</Button></div>}
      </>}
    </section>
  );
}
