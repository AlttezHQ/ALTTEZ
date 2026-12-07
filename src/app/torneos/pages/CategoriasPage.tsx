"use client";

import { useMemo, useState } from "react";
import { Search, Tag } from "lucide-react";
import PageContainer from "../components/page/PageContainer";
import PageHeader from "../components/page/PageHeader";
import CategoryCard from "../components/categories/CategoryCard";
import GlobalStateCard from "../components/categories/GlobalStateCard";
import CategoriesToolbar from "../components/categories/CategoriesToolbar";
import { Button, EmptyState } from "../ui";
import { useTorneosStore } from "../store/useTorneosStore";
import { selectCategoriesPageViewModel } from "../domain/categories/categorySelectors";
import { CATEGORY_STATES, type CategoryOperationalState } from "../domain/constants/categoryStates";
import type { CategoriesPageViewModel } from "../domain/categories/categoryTypes";
import { pluralize } from "../utils/textFormat";
import styles from "./CategoriasPage.module.css";

type SortMode = "priority" | "activity" | "name";

type CategoriasPageProps = {
  torneoId?: string | string[] | null;
  onGoTorneos?: () => void;
  onNavigate?: (mod: string) => void;
};

const SORT_OPTIONS: { id: SortMode; label: string }[] = [
  { id: "priority", label: "Prioridad" },
  { id: "activity", label: "Actividad" },
  { id: "name", label: "Nombre" },
];

export default function CategoriasPage({ torneoId, onGoTorneos, onNavigate }: CategoriasPageProps) {
  const torneoActivoId = Array.isArray(torneoId) ? torneoId[0] ?? null : torneoId ?? null;
  const allEquipos = useTorneosStore((state) => state.equipos);
  const allCategorias = useTorneosStore((state) => state.categorias);
  const allPartidos = useTorneosStore((state) => state.partidos);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<CategoryOperationalState | "all">("all");
  const [showFilters, setShowFilters] = useState(false);
  const [onlyAlerts, setOnlyAlerts] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("priority");

  const viewModel: CategoriesPageViewModel = useMemo(
    () =>
      selectCategoriesPageViewModel({
        torneoActivoId,
        categories: allCategorias,
        teams: allEquipos,
        matches: allPartidos,
        search,
        activeFilter,
        onlyAlerts,
        sortMode,
      }),
    [activeFilter, allCategorias, allEquipos, allPartidos, onlyAlerts, search, sortMode, torneoActivoId],
  );

  const pageDescription = [
    pluralize(viewModel.summary.totalCategories, "categoría", "categorías"),
    pluralize(viewModel.summary.totalTeams, "equipo", "equipos"),
    `${viewModel.summary.categoriesWithIncidents} con incidencias`,
  ].join(" · ");

  if (!torneoActivoId) {
    return (
      <PageContainer as="section" aria-labelledby="categories-title">
        <PageHeader titleId="categories-title" title="Categorías" />
        <EmptyState
          icon={<Tag />}
          title="Selecciona un torneo"
          description="Debes abrir un torneo para gestionar sus categorías."
          action={<Button onClick={onGoTorneos}>Ver mis torneos</Button>}
          headingLevel={2}
        />
      </PageContainer>
    );
  }

  if (viewModel.summary.totalCategories === 0) {
    return (
      <PageContainer as="section" aria-labelledby="categories-title">
        <PageHeader titleId="categories-title" title="Categorías" description={pageDescription} />
        <EmptyState
          icon={<Tag />}
          title="Sin categorías"
          description="Crea un torneo con categorías para verlas organizadas aquí."
          headingLevel={2}
        />
      </PageContainer>
    );
  }

  const activeCategories = viewModel.categories.filter((category) =>
    category.states.includes(CATEGORY_STATES.COMPETITION_ACTIVE),
  ).length;
  const categoriesRequiringAttention = viewModel.categories.filter((category) => category.alerts.length > 0).length;

  return (
    <PageContainer as="section" aria-labelledby="categories-title">
      <PageHeader
        titleId="categories-title"
        title="Categorías"
        description={pageDescription}
        actions={
          <CategoriesToolbar
            search={search}
            onSearchChange={setSearch}
            showFilters={showFilters}
            onToggleFilters={() => setShowFilters((open) => !open)}
            onCreateCategory={() => onNavigate?.("crear")}
          />
        }
      />

      {showFilters && (
        <div className={styles.filtersPanel} id="category-filters">
          <fieldset className={styles.filtersGroup}>
            <legend className={styles.filtersLabel}>Ordenar</legend>
            <div className={styles.filtersInline}>
              {SORT_OPTIONS.map((option) => (
                <Button
                  key={option.id}
                  type="button"
                  variant={sortMode === option.id ? "secondary" : "ghost"}
                  aria-pressed={sortMode === option.id}
                  onClick={() => setSortMode(option.id)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.filtersGroup}>
            <legend className={styles.filtersLabel}>Enfoque</legend>
            <div className={styles.filtersInline}>
              <Button
                type="button"
                variant={onlyAlerts ? "secondary" : "ghost"}
                aria-pressed={onlyAlerts}
                onClick={() => setOnlyAlerts((value) => !value)}
              >
                Solo alertas
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setOnlyAlerts(false);
                  setActiveFilter("all");
                  setSortMode("priority");
                }}
              >
                Limpiar
              </Button>
            </div>
          </fieldset>
        </div>
      )}

      <section className={styles.stateSummary} aria-label="Filtrar por estado">
        {viewModel.globalStates.map((state) => (
          <GlobalStateCard
            key={state.id}
            state={state}
            isSelected={activeFilter === state.id}
            onClick={() => setActiveFilter((current) => (current === state.id ? "all" : state.id))}
          />
        ))}
      </section>

      <div className={styles.resultsMeta} aria-live="polite">
        <span>{pluralize(viewModel.categories.length, "categoría visible", "categorías visibles")}</span>
        <span>{activeCategories} activas ahora</span>
        <span>{categoriesRequiringAttention} requieren atención</span>
      </div>

      {viewModel.categories.length > 0 ? (
        <ul className={styles.categoryList} aria-label="Categorías del torneo">
          {viewModel.categories.map((category) => (
            <li key={category.id}>
              <CategoryCard category={category} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<Search />}
          title="No encontramos categorías para este filtro"
          description="Ajusta la búsqueda o limpia los filtros para volver al panorama completo."
          headingLevel={2}
          className={styles.emptyFilterState}
        />
      )}
    </PageContainer>
  );
}
