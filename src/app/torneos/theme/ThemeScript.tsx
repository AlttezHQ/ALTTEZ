import { buildThemeScript } from "./buildThemeScript";
import { isLightThemeEnabled } from "./themeConfig";

export default function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: buildThemeScript(isLightThemeEnabled) }} />;
}
