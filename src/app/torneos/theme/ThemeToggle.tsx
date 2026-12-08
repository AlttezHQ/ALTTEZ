"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { isLightThemeEnabled } from "./themeConfig";
import type { ThemePreference } from "./themeConfig";
import { useTorneosTheme } from "./TorneosThemeProvider";
import styles from "./ThemeToggle.module.css";

const OPTIONS: { value: ThemePreference; label: string; Icon: typeof Sun }[] = [
  { value: "system", label: "Tema del sistema", Icon: Monitor },
  { value: "light", label: "Tema claro", Icon: Sun },
  { value: "dark", label: "Tema oscuro", Icon: Moon },
];

export default function ThemeToggle() {
  const { preference, setPreference } = useTorneosTheme();
  if (!isLightThemeEnabled) return null;

  return (
    <div className={styles.group} role="radiogroup" aria-label="Tema de color">
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={preference === value}
          aria-label={label}
          title={label}
          className={styles.option}
          onClick={() => setPreference(value)}
        >
          <Icon size={16} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
