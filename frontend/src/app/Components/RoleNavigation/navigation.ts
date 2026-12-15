import {
  Building2,
  CheckCheck,
  ClipboardList,
  LayoutDashboard,
  Settings,
  Users,
  UserRound,
  FileBarChart,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type UserRole = "admin" | "conducteur_travaux" | "maitre_oeuvre" | "entreprise";

export type SectionId =
  | "dashboard"
  | "chantiers"
  | "reserves"
  | "a-valider"
  | "entreprises"
  | "utilisateurs"
  | "rapports"
  | "parametres"
  | "profil";

export type NavigationSection = {
  id: SectionId;
  label: string;
  href: string;
  icon: LucideIcon;
  roles: UserRole[];
  description: string;
};

export const roleLabels: Record<UserRole, string> = {
  admin: "Administrateur",
  conducteur_travaux: "Conducteur de travaux",
  maitre_oeuvre: "Maître d’œuvre / OPC",
  entreprise: "Entreprise intervenante",
};

export const navigationSections: NavigationSection[] = [
  {
    id: "dashboard",
    label: "Tableau de bord",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "conducteur_travaux", "maitre_oeuvre", "entreprise"],
    description: "Votre espace de suivi des réserves et des chantiers.",
  },
  {
    id: "chantiers",
    label: "Chantiers",
    href: "/chantiers",
    icon: Building2,
    roles: ["admin", "conducteur_travaux", "maitre_oeuvre"],
    description: "Consultez les chantiers et leurs informations.",
  },
  {
    id: "reserves",
    label: "Réserves",
    href: "/reserves",
    icon: ClipboardList,
    roles: ["admin", "conducteur_travaux", "maitre_oeuvre", "entreprise"],
    description: "Retrouvez et suivez les réserves de chantier.",
  },
  {
    id: "a-valider",
    label: "À valider",
    href: "/a-valider",
    icon: CheckCheck,
    roles: ["conducteur_travaux", "maitre_oeuvre"],
    description: "Examinez les levées de réserves déclarées.",
  },
  {
    id: "entreprises",
    label: "Entreprises",
    href: "/entreprises",
    icon: Building2,
    roles: ["admin", "conducteur_travaux"],
    description: "Gérez ou consultez les entreprises intervenantes.",
  },
  {
    id: "utilisateurs",
    label: "Utilisateurs",
    href: "/utilisateurs",
    icon: Users,
    roles: ["admin"],
    description: "Gérez les utilisateurs et leurs rôles.",
  },
  {
    id: "rapports",
    label: "Rapports",
    href: "/rapports",
    icon: FileBarChart,
    roles: ["admin", "conducteur_travaux", "maitre_oeuvre"],
    description: "Consultez et exportez les rapports de suivi.",
  },
  {
    id: "parametres",
    label: "Paramètres",
    href: "/parametres",
    icon: Settings,
    roles: ["admin"],
    description: "Configurez les paramètres de l’organisation.",
  },
  {
    id: "profil",
    label: "Profil / Déconnexion",
    href: "/profil",
    icon: UserRound,
    roles: ["admin", "conducteur_travaux", "maitre_oeuvre", "entreprise"],
    description: "Consultez votre compte ou fermez votre session.",
  },
];
