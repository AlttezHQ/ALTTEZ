import { dateRangeError } from "../../utils/scheduleValidation";
import type { SettingsForm, SettingsNotice } from "./types";

type ActionMessages = { success?: string; failure: string };

/** Ejecuta una acción del store y la convierte en el aviso que ve la persona; un rechazo nunca se pierde. */
export async function runAction(work: () => Promise<unknown>, messages: ActionMessages): Promise<SettingsNotice | null> {
  try {
    await work();
  } catch {
    return { tone: "danger", message: messages.failure };
  }
  return messages.success ? { tone: "success", message: messages.success } : null;
}

/** Guarda el formulario solo si sus fechas son coherentes; si no, devuelve el aviso de error sin llamar a `save`. */
export async function saveSettingsForm(
  form: Pick<SettingsForm, "fechaInicio" | "fechaFin">,
  save: () => Promise<unknown>,
  messages: ActionMessages,
): Promise<SettingsNotice | null> {
  const dateError = dateRangeError(form.fechaInicio, form.fechaFin);
  if (dateError) return { tone: "danger", message: dateError };
  return runAction(save, messages);
}
