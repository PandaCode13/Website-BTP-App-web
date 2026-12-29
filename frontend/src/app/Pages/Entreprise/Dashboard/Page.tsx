"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, ClipboardList, Clock3 } from "lucide-react";
import { navigationSections, roleLabels } from "../../../Components/RoleNavigation/navigation";
import styles from "../../Shared/Dashboard.module.css";

type Reserve = { status: "a_traiter" | "en_cours" | "a_valider" | "levee" };

export default function EntrepriseDashboardPage({ email, organizationName }: { email: string; organizationName: string }) {
  const reservesLink = navigationSections.find((section) => section.id === "reserves");
  const displayName = email.split("@")[0].replace(/[._-]+/g, " ");
  const [reserves, setReserves] = useState<Reserve[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    fetch("/api/reserves", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Échec du chargement des réserves");
        setReserves((await response.json()) as Reserve[]);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  const openCount = reserves.filter((reserve) => reserve.status !== "levee").length;
  const reviewCount = reserves.filter((reserve) => reserve.status === "a_valider").length;

  return (
    <div className={styles.dashboard}>
      <header className={styles.welcome}>
        <div><span className={styles.eyebrow}>Bonjour, {displayName} · {organizationName} · {roleLabels.entreprise}</span><h1>Suivez vos interventions</h1><p>Consultez les réserves affectées à votre entreprise, partagez les photos des corrections et transmettez leur levée à la supervision.</p></div>
        <div className={styles.welcomeMark} aria-hidden="true"><BarChart3 size={27} /></div>
      </header>
      <section className={styles.section} aria-labelledby="quick-access-title">
        <div className={styles.sectionHeading}><div><span className={styles.sectionEyebrow}>VOTRE ESPACE</span><h2 id="quick-access-title">Accès rapide</h2></div><span className={styles.roleTag}>{roleLabels.entreprise}</span></div>
        {reservesLink && <div className={styles.shortcutGrid}><Link className={styles.shortcut} href={reservesLink.href}><span className={styles.shortcutIcon}><ClipboardList size={19} /></span><span className={styles.shortcutText}><strong>Mes réserves</strong><span>Consultez les interventions et leurs échéances.</span></span><ArrowRight className={styles.shortcutArrow} size={17} /></Link></div>}
      </section>
      <section className={styles.overviewGrid} aria-label="Aperçu de votre activité">
        <article className={styles.overviewCard}><div className={styles.overviewIcon}><ClipboardList size={19} /></div><div className={styles.overviewText}><h2>Mes réserves</h2><p>{loading ? "Chargement des données…" : loadError ? "Les réserves ne sont pas disponibles." : `${reserves.length} réserve(s) affectée(s) à votre entreprise.`}</p></div><span className={styles.pendingTag}>{loading ? "…" : loadError ? "Erreur" : `${openCount} à traiter`}</span></article>
        <article className={styles.overviewCard}><div className={styles.overviewIcon}><Clock3 size={19} /></div><div className={styles.overviewText}><h2>Corrections à valider</h2><p>Réserves transmises et en attente de vérification par la supervision.</p></div><span className={styles.pendingTag}>{loading ? "…" : `${reviewCount} en attente`}</span></article>
      </section>
    </div>
  );
}
