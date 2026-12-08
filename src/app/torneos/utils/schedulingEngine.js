/**
 * Pure auto-scheduling engine — no store imports.
 * autoSchedule({ partidos, equipos, sedes, arbitros, torneo })
 * → [{ id, fechaHora, sedeId, lugar, arbitroId }]
 */

import { dateRangeError, matchDurationError, timeRangeError } from "./scheduleValidation";
import { toDateOnly } from "./dateOnly";
import { slotMinutes, windowForWeekday } from "./scheduleWindows";

const DAY_MS = 86_400_000;

function parseTime(timeStr, baseDate) {
  const [h, m] = timeStr.split(":").map(Number);
  const d = new Date(baseDate);
  d.setHours(h, m, 0, 0);
  return d;
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60_000);
}

function daysBetween(a, b) {
  return Math.abs(Math.round((new Date(a) - new Date(b)) / DAY_MS));
}

function dateKey(date) {
  return new Date(date).toISOString().slice(0, 10);
}

export function autoSchedule({ partidos, sedes, arbitros, torneo }) {
  const cfg = torneo.schedulingConfig ?? {
    diasDisponibles: [6, 0],
    horaInicio: "10:00",
    horaFin: "22:00",
    duracionMin: 90,
    descansoDias: 2,
    maxPartidosDia: 3,
  };

  const configError =
    matchDurationError(cfg.duracionMin) ??
    timeRangeError(cfg.horaInicio, cfg.horaFin) ??
    (cfg.horariosPorDia ?? []).map(day => timeRangeError(day.inicio, day.fin)).find(Boolean) ??
    null;
  if (configError) throw new Error(configError);

  const dateError = dateRangeError(torneo.fechaInicio, torneo.fechaFin);
  if (dateError) throw new Error(dateError);

  const startDate = torneo.fechaInicio
    ? new Date(toDateOnly(torneo.fechaInicio) + "T00:00:00")
    : new Date();

  const endDate = torneo.fechaFin
    ? new Date(toDateOnly(torneo.fechaFin) + "T23:59:59")
    : new Date(startDate.getTime() + 365 * DAY_MS);

  // Build all valid dates (up to endDate)
  const validDates = [];
  const limitDays = Math.min(365, Math.ceil((endDate - startDate) / DAY_MS) + 1);
  
  for (let i = 0; i < limitDays; i++) {
    const d = new Date(startDate.getTime() + i * DAY_MS);
    if (d > endDate) break;
    const window = windowForWeekday(cfg, d.getDay());
    if (window) validDates.push({ date: d, window });
  }

  // Build slots per date: [{ dateStr, time: Date }]
  const slots = [];
  const step = slotMinutes(cfg.duracionMin, cfg.margenMin);
  for (const { date, window } of validDates) {
    const end = parseTime(window.fin, date);
    let cur = parseTime(window.inicio, date);
    while (addMinutes(cur, cfg.duracionMin) <= end) {
      slots.push({ dateStr: dateKey(date), time: new Date(cur) });
      cur = addMinutes(cur, step);
    }
  }

  // Sort partidos: ronda ASC, orden ASC
  const ordered = [...partidos]
    .filter(p => p.equipoLocalId && p.equipoVisitaId)
    .sort((a, b) => (a.ronda - b.ronda) || (a.orden - b.orden));

  const teamDates     = {};    // equipoId → dateStr[]
  const teamSlotUse   = {};    // equipoId → Set<slotKey>
  const dayCount      = {};    // dateStr → count
  const slotCount     = {};    // slotKey → count
  const venueSlotUse  = {};
  const venueDayCount = {};
  const refereeSlotUse = {};
  let arbitroIndex = 0;

  const slotCapacity = Math.max(1, sedes.length);
  const maxMatchesPerVenueDay = cfg.maxPartidosCanchaDia ?? cfg.maxPartidosPorCanchaDia ?? Infinity;

  const teamIsFree = (teamId, slot, slotKey) =>
    !teamSlotUse[teamId]?.has(slotKey) &&
    (teamDates[teamId] ?? []).every(date => daysBetween(slot.dateStr, date) >= cfg.descansoDias);

  const patches = [];

  for (const partido of ordered) {
    const local   = partido.equipoLocalId;
    const visita  = partido.equipoVisitaId;

    for (const slot of slots) {
      if ((dayCount[slot.dateStr] ?? 0) >= cfg.maxPartidosDia) continue;

      const slotKey = `${slot.dateStr}_${slot.time.toISOString()}`;
      if ((slotCount[slotKey] ?? 0) >= slotCapacity) continue;
      if (!teamIsFree(local, slot, slotKey) || !teamIsFree(visita, slot, slotKey)) continue;

      const sede = sedes.find(candidate =>
        !venueSlotUse[candidate.id]?.has(slotKey) &&
        (venueDayCount[`${candidate.id}_${slot.dateStr}`] ?? 0) < maxMatchesPerVenueDay
      ) ?? null;
      if (sedes.length > 0 && !sede) continue;

      let arbitro = null;
      for (let offset = 0; offset < arbitros.length; offset++) {
        const candidate = arbitros[(arbitroIndex + offset) % arbitros.length];
        if (!refereeSlotUse[candidate.id]?.has(slotKey)) {
          arbitro = candidate;
          break;
        }
      }
      if (arbitros.length > 0 && !arbitro) continue;

      dayCount[slot.dateStr] = (dayCount[slot.dateStr] ?? 0) + 1;
      slotCount[slotKey] = (slotCount[slotKey] ?? 0) + 1;
      for (const teamId of [local, visita]) {
        (teamDates[teamId] ??= []).push(slot.dateStr);
        (teamSlotUse[teamId] ??= new Set()).add(slotKey);
      }

      if (sede) {
        (venueSlotUse[sede.id] ??= new Set()).add(slotKey);
        venueDayCount[`${sede.id}_${slot.dateStr}`] = (venueDayCount[`${sede.id}_${slot.dateStr}`] ?? 0) + 1;
      }

      if (arbitro) {
        (refereeSlotUse[arbitro.id] ??= new Set()).add(slotKey);
        arbitroIndex = (arbitros.indexOf(arbitro) + 1) % arbitros.length;
      }

      patches.push({
        id:        partido.id,
        fechaHora: slot.time.toISOString(),
        sedeId:    sede?.id    ?? null,
        lugar:     sede?.nombre ?? null,
        arbitroId: arbitro?.id  ?? null,
      });
      break;
    }
  }

  return patches;
}
