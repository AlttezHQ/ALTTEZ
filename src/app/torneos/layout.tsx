import "./torneos-tokens.css";
import ThemeScript from "./theme/ThemeScript";
import { TorneosThemeProvider } from "./theme/TorneosThemeProvider";
import TorneosLayoutClient from "./TorneosLayoutClient";

export default function TorneosLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeScript />
      <TorneosThemeProvider>
        <TorneosLayoutClient>{children}</TorneosLayoutClient>
      </TorneosThemeProvider>
    </>
  );
}
