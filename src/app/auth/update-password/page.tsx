"use client";

import { Suspense, useEffect, useState } from "react";
import UpdatePasswordForm from "@/shared/auth/components/UpdatePasswordForm";
import AuthShell from "@/shared/auth/components/AuthShell";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/shared/lib/supabase";

function UpdatePasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Verificar si el usuario realmente viene con una sesión de recuperación
    // y tiene permiso para estar aquí
    const checkSession = async () => {
      if (!supabase) {
        setChecking(false);
        return;
      }

      // Si la URL tiene el fragment error_description (de Auth), no tenemos sesión válida.
      const hash = window.location.hash;
      if (hash && hash.includes("error=access_denied")) {
        router.replace("/auth/login?error=expired_recovery_link");
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // En un flujo real de reseteo, el hash access_token se procesa
        // y se convierte en una sesión válida automáticamente por supabase-js.
        // Si no hay sesión tras un breve tiempo (ya la procesó o no venía nada), redirigir
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.replace("/auth/login?error=expired_recovery_link");
          return;
        }
      }
      
      setChecking(false);
    };

    checkSession();
  }, [router]);

  if (checking) {
    return (
      <AuthShell maxWidth={500}>
        <div style={{ textAlign: "center", padding: 40, color: "#667085" }}>
          Validando enlace de recuperación...
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell maxWidth={500}>
      <UpdatePasswordForm 
        redirectPath={redirect || ""} 
        onBack={() => router.push("/auth/login")} 
      />
    </AuthShell>
  );
}

export default function UpdatePasswordPage() {
  return (
    <Suspense fallback={
      <AuthShell maxWidth={500}>
        <div style={{ textAlign: "center", padding: 40, color: "#667085" }}>
          Cargando...
        </div>
      </AuthShell>
    }>
      <UpdatePasswordContent />
    </Suspense>
  );
}
