import Link from "next/link";
import { ArrowRight, BarChart3, ClipboardList, Clock3 } from "lucide-react";
import { navigationSections, roleLabels } from "../../../Components/RoleNavigation/navigation";
import styles from "../../Shared/Dashboard.module.css";

export default function EntrepriseDashboardPage({ email, organizationName }: { email: string; organizationName: string }) {
  const reserves = navigationSections.find((section) => section.id === "reserves");
  const displayName = email.split("@")[0].replace(/[._-]+/g, " ");

  return (
    <div className={styles.dashboard}>
      <header className={styles.welcome}>
        <div><span className={styles.eyebrow}>Bonjour, {displayName} · {organizationName} · {roleLabels.entreprise}</span><h1>Retrouvez vos réserves</h1><p>Consultez les réserves qui vous sont affectées et suivez leur traitement.</p></div>
        <div className={styles.welcomeMark} aria-hidden="true"><BarChart3 size={27} /></div>
      </header>
      <section className={styles.section} aria-labelledby="quick-access-title">
        <div className={styles.sectionHeading}><div><span className={styles.sectionEyebrow}>VOTRE ESPACE</span><h2 id="quick-access-title">Accès rapide</h2></div><span className={styles.roleTag}>{roleLabels.entreprise}</span></div>
        {reserves && <div className={styles.shortcutGrid}><Link className={styles.shortcut} href={reserves.href}><span className={styles.shortcutIcon}><ClipboardList size={19} /></span><span className={styles.shortcutText}><strong>Mes réserves</strong><span>Consultez les réserves qui vous sont affectées.</span></span><ArrowRight className={styles.shortcutArrow} size={17} /></Link></div>}
      </section>
      <section className={styles.overviewGrid} aria-label="Aperçu de votre activité">
        <article className={styles.overviewCard}><div className={styles.overviewIcon}><ClipboardList size={19} /></div><div className={styles.overviewText}><h2>Mes réserves</h2><p>Vos réserves affectées et leur statut apparaîtront ici lorsque les données seront connectées.</p></div><span className={styles.pendingTag}>Données à venir</span></article>
        <article className={styles.overviewCard}><div className={styles.overviewIcon}><Clock3 size={19} /></div><div className={styles.overviewText}><h2>Suivi des corrections</h2><p>Les réserves en cours et les levées que vous aurez déclarées seront résumées ici.</p></div><span className={styles.pendingTag}>Données à venir</span></article>
      </section>
    </div>
  );
}
