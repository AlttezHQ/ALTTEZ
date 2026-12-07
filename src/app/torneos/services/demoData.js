/**
 * @module demoData
 * @description Datos de ejemplo para el modo demo (ver shared/lib/demoMode.js).
 * Devuelve filas con la forma de las tablas `torneo_*`, para que pasen por los
 * mismos mappers que los datos reales.
 */

import { DEMO_ORGANIZATION_ID } from "../../../shared/lib/demoMode";

const TORNEO_ID = "demo-torneo-0001";
const CATEGORIA_ID = "demo-categoria-0001";
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const TEAMS = [
  { nombre: "Leones FC", color: "#C8A84B" },
  { nombre: "Atlético Norte", color: "#3F6D98" },
  { nombre: "Deportivo Sur", color: "#2F8F5B" },
  { nombre: "Real Centro", color: "#B84A4A" },
  { nombre: "Halcones", color: "#7A5CA8" },
  { nombre: "Tigres United", color: "#D9822B" },
];

// Marcadores de la primera mitad de las jornadas; el resto queda por jugar.
const PLAYED_SCORES = [[2, 1], [0, 0], [3, 1], [1, 2], [2, 2], [0, 1], [4, 0], [1, 1], [2, 0]];

/** Todos contra todos en 5 jornadas (metodo del circulo). */
function roundRobin(ids) {
  const rotating = ids.slice(1);
  const rounds = [];
  for (let r = 0; r < ids.length - 1; r++) {
    const circle = [ids[0], ...rotating];
    const pairs = [];
    for (let i = 0; i < ids.length / 2; i++) {
      pairs.push([circle[i], circle[ids.length - 1 - i]]);
    }
    rounds.push(pairs);
    rotating.unshift(rotating.pop());
  }
  return rounds;
}

/** @returns {Array<{torneo: object, equipos: object[], partidos: object[], sedes: object[], arbitros: object[], categorias: object[]}>} */
export function buildDemoRows(now = Date.now()) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const createdAt = new Date(now - 14 * DAY_MS).toISOString();
  const equipos = TEAMS.map((team, i) => ({
    id: `demo-equipo-${i + 1}`,
    torneo_id: TORNEO_ID,
    nombre: team.nombre,
    escudo: null,
    color: team.color,
    grupo: "A",
    entrenador: `Entrenador ${i + 1}`,
    delegado: `Delegado ${i + 1}`,
    jugadores: Array.from({ length: 11 }, (_, n) => ({
      id: `demo-jugador-${i + 1}-${n + 1}`,
      nombre: `Jugador ${n + 1} de ${team.nombre}`,
      dorsal: String(n + 1),
    })),
    created_at: createdAt,
  }));

  const sedes = [{ id: "demo-sede-1", torneo_id: TORNEO_ID, nombre: "Estadio Municipal", direccion: "Calle 1 # 2-3" }];
  const arbitros = [{ id: "demo-arbitro-1", torneo_id: TORNEO_ID, nombre: "Árbitro Demo", contacto: "arbitro@alttez.local" }];

  let played = 0;
  const partidos = roundRobin(equipos.map((e) => e.id)).flatMap((pairs, roundIndex) =>
    pairs.map(([local, visita], i) => {
      const score = PLAYED_SCORES[played];
      const isPlayed = score !== undefined;
      if (isPlayed) played += 1;
      const offsetDays = (roundIndex - 2) * 7;
      return {
        id: `demo-partido-${roundIndex + 1}-${i + 1}`,
        torneo_id: TORNEO_ID,
        categoria_id: CATEGORIA_ID,
        fase: "grupos",
        ronda: roundIndex + 1,
        grupo: "A",
        equipo_local_id: local,
        equipo_visita_id: visita,
        goles_local: isPlayed ? score[0] : null,
        goles_visita: isPlayed ? score[1] : null,
        estado: isPlayed ? "finalizado" : "programado",
        status: isPlayed ? "COMPLETED" : "SCHEDULED",
        fecha_hora: new Date(today.getTime() + offsetDays * DAY_MS + (10 + i * 2) * HOUR_MS).toISOString(),
        lugar: sedes[0].nombre,
        orden: roundIndex * 3 + i,
        sede_id: sedes[0].id,
        arbitro_id: arbitros[0].id,
        eventos: [],
        created_at: createdAt,
      };
    }),
  );

  return [
    {
      torneo: {
        id: TORNEO_ID,
        organizador_id: DEMO_ORGANIZATION_ID,
        nombre: "Copa Demo ALTTEZ",
        deporte: "Fútbol",
        temporada: String(new Date(now).getFullYear()),
        formato: "grupos_playoffs",
        estado: "activo",
        fecha_inicio: new Date(now - 14 * DAY_MS).toISOString().slice(0, 10),
        fecha_fin: new Date(now + 28 * DAY_MS).toISOString().slice(0, 10),
        sede_principal: sedes[0].nombre,
        organizador_nombre: "Liga Demo ALTTEZ",
        slug: "copa-demo-alttez",
        num_grupos: 1,
        publicado: false,
        descripcion: "Torneo de ejemplo del modo demo. Los cambios no se guardan.",
        patrocinadores: [],
        visibilidad: "publico",
        horarios: [],
        created_at: createdAt,
        updated_at: createdAt,
      },
      equipos,
      partidos,
      sedes,
      arbitros,
      categorias: [{ id: CATEGORIA_ID, torneo_id: TORNEO_ID, nombre: "Libre", teams: TEAMS.length, format: "grupos_playoffs", groups_count: 1, qualify_per_group: 4 }],
    },
  ];
}
