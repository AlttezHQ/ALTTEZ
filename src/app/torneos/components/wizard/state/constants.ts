import { WIZARD_STEPS } from "./steps";
export const SPORTS = ["Fútbol", "Básquet", "Vóleibol", "Tenis", "Pádel", "Rugby", "Otro"];

export const STEP_LABELS = WIZARD_STEPS.map(step => step.label);

export const STEP_SUBTITLES = WIZARD_STEPS.map(step => step.subtitle);

export const CATEGORIAS_DEFAULT = [
  "Sub-7", "Sub-9", "Sub-11", "Sub-13", "Sub-15", "Sub-17", "Sub-19", "Sub-21",
  "Femenino", "Masculino", "Mixto", "Libre", "Primera División", "Segunda División",
  "Veteranos", "Amateur", "Profesional", "Infantil", "Cadetes", "Juvenil",
];
