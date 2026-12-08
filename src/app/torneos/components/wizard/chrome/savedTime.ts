export function formatSavedTime(savedAt: number, now: number): string {
  const elapsed = Math.max(0, now - savedAt);
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return "Guardado hace un momento";
  if (minutes < 60) return `Guardado hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Guardado hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `Guardado hace ${days} d`;
}
