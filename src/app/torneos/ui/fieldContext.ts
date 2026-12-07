"use client";

import { createContext, useContext } from "react";
import type { AriaAttributes } from "react";

export type FieldControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  required?: boolean;
  disabled?: boolean;
};

export type WirableProps = Pick<AriaAttributes, "aria-describedby" | "aria-invalid"> & {
  id?: string;
  required?: boolean;
  disabled?: boolean;
};

export const FieldContext = createContext<FieldControlProps | null>(null);

export function joinIds(...ids: Array<string | undefined>): string | undefined {
  const joined = ids.filter(Boolean).join(" ");
  return joined || undefined;
}

export function useWiredControl(own: WirableProps): WirableProps {
  const field = useContext(FieldContext);
  if (!field) return own;
  return {
    id: own.id ?? field.id,
    "aria-describedby": joinIds(field["aria-describedby"], own["aria-describedby"]),
    "aria-invalid": own["aria-invalid"] ?? field["aria-invalid"],
    required: own.required ?? field.required,
    disabled: own.disabled ?? field.disabled,
  };
}
