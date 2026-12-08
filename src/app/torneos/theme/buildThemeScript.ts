import { THEME_ATTRIBUTE, THEME_STORAGE_KEY } from "./themeConfig";

/**
 * Script en línea que fija data-tz-theme antes del primer pintado. Es la misma regla
 * que `resolveTheme`; el test de buildThemeScript la ejecuta contra todas las combinaciones.
 */
export function buildThemeScript(lightEnabled: boolean): string {
  return `(function(){var t="dark";try{if(${lightEnabled ? "true" : "false"}){var p=localStorage.getItem("${THEME_STORAGE_KEY}");if(p==="light"||(p!=="dark"&&window.matchMedia("(prefers-color-scheme: light)").matches))t="light";}}catch(e){}document.documentElement.setAttribute("${THEME_ATTRIBUTE}",t);})();`;
}
