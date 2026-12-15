import type { ComponentType } from "react";
import EntrepriseDashboardPage from "./Dashboard/Page";
import EntrepriseReservesPage from "./Reserves/Page";
import type { SectionId } from "../../Components/RoleNavigation/navigation";

const pages: Partial<Record<SectionId, ComponentType>> = {
  reserves: EntrepriseReservesPage,
};

export default function EntreprisePages({ sectionId, email, organizationName }: { sectionId: SectionId; email: string; organizationName: string }) {
  if (sectionId === "dashboard") return <EntrepriseDashboardPage email={email} organizationName={organizationName} />;
  const Page = pages[sectionId];
  return Page ? <Page /> : null;
}
