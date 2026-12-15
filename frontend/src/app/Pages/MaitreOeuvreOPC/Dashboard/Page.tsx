import Link from "next/link";
import { ArrowRight, BarChart3, ClipboardList, Clock3 } from "lucide-react";
import { navigationSections, roleLabels, type SectionId } from "../../../Components/RoleNavigation/navigation";
import styles from "../../Shared/Dashboard.module.css";

const shortcutIds: SectionId[] = ["chantiers", "reserves", "a-valider", "rapports"];

export default function MaitreOeuvreDashboardPage({ email, organizationName }: { email: string; organizationName: string }) {
  const shortcuts = navigationSections.filter((section) => shortcutIds.includes(section.id) && section.roles.includes("maitre_oeuvre"));
  const displayName = email.split("@")[0].replace(/[._-]+/g, " ");

  return (
    <div className={styles.dashboard}>
      <header className={styles.welcome}>
        <div><span className={styles.eyebrow}>Bonjour, {displayName} · {organizationName} · {roleLabels.maitre_oeuvre}</span><h1>Contrôlez les réserves du chantier</h1><p>Consultez les chantiers, examinez les levées déclarées et préparez vos rapports.</p></div>
        <div className={styles.welcomeMark} aria-hidden="true"><BarChart3 size={27} /></div>
      </header>
      <section className={styles.section} aria-labelledby="quick-access-title">
        <div className={styles.sectionHeading}><div><span className={styles.sectionEyebrow}>ESPACE DE TRAVAIL</span><h2 id="quick-access-title">Accès rapides</h2></div><span className={styles.roleTag}>{roleLabels.maitre_oeuvre}</span></div>
        <div className={styles.shortcutGrid}>{shortcuts.map((section) => { const Icon = section.icon; return <Link className={styles.shortcut} href={section.href} key={section.id}><span className={styles.shortcutIcon}><Icon size={19} /></span><span className={styles.shortcutText}><strong>{section.label}</strong><span>{section.description}</span></span><ArrowRight className={styles.shortcutArrow} size={17} /></Link>; })}</div>
      </section>
      <section className={styles.overviewGrid} aria-label="Aperçu de l’activité">
        <article className={styles.overviewCard}><div className={styles.overviewIcon}><ClipboardList size={19} /></div><div className={styles.overviewText}><h2>Réserves du chantier</h2><p>Les réserves par lot, priorité et statut apparaîtront ici lorsque les données seront connectées.</p></div><span className={styles.pendingTag}>Données à venir</span></article>
        <article className={styles.overviewCard}><div className={styles.overviewIcon}><Clock3 size={19} /></div><div className={styles.overviewText}><h2>Levées à examiner</h2><p>Les déclarations de levée en attente de votre validation seront résumées ici.</p></div><span className={styles.pendingTag}>Données à venir</span></article>
      </section>
    </div>
  );
}
