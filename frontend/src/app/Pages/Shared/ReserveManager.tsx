"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Building2, CalendarDays, ClipboardList, MapPin, Plus, UserRound } from "lucide-react";
import { PhotoGroup, PhotoPicker, type ReservePhoto } from "./ReservePhotos";
import styles from "./ReserveManager.module.css";

type Company = { id: string; name: string };
type Reserve = {
  id: string;
  organization_name: string;
  title: string;
  chantier: string;
  location: string;
  supervisor: string;
  due_date: string | null;
  status: string;
  updates: { id: string; comment: string | null; author: string; created_at: string }[];
  photos: ReservePhoto[];
};

const labels: Record<string, string> = { a_traiter: "À traiter", en_cours: "En cours", a_valider: "À valider", levee: "Levée" };

async function responseError(response: Response) {
  try {
    const body = await response.json();
    if (typeof body.detail === "string") return body.detail;
  } catch { /* Keep the fallback below for non-JSON responses. */ }
  return "La requête n’a pas abouti. Réessayez.";
}

export default function ReserveManager({ title, description }: { title: string; description: string }) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [reserves, setReserves] = useState<Reserve[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [form, setForm] = useState({ title: "", chantier: "", location: "", supervisor: "", due_date: "" });

  useEffect(() => {
    Promise.all([
      fetch("/api/reserves/organizations", { cache: "no-store" }),
      fetch("/api/reserves", { cache: "no-store" }),
    ])
      .then(async ([companiesResponse, reservesResponse]) => {
        if (!companiesResponse.ok) throw new Error(await responseError(companiesResponse));
        if (!reservesResponse.ok) throw new Error(await responseError(reservesResponse));
        const [companyData, reserveData] = await Promise.all([companiesResponse.json(), reservesResponse.json()]);
        setCompanies(companyData as Company[]);
        setReserves(reserveData as Reserve[]);
        if (companyData.length) setOrganizationId(companyData[0].id);
      })
      .catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : "Impossible de charger les données."))
      .finally(() => setLoading(false));
  }, []);

  async function createReserve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!photos.length) {
      setError("Ajoutez au moins une photo du défaut.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const body = new FormData();
      body.set("organization_id", organizationId);
      Object.entries(form).forEach(([name, value]) => { if (value) body.set(name, value); });
      photos.forEach((photo) => body.append("photos", photo));
      const response = await fetch("/api/reserves", { method: "POST", body });
      if (!response.ok) throw new Error(await responseError(response));
      const reserve = await response.json() as Reserve;
      setReserves((current) => [reserve, ...current]);
      setPhotos([]);
      setForm({ title: "", chantier: "", location: "", supervisor: "", due_date: "" });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Impossible de créer la réserve.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.heading}><span className={styles.eyebrow}>SUIVI DE CHANTIER</span><h2>{title}</h2><p>{description}</p></header>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <section className={styles.panel}>
        <div className={styles.panelHeading}><span className={styles.icon}><Plus size={18} /></span><div><h3>Créer une réserve</h3><p>Elle sera enregistrée et visible par l’entreprise intervenante sélectionnée.</p></div></div>
        {companies.length ? <form className={styles.form} onSubmit={createReserve}>
          <div className={styles.wide}><PhotoPicker key={reserves.length} label="Photos du défaut (obligatoire)" photos={photos} onChange={(next) => { setPhotos(next); setError(""); }} disabled={saving} /></div>
          <label className={styles.wide}><span><Building2 size={15} />Entreprise intervenante</span><select required value={organizationId} onChange={(event) => setOrganizationId(event.target.value)}>{companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}</select></label>
          <label className={styles.wide}><span><ClipboardList size={15} />Description de la réserve</span><input required minLength={3} maxLength={240} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Ex. Reprendre le joint autour de la baignoire" /></label>
          <label><span><Building2 size={15} />Chantier</span><input required value={form.chantier} onChange={(event) => setForm({ ...form, chantier: event.target.value })} /></label>
          <label><span><MapPin size={15} />Emplacement</span><input required value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></label>
          <label><span><UserRound size={15} />Contact supervision</span><input required value={form.supervisor} onChange={(event) => setForm({ ...form, supervisor: event.target.value })} /></label>
          <label><span><CalendarDays size={15} />Échéance</span><input type="date" value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} /></label>
          <button className={styles.submit} disabled={saving || loading}>{saving ? "Enregistrement…" : "Enregistrer la réserve"}</button>
        </form> : <p className={styles.empty}>{loading ? "Chargement des entreprises…" : "Aucune entreprise intervenante n’est encore enregistrée."}</p>}
      </section>
      <section className={styles.panel}>
        <div className={styles.panelHeading}><span className={styles.icon}><ClipboardList size={18} /></span><div><h3>Réserves enregistrées</h3><p>{reserves.length} réserve(s) en base de données</p></div></div>
        {loading ? <p className={styles.empty}>Chargement…</p> : reserves.length ? <div className={styles.rows}>{reserves.map((reserve) => <article className={styles.row} key={reserve.id}><div><strong>{reserve.title}</strong><span>{reserve.chantier} · {reserve.location}</span><small>{reserve.organization_name} · {reserve.supervisor}</small>{reserve.updates.map((update) => update.comment && <p className={styles.comment} key={update.id}>{update.author} : {update.comment}</p>)}<PhotoGroup photos={reserve.photos} /></div><span className={`${styles.status} ${styles[reserve.status] ?? ""}`}>{labels[reserve.status] ?? reserve.status}</span></article>)}</div> : <p className={styles.empty}>Aucune réserve n’a encore été créée.</p>}
      </section>
    </div>
  );
}
