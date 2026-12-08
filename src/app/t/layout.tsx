import "../torneos/torneos-tokens.css";
import ThemeScript from "../torneos/theme/ThemeScript";
import { TorneosThemeProvider } from "../torneos/theme/TorneosThemeProvider";

export default function PublicTournamentLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeScript />
      <TorneosThemeProvider>{children}</TorneosThemeProvider>
    </>
  );
}
