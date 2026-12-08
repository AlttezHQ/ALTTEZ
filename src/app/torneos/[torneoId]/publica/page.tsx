"use client";

import { Globe } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import PageContainer from "../../components/page/PageContainer";
import PageHeader from "../../components/page/PageHeader";
import ModuleEmptyState from "../../components/shared/ModuleEmptyState";

export default function TorneoPublicaPage() {
  const { torneoId } = useParams<{ torneoId: string }>();
  const router = useRouter();

  return (
    <PageContainer>
      <PageHeader title="Vista pública" />
      <ModuleEmptyState
        icon={Globe}
        title="Sin vista previa en el panel"
        subtitle="El enlace público del torneo se activa al publicarlo desde Configuración."
        ctaLabel="Ir a Configuración"
        onCta={() => router.push(`/torneos/${torneoId}/ajustes`)}
      />
    </PageContainer>
  );
}
