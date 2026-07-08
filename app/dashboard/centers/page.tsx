"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Power, Trash2, MapPin, Phone, User, Droplets, Mail } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { api } from "@/lib/api";
import { useT } from "@/components/layout/LangProvider";
import { translateRegionName } from "@/lib/i18n";
import type { Center } from "@/types";

const MOCK_CENTERS: Center[] = [
  {
    id: "C01",
    nom: "CNTS Nouakchott — Site principal",
    region: "Nouakchott Ouest",
    adresse: "Ancien hôpital Sabah, derrière l'hôpital national",
    telephone: "45 24 21 80",
    responsable: "Direction CNTS",
    actif: true,
    nombreDons: 27400,
    capacite: 120,
  },
  {
    id: "C02",
    nom: "CNTS — Site mobile Nouakchott",
    region: "Nouakchott Ouest",
    adresse: "En face de la banque BCI, avenue Gamal Abdel Nasser, à proximité de la BMCI",
    telephone: "45 24 21 80",
    responsable: "Équipe mobile CNTS",
    actif: true,
    nombreDons: 4200,
    capacite: 40,
  },
  {
    id: "C03",
    nom: "CRTS Kiffa",
    region: "Assaba",
    adresse: "Centre Régional de Transfusion Sanguine — Wilaya de l'Assaba",
    telephone: "",
    responsable: "Direction CRTS Kiffa",
    actif: true,
    nombreDons: 5796,
    capacite: 35,
  },
];

function CenterModal({
  center,
  onClose,
  onSave,
}: {
  center?: Center;
  onClose: () => void;
  onSave: (data: Partial<Center>) => void;
}) {
  const { t } = useT();
  const [form, setForm] = useState<Partial<Center>>(
    center ?? { nom: "", region: "", adresse: "", telephone: "", responsable: "", capacite: 20, actif: true }
  );

  function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    onSave(form);
  }

  const fields: { key: keyof Center; label: string; type: string }[] = [
    { key: "nom", label: t.field_center_name, type: "text" },
    { key: "region", label: t.col_wilaya, type: "text" },
    { key: "adresse", label: t.field_address, type: "text" },
    { key: "telephone", label: t.field_phone, type: "tel" },
    { key: "responsable", label: t.field_manager, type: "text" },
    { key: "capacite", label: t.field_capacity, type: "number" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <div className="bg-white/90 backdrop-blur rounded-2xl border border-primary/10 shadow-card w-full max-w-lg">
        <div className="p-6 border-b border-primary/10">
          <h2 className="text-lg font-black text-primary">
            {center ? t.edit_center : t.add_center}
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {fields.map(({ key, label, type }) => (
            <div key={key}>
              <label className="block text-xs font-black text-primary/60 mb-1 uppercase tracking-[0.18em]">
                {label}
              </label>
              <input
                type={type}
                value={String(form[key] ?? "")}
                onChange={(e) =>
                  setForm((f) => ({ ...f, [key]: type === "number" ? Number(e.target.value) : e.target.value }))
                }
                className="w-full px-4 py-2.5 rounded-2xl border border-primary/20 text-sm font-bold text-primary outline-none focus:border-primary/50 transition-colors bg-beige/50 focus:bg-white/80"
                required
              />
            </div>
          ))}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full border border-primary/25 text-sm font-bold text-primary/60 hover:bg-primary/5 transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-full bg-primary text-cream text-sm font-black hover:bg-primary-hover transition-colors shadow-card-sm"
            >
              {center ? t.btn_save : t.btn_create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CentersPage() {
  const { t, lang } = useT();
  const [centers, setCenters] = useState<Center[]>(MOCK_CENTERS);
  const [modal, setModal] = useState<{ open: boolean; center?: Center }>({ open: false });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [actionError, setActionError] = useState(false);

  useEffect(() => {
    api
      .getCenters()
      .then((cs) => { setCenters(cs); setOffline(false); })
      .catch(() => setOffline(true));
  }, []);

  async function handleSave(data: Partial<Center>) {
    try {
      if (modal.center) {
        const updated = await api.updateCenter(modal.center.id, data);
        setCenters((cs) => cs.map((c) => (c.id === modal.center!.id ? updated : c)));
      } else {
        const created = await api.createCenter(data);
        setCenters((cs) => [...cs, created]);
      }
      setActionError(false);
      setModal({ open: false });
    } catch {
      setActionError(true);
      setModal({ open: false });
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.deleteCenter(id);
      setCenters((cs) => cs.filter((c) => c.id !== id));
      setActionError(false);
    } catch {
      setActionError(true);
    }
    setConfirmDeleteId(null);
  }

  async function handleToggle(c: Center) {
    try {
      const updated = await api.toggleCenter(c.id, !c.actif);
      setCenters((cs) => cs.map((x) => (x.id === c.id ? updated : x)));
      setActionError(false);
    } catch {
      setActionError(true);
    }
  }

  // capacity is per day; some real centers have capacite = 0 → avoid NaN / Infinity
  function usagePct(c: Center): number {
    if (!c.capacite || c.capacite <= 0) return 0;
    return Math.min(100, Math.round((c.nombreDons / (c.capacite * 365)) * 100));
  }

  return (
    <>
      <Header title={t.centers_title} subtitle={`${centers.length} ${t.centers_count}`} />
      <div className="p-6 space-y-6">
        {offline && <AlertBanner message={t.offline_banner} />}
        {actionError && <AlertBanner message={t.action_failed} />}
        {/* CNTS contact info banner */}
        <div className="bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card-sm px-6 py-4 flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs font-black text-primary/40 uppercase tracking-[0.18em] mb-1">{t.cnts_contact}</p>
            <p className="text-sm font-bold text-primary">{t.cnts_name}</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <a href="tel:45242180" className="flex items-center gap-1.5 text-sm font-bold text-primary/70 hover:text-primary transition-colors">
              <Phone className="w-3.5 h-3.5" /> 45 24 21 80
            </a>
            <a href="mailto:cntsrim@gmail.com" className="flex items-center gap-1.5 text-sm font-bold text-primary/70 hover:text-primary transition-colors">
              <Mail className="w-3.5 h-3.5" /> cntsrim@gmail.com
            </a>
            <a href="mailto:infoscnts@gmail.com" className="flex items-center gap-1.5 text-sm font-bold text-primary/70 hover:text-primary transition-colors">
              <Mail className="w-3.5 h-3.5" /> infoscnts@gmail.com
            </a>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => setModal({ open: true })}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-cream rounded-full text-sm font-black hover:bg-primary-hover transition-colors shadow-card-sm"
          >
            <Plus className="w-4 h-4" /> {t.add_center}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {centers.map((c) => (
            <div
              key={c.id}
              className={`bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card p-6 space-y-4 transition-opacity ${c.actif ? "" : "opacity-60"}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-black text-primary text-base leading-snug">{c.nom}</h3>
                  <p className="text-xs font-bold text-primary/50 mt-0.5">{translateRegionName(c.region, lang)}</p>
                </div>
                <span
                  className={`text-xs font-black px-2 py-1 rounded-xl shrink-0 ml-2 ${
                    c.actif ? "bg-success-light text-success" : "bg-sand text-primary/50"
                  }`}
                >
                  {c.actif ? t.active : t.inactive}
                </span>
              </div>

              <div className="space-y-2">
                {[
                  ...(c.adresse ? [{ Icon: MapPin, text: c.adresse }] : []),
                  ...(c.telephone ? [{ Icon: Phone, text: c.telephone }] : []),
                  ...(c.responsable ? [{ Icon: User, text: c.responsable }] : []),
                  { Icon: Droplets, text: `${(c.nombreDons ?? 0).toLocaleString("fr-FR")} ${t.series_dons} · ${t.field_capacity} ${c.capacite}` },
                ].map(({ Icon, text }) => (
                  <div key={text} className="flex items-start gap-2 text-sm font-semibold text-primary/60">
                    <Icon className="w-3.5 h-3.5 text-primary/30 mt-0.5 shrink-0" />
                    {text}
                  </div>
                ))}
              </div>

              {/* Capacity bar */}
              <div>
                <div className="flex justify-between text-xs font-bold text-primary/40 mb-1">
                  <span>{t.annual_use}</span>
                  <span>{usagePct(c)}%</span>
                </div>
                <div className="w-full h-2 bg-sand rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${usagePct(c)}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setModal({ open: true, center: c })}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-2xl border border-primary/20 text-xs font-black text-primary/60 hover:border-primary/50 hover:text-primary transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" /> {t.btn_edit}
                </button>
                <button
                  onClick={() => handleToggle(c)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-2xl text-xs font-black transition-colors ${
                    c.actif
                      ? "border border-primary/20 text-primary/60 hover:border-primary/50 hover:text-primary"
                      : "border border-success text-success hover:bg-success-light"
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  {c.actif ? t.btn_deactivate : t.btn_activate}
                </button>
                {confirmDeleteId === c.id ? (
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="flex-1 flex items-center justify-center py-2 px-2 rounded-2xl bg-primary text-cream text-xs font-black hover:bg-primary-hover transition-colors"
                    >
                      {t.confirm}
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="flex-1 flex items-center justify-center py-2 px-2 rounded-2xl border border-primary/20 text-xs font-bold text-primary/50 hover:border-primary/40 transition-colors"
                    >
                      {t.cancel}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDeleteId(c.id)}
                    className="w-9 flex items-center justify-center py-2 rounded-2xl border border-primary/10 text-primary/30 hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {modal.open && (
        <CenterModal
          center={modal.center}
          onClose={() => setModal({ open: false })}
          onSave={handleSave}
        />
      )}
    </>
  );
}
