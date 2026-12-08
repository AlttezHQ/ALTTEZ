"use client";
import Image from "next/image";

import { useState } from "react";
import Link from "next/link";
import PageContainer from "../page/PageContainer";
import PageHeader from "../page/PageHeader";
import { Button, Field, NativeSelect, Skeleton, Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui";
import PublicTournamentHero from "./PublicTournamentHero";
import { CalendarSection, InformationSection, StandingsSection, TeamsSection } from "./PublicTournamentSections";
import type { PublicCategory, PublicMatch, PublicStandings, PublicTeam, PublicTournament, PublicViewStatus } from "./types";
import styles from "./PublicTournamentView.module.css";

type PublicTournamentViewProps = {
  tournament: PublicTournament | null;
  teams: PublicTeam[];
  matches: PublicMatch[];
  standings: Record<string, PublicStandings>;
  categories: PublicCategory[];
  status: PublicViewStatus;
  initialTab: string;
  onCopyLink: () => Promise<boolean>;
  onShareWhatsApp: () => void;
};

const VALID_TABS: Record<string, true> = { info: true, fixture: true, tabla: true, equipos: true };

function normalizeTab(value: string): string {
  return Object.hasOwn(VALID_TABS, value) ? value : "fixture";
}

export default function PublicTournamentView({
  tournament,
  teams,
  matches,
  standings,
  categories,
  status,
  initialTab,
  onCopyLink,
  onShareWhatsApp,
}: PublicTournamentViewProps) {
  const [activeTab, setActiveTab] = useState(() => normalizeTab(initialTab));
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean | null>(null);


  const activeCategory = categories.find((category) => category.id === activeCategoryId) ?? categories[0];
  const currentTeams = teams.filter((team) => !activeCategory || team.categoriaId === activeCategory.id || team.grupo === activeCategory.nombre);
  const currentMatches = matches.filter((match) => !activeCategory || match.categoriaId === activeCategory.id);
  const currentStandings = standings[activeCategory ? activeCategory.id : "all"];

  const copyLink = async () => {
    try {
      setCopied(await onCopyLink());
    } catch {
      setCopied(false);
    }
  };

  if (status === "loading") {
    return (
      <main>
        <PageContainer>
          <div className={styles.loading} role="status" aria-label="Cargando torneo">
            <span className={styles.loadingLabel}>Cargando torneo</span>
            <Skeleton width="68%" height="40px" />
            <Skeleton width="44%" height="20px" />
            <Skeleton width="100%" height="72px" />
            <Skeleton width="100%" height="48px" />
          </div>
        </PageContainer>
      </main>
    );
  }

  if (status === "notFound" || !tournament) {
    return (
      <main>
        <PageContainer>
          <div className={styles.notFound}>
            <PageHeader title="Torneo no encontrado" description="Este torneo no existe o todavía no está publicado. Comprueba el enlace o vuelve a ALTTEZ." />
            <Button asChild variant="secondary"><Link href="/">Volver al inicio</Link></Button>
          </div>
        </PageContainer>
      </main>
    );
  }

  return (
    <main>
      <PageContainer>
        <div className={styles.page}>
          <PublicTournamentHero tournament={tournament} teams={teams} copied={copied} onCopyLink={copyLink} onShareWhatsApp={onShareWhatsApp} />
          <SponsorsStrip sponsors={tournament.patrocinadores ?? []} />

          {categories.length > 1 && (
            <Field label="Categoría" className={styles.categoryField}>
              <NativeSelect value={activeCategory?.id ?? ""} onChange={(event) => setActiveCategoryId(event.target.value)}>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.nombre || "Categoría"}</option>)}
              </NativeSelect>
            </Field>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className={styles.tabs}>
            <TabsList aria-label="Secciones del torneo" className={styles.tabsList}>
              <TabsTrigger value="info">Información</TabsTrigger>
              <TabsTrigger value="fixture">Calendario</TabsTrigger>
              <TabsTrigger value="tabla">Posiciones</TabsTrigger>
              <TabsTrigger value="equipos">Equipos</TabsTrigger>
            </TabsList>
            <div className={styles.content}>
              <TabsContent value="info"><InformationSection tournament={tournament} teams={currentTeams} matches={currentMatches} standings={currentStandings} /></TabsContent>
              <TabsContent value="fixture"><CalendarSection tournament={tournament} teams={currentTeams} matches={currentMatches} standings={currentStandings} /></TabsContent>
              <TabsContent value="tabla"><StandingsSection tournament={tournament} teams={currentTeams} matches={currentMatches} standings={currentStandings} /></TabsContent>
              <TabsContent value="equipos"><TeamsSection tournament={tournament} teams={currentTeams} matches={currentMatches} standings={currentStandings} /></TabsContent>
            </div>
          </Tabs>
        </div>
      </PageContainer>
    </main>
  );
}

function SponsorsStrip({ sponsors }: { sponsors: NonNullable<PublicTournament["patrocinadores"]> }) {
  if (sponsors.length === 0) return null;
  return (
    <section className={styles.sponsors} aria-label="Patrocinadores">
      <h2>Patrocinan este torneo</h2>
      <ul>
        {sponsors.map((sponsor, index) => (
          <li key={`${sponsor.nombre}-${index}`}>
            {sponsor.logo ? <Image src={sponsor.logo} alt={sponsor.nombre} width={160} height={40} unoptimized /> : <span>{sponsor.nombre}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
