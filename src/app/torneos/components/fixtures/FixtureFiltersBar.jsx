import { RefreshCw } from "lucide-react";
import { Button, Field, Input, NativeSelect } from "../../ui";
import styles from "./Fixtures.module.css";

export default function FixtureFiltersBar({
  filters,
  onRoundChange,
  onQueryChange,
  onStateChange,
  onRegenerate,
}) {
  return (
    <div className={styles.toolbar}>
      <Field label="Jornada / fecha" className={styles.filterField}>
        <NativeSelect
          value={filters.selectedRound}
          onChange={(event) => onRoundChange(event.target.value)}
        >
          <option value="Todas las jornadas">Todas las jornadas</option>
          {filters.roundOptions.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Buscar equipo" className={styles.filterField}>
        <Input
          type="search"
          placeholder="Buscar equipo"
          value={filters.searchQuery}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </Field>
      <Field label="Estado" className={styles.filterField}>
        <NativeSelect
          value={filters.selectedState}
          onChange={(event) => onStateChange(event.target.value)}
        >
          <option value="Todos los estados">Todos los estados</option>
          <option value="programado">Programado</option>
          <option value="pendiente">Pendiente</option>
          <option value="finalizado">Finalizado</option>
        </NativeSelect>
      </Field>
      <Button
        variant="secondary"
        className={styles.actionButton}
        leadingIcon={<RefreshCw aria-hidden="true" size={16} />}
        onClick={onRegenerate}
      >
        Regenerar
      </Button>
    </div>
  );
}
