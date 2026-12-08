import { Filter, Plus, Search } from "lucide-react";
import { Button, Field, Input } from "../../ui";
import styles from "./CategoriesToolbar.module.css";

type CategoriesToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  showFilters: boolean;
  onToggleFilters: () => void;
  onCreateCategory: () => void;
};

export default function CategoriesToolbar({
  search,
  onSearchChange,
  showFilters,
  onToggleFilters,
  onCreateCategory,
}: CategoriesToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <Field label="Buscar categoría" className={styles.searchField}>
        <div className={styles.searchControl}>
          <Search aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar categoría..."
          />
        </div>
      </Field>

      <div className={styles.actions}>
        <Button
          type="button"
          variant="secondary"
          leadingIcon={<Filter />}
          aria-expanded={showFilters}
          aria-controls={showFilters ? "category-filters" : undefined}
          onClick={onToggleFilters}
        >
          Filtros
        </Button>
        <Button type="button" leadingIcon={<Plus />} onClick={onCreateCategory}>
          Nueva categoría
        </Button>
      </div>
    </div>
  );
}
