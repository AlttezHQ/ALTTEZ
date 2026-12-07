"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWizard } from "../WizardProvider";
import { copyText } from "./done/clipboard";
import { DoneScreen } from "./done/DoneScreen";
import { createDoneSummary } from "./done/summary";

export default function DoneStep() {
  const router = useRouter();
  const { state, summary, estimate, publicUrl, isPublished, publish, unpublish } = useWizard();
  const created = state.created;
  const [copyState, setCopyState] = useState<"idle" | "success" | "failure">("idle");
  const [isCopying, setIsCopying] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmingUnpublish, setConfirmingUnpublish] = useState(false);

  const copyLink = async () => {
    if (!publicUrl) return;
    setCopyState("idle");
    setIsCopying(true);
    const copied = await copyText(value => navigator.clipboard.writeText(value), publicUrl);
    setCopyState(copied ? "success" : "failure");
    setIsCopying(false);
  };

  const publishTournament = async () => {
    setIsWorking(true);
    setError(null);
    try {
      await publish();
    } catch {
      setError("No pudimos publicar el torneo. Inténtalo de nuevo.");
    } finally {
      setIsWorking(false);
    }
  };

  const unpublishTournament = async () => {
    setIsWorking(true);
    setError(null);
    try {
      await unpublish();
      setConfirmingUnpublish(false);
    } catch {
      setError("No pudimos despublicar el torneo. Inténtalo de nuevo.");
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <DoneScreen
      created={created}
      publicUrl={publicUrl}
      isPublished={isPublished}
      summary={createDoneSummary({
        categoryCount: state.data.categorias.length,
        teamCount: summary.totalLoaded,
        estimate,
        startDate: state.data.fechaInicio,
        endDate: state.data.fechaFin,
      })}
      copyState={copyState}
      isCopying={isCopying}
      isWorking={isWorking}
      error={error}
      confirmingUnpublish={confirmingUnpublish}
      onCopy={copyLink}
      onPublish={publishTournament}
      onRequestUnpublish={() => setConfirmingUnpublish(true)}
      onCancelUnpublish={() => setConfirmingUnpublish(false)}
      onConfirmUnpublish={unpublishTournament}
      onGoToTournament={() => created && router.push(`/torneos/${created.id}`)}
      onCreateAnother={() => router.push("/torneos/crear")}
    />
  );
}
