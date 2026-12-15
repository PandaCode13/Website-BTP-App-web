"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, HardHat, LoaderCircle, LogOut, ShieldAlert } from "lucide-react";
import {
  navigationSections,
  roleLabels,
  type SectionId,
  type UserRole,
} from "./navigation";
import AdminPages from "../../Pages/Admin/Page";
import ConducteurTravauxPages from "../../Pages/ConducteurTravaux/Page";
import EntreprisePages from "../../Pages/Entreprise/Page";
import MaitreOeuvreOPCPages from "../../Pages/MaitreOeuvreOPC/Page";
import styles from "./RoleNavigation.module.css";

const rolePages = {
  admin: AdminPages,
  conducteur_travaux: ConducteurTravauxPages,
  maitre_oeuvre: MaitreOeuvreOPCPages,
  entreprise: EntreprisePages,
};

type SessionUser = {
  id: string;
  email: string;
  role: UserRole;
  organization_id: string;
  organization_name: string;
};

type RoleNavigationProps = { sectionId: SectionId };

export default function RoleNavigation({ sectionId }: RoleNavigationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/login");
          return null;
        }
        if (!response.ok) throw new Error("Impossible de vérifier votre session.");
        return (await response.json()) as SessionUser;
      })
      .then((session) => {
        if (active && session) setUser(session);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Le serveur est indisponible.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function logout() {
    setLoggingOut(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("La déconnexion a échoué. Réessayez.");
      router.replace("/login");
      router.refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Le serveur est indisponible.");
    } finally {
      setLoggingOut(false);
    }
  }

  if (loading) {
    return <div className={styles.centerState}><LoaderCircle className={styles.spinner} size={24} /> Vérification de votre session…</div>;
  }

  if (!user) {
    return <div className={styles.centerState} role="alert">{error || "Redirection vers la connexion…"}</div>;
  }

  const section = navigationSections.find((item) => item.id === sectionId);
  if (!section) return null;

  const canAccess = section.roles.includes(user.role);
  const visibleSections = navigationSections.filter((item) => item.roles.includes(user.role));
  const RolePage = rolePages[user.role];

  return (
    <div className={styles.workspace}>
      <aside className={styles.sidebar}>
        <Link className={styles.brand} href="/dashboard" aria-label="Teknosure, tableau de bord">
          <span className={styles.brandMark}><HardHat size={20} strokeWidth={2.2} /></span>
          <span>teknosure<span className={styles.brandDot}>.</span></span>
        </Link>
        <div className={styles.organization}>
          <span className={styles.organizationLabel}>ORGANISATION</span>
          <strong>{user.organization_name}</strong>
        </div>
        <nav className={styles.navigation} aria-label="Navigation principale">
          <span className={styles.navCaption}>ESPACE DE TRAVAIL</span>
          {visibleSections.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
                href={item.href}
                key={item.id}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.9} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className={styles.sidebarFoot}>
          <span className={styles.roleBadge}>{roleLabels[user.role]}</span>
          <span className={styles.sidebarEmail}>{user.email}</span>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <span className={styles.topbarEyebrow}>{roleLabels[user.role]}</span>
            <strong>{user.email}</strong>
          </div>
          <Link className={styles.profileShortcut} href="/profil">Mon profil <ArrowRight size={15} /></Link>
        </header>

        <div className={styles.content}>
          {canAccess ? (
            sectionId === "dashboard" ? (
              <RolePage sectionId={sectionId} email={user.email} organizationName={user.organization_name} />
            ) : (
            <>
              <div className={styles.pageHeading}>
                <span className={styles.pageEyebrow}>{user.organization_name}</span>
                <h1>{section.label === "Profil / Déconnexion" ? "Profil" : section.label}</h1>
                <p>{section.description}</p>
              </div>

              {sectionId === "profil" ? (
                <section className={styles.panel} aria-label="Informations du profil">
                  <div className={styles.panelHeader}>
                    <div className={styles.avatar}>{user.email.slice(0, 1).toUpperCase()}</div>
                    <div><h2>Informations du compte</h2><p>Votre session Teknosure</p></div>
                  </div>
                  <dl className={styles.profileDetails}>
                    <div><dt>Adresse e-mail</dt><dd>{user.email}</dd></div>
                    <div><dt>Rôle</dt><dd>{roleLabels[user.role]}</dd></div>
                    <div><dt>Organisation</dt><dd>{user.organization_name}</dd></div>
                  </dl>
                  {error && <p className={styles.error} role="alert">{error}</p>}
                  <button className={styles.logoutButton} type="button" onClick={logout} disabled={loggingOut}>
                    {loggingOut ? <LoaderCircle className={styles.spinner} size={17} /> : <LogOut size={17} />}
                    {loggingOut ? "Déconnexion…" : "Se déconnecter"}
                  </button>
                </section>
              ) : (
                <RolePage sectionId={sectionId} email={user.email} organizationName={user.organization_name} />
              )}
            </>
            )
          ) : (
            <section className={styles.denied} role="alert">
              <div className={styles.panelIcon}><ShieldAlert size={20} /></div>
              <h1>Accès non autorisé</h1>
              <p>Cette page n’est pas disponible pour le rôle « {roleLabels[user.role]} ».</p>
              <Link className={styles.backLink} href="/dashboard">Retour au tableau de bord <ArrowRight size={16} /></Link>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
