"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  THEME_ATTRIBUTE,
  THEME_STORAGE_KEY,
  isLightThemeEnabled,
  readStoredPreference,
  resolveTheme,
} from "./themeConfig";
import type { ResolvedTheme, ThemePreference } from "./themeConfig";

type ThemeContextValue = {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function TorneosThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [systemPrefersLight, setSystemPrefersLight] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setPreferenceState(readStoredPreference());
    const query = window.matchMedia("(prefers-color-scheme: light)");
    setSystemPrefersLight(query.matches);
    const onChange = (event: MediaQueryListEvent) => setSystemPrefersLight(event.matches);
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) setPreferenceState(readStoredPreference());
    };
    query.addEventListener("change", onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      query.removeEventListener("change", onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const resolved = resolveTheme(preference, systemPrefersLight, isLightThemeEnabled);

  useIsomorphicLayoutEffect(() => {
    document.documentElement.setAttribute(THEME_ATTRIBUTE, resolved);
  }, [resolved]);

  // Al salir de Torneos se retira el atributo para no alterar los demás módulos.
  useEffect(() => () => document.documentElement.removeAttribute(THEME_ATTRIBUTE), []);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* sin almacenamiento: la preferencia dura la sesión */
    }
  }, []);

  const value = useMemo(() => ({ preference, resolved, setPreference }), [preference, resolved, setPreference]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTorneosTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTorneosTheme debe usarse dentro de TorneosThemeProvider");
  return value;
}
