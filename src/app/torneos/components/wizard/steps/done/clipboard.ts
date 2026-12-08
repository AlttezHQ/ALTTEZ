export type ClipboardWriter = (value: string) => Promise<void>;

export async function copyText(writer: ClipboardWriter, value: string): Promise<boolean> {
  try {
    await writer(value);
    return true;
  } catch {
    return false;
  }
}

export function buildWhatsAppShareUrl(name: string, publicUrl: string): string {
  const text = `Mira el torneo ${name}: ${publicUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
