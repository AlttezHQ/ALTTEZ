import { Download, Filter, Plus, Search, Trophy } from "lucide-react";
import { Button, Field, Input, NativeSelect } from "../../ui";
import styles from "./TeamsToolbar.module.css";

type TeamsToolbarProps = {
  tournamentName: string;
  search: string;
  statusFilter: string;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onCreate: () => void;
  onImport: () => void;
};

export default function TeamsToolbar({ tournamentName, search, statusFilter, onSearchChange, onStatusFilterChange, onCreate, onImport }: TeamsToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.tournament}>
        <Trophy aria-hidden="true" />
        <div><span className={styles.kicker}>Torneo actual</span><strong title={tournamentName}>{tournamentName}</strong></div>
      </div>
      <Field label="Buscar equipo" className={styles.visuallyHidden}>
        <div className={styles.searchControl}><Search aria-hidden="true" /><Input value={search} placeholder="Buscar equipo..." onChange={(event) => onSearchChange(event.target.value)} /></div>
      </Field>
      <Field label="Filtrar por estado" className={styles.visuallyHidden}>
        <div className={styles.filterControl}><Filter aria-hidden="true" /><NativeSelect value={statusFilter} onChange={(event) => onStatusFilterChange(event.target.value)}>
          <option value="todos">Todos los estados</option><option value="active">Activos</option><option value="pending">Pendientes</option><option value="incomplete">Incompletos</option>
        </NativeSelect></div>
      </Field>
      <div className={styles.actions}>
        <Button leadingIcon={<Plus />} onClick={onCreate}>Nuevo</Button>
        <Button variant="secondary" leadingIcon={<Download />} onClick={onImport}>Importar</Button>
      </div>
    </div>
  );
}
