"use client";

import { useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button, Dialog, DialogFooter, Field, Input } from "../../ui";
import type { TournamentTeamEntity } from "../../domain/teams/teamTypes";
import styles from "./TeamPlayersDialog.module.css";

type Player = { id?: string; nombre?: string; dorsal?: string };
type TeamPlayersDialogProps = {
  open: boolean;
  team: TournamentTeamEntity | null;
  onClose: () => void;
  onUpdate: (players: Player[]) => void;
};

export default function TeamPlayersDialog({ open, team, onClose, onUpdate }: TeamPlayersDialogProps) {
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const players = team?.jugadores ?? [];

  const addPlayer = () => {
    if (!team || !name.trim()) return;
    onUpdate([...players, { id: crypto.randomUUID(), nombre: name.trim(), dorsal: number.trim() }]);
    setName("");
    setNumber("");
    nameRef.current?.focus();
  };
  const removePlayer = (id?: string) => onUpdate(players.filter((player) => player.id !== id));

  return (
    <Dialog open={open && Boolean(team)} onOpenChange={(nextOpen) => !nextOpen && onClose()} title={`Plantilla: ${team?.nombre ?? ""}`} description={team?.grupo || "Sin categoria"}>
      <div className={styles.addPlayer}>
        <Field label="N°"><Input inputMode="numeric" value={number} placeholder="N°" onChange={(event) => setNumber(event.target.value)} /></Field>
        <Field label="Nombre completo del jugador"><Input ref={nameRef} value={name} placeholder="Nombre completo del jugador" onChange={(event) => setName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addPlayer()} /></Field>
        <Button aria-label="Agregar jugador" leadingIcon={<Plus />} onClick={addPlayer} />
      </div>
      <div className={styles.playerList}>
        {players.length ? players.map((player, index) => (
          <div className={styles.player} key={player.id ?? `${player.nombre}-${index}`}>
            <span className={styles.number}>{player.dorsal || "-"}</span>
            <span className={styles.playerName}>{player.nombre}</span>
            <Button variant="ghost" aria-label={`Quitar ${player.nombre ?? "jugador"}`} leadingIcon={<Trash2 />} onClick={() => removePlayer(player.id)} />
          </div>
        )) : <p className={styles.empty}>No hay jugadores registrados.</p>}
      </div>
      <DialogFooter className={styles.footer}><Button onClick={onClose}>Finalizar</Button></DialogFooter>
    </Dialog>
  );
}
