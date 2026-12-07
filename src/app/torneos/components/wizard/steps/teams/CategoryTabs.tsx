"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button, Dialog, DialogFooter, Field, Input, Notice, Tabs, TabsList, TabsTrigger } from "../../../../ui";
import { CATEGORIAS_DEFAULT } from "../../state/constants";
import type { WizardCategory } from "../../state/types";
import { normalizeName } from "../../teamImport";
import { useWizard } from "../../WizardProvider";
import { useTorneosStore } from "../../../../store/useTorneosStore";
import { isStoredTeam, teamHasMatches } from "../../state/submit";
import styles from "./TeamsStep.module.css";

export default function CategoryTabs() {
  const { state, dispatch } = useWizard();
  const [categoryText, setCategoryText] = useState("");
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [removeError, setRemoveError] = useState("");
  const [error, setError] = useState("");
  const selected = state.data.categorias.find(category => category.id === state.catId);
  const teamCount = (id: WizardCategory["id"]) => state.teams[String(id)]?.length ?? 0;
  const availablePicks = useMemo(() => CATEGORIAS_DEFAULT.filter(name =>
    !state.data.categorias.some(category => normalizeName(category.nombre) === normalizeName(name)),
  ), [state.data.categorias]);

  const addCategories = () => {
    const names = categoryText.split(",").map(value => value.trim()).filter(Boolean);
    const known = new Set(state.data.categorias.map(category => normalizeName(category.nombre)));
    const additions = names.filter(name => {
      const key = normalizeName(name);
      if (!key || known.has(key)) return false;
      known.add(key);
      return true;
    }).slice(0, Math.max(0, 6 - state.data.categorias.length));
    if (!additions.length) {
      setError(state.data.categorias.length >= 6 ? "Puedes agregar hasta 6 categorías." : "Escribe una categoría nueva.");
      return;
    }
    const created: WizardCategory[] = additions.map(nombre => ({ id: Date.now() + Math.random(), nombre, teams: 0 }));
    dispatch({ type: "updateData", updater: data => ({ ...data, categorias: [...data.categorias, ...created] }) });
    created.forEach(category => dispatch({ type: "updateStructure", id: category.id, patch: { format: "liguilla", vueltas: 1, faseFinal: "final", status: "configured" } }));
    dispatch({ type: "setActiveCategory", catId: created[0].id });
    setCategoryText("");
    setError("");
    setCategoryFormOpen(false);
  };
  const renameCategory = () => {
    const name = categoryName.trim();
    if (!selected) return;
    if (!name) {
      setError("Escribe un nombre para la categoría.");
      return;
    }
    if (state.data.categorias.some(category => category.id !== selected.id && normalizeName(category.nombre) === normalizeName(name))) {
      setError("Ya existe una categoría con ese nombre.");
      return;
    }
    dispatch({ type: "updateData", updater: data => ({ ...data, categorias: data.categorias.map(category => category.id === selected.id ? { ...category, nombre: name } : category) }) });
    setRenameOpen(false);
    setError("");
  };

  const removeCategory = () => {
    if (!selected || state.data.categorias.length <= 1) return;
    const currentTeams = state.teams[String(selected.id)] ?? [];
    if (currentTeams.some(team => isStoredTeam(team) && teamHasMatches(useTorneosStore.getState(), team))) {
      setRemoveError("Esta categoría tiene equipos con partidos. No se puede quitar.");
      return;
    }
    const next = state.data.categorias.find(category => category.id !== selected.id);
    dispatch({ type: "updateData", updater: data => ({ ...data, categorias: data.categorias.filter(category => category.id !== selected.id) }) });
    dispatch({ type: "updateTeams", updater: teams => { const copy = { ...teams }; delete copy[String(selected.id)]; return copy; } });
    dispatch({ type: "updateStructures", updater: structures => { const copy = { ...structures }; delete copy[String(selected.id)]; return copy; } });
    if (next) dispatch({ type: "setActiveCategory", catId: next.id });
    setRemoveOpen(false);
    setRemoveError("");
  };

  return (
    <section className={styles.categorySection} aria-label="Categorías del torneo">
      <div className={styles.categoryHeader}>
        <Tabs value={String(state.catId)} onValueChange={value => {
          const category = state.data.categorias.find(item => String(item.id) === value);
          if (category) dispatch({ type: "setActiveCategory", catId: category.id });
        }}>
          <TabsList aria-label="Categorías">
            {state.data.categorias.map(category => (
              <TabsTrigger key={category.id} value={String(category.id)}>
                <span>{category.nombre}</span><span className={styles.tabCount}>{teamCount(category.id)}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className={styles.categoryActions}>
          <Button type="button" variant="ghost" disabled={state.data.categorias.length >= 6} aria-expanded={categoryFormOpen} aria-controls="category-add-panel" onClick={() => setCategoryFormOpen(open => !open)}>
            <Plus aria-hidden="true" /> Agregar categoría
          </Button>
          <Button type="button" variant="ghost" aria-label="Renombrar categoría" disabled={!selected} onClick={() => { setCategoryName(selected?.nombre ?? ""); setRenameOpen(true); setError(""); }}><Pencil aria-hidden="true" /></Button>
          <Button type="button" variant="ghost" aria-label="Quitar categoría" disabled={!selected || state.data.categorias.length <= 1} onClick={() => {
            if (selected && teamCount(selected.id) > 0) setRemoveOpen(true);
            else removeCategory();
          }}><Trash2 aria-hidden="true" /></Button>
        </div>
      </div>
      {categoryFormOpen && <div id="category-add-panel">
        <div className={styles.addCategory}>
          <Field id="new-category" label="Agregar categorías" hint="Puedes separar varias con comas." error={error}>
            <Input value={categoryText} onChange={event => { setCategoryText(event.target.value); setError(""); }} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); addCategories(); } }} placeholder="Ej.: Sub-11, Femenino" />
          </Field>
          <Button type="button" variant="secondary" onClick={addCategories} disabled={state.data.categorias.length >= 6}><Plus aria-hidden="true" /> Agregar</Button>
        </div>
        {availablePicks.length > 0 && <div className={styles.quickPicks} aria-label="Categorías sugeridas">
          {availablePicks.slice(0, 8).map(name => <Button key={name} type="button" variant="ghost" onClick={() => setCategoryText(current => current ? `${current.replace(/,\s*$/, "")}, ${name}` : name)}>{name}</Button>)}
        </div>}
      </div>}
      <Dialog open={renameOpen} onOpenChange={setRenameOpen} title="Renombrar categoría" description="El cambio se aplica a los equipos de esta categoría.">
        <Field label="Nombre de la categoría" error={error}><Input value={categoryName} onChange={event => { setCategoryName(event.target.value); setError(""); }} /></Field>
        <DialogFooter><Button type="button" variant="secondary" onClick={() => setRenameOpen(false)}>Cancelar</Button><Button type="button" onClick={renameCategory}>Guardar nombre</Button></DialogFooter>
      </Dialog>
      <Dialog open={removeOpen} onOpenChange={open => { setRemoveOpen(open); if (!open) setRemoveError(""); }} title="Quitar categoría" description={`Se quitará ${selected?.nombre ?? "esta categoría"} y sus equipos. Esta acción no se puede deshacer.`}>
        {removeError && <Notice tone="warning">{removeError}</Notice>}
        <DialogFooter><Button type="button" variant="secondary" onClick={() => setRemoveOpen(false)}>Conservar categoría</Button><Button type="button" variant="danger" onClick={removeCategory}>Quitar categoría</Button></DialogFooter>
      </Dialog>
    </section>
  );
}
