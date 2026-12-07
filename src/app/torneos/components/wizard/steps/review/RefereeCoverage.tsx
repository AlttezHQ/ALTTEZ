import { PALETTE } from "../../../../../../shared/tokens/palette";
import { BORDER, HINT, MUTED } from "../../parts/wizardStyle";
import { useWizard } from "../../WizardProvider";

/** Compara los árbitros registrados con los partidos simultáneos que exige el calendario. */
export default function RefereeCoverage() {
  const { state: { data }, estimate } = useWizard();
  const simultaneousNeeded = estimate.refereeStats?.maxSimultaneousNeeded || 0;
  const isShort = data.arbitros.length < simultaneousNeeded;

  return (
    <div style={{ marginTop: 12, borderTop: `1px solid ${BORDER}`, paddingTop: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 13, color: MUTED }}>Capacidad de Árbitros</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 8, background: isShort ? PALETTE.dangerDim : PALETTE.successDim, border: `1px solid ${isShort ? PALETTE.dangerBorder : PALETTE.successBorder}` }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: isShort ? PALETTE.danger : PALETTE.success }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: isShort ? PALETTE.danger : PALETTE.success }}>
            {isShort ? "INSUFICIENTE" : "COBERTURA TOTAL"}
          </span>
        </div>
      </div>
      <p style={{ margin: 0, fontSize: 11, color: HINT, lineHeight: 1.4 }}>
        {isShort
          ? `Necesitas al menos ${simultaneousNeeded} árbitros para cubrir ${data.numCanchas} canchas simultáneas.`
          : `Cuentas con personal suficiente para los ${data.numCanchas} partidos simultáneos proyectados.`
        }
      </p>
    </div>
  );
}
