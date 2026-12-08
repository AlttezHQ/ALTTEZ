"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import { Button } from "../../ui";

type FilePickerProps = {
  label: string;
  accept?: string;
  loading?: boolean;
  icon?: ReactNode;
  describedBy?: string;
  onSelect: (file: File) => void;
};

/** Botón visible que abre el selector de archivos; el input nativo queda fuera del árbol de accesibilidad. */
export function FilePicker({ label, accept, loading = false, icon, describedBy, onSelect }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button variant="secondary" leadingIcon={icon} loading={loading} aria-describedby={describedBy} onClick={() => inputRef.current?.click()}>
        {label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onSelect(file);
        }}
      />
    </>
  );
}
