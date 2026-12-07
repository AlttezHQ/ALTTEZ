"use client";

import { useRef, useState } from "react";
import CategoryModal from "../modals/CategoryModal";
import TournamentBasicsStep from "../TournamentBasicsStep";
import { SPORTS } from "../state/constants";
import type { WizardData } from "../state/types";
import { useWizard } from "../WizardProvider";

export default function BasicsStep() {
  const { state, dispatch, update, requestInput } = useWizard();
  const { data } = state;
  const startRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  return (
    <>
      <TournamentBasicsStep
        value={data}
        errors={state.step1Errors}
        currentYear={new Date().getFullYear()}
        sports={SPORTS}
        startDateRef={startRef}
        endDateRef={endRef}
        onFieldChange={(key, value) => update(key as keyof WizardData, value)}
        onRequestVenueLocation={() => {
          requestInput({
            title: "Ubicación de la sede",
            fields: [{ id: "url", label: "Google Maps o dirección", value: data.sedeUbicacion, autoFocus: true }],
            onSubmit: values => update("sedeUbicacion", values.url),
          });
        }}
        onRequestAddCategories={() => setShowCategoryModal(true)}
        onRemoveCategory={categoryId => dispatch({
          type: "updateData",
          updater: previous => ({ ...previous, categorias: previous.categorias.filter(category => category.id !== categoryId) }),
        })}
        onSingleCategoryNameChange={name => dispatch({
          type: "updateData",
          updater: previous => {
            const categories = [...previous.categorias];
            if (categories.length === 0) categories.push({ id: Date.now(), nombre: name, teams: 0 });
            else categories[0] = { ...categories[0], nombre: name };
            return { ...previous, categorias: categories };
          },
        })}
        onMultipleCategoriesChange={active => {
          update("multiplesCategorias", active);
          if (!active && data.categorias.length > 1) {
            dispatch({ type: "updateData", updater: previous => ({ ...previous, categorias: [previous.categorias[0]] }) });
          }
        }}
        onAutoDraftChange={active => update("autoBorrador", active)}
        onToggleScheduleDay={index => update("horarios", data.horarios.map((schedule, position) => (position === index ? { ...schedule, activo: !schedule.activo } : schedule)))}
        onScheduleTimeChange={(day, field, nextValue) => update("horarios", data.horarios.map(schedule => (schedule.dia === day ? { ...schedule, [field]: nextValue } : schedule)))}
        onApplyFirstScheduleToAll={() => {
          const first = data.horarios.find(schedule => schedule.activo);
          if (first) update("horarios", data.horarios.map(schedule => ({ ...schedule, inicio: first.inicio, fin: first.fin })));
        }}
      />

      {showCategoryModal && (
        <CategoryModal
          existing={data.categorias}
          onClose={() => setShowCategoryModal(false)}
          onSave={categories => {
            dispatch({ type: "updateData", updater: previous => ({ ...previous, categorias: [...previous.categorias, ...categories] }) });
            setShowCategoryModal(false);
          }}
        />
      )}
    </>
  );
}
