import Link from "next/link";
import { CompetitionBracket } from "./components/torneos-landing/CompetitionBracket";
import { ArrowIcon, DataIcon, GearIcon, TrophyIcon, UserIcon } from "./components/torneos-landing/LandingIcons";
import styles from "./torneos-landing.module.css";

function Feature({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return <div className={styles.feature}><span>{icon}</span><strong>{children}</strong></div>;
}

export default function Home() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="ALTTEZ Torneos, inicio"><span className={styles.brandMark} aria-hidden="true" /><span>ALTTEZ</span></Link>
        <Link className={styles.headerLogin} href="/auth/login?redirect=/torneos"><UserIcon /><span>Iniciar sesión</span></Link>
      </header>

      <section className={styles.hero} id="sistema" aria-labelledby="welcome-title">
        <div className={styles.techGrid} aria-hidden="true" />
        <div className={styles.ambientOrb} aria-hidden="true" />
        <div className={`${styles.signal} ${styles.signalOne}`} aria-hidden="true" />
        <div className={`${styles.signal} ${styles.signalTwo}`} aria-hidden="true" />
        <CompetitionBracket side="left" /><CompetitionBracket side="right" />
        <div className={styles.dataLabel} aria-hidden="true"><i />Datos<br />en tiempo<br />real</div><div className={styles.statusLabel} aria-hidden="true"><i />Sistema<br />conectado</div>
        <div className={styles.mobileBracket} aria-hidden="true"><span className={styles.mobileTeams}>{Array.from({ length: 4 }, (_, i) => <i key={i} />)}</span><b /><span className={styles.mobileTrophy}><TrophyIcon /></span><b /><span className={styles.mobileTeams}>{Array.from({ length: 4 }, (_, i) => <i key={i} />)}</span></div>

        <div className={styles.core}>
          <div className={styles.orbit} aria-hidden="true"><i /><i /><i /></div>
          <p className={styles.eyebrow}>Bienvenido a</p><h1 id="welcome-title"><span>ALTTEZ</span><strong>Torneos</strong></h1>
          <p className={styles.lead}>Un sistema para organizar,<br />gestionar y vivir la competencia.</p>
          <div className={styles.actions}>
            <div><Link className={styles.primary} href="/auth/login?redirect=/torneos"><span>Ingresar a Torneos</span><ArrowIcon /></Link><small>Acceso a tu organización</small></div>
            <div><Link className={styles.secondary} href="/auth/register?redirect=/torneos"><span>Crear cuenta de organizador</span><ArrowIcon /></Link><small>Configura y opera tu torneo</small></div>
          </div>
          <div className={styles.features}><Feature icon={<TrophyIcon />}>Competencia</Feature><i aria-hidden="true" /><Feature icon={<DataIcon />}>Datos</Feature><i aria-hidden="true" /><Feature icon={<GearIcon />}>Gestión</Feature></div>
        </div>
      </section>
      <footer className={styles.footer}><div><strong><span>ALTTEZ</span> Torneos</strong><small>Sistema de gestión deportiva</small></div><div className={styles.copyright}>© 2026 ALTTEZ <i /></div></footer>
    </main>
  );
}
