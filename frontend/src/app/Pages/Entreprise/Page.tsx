import EntrepriseDashboardPage from "./Dashboard/Page";
import EntrepriseReservesPage from "./Reserves/Page";
import type { SectionId } from "../../Components/RoleNavigation/navigation";

export default function EntreprisePages({ sectionId, email, organizationName }: { sectionId: SectionId; email: string; organizationName: string }) {
  if (sectionId === "dashboard") return <EntrepriseDashboardPage email={email} organizationName={organizationName} />;
  if (sectionId === "reserves") return <EntrepriseReservesPage email={email} organizationName={organizationName} />;
  return null;
}
