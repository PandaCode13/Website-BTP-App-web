import type { ComponentType } from "react";
import MaitreOeuvreDashboardPage from "./Dashboard/Page";
import MaitreOeuvreAValiderPage from "./AValider/Page";
import MaitreOeuvreChantiersPage from "./Chantiers/Page";
import MaitreOeuvreRapportsPage from "./Rapports/Page";
import MaitreOeuvreReservesPage from "./Reserves/Page";
import type { SectionId } from "../../Components/RoleNavigation/navigation";

const pages: Partial<Record<SectionId, ComponentType>> = {
  chantiers: MaitreOeuvreChantiersPage,
  reserves: MaitreOeuvreReservesPage,
  "a-valider": MaitreOeuvreAValiderPage,
  rapports: MaitreOeuvreRapportsPage,
};

export default function MaitreOeuvreOPCPages({ sectionId, email, organizationName }: { sectionId: SectionId; email: string; organizationName: string }) {
  if (sectionId === "dashboard") return <MaitreOeuvreDashboardPage email={email} organizationName={organizationName} />;
  const Page = pages[sectionId];
  return Page ? <Page /> : null;
}
