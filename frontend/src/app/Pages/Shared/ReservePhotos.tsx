"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import imageCompression from "browser-image-compression";
import styles from "./ReservePhotos.module.css";

export type ReservePhoto = {
  id: string;
  original_name: string;
  url: string;
  phase: "avant" | "apres";
};

const MAX_PHOTOS = 5;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

async function compressPhoto(file: File) {
  const compressed = await imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    fileType: "image/jpeg",
    // Le worker de la bibliothèque charge son code depuis un CDN externe.
    useWebWorker: false,
  });
  return new File([compressed], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, { type: "image/jpeg" });
}

type PhotoPickerProps = {
  label: string;
  photos: File[];
  onChange: (photos: File[]) => void;
  disabled?: boolean;
};

export function PhotoPicker({ label, photos, onChange, disabled = false }: PhotoPickerProps) {
  const [compressing, setCompressing] = useState(false);
  const [message, setMessage] = useState("");
  const blocked = disabled || compressing || photos.length >= MAX_PHOTOS;

  async function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!selected.length) return;

    const accepted = selected.filter((file) => ACCEPTED_TYPES.includes(file.type));
    const kept = accepted.slice(0, MAX_PHOTOS - photos.length);
    const problems: string[] = [];
    if (accepted.length < selected.length) problems.push("Formats acceptés : JPG, PNG et WEBP.");
    if (kept.length < accepted.length) problems.push(`${MAX_PHOTOS} photos maximum : les suivantes ont été ignorées.`);

    setCompressing(true);
    const results = await Promise.allSettled(kept.map(compressPhoto));
    const ready = results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
    if (ready.length < kept.length) problems.push("Une photo est illisible et n’a pas été ajoutée.");
    setMessage(problems.join(" "));
    setCompressing(false);
    if (ready.length) onChange([...photos, ...ready]);
  }

  return (
    <div className={styles.picker}>
      <span className={styles.label}>{label}</span>
      <label className={`${styles.button} ${blocked ? styles.blocked : ""}`}>
        <ImagePlus size={17} />
        {compressing ? "Préparation des photos…" : "Ajouter des photos"}
        <input type="file" accept={ACCEPTED_TYPES.join(",")} multiple disabled={blocked} onChange={(event) => void addPhotos(event)} />
      </label>
      {photos.length > 0 && (
        <ul className={styles.files}>
          {photos.map((photo, index) => (
            <li key={`${photo.name}-${index}`}>
              <span>{photo.name}</span>
              <button type="button" disabled={disabled || compressing} aria-label={`Retirer ${photo.name}`} onClick={() => onChange(photos.filter((_, position) => position !== index))}><X size={14} /></button>
            </li>
          ))}
        </ul>
      )}
      <span className={styles.helper}>{photos.length}/{MAX_PHOTOS} photos · JPG, PNG ou WEBP · compressées automatiquement</span>
      {message && <span className={styles.message} role="alert">{message}</span>}
    </div>
  );
}

export function PhotoGroup({ photos }: { photos: ReservePhoto[] }) {
  const groups = [
    { title: "Avant", items: photos.filter((photo) => photo.phase === "avant") },
    { title: "Après", items: photos.filter((photo) => photo.phase === "apres") },
  ].filter((group) => group.items.length > 0);
  if (!groups.length) return null;

  return (
    <div className={styles.groups}>
      {groups.map((group) => (
        <section className={styles.group} key={group.title} aria-label={`Photos ${group.title.toLowerCase()}`}>
          <h4>{group.title}</h4>
          <div className={styles.thumbnails}>
            {group.items.map((photo) => (
              <a href={photo.url} target="_blank" rel="noreferrer" key={photo.id}>
                {/* Photo protégée par la session : l’optimiseur de Next.js ne peut pas la lire. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt={`${group.title} : ${photo.original_name}`} loading="lazy" />
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
