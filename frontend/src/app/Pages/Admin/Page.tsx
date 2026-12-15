import type { ComponentType } from "react";
import AdminDashboardPage from "./Dashboard/Page";
import AdminChantiersPage from "./Chantiers/Page";
import AdminEntreprisesPage from "./Entreprises/Page";
import AdminParametresPage from "./Parametres/Page";
import AdminRapportsPage from "./Rapports/Page";
import AdminReservesPage from "./Reserves/Page";
import AdminUtilisateursPage from "./Utilisateurs/Page";
import type { SectionId } from "../../Components/RoleNavigation/navigation";

const pages: Partial<Record<SectionId, ComponentType>> = {
  chantiers: AdminChantiersPage,
  reserves: AdminReservesPage,
  entreprises: AdminEntreprisesPage,
  utilisateurs: AdminUtilisateursPage,
  rapports: AdminRapportsPage,
  parametres: AdminParametresPage,
};

export default function AdminPages({ sectionId, email, organizationName }: { sectionId: SectionId; email: string; organizationName: string }) {
  if (sectionId === "dashboard") return <AdminDashboardPage email={email} organizationName={organizationName} />;
  const Page = pages[sectionId];
  return Page ? <Page /> : null;
}
