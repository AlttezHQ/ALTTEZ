"use client";
import Image from "next/image";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Info, Plus, Save, Shield, Trash2, Trophy, Users } from "lucide-react";
import { Button, Dialog, DialogFooter, EmptyState, Field, Input, Skeleton } from "../ui";
import PageContainer from "../components/page/PageContainer";
import PageHeader from "../components/page/PageHeader";
import { isSupabaseReady, supabase } from "../../../shared/lib/supabase";
import { uploadImage } from "../utils/storageHelper";
import styles from "./RegistroEquipoPage.module.css";

type Player = { id: string; nombre: string; dorsal: string; documento: string };
type TeamForm = { nombre: string; escudo: string; entrenador: string; delegado: string; jugadores: Player[] };
type TournamentSummary = { id: string; nombre: string; portada?: string | null; perfil?: string | null };
type NewPlayer = { nombre: string; dorsal: string; documento: string };

const EMPTY_PLAYER: NewPlayer = { nombre: "", dorsal: "", documento: "" };
function TournamentMark({ tournament }: { tournament: TournamentSummary | null }) {
  return (
    <span className={styles.tournamentMark} aria-hidden="true">
      {tournament?.perfil ? <Image src={tournament.perfil} alt="" width={48} height={48} unoptimized /> : <Trophy />}
    </span>
  );
}

export default function RegistroEquipoPage() {
  const { slug, equipoId } = useParams<{ slug: string; equipoId: string }>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [torneo, setTorneo] = useState<TournamentSummary | null>(null);
  const [formData, setFormData] = useState<TeamForm>({ nombre: "", escudo: "", entrenador: "", delegado: "", jugadores: [] });
  const [nuevoJugador, setNuevoJugador] = useState<NewPlayer>(EMPTY_PLAYER);
  const nombreInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    async function loadData() {
      if (!isSupabaseReady || !supabase) return;
      try {
        const { data: tournamentData } = await supabase.from("torneos").select("id, nombre, portada, perfil").eq("slug", slug).single();
        if (active && tournamentData) setTorneo(tournamentData);

        const { data: teamData } = await supabase.from("torneo_equipos").select("*").eq("id", equipoId).single();
        if (active && teamData) {
          setFormData({
            nombre: teamData.nombre || "",
            escudo: teamData.escudo || teamData.logo || "",
            entrenador: teamData.entrenador || "",
            delegado: teamData.delegado || "",
            jugadores: teamData.jugadores || [],
          });
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadData();
    return () => { active = false; };
  }, [slug, equipoId]);

  const handleLogoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSaving(true);
    const url = await uploadImage(file);
    if (url) setFormData((current) => ({ ...current, escudo: url }));
    setSaving(false);
  };

  const handleAddJugador = () => {
    const nombre = nuevoJugador.nombre.trim();
    if (!nombre) return;
    const player: Player = {
      id: crypto.randomUUID(),
      nombre,
      dorsal: nuevoJugador.dorsal.trim(),
      documento: nuevoJugador.documento.trim(),
    };
    setFormData((current) => ({ ...current, jugadores: [...current.jugadores, player] }));
    setNuevoJugador(EMPTY_PLAYER);
    nombreInputRef.current?.focus();
  };

  const removeJugador = (id: string) => {
    setFormData((current) => ({ ...current, jugadores: current.jugadores.filter((player) => player.id !== id) }));
  };

  const handleSave = async () => {
    if (!isSupabaseReady || !supabase) return;
    setSaving(true);
    const { error } = await supabase.rpc("update_equipo_public", {
      p_equipo_id: equipoId,
      p_escudo: formData.escudo,
      p_entrenador: formData.entrenador,
      p_delegado: formData.delegado,
      p_jugadores: formData.jugadores,
    });
    setSaving(false);
    if (!error) {
      setSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setErrorMsg("No se pudieron guardar los datos en la base de datos. Por favor, intenta nuevamente en unos momentos.");
    }
  };

  if (loading) {
    return (
      <main>
        <PageContainer width="narrow">
          <div className={styles.loading} role="status" aria-label="Cargando información del equipo">
            <Skeleton width="60%" height="36px" />
            <Skeleton width="90%" height="20px" />
            <Skeleton width="100%" height="120px" />
          </div>
        </PageContainer>
      </main>
    );
  }

  if (success) {
    return (
      <main>
        <PageContainer width="narrow">
          <div className={styles.tournamentHeading}>
            <TournamentMark tournament={torneo} />
            <PageHeader eyebrow={torneo?.nombre || "Torneo"} title={formData.nombre || "Registro de equipo"} description="Actualización de la plantilla" />
          </div>
          <section className={styles.success} aria-labelledby="registration-success">
            <span className={styles.successIcon} aria-hidden="true"><Check /></span>
            <h2 id="registration-success">¡Registro completado!</h2>
            <p>La información del equipo y la plantilla han sido guardadas correctamente en la base de datos del torneo.</p>
            <Button asChild><Link href={`/t/${slug}?tab=equipos`}>Ir a la página del torneo</Link></Button>
          </section>
        </PageContainer>
      </main>
    );
  }

  return (
    <main>
      <PageContainer width="narrow">
        <div className={styles.tournamentHeading}>
          <TournamentMark tournament={torneo} />
          <PageHeader
            eyebrow={torneo?.nombre || "Torneo"}
            title={formData.nombre || "Registro de equipo"}
            description="Completa la información técnica y la plantilla de jugadores."
          />
        </div>
        <div className={styles.logoPreview}>
          <span className={styles.teamMark}>
            {formData.escudo ? <Image src={formData.escudo} alt="Escudo del equipo" width={56} height={56} unoptimized /> : <Shield aria-hidden="true" />}
          </span>
          <span>Información y plantilla del equipo</span>
        </div>

        <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
          <section className={styles.section} aria-labelledby="general-heading">
            <h2 id="general-heading"><Info aria-hidden="true" />Información general</h2>
            <Field label="Escudo o logo del equipo" hint="Puedes elegir una imagen del dispositivo.">
              <Input type="file" accept="image/*" onChange={handleLogoUpload} disabled={saving} />
            </Field>
            <div className={styles.fields}>
              <Field label="Nombre del entrenador">
                <Input value={formData.entrenador} onChange={(event) => setFormData((current) => ({ ...current, entrenador: event.target.value }))} />
              </Field>
              <Field label="Delegado o contacto">
                <Input value={formData.delegado} onChange={(event) => setFormData((current) => ({ ...current, delegado: event.target.value }))} />
              </Field>
            </div>
          </section>

          <section className={styles.section} aria-labelledby="players-heading">
            <div className={styles.sectionHeading}>
              <h2 id="players-heading"><Users aria-hidden="true" />Plantilla de jugadores</h2>
              <span>{formData.jugadores.length} registrados</span>
            </div>
            <div className={styles.playerFields}>
              <Field label="Dorsal">
                <Input value={nuevoJugador.dorsal} onChange={(event) => setNuevoJugador((current) => ({ ...current, dorsal: event.target.value }))} inputMode="numeric" />
              </Field>
              <Field label="Nombre completo" required>
                <Input ref={nombreInputRef} value={nuevoJugador.nombre} onChange={(event) => setNuevoJugador((current) => ({ ...current, nombre: event.target.value }))} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); handleAddJugador(); } }} />
              </Field>
              <Field label="Documento (opcional)">
                <Input value={nuevoJugador.documento} onChange={(event) => setNuevoJugador((current) => ({ ...current, documento: event.target.value }))} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); handleAddJugador(); } }} />
              </Field>
              <Button type="button" variant="secondary" leadingIcon={<Plus />} onClick={handleAddJugador}>Agregar jugador</Button>
            </div>

            {formData.jugadores.length === 0 ? (
              <EmptyState icon={<Users />} title="Aún no hay jugadores" description="Añade la plantilla con el formulario de arriba." />
            ) : (
              <ul className={styles.playerList}>
                {formData.jugadores.map((player) => (
                  <li key={player.id}>
                    <span className={styles.playerNumber}>{player.dorsal || "Sin dorsal"}</span>
                    <span className={styles.playerName}>{player.nombre}{player.documento && <small>Documento: {player.documento}</small>}</span>
                    <Button type="button" variant="ghost" leadingIcon={<Trash2 />} onClick={() => removeJugador(player.id)} aria-label={`Quitar a ${player.nombre}`} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className={styles.saveActions}>
            <Button type="button" leadingIcon={<Save />} loading={saving} disabled={formData.jugadores.length === 0} onClick={handleSave}>Guardar equipo</Button>
            {formData.jugadores.length === 0 && <p>Agrega al menos un jugador para guardar los cambios.</p>}
          </div>
        </form>

        <Dialog open={Boolean(errorMsg)} onOpenChange={(open) => { if (!open) setErrorMsg(null); }} title="Error al guardar" description={errorMsg ?? "No se pudieron guardar los datos."}>
          <DialogFooter><Button variant="secondary" onClick={() => setErrorMsg(null)}>Entendido</Button></DialogFooter>
        </Dialog>
      </PageContainer>
    </main>
  );
}
