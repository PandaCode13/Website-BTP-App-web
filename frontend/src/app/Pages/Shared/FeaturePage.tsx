import styles from "./FeaturePage.module.css";

type FeaturePageProps = { title: string; description: string };

export default function FeaturePage({ title, description }: FeaturePageProps) {
  return (
    <section className={styles.panel}>
        <span className={styles.badge}>CONTENU À CONSTRUIRE</span>
        <h2>{title} — espace dédié</h2>
        <p>{description} Le contenu métier sera développé dans le dossier correspondant à ce rôle.</p>
    </section>
  );
}
