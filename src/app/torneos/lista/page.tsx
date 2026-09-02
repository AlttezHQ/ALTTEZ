"use client";

import { useRouter } from "next/navigation";
import TorneosListPage from "../pages/TorneosListPage";

type TournamentListItem = { id: string };

export default function TorneosGlobalPage() {
  const router = useRouter();

  return (
    <div style={{ flex: 1 }}>
      <TorneosListPage 
        onCreate={() => {
          router.push("/torneos/crear");
        }}
        onAbrir={(id: string) => {
          if (id) {
            router.push(`/torneos/${id}`);
          }
        }}
        onEdit={(t: TournamentListItem) => {
          router.push(`/torneos/crear?edit=${t.id}`);
        }}
      />
    </div>
  );
}
