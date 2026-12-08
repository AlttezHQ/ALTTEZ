"use client";

import { useState } from "react";
import { Button, Dialog, DialogFooter, Field, Input } from "../../ui";
import { tieNeedsTiebreak, tieWinner } from "../../utils/knockoutBracket";
import styles from "./KnockoutResultDialog.module.css";

import type { KnockoutMatch, KnockoutTeam } from "./types";

type KnockoutResultDialogProps = {
  match: KnockoutMatch;
  tie: { legs: KnockoutMatch[] } | null;
  teams: KnockoutTeam[];
  onSave: (localGoals: number, visitorGoals: number, winnerId: string) => void;
  onClose: () => void;
};

export default function KnockoutResultDialog({ match, tie, teams, onSave, onClose }: KnockoutResultDialogProps) {
  const local = teams.find((team) => team.id === match.equipoLocalId);
  const visitor = teams.find((team) => team.id === match.equipoVisitaId);
  const [localGoals, setLocalGoals] = useState(match.golesLocal ?? 0);
  const [visitorGoals, setVisitorGoals] = useState(match.golesVisita ?? 0);
  const [winnerId, setWinnerId] = useState("");
  const withScore = (tie?.legs ?? [match]).map((leg) =>
    leg.id === match.id ? { ...leg, golesLocal: localGoals, golesVisita: visitorGoals, estado: "finalizado", status: "COMPLETED" } : leg
  );
  const needsTiebreak = tieNeedsTiebreak({ legs: withScore });
  const aggregateWinner = tieWinner({ legs: withScore }) ?? "";
  const selectedWinner = needsTiebreak ? winnerId : aggregateWinner;
  const canSave = Number.isFinite(localGoals) && Number.isFinite(visitorGoals) && (!needsTiebreak || Boolean(winnerId));

  return (
    <Dialog
      open
      onOpenChange={(open) => { if (!open) onClose(); }}
      title="Registrar resultado"
      description={`${local?.nombre ?? "Local"} contra ${visitor?.nombre ?? "Visita"}`}
    >
      <div className={styles.fields}>
        <Field label={local?.nombre ?? "Local"}>
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            value={localGoals}
            onChange={(event) => setLocalGoals(Math.max(0, Number(event.target.value)))}
          />
        </Field>
        <Field label={visitor?.nombre ?? "Visita"}>
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            value={visitorGoals}
            onChange={(event) => setVisitorGoals(Math.max(0, Number(event.target.value)))}
          />
        </Field>
      </div>
      {needsTiebreak || aggregateWinner ? (
        <fieldset className={styles.winnerChoices}>
          <legend>Ganador</legend>
          {[local, visitor].filter((team): team is KnockoutTeam => Boolean(team)).map((team) => (
            <label className={selectedWinner === team.id ? styles.selectedWinner : styles.winnerChoice} key={team.id}>
              <input
                type="radio"
                name="knockout-winner"
                checked={selectedWinner === team.id}
                disabled={!needsTiebreak}
                onChange={() => setWinnerId(team.id)}
              />
              {team.nombre}
            </label>
          ))}
          {needsTiebreak && <p className={styles.hint}>El global está empatado. Selecciona el ganador definido por penales o reglamento.</p>}
        </fieldset>
      ) : (
        <p className={styles.hint}>El cruce se define con el resultado global cuando se jueguen todos sus partidos.</p>
      )}
      <DialogFooter>
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button disabled={!canSave} onClick={() => onSave(localGoals, visitorGoals, selectedWinner)}>Guardar</Button>
      </DialogFooter>
    </Dialog>
  );
}
