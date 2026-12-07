/**
 * @module demoMode
 * @description Modo demo para desarrollo local: sesion de organizador ficticia y datos
 * de ejemplo, sin tocar Supabase. Solo existe en `next dev` con NEXT_PUBLIC_DEMO_MODE=1.
 *
 * Ambas condiciones se sustituyen en tiempo de compilacion (acceso estatico a
 * `process.env`): en `next build` `NODE_ENV` vale "production" y `isDemoMode` se
 * exporta como `false`, aunque la bandera este puesta. El codigo demo puede seguir
 * en el bundle pero es inalcanzable. En modo demo `supabase.js` no crea el cliente,
 * asi que ninguna accion puede llegar a un backend real.
 */

export const isDemoMode =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DEMO_MODE === "1";

export const DEMO_ORGANIZATION_ID = "00000000-0000-4000-8000-00000000d3a0";

export const DEMO_USER = Object.freeze({
  id: DEMO_ORGANIZATION_ID,
  email: "demo@alttez.local",
  user_metadata: Object.freeze({}),
});

export const DEMO_PROFILE = Object.freeze({
  id: DEMO_ORGANIZATION_ID,
  club_id: DEMO_ORGANIZATION_ID,
  full_name: "Organizador Demo",
  role: "organizer",
  organization_name: "Liga Demo ALTTEZ",
});
