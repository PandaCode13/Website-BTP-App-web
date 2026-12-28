"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  ImagePlus,
  MapPin,
  MessageSquare,
  Play,
  Send,
} from "lucide-react";
import styles from "./ReservesList.module.css";

type ReserveStatus = "a_traiter" | "en_cours" | "a_valider" | "levee";
type ReservePhoto = {
  id: string;
  original_name: string;
  content_type: string;
  url: string;
};
type ReserveUpdate = {
  id: string;
  status: ReserveStatus;
  comment: string | null;
  author: string;
  created_at: string;
  photos: ReservePhoto[];
};
type Reserve = {
  id: string;
  title: string;
  chantier: string;
  location: string;
  supervisor: string;
  due_date: string | null;
  status: ReserveStatus;
  updates: ReserveUpdate[];
  photos: ReservePhoto[];
};

const statusLabels: Record<ReserveStatus, string> = {
  a_traiter: "À traiter",
  en_cours: "En cours",
  a_valider: "À valider",
  levee: "Levée",
};

function errorMessage(payload: unknown) {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "detail" in payload &&
    typeof payload.detail === "string"
  ) {
    return payload.detail;
  }
  return "La mise à jour n’a pas abouti. Réessayez.";
}

function formatDate(value: string | null) {
  if (!value) return "Non définie";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(
    new Date(`${value}T12:00:00`),
  );
}

export default function ReservesList() {
  const [reserves, setReserves] = useState<Reserve[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"toutes" | ReserveStatus>("toutes");
  const [query, setQuery] = useState("");
  const [activeReserve, setActiveReserve] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);

  const loadReserves = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/reserves", { cache: "no-store" });
      if (!response.ok) throw new Error(errorMessage(await response.json()));
      setReserves((await response.json()) as Reserve[]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de charger les réserves.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReserves();
  }, [loadReserves]);

  const visibleReserves = useMemo(
    () =>
      reserves.filter((reserve) => {
        const matchesStatus = filter === "toutes" || reserve.status === filter;
        const normalizedQuery = query.trim().toLocaleLowerCase("fr");
        const matchesText =
          !normalizedQuery ||
          `${reserve.id} ${reserve.title} ${reserve.chantier} ${reserve.location}`
            .toLocaleLowerCase("fr")
            .includes(normalizedQuery);
        return matchesStatus && matchesText;
      }),
    [filter, query, reserves],
  );

  async function startWork(reserve: Reserve) {
    setSaving(true);
    setError("");
    try {
      const body = new FormData();
      body.set("status", "en_cours");
      const response = await fetch(`/api/reserves/${reserve.id}/updates`, {
        method: "POST",
        body,
      });
      const payload: unknown = await response.json();
      if (!response.ok) throw new Error(errorMessage(payload));
      setReserves((current) =>
        current.map((item) =>
          item.id === reserve.id ? (payload as Reserve) : item,
        ),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de démarrer l’intervention.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function submitLift(reserve: Reserve) {
    setSaving(true);
    setError("");
    try {
      const body = new FormData();
      body.set("status", "a_valider");
      body.set("comment", comment);
      photos.forEach((photo) => body.append("photos", photo));
      const response = await fetch(`/api/reserves/${reserve.id}/updates`, {
        method: "POST",
        body,
      });
      const payload: unknown = await response.json();
      if (!response.ok) throw new Error(errorMessage(payload));
      setReserves((current) =>
        current.map((item) =>
          item.id === reserve.id ? (payload as Reserve) : item,
        ),
      );
      setActiveReserve(null);
      setComment("");
      setPhotos([]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de transmettre la levée.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={styles.list} aria-label="Réserves de votre entreprise">
      <div className={styles.intro}>
        <div>
          <span className={styles.eyebrow}>SUIVI DES INTERVENTIONS</span>
          <h2>Les réserves affectées à votre entreprise</h2>
          <p>
            Ajoutez un commentaire et des photos, puis transmettez vos
            corrections à la supervision.
          </p>
        </div>
        <span className={styles.count}>
          {reserves.length} réserve{reserves.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className={styles.toolbar}>
        <label className={styles.searchLabel}>
          Rechercher
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Référence, chantier…"
          />
        </label>
        <label className={styles.filterLabel}>
          État
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as typeof filter)}
          >
            <option value="toutes">Tous les états</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className={styles.empty}>Chargement des réserves…</p>
      ) : visibleReserves.length ? (
        visibleReserves.map((reserve) => (
          <article className={styles.card} key={reserve.id}>
            <div className={styles.cardTop}>
              <span className={styles.id}>
                {reserve.id.slice(0, 8).toUpperCase()}
              </span>
              <span className={`${styles.status} ${styles[reserve.status]}`}>
                {statusLabels[reserve.status]}
              </span>
            </div>
            <h3>{reserve.title}</h3>
            <p className={styles.site}>
              {reserve.chantier} · {reserve.location}
            </p>
            <div className={styles.details}>
              <span>
                <CalendarDays size={15} />
                Échéance : {formatDate(reserve.due_date)}
              </span>
              <span>
                <MapPin size={15} />
                Supervision : {reserve.supervisor}
              </span>
            </div>

            {reserve.updates.length > 0 && (
              <div className={styles.updates}>
                {reserve.updates.map((update) => (
                  <div className={styles.update} key={update.id}>
                    <span className={styles.updateMeta}>
                      <Clock3 size={13} />
                      {update.author} ·{" "}
                      {new Intl.DateTimeFormat("fr-FR", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(update.created_at))}
                    </span>
                    {update.comment && (
                      <p>
                        <MessageSquare size={14} />
                        {update.comment}
                      </p>
                    )}
                    {update.photos.length > 0 && (
                      <div className={styles.photoLinks}>
                        {update.photos.map((photo) => (
                          <a
                            href={photo.url}
                            target="_blank"
                            rel="noreferrer"
                            key={photo.id}
                          >
                            <img src={photo.url} alt={photo.original_name} />
                            <span>{photo.original_name}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {reserve.status === "a_traiter" && (
              <button
                className={styles.actionButton}
                type="button"
                disabled={saving}
                onClick={() => void startWork(reserve)}
              >
                <Play size={16} />
                Démarrer l’intervention
              </button>
            )}
            {reserve.status === "en_cours" && activeReserve !== reserve.id && (
              <button
                className={styles.actionButton}
                type="button"
                onClick={() => {
                  setActiveReserve(reserve.id);
                  setComment("");
                  setPhotos([]);
                }}
              >
                <CheckCircle2 size={17} />
                Déclarer la réserve levée
              </button>
            )}
            {reserve.status === "en_cours" && activeReserve === reserve.id && (
              <div className={styles.updateForm}>
                <label>
                  Commentaire de l’intervention
                  <textarea
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Décrivez les travaux réalisés…"
                    rows={3}
                  />
                </label>
                <label className={styles.fileButton}>
                  <ImagePlus size={17} />
                  Ajouter des photos
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(event) =>
                      setPhotos(
                        Array.from(event.target.files ?? []).slice(0, 5),
                      )
                    }
                  />
                </label>
                {photos.length > 0 && (
                  <span className={styles.fileNames}>
                    {photos.map((photo) => photo.name).join(" · ")}
                  </span>
                )}
                <span className={styles.helper}>
                  JPG, PNG ou WEBP · 5 photos maximum · 10 Mo par photo
                </span>
                <div className={styles.formActions}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={() => setActiveReserve(null)}
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    className={styles.actionButton}
                    disabled={saving || !comment.trim()}
                    onClick={() => void submitLift(reserve)}
                  >
                    <Send size={16} />
                    Transmettre à la supervision
                  </button>
                </div>
              </div>
            )}
            {reserve.status === "a_valider" && (
              <p className={styles.pending}>
                <Clock3 size={15} />
                Votre correction attend la validation de la supervision.
              </p>
            )}
            {reserve.status === "levee" && (
              <p className={styles.done}>
                <CheckCircle2 size={15} />
                Réserve validée et clôturée.
              </p>
            )}
          </article>
        ))
      ) : (
        <p className={styles.empty}>
          {reserves.length
            ? "Aucune réserve ne correspond à ces filtres."
            : "Aucune réserve n’est actuellement affectée à votre entreprise."}
        </p>
      )}
    </section>
  );
}
