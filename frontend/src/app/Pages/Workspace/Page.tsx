import RoleNavigation from "../../Components/RoleNavigation/RoleNavigation";
import type { SectionId } from "../../Components/RoleNavigation/navigation";

export default function WorkspacePage({ sectionId }: { sectionId: SectionId }) {
  return <RoleNavigation sectionId={sectionId} />;
}
