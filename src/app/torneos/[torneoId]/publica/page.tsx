"use client";

import { Globe } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ModuleEmptyState from "../../components/shared/ModuleEmptyState";

export default function TorneoPublicaPage() {
  const { torneoId } = useParams<{ torneoId: string }>();
  const router = useRouter();

  return (
    <div style={{ flex: 1, padding: 24 }}>
      <ModuleEmptyState
        icon={Globe}
        title="Vista pública"
        subtitle="Aún no hay una vista previa dentro del panel. El enlace público del torneo se activa al publicarlo desde Configuración."
        ctaLabel="Ir a Configuración"
        onCta={() => router.push(`/torneos/${torneoId}/ajustes`)}
      />
    </div>
  );
}
