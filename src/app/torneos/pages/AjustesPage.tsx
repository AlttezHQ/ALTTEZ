import { useMemo, useState } from "react";
import { Settings } from "lucide-react";
import ModuleEmptyState from "../components/shared/ModuleEmptyState";
import PageContainer from "../components/page/PageContainer";
import PageHeader from "../components/page/PageHeader";
import { BasicInfoSection } from "../components/settings/BasicInfoSection";
import { DetailsSection } from "../components/settings/DetailsSection";
import { MediaSection } from "../components/settings/MediaSection";
import { PublicPageSection } from "../components/settings/PublicPageSection";
import { SponsorsSection } from "../components/settings/SponsorsSection";
import { runAction, saveSettingsForm } from "../components/settings/settingsFeedback";
import type { FormChange, SettingsNotice, SettingsTournament } from "../components/settings/types";
import { selectSettingsPageViewModel } from "../domain/settings/settingsSelectors";
import type { SettingsPageViewModel } from "../domain/settings/settingsSelectors";
import { useTorneosStore } from "../store/useTorneosStore";
import { uploadImage } from "../utils/storageHelper";

type NoticeKey = "saveBasic" | "saveDetails" | "media" | "rulebook" | "sponsors" | "publicPage";
type UploadKey = "perfil" | "portada" | "sponsor" | "rulebook";

type ContentProps = {
  torneoActivoId: string;
  tournament: SettingsTournament;
  viewModel: SettingsPageViewModel;
  actualizarTorneo: (id: string, patch: Record<string, unknown>) => Promise<void>;
  publicarTorneo: (id: string) => Promise<void>;
};

function AjustesPageContent({ torneoActivoId, tournament, viewModel, actualizarTorneo, publicarTorneo }: ContentProps) {
  const [form, setForm] = useState(viewModel.formDefaults);
  const [notices, setNotices] = useState<Partial<Record<NoticeKey, SettingsNotice | null>>>({});
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState<Record<UploadKey, boolean>>({
    perfil: false,
    portada: false,
    sponsor: false,
    rulebook: false,
  });

  const setNotice = (key: NoticeKey, notice: SettingsNotice | null) => {
    setNotices((current) => ({ ...current, [key]: notice }));
  };
  const dismiss = (key: NoticeKey) => () => setNotice(key, null);

  const handleFormChange: FormChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setNotices((current) => ({ ...current, saveBasic: null, saveDetails: null }));
  };

  const handleSave = async (origin: "saveBasic" | "saveDetails") => {
    setNotices((current) => ({ ...current, saveBasic: null, saveDetails: null }));
    setSaving(true);
    const notice = await saveSettingsForm(form, () => actualizarTorneo(torneoActivoId, { ...form }), {
      success: "Cambios guardados",
      failure: "No se pudieron guardar los cambios. Revisa tu conexión e inténtalo de nuevo.",
    });
    setSaving(false);
    setNotice(origin, notice);
  };

  const handleCopy = async () => {
    if (!viewModel.publicUrl) return;
    try {
      await navigator.clipboard.writeText(viewModel.publicUrl);
    } catch {
      setNotice("publicPage", { tone: "danger", message: "No se pudo copiar el enlace. Selecciónalo y cópialo a mano." });
      return;
    }
    setNotice("publicPage", null);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const perform = async (key: NoticeKey, work: () => Promise<unknown>, messages: { success?: string; failure: string }) => {
    setNotice(key, null);
    setNotice(key, await runAction(work, messages));
  };

  const withUploading = async (flag: UploadKey, work: () => Promise<void>) => {
    setUploading((current) => ({ ...current, [flag]: true }));
    try {
      await work();
    } finally {
      setUploading((current) => ({ ...current, [flag]: false }));
    }
  };

  const uploadAndStore = async (file: File, folder: string, patch: (url: string) => Record<string, unknown>) => {
    const url = await uploadImage(file, folder);
    if (!url) throw new Error("La subida no devolvió una URL");
    await actualizarTorneo(tournament.id, patch(url));
  };

  const handleProfileSelect = (file: File) =>
    perform("media", () => withUploading("perfil", () => uploadAndStore(file, "perfil", (url) => ({ perfil: url }))), {
      success: "Logo actualizado.",
      failure: "No se pudo subir el logo. Prueba con otra imagen PNG, JPG o WEBP.",
    });

  const handleCoverSelect = (file: File) =>
    perform("media", () => withUploading("portada", () => uploadAndStore(file, "portada", (url) => ({ portada: url }))), {
      success: "Portada actualizada.",
      failure: "No se pudo subir la portada. Prueba con otra imagen PNG, JPG o WEBP.",
    });

  const handleRulebookSelect = (file: File) =>
    perform("rulebook", () => withUploading("rulebook", () => uploadAndStore(file, "docs", (url) => ({ reglamentoUrl: url }))), {
      success: "Reglamento subido.",
      failure: "No se pudo subir el reglamento. Inténtalo de nuevo con un PDF o DOC.",
    });

  const handleAddSponsor = (file: File) =>
    perform(
      "sponsors",
      () =>
        withUploading("sponsor", () =>
          uploadAndStore(file, "sponsors", (url) => ({
            patrocinadores: [...viewModel.sponsors, { id: Date.now().toString(), nombre: file.name, logo: url }],
          })),
        ),
      { success: "Patrocinador agregado.", failure: "No se pudo agregar el patrocinador. Prueba con otra imagen." },
    );

  const handleRemoveSponsor = (sponsorId: string) =>
    perform(
      "sponsors",
      () =>
        actualizarTorneo(tournament.id, {
          patrocinadores: viewModel.sponsors.filter((item) => item.id !== sponsorId),
        }),
      { success: "Patrocinador quitado.", failure: "No se pudo quitar el patrocinador. Inténtalo de nuevo." },
    );

  const withPublishing = async (work: () => Promise<unknown>, messages: { success: string; failure: string }) => {
    setPublishing(true);
    await perform("publicPage", work, messages);
    setPublishing(false);
  };

  const handlePublish = () =>
    withPublishing(() => publicarTorneo(torneoActivoId), {
      success: "Torneo publicado. Ya puedes compartir el enlace.",
      failure: "No se pudo publicar el torneo. Revisa tu conexión e inténtalo de nuevo.",
    });

  const handleUnpublish = () =>
    withPublishing(() => actualizarTorneo(torneoActivoId, { publicado: false, estado: "borrador" }), {
      success: "Torneo despublicado. Volvió a borrador.",
      failure: "No se pudo despublicar el torneo. Revisa tu conexión e inténtalo de nuevo.",
    });

  return (
    <PageContainer width="narrow">
      <PageHeader
        title="Ajustes del torneo"
        description="Edita los datos, las imágenes y la página pública de tu torneo."
        breadcrumbs={[
          { label: "Torneos", href: "/torneos/lista" },
          { label: tournament.nombre || "Torneo", href: `/torneos/${tournament.id}` },
          { label: "Ajustes" },
        ]}
      />

      <BasicInfoSection
        form={form}
        saving={saving}
        notice={notices.saveBasic}
        onChange={handleFormChange}
        onSave={() => handleSave("saveBasic")}
        onDismissNotice={dismiss("saveBasic")}
      />
      <MediaSection
        tournament={tournament}
        uploading={uploading}
        notice={notices.media}
        onProfileSelect={handleProfileSelect}
        onCoverSelect={handleCoverSelect}
        onDismissNotice={dismiss("media")}
      />
      <DetailsSection
        form={form}
        tournament={tournament}
        saving={saving}
        uploadingRulebook={uploading.rulebook}
        saveNotice={notices.saveDetails}
        rulebookNotice={notices.rulebook}
        onChange={handleFormChange}
        onSave={() => handleSave("saveDetails")}
        onRulebookSelect={handleRulebookSelect}
        onDismissSaveNotice={dismiss("saveDetails")}
        onDismissRulebookNotice={dismiss("rulebook")}
      />
      <SponsorsSection
        sponsors={viewModel.sponsors}
        uploading={uploading.sponsor}
        notice={notices.sponsors}
        onAddSponsor={handleAddSponsor}
        onRemoveSponsor={handleRemoveSponsor}
        onDismissNotice={dismiss("sponsors")}
      />
      <PublicPageSection
        isPublished={viewModel.isPublished}
        publicUrl={viewModel.publicUrl}
        copied={copied}
        busy={publishing}
        notice={notices.publicPage}
        onCopy={handleCopy}
        onPublish={handlePublish}
        onUnpublish={handleUnpublish}
        onDismissNotice={dismiss("publicPage")}
      />
    </PageContainer>
  );
}

type AjustesPageProps = {
  torneoId?: string | string[] | null;
  onGoTorneos?: () => void;
};

export default function AjustesPage({ torneoId, onGoTorneos }: AjustesPageProps) {
  const torneoActivoId = (Array.isArray(torneoId) ? torneoId[0] : torneoId) ?? null;
  const torneos = useTorneosStore((state) => state.torneos);
  const actualizarTorneo = useTorneosStore((state) => state.actualizarTorneo);
  const publicarTorneo = useTorneosStore((state) => state.publicarTorneo);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const viewModel = useMemo(
    () => selectSettingsPageViewModel({ torneoActivoId, torneos, origin }),
    [origin, torneoActivoId, torneos],
  );

  if (!torneoActivoId || !viewModel.tournament) {
    return (
      <ModuleEmptyState
        icon={Settings}
        title="Selecciona un torneo"
        subtitle="Abre un torneo para ver y editar sus ajustes."
        ctaLabel="Ver torneos"
        onCta={onGoTorneos}
      />
    );
  }

  return (
    <AjustesPageContent
      key={viewModel.tournament.id}
      torneoActivoId={torneoActivoId}
      tournament={viewModel.tournament}
      viewModel={viewModel}
      actualizarTorneo={actualizarTorneo}
      publicarTorneo={publicarTorneo}
    />
  );
}
