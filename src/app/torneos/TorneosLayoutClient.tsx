"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AlertTriangle, Building2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { MotionConfig } from "framer-motion";
import { useAuth } from "../../shared/auth";
import { useTorneosStore } from "./store/useTorneosStore";
import { isSupabaseReady } from "../../shared/lib/supabase";
import { isDemoMode } from "../../shared/lib/demoMode";
import AlttezLoader from "./components/shared/AlttezLoader";
import ToastContainer from "../../shared/ui/Toast";
import TorneosOnboarding from "./TorneosOnboarding";
import ModuleEmptyState from "./components/shared/ModuleEmptyState";
import TorneosShell from "./components/shared/TorneosShell";
import { PALETTE } from "../../shared/tokens/palette";
import themeStyles from "./torneos-theme.module.css";

const BG = PALETTE.bg;
const CARD = PALETTE.surface;
const BORDER = PALETTE.border;
type AuthUser = {
  id?: string;
  email?: string;
  user_metadata?: {
    roles?: string[];
  };
};

type AuthProfile = {
  club_id?: string | null;
  full_name?: string | null;
  role?: string | null;
  organization_name?: string | null;
};

function TorneosStatusScreen({ icon: Icon, title, subtitle }: { icon: LucideIcon, title: string, subtitle: string }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: BG, padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: 720, background: CARD, borderRadius: 24, border: `1px solid ${BORDER}`, boxShadow: "0 24px 64px rgba(23,26,28,0.10)", padding: "24px 20px" }}>
        <ModuleEmptyState icon={Icon} title={title} subtitle={subtitle} />
      </div>
    </div>
  );
}

function DemoBadge() {
  return (
    <div
      role="status"
      style={{ position: "fixed", right: 12, bottom: 12, zIndex: 1000, padding: "6px 10px", borderRadius: 8, background: "#C8A84B", color: "#171A1C", font: "700 11px/1 sans-serif", letterSpacing: "0.08em", pointerEvents: "none" }}
    >
      MODO DEMO · los cambios no se guardan
    </div>
  );
}

export default function TorneosLayoutClient({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const auth = useAuth();
  const authUser = auth.user as AuthUser | null;
  const authProfile = auth.profile as AuthProfile | null;
  
  const loadTorneos = useTorneosStore((s) => s.loadTorneosFromSupabase);
  const storeLoading = useTorneosStore((s) => s.loading);
  const storeError = useTorneosStore((s) => s.error);

  const [initialLoading, setInitialLoading] = useState(true);
  const [initStatus, setInitStatus] = useState<string>("loading");
  const [initError, setInitError] = useState<string | null>(null);
  // Garantiza que la revalidación de datos corra una sola vez por entrada al módulo
  // (el layout persiste entre navegaciones de rutas hijas, así que el effect monta una vez).
  const didLoadRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        if (!isSupabaseReady && !isDemoMode) throw new Error("Supabase no está configurado para cargar ALTTEZ Torneos");
        
        if (auth.loadingAuth || auth.loadingProfile) return;
        
        if (!authUser) {
          if (!cancelled) {
            router.replace(`/auth/login?redirect=/torneos`);
          }
          return;
        }

        const profile = authProfile;
        if (!profile) {
          if (!cancelled) {
            setInitStatus("missing-profile");
            setInitError("No encontramos un perfil asociado a tu cuenta de torneos.");
            setInitialLoading(false);
          }
          return;
        }

        const organization = {
          id: profile.club_id ?? authUser.id,
          nombre: profile.full_name ?? authUser.email ?? "Organización ALTTEZ",
        };

        if (!organization?.id) {
          if (!cancelled) {
            setInitStatus("missing-organization");
            setInitialLoading(false);
          }
          return;
        }

        // Revalidar datos desde Supabase. La verdad es el servidor; ya no
        // dependemos de datos persistidos en localStorage (que quedaban stale).
        // didLoadRef evita re-disparos cuando el store cambia tras cargar.
        if (!didLoadRef.current) {
          didLoadRef.current = true;
          await loadTorneos();
        }

        if (!cancelled) {
          setInitStatus("ready");
          setInitialLoading(false);
        }
      } catch (error: unknown) {
        console.error("[TORNEOS INIT ERROR]", error);
        if (!cancelled) {
          setInitStatus("error");
          setInitError(error instanceof Error ? error.message : "Error al inicializar");
          setInitialLoading(false);
        }
      }
    }

    init();
    return () => { cancelled = true; };
  }, [auth.loadingAuth, auth.loadingProfile, auth.user, auth.profile, loadTorneos, router]);

  if (initialLoading || auth.loadingAuth || auth.loadingProfile || storeLoading) {
    return <AlttezLoader fullScreen text="Cargando entorno..." />;
  }

  const hasOrganizadorRole = authProfile?.role === "organizer" || authProfile?.role === "owner" || authProfile?.role === "admin";

  if (!hasOrganizadorRole) {
    return (
      <div style={{ minHeight: "100vh", background: BG, position: "relative" }}>
        <ToastContainer />
        <Suspense fallback={<AlttezLoader fullScreen text="Cargando entorno..." />}>
          <TorneosOnboarding onComplete={() => window.location.reload()} />
        </Suspense>
      </div>
    );
  }

  if (initStatus === "missing-profile") {
    return <TorneosStatusScreen icon={AlertTriangle} title="No encontramos tu perfil" subtitle={initError || ""} />;
  }

  if (initStatus === "missing-organization") {
    return <TorneosStatusScreen icon={Building2} title="No hay organización disponible" subtitle="La sesión está activa, pero no encontramos una organización válida." />;
  }

  if (initStatus === "error" || storeError) {
    return <TorneosStatusScreen icon={AlertTriangle} title="Error al cargar" subtitle={initError || storeError} />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className={themeStyles.theme} style={{ display: "flex", flexDirection: "column" }}>
        <ToastContainer />
        {isDemoMode && <DemoBadge />}
        <TorneosShell>
          {children}
        </TorneosShell>
      </div>
    </MotionConfig>
  );
}
