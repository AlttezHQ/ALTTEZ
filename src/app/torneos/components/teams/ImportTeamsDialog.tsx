"use client";

import { Button, Dialog, DialogFooter, Field, Input } from "../../ui";
import styles from "./ImportTeamsDialog.module.css";

type ImportTeamsDialogProps = {
  open: boolean;
  onClose: () => void;
  onImport: (file?: File) => void;
};

export default function ImportTeamsDialog({ open, onClose, onImport }: ImportTeamsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()} title="Importar desde Excel" description="FORMATO DEL ARCHIVO">
      <p className={styles.description}>El archivo debe ser Excel (.xlsx) o CSV y contener las columnas Nombre, Categoria y Delegado.</p>
      <div className={styles.example}>
        <span>Nombre</span><span>Categoria</span><span>Delegado</span>
        <strong>Tigres FC</strong><strong>Sub 12</strong><strong>Juan Perez</strong>
      </div>
      <Field label="Selecciona tu archivo" hint="Haz clic o arrastra el archivo aqui">
        <Input type="file" accept=".xlsx,.xls,.csv" onChange={(event) => onImport(event.target.files?.[0])} />
      </Field>
      <DialogFooter className={styles.footer}><Button variant="ghost" onClick={onClose}>Cerrar</Button></DialogFooter>
    </Dialog>
  );
}
