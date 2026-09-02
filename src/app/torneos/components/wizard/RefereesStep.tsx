"use client";

import type { KeyboardEvent, RefObject } from "react";
import { CheckCircle, Clock, Trash2, User, Users } from "lucide-react";
import { motion } from "framer-motion";
import styles from "./RefereesStep.module.css";

export type WizardReferee = {
  id: string | number;
  name: string;
  matches?: number;
  photo?: string | null;
  disponibilidad?: string;
  [key: string]: unknown;
};

type Props = {
  referees: WizardReferee[];
  nameInputRef: RefObject<HTMLInputElement | null>;
  onAddReferee: (name: string) => void;
  onOpenReferee: (referee: WizardReferee) => void;
  onRemoveReferee: (refereeId: WizardReferee["id"]) => void;
};

const listVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.18 } },
};

export default function RefereesStep({ referees, nameInputRef, onAddReferee, onOpenReferee, onRemoveReferee }: Props) {
  const submitName = () => {
    const input = nameInputRef.current;
    const name = input?.value.trim() ?? "";
    if (!name) return;
    onAddReferee(name);
    if (input) input.value = "";
  };

  const handleNameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    submitName();
  };

  return (
    <section className={styles.panel} aria-labelledby="referees-step-heading">
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Cuerpo arbitral</p>
          <h2 id="referees-step-heading">Gestión de árbitros</h2>
          <p className={styles.description}>Registra los jueces que participarán en el torneo para su asignación automática.</p>
        </div>
        <output className={styles.count} aria-live="polite">
          <strong>{referees.length}</strong>
          <span>{referees.length === 1 ? "árbitro registrado" : "árbitros registrados"}</span>
        </output>
      </header>

      <div className={styles.addRow}>
        <label className={styles.nameField} htmlFor="referee-name">
          <span>Nombre del árbitro</span>
          <span className={styles.inputWrap}>
            <User size={18} aria-hidden="true" />
            <input ref={nameInputRef} id="referee-name" name="refereeName" autoComplete="name" placeholder="Ej: Carlos Ramírez" onKeyDown={handleNameKeyDown} />
          </span>
        </label>
        <button type="button" className={styles.primaryAction} onClick={submitName}>Agregar árbitro</button>
      </div>

      {referees.length > 0 ? (
        <motion.div className={styles.grid} variants={listVariants} initial="hidden" animate="visible">
          {referees.map((referee) => {
            const fullyAvailable = referee.disponibilidad === "completa";
            const hasAvailability = Boolean(referee.disponibilidad);
            return (
              <motion.article key={referee.id} className={styles.card} variants={itemVariants} layout>
                <button type="button" className={styles.cardMain} onClick={() => onOpenReferee(referee)} aria-label={`Abrir perfil de ${referee.name}`}>
                  <span className={styles.avatar} style={referee.photo ? { backgroundImage: `url(${referee.photo})` } : undefined} aria-hidden="true">
                    {!referee.photo ? referee.name.slice(0, 1).toUpperCase() : null}
                  </span>
                  <span className={styles.identity}>
                    <strong>{referee.name}</strong>
                    <span className={fullyAvailable ? styles.available : styles.restricted}>
                      {fullyAvailable ? <CheckCircle size={13} aria-hidden="true" /> : <Clock size={13} aria-hidden="true" />}
                      {fullyAvailable ? "Disponibilidad completa" : hasAvailability ? "Disponibilidad por franjas" : "Disponibilidad sin configurar"}
                    </span>
                  </span>
                </button>
                <button type="button" className={styles.removeAction} onClick={() => onRemoveReferee(referee.id)} aria-label={`Eliminar árbitro ${referee.name}`}>
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </motion.article>
            );
          })}
        </motion.div>
      ) : (
        <div className={styles.empty} role="status">
          <span className={styles.emptyIcon}><Users size={28} aria-hidden="true" /></span>
          <strong>Aún no hay árbitros registrados</strong>
          <p>Agrega el primer juez para configurar su disponibilidad antes de generar la programación.</p>
        </div>
      )}
    </section>
  );
}
