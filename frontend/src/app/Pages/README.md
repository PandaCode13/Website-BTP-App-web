# Organisation des pages

Les routes publiques Next.js restent dans `src/app/<route>/page.tsx`. Ces fichiers servent de points d'entrée et délèguent l'affichage à `Pages/Workspace/Page.tsx`.

Le shell connecté et la navigation partagée sont dans `Components/RoleNavigation`. Les règles d'affichage des rubriques par rôle sont définies dans `Components/RoleNavigation/navigation.ts`.

Le contenu métier est rangé par rôle afin que chaque personne puisse travailler dans le dossier du profil concerné :

```text
Pages/
  Admin/
    Dashboard/Page.tsx
    Chantiers/Page.tsx
    Reserves/Page.tsx
    Entreprises/Page.tsx
    Utilisateurs/Page.tsx
    Rapports/Page.tsx
    Parametres/Page.tsx
    Page.tsx                 # répartiteur des pages admin
  ConducteurTravaux/
    Dashboard/Page.tsx
    Chantiers/Page.tsx
    Reserves/Page.tsx
    AValider/Page.tsx
    Entreprises/Page.tsx
    Rapports/Page.tsx
    Page.tsx                 # répartiteur des pages conducteur
  MaitreOeuvreOPC/
    Dashboard/Page.tsx
    Chantiers/Page.tsx
    Reserves/Page.tsx
    AValider/Page.tsx
    Rapports/Page.tsx
    Page.tsx                 # répartiteur des pages maître d'œuvre
  Entreprise/
    Dashboard/Page.tsx
    Reserves/Page.tsx
    Page.tsx                 # répartiteur des pages entreprise
  Shared/
    Dashboard.module.css
    FeaturePage.tsx
    FeaturePage.module.css
```

Chaque rubrique accessible a un composant dans le dossier du rôle correspondant. Les fichiers `Pages/<Rôle>/Page.tsx` distribuent la route active vers le bon composant. Les tableaux de bord sont déjà distincts par rôle ; les autres pages ont leur emplacement et un contenu provisoire. Remplacer ce contenu dans le fichier dédié à la rubrique, sans déplacer le point d'entrée Next.js. Les éléments réellement communs peuvent rester dans `Components/` ou `Pages/Shared/`.

Le profil et la déconnexion restent dans le shell partagé, car leur comportement est identique pour les quatre rôles.
