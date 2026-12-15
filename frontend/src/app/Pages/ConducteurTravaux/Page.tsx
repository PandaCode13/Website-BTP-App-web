import type { ComponentType } from "react";
import ConducteurDashboardPage from "./Dashboard/Page";
import ConducteurAValiderPage from "./AValider/Page";
import ConducteurChantiersPage from "./Chantiers/Page";
import ConducteurEntreprisesPage from "./Entreprises/Page";
import ConducteurRapportsPage from "./Rapports/Page";
import ConducteurReservesPage from "./Reserves/Page";
import type { SectionId } from "../../Components/RoleNavigation/navigation";

const pages: Partial<Record<SectionId, ComponentType>> = {
  chantiers: ConducteurChantiersPage,
  reserves: ConducteurReservesPage,
  "a-valider": ConducteurAValiderPage,
  entreprises: ConducteurEntreprisesPage,
  rapports: ConducteurRapportsPage,
};

export default function ConducteurTravauxPages({ sectionId, email, organizationName }: { sectionId: SectionId; email: string; organizationName: string }) {
  if (sectionId === "dashboard") return <ConducteurDashboardPage email={email} organizationName={organizationName} />;
  const Page = pages[sectionId];
  return Page ? <Page /> : null;
}
