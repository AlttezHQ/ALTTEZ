"use client";

import { AlertCircle, Check, ChevronLeft, ChevronRight, LayoutGrid, MoreHorizontal, Sparkles, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { recommendStructure } from "../../../utils/tournamentAlgorithms";
import layouts from "../WizardLayouts.module.css";
import PreviewPanel from "./format/PreviewPanel";
import GroupsPlusFinalConfig from "./format/GroupsPlusFinalConfig";
import RowInp from "./format/RowInp";
import { PALETTE } from "../../../../../shared/tokens/palette";
import { useWizard } from "../WizardProvider";
import { ANIM_VARIANTS, BG, BORDER, CARD, CU, CU_DIM, HINT, MUTED, TEXT } from "../parts/wizardStyle";
import SummaryBar from "../parts/SummaryBar";
import { FASE_OPTIONS } from "../parts/faseOptions";
import type { CategoryStructure } from "../state/types";

export default function FormatStep() {
  const { state, estimate, applyRecommendedToAll, dispatch, setToast } = useWizard();
  const { data, teams, structures, catId } = state;
  const category = data.categorias.find(item => item.id === catId);
  const totalLoaded = Object.values(teams).reduce((total, list) => total + list.length, 0);
  const count = teams[String(catId)]?.length ?? 0;
  const structure = structures[String(catId)] ?? ({ format: "grupos_playoffs" } as CategoryStructure);

  const patch = (value: Partial<CategoryStructure>) => dispatch({ type: "updateStructure", id: catId, patch: value });

  return (
    <motion.div key="step3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <SummaryBar data={data} totalLoaded={totalLoaded} estimate={estimate} />
      <div className={`${layouts.panes3} ${layouts.panes3Side340}`}>
        {/* SIDEBAR - CATEGORIAS */}
        <motion.div
          variants={ANIM_VARIANTS.container}
          initial="hidden"
          animate="visible"
          style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, overflow: "hidden", padding: "16px 0" }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ padding: "0 16px 8px", fontSize: 11, fontWeight: 700, color: HINT, letterSpacing: "0.05em" }}>CATEGORÍAS</div>
            {data.categorias.map(item => {
              const itemCount = teams[String(item.id)]?.length || 0;
              const active = catId === item.id;
              const struct = structures[String(item.id)] || {};
              let stateColor = HINT;
              let stateBg = BG;
              let stateText = "Pendiente";
              if (itemCount < 2) {
                stateColor = PALETTE.danger;
                stateBg = "rgba(239,68,68,0.10)";
                stateText = "Sin equipos";
              } else if (struct.status === "configured") {
                stateColor = PALETTE.success;
                stateBg = "rgba(34,197,94,0.10)";
                stateText = "Lista";
              } else if (active) {
                stateColor = "#D89A2B";
                stateBg = "rgba(245,190,5,0.10)";
                stateText = "Configurando";
              }
              return (
                <motion.div
                  key={item.id}
                  variants={ANIM_VARIANTS.item}
                  whileHover={{ x: 4, backgroundColor: active ? BG : "rgba(255,255,255,0.03)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => dispatch({ type: "setActiveCategory", catId: item.id })}
                  style={{
                    margin: "0 12px",
                    padding: "10px 14px",
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    cursor: "pointer",
                    background: active ? BG : "transparent",
                    border: `1px solid ${active ? CU : BORDER}`,
                    boxShadow: active ? "0 4px 12px rgba(181, 143, 76, 0.08)" : "none",
                    transition: "all 0.2s"
                  }}
                >
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: active ? CU : BG, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <LayoutGrid size={14} color={active ? "#FFF" : HINT} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.nombre}</div>
                    <div style={{ fontSize: 9, color: HINT, fontWeight: 600 }}>{itemCount} EQUIPOS</div>
                  </div>
                  <div style={{ fontSize: 8, fontWeight: 700, padding: "3px 6px", borderRadius: 6, background: stateBg, color: stateColor, border: `1px solid ${stateColor}20`, flexShrink: 0 }}>
                    {stateText.toUpperCase()}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* CENTER - CONFIGURACION */}
        {!category ? <div /> : count < 2 ? (
          <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 40, textAlign: "center" }}>
            <AlertCircle size={40} color={PALETTE.danger} style={{ margin: "0 auto 16px" }} />
            <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700 }}>Categoría sin equipos suficientes</h3>
            <p style={{ margin: 0, fontSize: 14, color: MUTED }}>Esta categoría tiene {count} equipo(s). Se requieren al menos 2 equipos para configurar un formato de competencia.</p>
          </div>
        ) : (
          <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 32, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={() => {
                      const index = data.categorias.findIndex(item => item.id === catId);
                      if (index > 0) dispatch({ type: "setActiveCategory", catId: data.categorias[index - 1].id });
                    }}
                    disabled={data.categorias.findIndex(item => item.id === catId) === 0}
                    style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${BORDER}`, background: BG, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", opacity: data.categorias.findIndex(item => item.id === catId) === 0 ? 0.3 : 1 }}
                  >
                    <ChevronLeft size={16} color={TEXT} />
                  </button>
                  <button
                    onClick={() => {
                      const index = data.categorias.findIndex(item => item.id === catId);
                      if (index < data.categorias.length - 1) dispatch({ type: "setActiveCategory", catId: data.categorias[index + 1].id });
                    }}
                    disabled={data.categorias.findIndex(item => item.id === catId) === data.categorias.length - 1}
                    style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${BORDER}`, background: BG, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", opacity: data.categorias.findIndex(item => item.id === catId) === data.categorias.length - 1 ? 0.3 : 1 }}
                  >
                    <ChevronRight size={16} color={TEXT} />
                  </button>
                </div>
                <div style={{ position: "relative" }}>
                  <select
                    value={catId}
                    onChange={event => dispatch({ type: "setActiveCategory", catId: parseInt(event.target.value) })}
                    style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer", width: "100%" }}
                  >
                    {data.categorias.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}
                  </select>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", background: BG, border: `1px solid ${BORDER}`, borderRadius: 10, cursor: "pointer" }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: TEXT }}>Configurando: <span style={{ color: CU }}>{category.nombre}</span></span>
                    <MoreHorizontal size={14} color={MUTED} />
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={applyRecommendedToAll} style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(59, 130, 246, 0.1)", border: `1px solid ${"rgba(59, 130, 246, 0.2)"}`, color: "#3B82F6", padding: "8px 16px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }} onMouseEnter={event => event.currentTarget.style.background = "#E1EFFF"} onMouseLeave={event => event.currentTarget.style.background = "#EEF6FF"}>
                  <Sparkles size={14} /> Autoconfigurar categorías
                </button>
                <button onClick={() => {
                  patch({ ...recommendStructure(count), status: "configured" });
                  setToast(`Configuración recomendada aplicada a ${category.nombre}`);
                }} style={{ display: "flex", alignItems: "center", gap: 8, background: PALETTE.amberDim, border: `1px solid ${PALETTE.amberBorder}`, color: PALETTE.amber, padding: "8px 16px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }} onMouseEnter={event => event.currentTarget.style.background = PALETTE.amberBorder} onMouseLeave={event => event.currentTarget.style.background = PALETTE.amberDim}>
                  <Zap size={14} /> Usar recomendación
                </button>
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <h4 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700 }}>1. Formato de competencia</h4>
              <motion.div
                variants={ANIM_VARIANTS.container}
                initial="hidden"
                animate="visible"
                style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}
              >
                {FASE_OPTIONS.filter(option => option.id !== "liga_playoffs").map(option => {
                  const selected = structure.format === option.id;
                  const Icon = option.icon;
                  return (
                    <motion.div
                      key={option.id}
                      variants={ANIM_VARIANTS.item}
                      whileHover={{ scale: 1.02, y: -4, boxShadow: "0 12px 30px rgba(181, 143, 76, 0.15)", borderColor: PALETTE.bronceBorder, transition: { type: "spring", stiffness: 400, damping: 10 } }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => patch({ format: option.id, status: "configured" })}
                      style={{
                        padding: "20px",
                        borderRadius: 16,
                        border: `1.5px solid ${selected ? CU : BORDER}`,
                        background: selected ? BG : CARD,
                        cursor: "pointer",
                        transition: "all 0.2s",
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        position: "relative",
                        overflow: "hidden",
                        boxShadow: selected ? "0 8px 20px rgba(181, 143, 76, 0.12)" : "none"
                      }}
                    >
                      {selected && <div style={{ position: "absolute", top: 0, right: 0, width: 28, height: 28, background: CU, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "0 0 0 12px" }}><Check size={14} color="#FFF" /></div>}
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: selected ? CU_DIM : BG, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Icon size={18} color={selected ? CU : MUTED} />
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: selected ? TEXT : MUTED, marginBottom: 4 }}>{option.label}</div>
                        <div style={{ fontSize: 10, color: HINT, lineHeight: 1.4 }}>{option.desc}</div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>

            {structure.format === "todos_contra_todos" && (
              <div style={{ marginBottom: 24 }}>
                <h4 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700 }}>2. Configuración de liga</h4>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
                  <RowInp label="Número de vueltas" type="select" value={structure.groupLegs || 1} onChange={value => patch({ groupLegs: parseInt(String(value)) || 1, status: "configured" })} options={[{ v: 1, l: "Una vuelta" }, { v: 2, l: "Ida y vuelta" }]} />
                </div>
              </div>
            )}

            {structure.format === "eliminacion" && (
              <div style={{ marginBottom: 24 }}>
                <h4 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700 }}>2. Eliminatoria</h4>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <RowInp label="Partidos de eliminatoria" type="select" value={structure.playoffLegs || 1} onChange={value => patch({ playoffLegs: parseInt(String(value)) || 1, status: "configured" })} options={[{ v: 1, l: "Partido único" }, { v: 2, l: "Ida y vuelta" }]} />
                  <RowInp label="Gran final" type="select" value={structure.finalLegs || 1} onChange={value => patch({ finalLegs: parseInt(String(value)) || 1, status: "configured" })} options={[{ v: 1, l: "Partido único" }, { v: 2, l: "Ida y vuelta" }]} />
                </div>
              </div>
            )}

            {/* ── GRUPOS + FASE FINAL: Panel expandido ────────────── */}
            {structure.format === "grupos_playoffs" && (
              <GroupsPlusFinalConfig
                s={structure}
                tCount={count}
                math={estimate.categories.find(item => item.id === catId)?.math}
                onUpdate={value => patch({ ...value, status: "configured" })}
              />
            )}
          </div>
        )}

        {/* RIGHT - PREVIEW AUTOMATICA */}
        <PreviewPanel categoryId={catId} teamCount={count} estimate={estimate} />
      </div>
    </motion.div>
  );
}