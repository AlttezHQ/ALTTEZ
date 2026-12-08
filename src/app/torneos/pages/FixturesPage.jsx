import { useMemo, useState } from "react";
import { BarChart2, List, Trophy } from "lucide-react";
import { useTorneosStore } from "../store/useTorneosStore";
import { generarFixture } from "../utils/fixturesEngine";
import { generateGroups, generateRoundRobinFixtures } from "../utils/competitionEngine";
import { LEGACY_MATCH_STATUS, MATCH_STATUS } from "../domain/fixtureState";
import { selectFixturesPageViewModel } from "../domain/fixtures/fixtureSelectors";
import ModuleEmptyState from "../components/shared/ModuleEmptyState";
import AlttezLoader from "../components/shared/AlttezLoader";
import { showToast } from "../../../shared/ui/Toast";
import FixturesHeader from "../components/fixtures/FixturesHeader";
import FixtureFiltersBar from "../components/fixtures/FixtureFiltersBar";
import FixtureDateGroup from "../components/fixtures/FixtureDateGroup";
import FixtureStatsRail from "../components/fixtures/FixtureStatsRail";
import SchedulingPanel from "../components/fixtures/SchedulingPanel";
import StandingsPanel from "../components/fixtures/StandingsPanel";
import GenerateFixtureModal from "../components/fixtures/GenerateFixtureModal";
import ResultModal from "../components/fixtures/ResultModal";
import MatchDetailsModal from "../components/fixtures/MatchDetailsModal";
import PageContainer from "../components/page/PageContainer";
import PageHeader from "../components/page/PageHeader";
import { Button, Dialog, DialogFooter } from "../ui";
import styles from "../components/fixtures/Fixtures.module.css";

const ESTADO_CFG = {
  programado: { label: "Programado", color: "var(--tz-success)", dot: "var(--tz-success)" },
  propuesto: { label: "Propuesto", color: "var(--tz-text-tertiary)", dot: "var(--tz-text-tertiary)" },
  aplazado: { label: "Aplazado", color: "var(--tz-warning)", dot: "var(--tz-warning)" },
  en_curso: { label: "En curso", color: "var(--tz-info)", dot: "var(--tz-info)" },
  finalizado: { label: "Finalizado", color: "var(--tz-success)", dot: "var(--tz-success)" },
  pendiente: { label: "Pendiente", color: "var(--tz-text-secondary)", dot: "var(--tz-text-secondary)" },
};

export default function FixturesPage({ torneoId, onGoTorneos }) {
  const torneoActivoId = torneoId;
  const allTorneos = useTorneosStore((state) => state.torneos);
  const allEquipos = useTorneosStore((state) => state.equipos);
  const allPartidos = useTorneosStore((state) => state.partidos);
  const allSedes = useTorneosStore((state) => state.sedes);
  const allArbitros = useTorneosStore((state) => state.arbitros);
  const allCategorias = useTorneosStore((state) => state.categorias);

  const setPartidos = useTorneosStore((state) => state.setPartidos);
  const registrarResultado = useTorneosStore((state) => state.registrarResultado);
  const registrarEventoCompeticion = useTorneosStore((state) => state.registrarEventoCompeticion);
  const autoSchedulePartidos = useTorneosStore((state) => state.autoSchedulePartidos);
  const agregarSede = useTorneosStore((state) => state.agregarSede);
  const eliminarSede = useTorneosStore((state) => state.eliminarSede);
  const agregarArbitro = useTorneosStore((state) => state.agregarArbitro);
  const eliminarArbitro = useTorneosStore((state) => state.eliminarArbitro);
  const actualizarTorneo = useTorneosStore((state) => state.actualizarTorneo);
  const actualizarCategoria = useTorneosStore((state) => state.actualizarCategoria);
  const actualizarEquiposBatch = useTorneosStore((state) => state.actualizarEquiposBatch);
  const getCompetitionConfig = useTorneosStore((state) => state.getCompetitionConfig);

  const [tab, setTab] = useState("fixture");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [modalPartido, setModalPartido] = useState(null);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [showGenModal, setShowGenModal] = useState(false);
  const [showReplaceConfirm, setShowReplaceConfirm] = useState(false);
  const [scheduleReport, setScheduleReport] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [newSede, setNewSede] = useState({ nombre: "" });
  const [newArbitro, setNewArbitro] = useState({ nombre: "" });
  const [schedRound, setSchedRound] = useState(1);
  const [schedFrom, setSchedFrom] = useState("");
  const [schedTo, setSchedTo] = useState("");
  const [expandedDates, setExpandedDates] = useState({});
  const [filterJornada, setFilterJornada] = useState("Todas las jornadas");
  const [filterQuery, setFilterQuery] = useState("");
  const [filterEstado, setFilterEstado] = useState("Todos los estados");

  const viewModel = useMemo(
    () =>
      selectFixturesPageViewModel({
        torneoActivoId,
        selectedCategory,
        allTorneos,
        allEquipos,
        allPartidos,
        allSedes,
        allArbitros,
        allCategorias,
        scheduleReport,
        filters: {
          expandedDates,
          filterJornada,
          filterQuery,
          filterEstado,
        },
        stateConfig: ESTADO_CFG,
        colors: {
          primary: "var(--tz-action)",
          border: "var(--tz-border-subtle)",
        },
      }),
    [
      allArbitros,
      allCategorias,
      allEquipos,
      allPartidos,
      allSedes,
      allTorneos,
      expandedDates,
      filterEstado,
      filterJornada,
      filterQuery,
      scheduleReport,
      selectedCategory,
      torneoActivoId,
    ],
  );

  if (!torneoActivoId) {
    return (
      <ModuleEmptyState
        icon={List}
        title="Selecciona un torneo"
        subtitle="Abre un torneo para ver y gestionar sus fixtures."
        ctaLabel="Ver torneos"
        onCta={onGoTorneos}
      />
    );
  }

  const {
    categoryMatches,
    categoryTeams,
    activeCategory,
    activeCategoryConfig,
    tournament,
    venues,
    referees,
  } = viewModel.raw;

  const cfg = tournament?.schedulingConfig ?? {
    diasDisponibles: [6, 0],
    horaInicio: "10:00",
    horaFin: "22:00",
  };

  const handleConfirmGenerar = async (fechaInicio, fechaFin, fixtureOptions = {}) => {
    if (!fechaFin) {
      showToast("Debes especificar la fecha de fin", "error");
      return;
    }
    if (fechaInicio && fechaFin && fechaFin < fechaInicio) {
      showToast("La fecha de fin no puede ser anterior al inicio", "error");
      return;
    }

    setShowGenModal(false);
    setIsGenerating(true);

    try {
      await actualizarTorneo(torneoActivoId, { fechaInicio, fechaFin });

      const baseCatConfig =
        activeCategoryConfig ?? tournament?.categorias?.find((item) => item.nombre === activeCategory);
      const catConfig = baseCatConfig ? { ...baseCatConfig, ...fixtureOptions } : null;

      if (baseCatConfig?.id && Object.keys(fixtureOptions).length > 0) {
        await actualizarCategoria(baseCatConfig.id, fixtureOptions);
      }

      const tempTorneo = { ...tournament, fechaInicio, fechaFin };
      if (catConfig) {
        tempTorneo.formato = catConfig.format;
        tempTorneo.fases = catConfig.fases;
        tempTorneo.vueltas = catConfig.groupLegs ?? catConfig.vueltas;
      }

      const others = allPartidos.filter((match) => {
        if (match.torneoId !== torneoActivoId) return false;
        if (catConfig?.id) return match.categoriaId !== catConfig.id;
        return (match.grupo || "General") !== activeCategory;
      });

      if (catConfig?.format === "grupos_playoffs") {
        const config = {
          ...(getCompetitionConfig(catConfig.id) ?? {}),
          torneoId: torneoActivoId,
          categoriaId: catConfig.id,
        };

        const groupsMap = generateGroups(categoryTeams, config);
        if (groupsMap.length === 0) {
          showToast("No se pudo generar grupos con la configuracion actual", "error");
          return;
        }

        const updatedTeams = [];
        groupsMap.forEach(({ label: group, teams }) => {
          teams.forEach((team) => {
            updatedTeams.push({ ...team, grupo: group });
          });
        });
        await actualizarEquiposBatch(torneoActivoId, updatedTeams);

        const newMatches = generateRoundRobinFixtures(groupsMap, config);
        const mappedMatches = newMatches.map((match) => ({
          ...match,
          torneoId: torneoActivoId,
          categoriaId: catConfig.id,
        }));

        await setPartidos(torneoActivoId, [...others, ...mappedMatches]);
        await registrarEventoCompeticion({
          tournamentId: torneoActivoId,
          eventType: "competition.fixture_generated",
          payload: {
            categoryId: catConfig.id,
            categoryName: activeCategory,
            format: catConfig.format,
            groupCount: groupsMap.length,
            groupLegs: config.groupLegs ?? 1,
            assignmentMethod: config.assignmentMethod ?? "auto_serpentina",
            qualifyPerGroup: config.qualifyPerGroup ?? 2,
            allowBestThirds: Boolean(config.allowBestThirds),
            bestThirdsCount: config.bestThirdsCount ?? 0,
            matchCount: mappedMatches.length,
            groups: groupsMap.map((group) => ({
              label: group.label,
              teamIds: group.teams.map((team) => team.id),
            })),
          },
        });
        showToast(`Grupos y fixture de ${activeCategory} generados con éxito`, "success");
      } else {
        const generatedMatches = generarFixture(tempTorneo, categoryTeams);
        const mappedMatches = generatedMatches.map((match) => ({
          ...match,
          torneoId: torneoActivoId,
          categoriaId: catConfig?.id ?? match.categoriaId ?? null,
          grupo: activeCategory,
          status: match.status ?? MATCH_STATUS.DRAFT,
        }));

        await setPartidos(torneoActivoId, [...others, ...mappedMatches]);
        await registrarEventoCompeticion({
          tournamentId: torneoActivoId,
          eventType: "competition.fixture_generated",
          payload: {
            categoryId: catConfig?.id ?? null,
            categoryName: activeCategory,
            format: catConfig?.format ?? tempTorneo.formato ?? "legacy",
            matchCount: mappedMatches.length,
          },
        });
        showToast("Fixture generado con éxito", "success");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerar = () => {
    if (categoryTeams.length < 2) {
      showToast("Necesitas al menos 2 equipos en esta categoría", "error");
      return;
    }

    const hasCompleted = categoryMatches.some(
      (match) =>
        match.estado === "finalizado" || match.status === MATCH_STATUS.COMPLETED,
    );
    if (hasCompleted) {
      showToast(
        "No se puede regenerar esta categoría porque ya tiene partidos finalizados. Contacta a soporte.",
        "error",
      );
      return;
    }

    if (categoryMatches.length > 0) {
      setShowReplaceConfirm(true);
      return;
    }

    setShowGenModal(true);
  };

  const handleSchedRound = async () => {
    if (!schedFrom) {
      showToast("Define la fecha de inicio", "error");
      return;
    }

    const roundMatches = categoryMatches.filter(
      (match) => match.ronda === Number(schedRound),
    );
    if (!roundMatches.length) {
      showToast("No hay partidos en esta fecha", "error");
      return;
    }

    const diasOk = cfg.diasDisponibles ?? [6, 0];
    const horaInicio = cfg.horaInicio || "10:00";
    const intervaloMin = 90;
    let currentDate = new Date(`${schedFrom}T${horaInicio}`);

    const scheduled = roundMatches.map((match, index) => {
      while (!diasOk.includes(currentDate.getDay())) {
        currentDate.setDate(currentDate.getDate() + 1);
        currentDate.setHours(...horaInicio.split(":").map(Number), 0);
      }

      const tzOffset = currentDate.getTimezoneOffset() * 60000;
      const localISOTime = new Date(currentDate.getTime() - tzOffset)
        .toISOString()
        .slice(0, -1);

      const fechaHora = localISOTime;
      const sedeId = venues.length ? venues[index % venues.length].id : null;
      const arbitroId = referees.length ? referees[index % referees.length].id : null;

      currentDate = new Date(currentDate.getTime() + intervaloMin * 60000);

      return {
        ...match,
        fechaHora,
        sedeId,
        arbitroId,
        estado: LEGACY_MATCH_STATUS.SCHEDULED,
        status: MATCH_STATUS.SCHEDULED,
      };
    });

    const others = allPartidos.filter((match) => {
      if (match.torneoId !== torneoActivoId) return false;
      const sameCategory = activeCategoryConfig?.id
        ? match.categoriaId === activeCategoryConfig.id
        : (match.grupo || "General") === activeCategory;
      return !(sameCategory && match.ronda === Number(schedRound));
    });

    await setPartidos(torneoActivoId, [...others, ...scheduled]);
    await registrarEventoCompeticion({
      tournamentId: torneoActivoId,
      eventType: "competition.fixture_round_scheduled",
      payload: {
        categoryId: activeCategoryConfig?.id ?? null,
        categoryName: activeCategory,
        roundNumber: Number(schedRound),
        matchCount: scheduled.length,
        fromDate: schedFrom,
        toDate: schedTo || null,
        matchIds: scheduled.map((match) => match.id),
      },
    });

    showToast(`Fecha ${schedRound}: ${scheduled.length} partidos programados`, "success");
  };

  const handleGlobalSchedule = async () => {
    if (!allPartidos.some((match) => match.torneoId === torneoActivoId)) {
      showToast("Primero genera fixtures para una o mas categorias", "error");
      return;
    }
    if (!venues.length) {
      showToast("Agrega al menos una cancha o sede para programar el torneo", "error");
      return;
    }

    const report = await autoSchedulePartidos(torneoActivoId);
    setScheduleReport(report ?? null);
    showToast(
      `Programacion global lista: ${report?.scheduled || 0} de ${report?.total || 0} partidos asignados`,
      report?.scheduled ? "success" : "error",
    );
  };

  const selectedMatchDetails = selectedMatch
    ? {
        match: selectedMatch,
        local: allEquipos.find((team) => team.id === selectedMatch.equipoLocalId)?.nombre ?? "TBD",
        visita: allEquipos.find((team) => team.id === selectedMatch.equipoVisitaId)?.nombre ?? "TBD",
        venue: venues.find((venue) => venue.id === selectedMatch.sedeId)?.nombre ?? "",
        referee: referees.find((referee) => referee.id === selectedMatch.arbitroId)?.nombre ?? "",
        hour: selectedMatch.fechaHora
          ? new Date(selectedMatch.fechaHora).toLocaleTimeString("es-CO", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "",
        state: ESTADO_CFG[selectedMatch.estado] ?? ESTADO_CFG.pendiente,
      }
    : null;

  return (
    <PageContainer as="section" aria-labelledby="fixtures-title">
      <PageHeader titleId="fixtures-title" title="Gestión de Torneo" eyebrow="Partidos" />
      <FixturesHeader
        categories={viewModel.categories}
        activeCategory={viewModel.activeCategory}
        activeTab={tab}
        onCategoryChange={setSelectedCategory}
        onTabChange={setTab}
      />

      <div className={styles.columns}>
        <section className={styles.mainColumn} aria-label="Contenido de partidos">
          {tab === "fixture" && (
            viewModel.fixtureTab.isEmpty ? (
              <section className={styles.panel}>
                <Trophy aria-hidden="true" size={32} />
                <h2>Sin fixture en {activeCategory}</h2>
                <p>Genera los partidos base para esta categoría.</p>
                <Button onClick={handleGenerar}>Generar fixture</Button>
              </section>
            ) : (
              <>
                <FixtureFiltersBar
                  filters={viewModel.fixtureTab.filters}
                  onRoundChange={setFilterJornada}
                  onQueryChange={setFilterQuery}
                  onStateChange={setFilterEstado}
                  onRegenerate={handleGenerar}
                />
                <div className={styles.list}>
                  {viewModel.fixtureTab.groups.length === 0 ? (
                    <p className={styles.empty}>No hay partidos que coincidan con esos filtros.</p>
                  ) : (
                    viewModel.fixtureTab.groups.map((group) => (
                      <FixtureDateGroup
                        key={group.key}
                        group={group}
                        onToggle={(key) =>
                          setExpandedDates((current) => ({
                            ...current,
                            [key]: !(current[key] ?? false),
                          }))
                        }
                        onOpenMatch={setModalPartido}
                      />
                    ))
                  )}
                </div>
              </>
            )
          )}

          {tab === "programacion" && (
            <SchedulingPanel
              scheduling={viewModel.schedulingTab}
              venueDraft={newSede.nombre}
              refereeDraft={newArbitro.nombre}
              schedRound={schedRound}
              schedFrom={schedFrom}
              schedTo={schedTo}
              selectedMatch={
                selectedMatchDetails
                  ? {
                      localName: selectedMatchDetails.local,
                      visitaName: selectedMatchDetails.visita,
                      hourLabel: selectedMatchDetails.hour,
                      venueLabel: selectedMatchDetails.venue,
                      refereeLabel: selectedMatchDetails.referee,
                      state: selectedMatchDetails.state,
                    }
                  : null
              }
              onVenueDraftChange={(value) => setNewSede({ nombre: value })}
              onRefereeDraftChange={(value) => setNewArbitro({ nombre: value })}
              onRoundChange={setSchedRound}
              onFromChange={setSchedFrom}
              onToChange={setSchedTo}
              onOpenMatch={setSelectedMatch}
              onCloseMatch={() => setSelectedMatch(null)}
              onAddVenue={() => {
                if (newSede.nombre) {
                  agregarSede(torneoActivoId, newSede);
                  setNewSede({ nombre: "" });
                }
              }}
              onRemoveVenue={eliminarSede}
              onAddReferee={() => {
                if (newArbitro.nombre) {
                  agregarArbitro(torneoActivoId, newArbitro);
                  setNewArbitro({ nombre: "" });
                }
              }}
              onRemoveReferee={eliminarArbitro}
              onScheduleRound={handleSchedRound}
              onScheduleGlobal={handleGlobalSchedule}
            />
          )}
          {tab === "tabla" && <StandingsPanel rows={viewModel.standingsTab.rows} />}
        </section>

        {tab !== "programacion" && (
          <aside className={styles.sideColumn} aria-label="Resumen y tabla rápida">
            {tab === "fixture" && (
              <FixtureStatsRail
                stats={viewModel.fixtureTab.stats}
                upcomingMatches={viewModel.fixtureTab.upcomingMatches}
                onGoScheduling={() => setTab("programacion")}
              />
            )}
            <section className={styles.panel} aria-labelledby="quick-standings-title">
              <h2 className={styles.sectionHeading} id="quick-standings-title">
                <BarChart2 aria-hidden="true" size={18} />
                Tabla rápida
              </h2>
              {viewModel.standingsTab.rows.slice(0, 4).map((row, index) => (
                <div className={styles.standingRow} key={row.equipoId}>
                  <div className={styles.standingTeam}>
                    <strong title={row.nombre}>{index + 1}. {row.nombre}</strong>
                    <span className={styles.standingMeta}>PJ {row.pj} · DG {row.dg > 0 ? `+${row.dg}` : row.dg}</span>
                  </div>
                  <strong className={styles.result}>{row.pts}</strong>
                </div>
              ))}
              <Button
                variant="secondary"
                className={styles.actionButton}
                onClick={() => setTab("tabla")}
              >
                Ver tabla completa
              </Button>
            </section>
          </aside>
        )}
      </div>

      {modalPartido && (
        <ResultModal
          partido={modalPartido}
          equipos={allEquipos}
          onSave={async (gl, gv, eventos) => {
            await registrarResultado(modalPartido.id, gl, gv, eventos);
            setModalPartido(null);
          }}
          onClose={() => setModalPartido(null)}
        />
      )}
      {showGenModal && (
        <GenerateFixtureModal
          torneo={tournament}
          category={activeCategory}
          categoryConfig={activeCategoryConfig}
          equipos={categoryTeams}
          existingMatches={categoryMatches.length}
          onConfirm={handleConfirmGenerar}
          onClose={() => setShowGenModal(false)}
        />
      )}
      {showReplaceConfirm && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setShowReplaceConfirm(false);
          }}
          title="Regenerar fixture"
          description={`Se reemplazarán ${categoryMatches.length} partidos existentes de ${activeCategory}. Esta acción solo está permitida porque no hay partidos finalizados.`}
        >
          <DialogFooter className={styles.dialogFooter}>
            <Button variant="secondary" onClick={() => setShowReplaceConfirm(false)}>Cancelar</Button>
            <Button
              onClick={() => {
                setShowReplaceConfirm(false);
                setShowGenModal(true);
              }}
            >
              Continuar
            </Button>
          </DialogFooter>
        </Dialog>
      )}
      {selectedMatchDetails && (
        <MatchDetailsModal
          match={selectedMatchDetails.match}
          local={selectedMatchDetails.local}
          visita={selectedMatchDetails.visita}
          venue={selectedMatchDetails.venue}
          referee={selectedMatchDetails.referee}
          hour={selectedMatchDetails.hour}
          state={selectedMatchDetails.state}
          onClose={() => setSelectedMatch(null)}
        />
      )}
      {isGenerating && <AlttezLoader fullScreen text="Generando Fixture..." />}
    </PageContainer>
  );
}
