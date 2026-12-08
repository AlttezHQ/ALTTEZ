/** Primera letra en mayúscula, el resto intacto ("lunes 23 de noviembre" → "Lunes 23 de noviembre"). */
export function capitalizeFirst(text: string): string {
  return text.charAt(0).toLocaleUpperCase("es") + text.slice(1);
}

/** "1 categoría" / "3 categorías". */
export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
