"use client";

import { useEffect, useState, useCallback } from "react";
import { X } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { FilterBar } from "@/components/ui/FilterBar";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { api } from "@/lib/api";
import { useT } from "@/components/layout/LangProvider";
import { translateRegionName } from "@/lib/i18n";
import { REGIONS } from "@/lib/regions";
import type { Evaluation, FilterOptions } from "@/types";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const NOMS = ["Ould Cheikh", "Mint Ahmed", "Diallo", "Ba", "Ould Brahim", "Mint Mohamed"];
const PRENOMS = ["Mohamed", "Fatima", "Ibrahima", "Mariam", "Ahmed", "Aminata"];

const riskStyles = {
  faible: "bg-success-light text-success",
  modere: "bg-sand text-amber",
  eleve: "bg-primary-light text-primary",
};

// Mirrors the donor-app eligibility quiz (C:\blooddon\blood-don/app/test/page.tsx):
// blocking questions stop the test early and each maps to a specific cooldown.
const BLOCKING_REASONS = [
  { motif: "Fievre", recommandation: "Attendre la disparition complete de la fievre, puis revenir dans 14 jours." },
  { motif: "Visite chez le dentiste", recommandation: "Attendre la cicatrisation, puis revenir dans 7 jours." },
  { motif: "Asthme", recommandation: "Attendre la stabilisation du traitement, puis revenir dans 60 jours." },
  { motif: "Chirurgie recente", recommandation: "Attendre la fin de la convalescence, puis revenir dans 90 jours." },
  { motif: "Morsure animale recente", recommandation: "Attendre la fin de la surveillance medicale, puis revenir dans 90 jours." },
  { motif: "Maladie infectieuse", recommandation: "Terminer le traitement et obtenir un avis medical avant de revenir (delai de 180 jours)." },
  { motif: "Voyage en zone de paludisme", recommandation: "Respecter le delai de securite post-paludisme avant de revenir (180 jours)." },
];

const NON_BLOCKING_ANSWERS: Record<string, [string, string]> = {
  "Maladie chronique": ["Non", "Oui"],
  "Don recent": ["Non", "Oui"],
  "Medicaments reguliers": ["Non", "Oui"],
  "Problemes respiratoires": ["Non", "Oui"],
  "Antecedents d'evanouissement": ["Non", "Oui"],
  "Peur du sang ou des aiguilles": ["Non", "Oui"],
  "Etourdissements en se levant": ["Non", "Oui"],
  Fatigue: ["Non", "Oui"],
  Vertiges: ["Non", "Oui"],
  "Sommeil insuffisant": ["Non", "Oui"],
};
const NON_BLOCKING_KEYS = Object.keys(NON_BLOCKING_ANSWERS);

const MOCK_EVALS: Evaluation[] = Array.from({ length: 40 }, (_, i) => {
  const niveauRisque = (["faible", "modere", "eleve"] as const)[i % 3];
  const eligible = i % 3 !== 1;
  const blocked = BLOCKING_REASONS[i % BLOCKING_REASONS.length];
  const flaggedKey = NON_BLOCKING_KEYS[i % NON_BLOCKING_KEYS.length];

  const reponses: Record<string, string | number> = {
    Age: 19 + (i % 40),
    Poids: 52 + (i % 45),
    "Repas recent": "Oui",
    "Bonne hydratation": i % 5 === 0 ? "Non" : "Oui",
  };

  if (!eligible) {
    reponses[blocked.motif] = "Oui";
  } else if (niveauRisque !== "faible") {
    reponses[flaggedKey] = "Oui";
  }

  return {
    id: `E${String(i + 1).padStart(3, "0")}`,
    donorId: `D${String(i + 1).padStart(3, "0")}`,
    donorNom: NOMS[i % NOMS.length],
    donorPrenom: PRENOMS[i % PRENOMS.length],
    donorTelephone: `+222 2${i % 9}${String(1000000 + i * 111111).slice(0, 7)}`,
    region: REGIONS[i % REGIONS.length],
    groupeSanguin: BLOOD_GROUPS[i % 8],
    dateEvaluation: new Date(2026, 4, Math.max(1, 26 - (i % 25))).toISOString(),
    niveauRisque,
    eligible,
    motifs: eligible ? [] : [blocked.motif],
    recommandations: eligible
      ? niveauRisque === "faible"
        ? ["Revenir dans 30 jours"]
        : ["Expliquer ces points a l'equipe du centre avant de continuer."]
      : [blocked.recommandation],
    reponses,
  };
});

function applyFilters(
  data: Evaluation[],
  { search, region, groupe, risque, eligible }: {
    search: string; region: string; groupe: string; risque: string; eligible: string;
  }
): Evaluation[] {
  let result = data;
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (e) =>
        e.donorNom.toLowerCase().includes(q) ||
        e.donorPrenom.toLowerCase().includes(q) ||
        e.donorTelephone.includes(q)
    );
  }
  if (region) result = result.filter((e) => e.region === region);
  if (groupe) result = result.filter((e) => e.groupeSanguin === groupe);
  if (risque) result = result.filter((e) => e.niveauRisque === risque);
  if (eligible) result = result.filter((e) => String(e.eligible) === eligible);
  return result;
}

function EvalDetailModal({ ev, onClose }: { ev: Evaluation; onClose: () => void }) {
  const { t, lang } = useT();
  const riskLabels = { faible: t.risk_low, modere: t.risk_mid, eleve: t.risk_high };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <div className="bg-white/90 backdrop-blur rounded-2xl border border-primary/10 shadow-card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-primary/10">
          <div>
            <h2 className="text-lg font-black text-primary">
              {ev.donorPrenom} {ev.donorNom}
            </h2>
            <p className="text-sm text-primary/50 font-semibold">
              {translateRegionName(ev.region, lang)} · {ev.groupeSanguin} · {new Date(ev.dateEvaluation).toLocaleDateString(t.date_locale)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-primary/5 transition-colors text-primary/40 hover:text-primary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-wrap gap-2">
            <span className={`text-sm font-black px-3 py-1.5 rounded-xl ${riskStyles[ev.niveauRisque]}`}>
              {riskLabels[ev.niveauRisque]}
            </span>
            <span className={`text-sm font-black px-3 py-1.5 rounded-xl ${ev.eligible ? "bg-success-light text-success" : "bg-primary-light text-primary"}`}>
              {ev.eligible ? t.eligible_yes : t.eligible_no}
            </span>
          </div>

          {ev.motifs.length > 0 && (
            <div>
              <h3 className="text-sm font-black text-primary/70 mb-2 uppercase tracking-[0.18em]">{t.motifs_label}</h3>
              <ul className="space-y-1">
                {ev.motifs.map((m, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm font-bold text-primary/70">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {ev.recommandations.length > 0 && (
            <div>
              <h3 className="text-sm font-black text-primary/70 mb-2 uppercase tracking-[0.18em]">{t.recomm_label}</h3>
              <ul className="space-y-1">
                {ev.recommandations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm font-bold text-primary/70">
                    <span className="w-1.5 h-1.5 rounded-full bg-success mt-2 shrink-0" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {Object.keys(ev.reponses).length > 0 && (
            <div>
              <h3 className="text-sm font-black text-primary/70 mb-3 uppercase tracking-[0.18em]">{t.answers_label}</h3>
              <div className="space-y-2">
                {Object.entries(ev.reponses).map(([q, r]) => (
                  <div key={q} className="flex items-center justify-between py-2 border-b border-primary/5">
                    <span className="text-sm font-bold text-primary/60">{q}</span>
                    <span className="text-sm font-black text-primary">{String(r)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EvaluationsPage() {
  const { t, lang } = useT();
  const [evals, setEvals] = useState<Evaluation[]>(MOCK_EVALS.slice(0, 20));
  const [total, setTotal] = useState(MOCK_EVALS.length);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Evaluation | null>(null);
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");
  const [groupe, setGroupe] = useState("");
  const [risque, setRisque] = useState("");
  const [eligible, setEligible] = useState("");
  const [offline, setOffline] = useState(false);

  const riskLabels = { faible: t.risk_low, modere: t.risk_mid, eleve: t.risk_high };

  const columns: Column<Evaluation>[] = [
    {
      key: "donorNom",
      label: t.col_donor,
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-black text-primary">{r.donorPrenom} {r.donorNom}</p>
          <p className="text-xs text-primary/40">{r.donorTelephone}</p>
        </div>
      ),
    },
    {
      key: "region",
      label: t.col_wilaya,
      sortable: true,
      render: (r) => translateRegionName(r.region, lang),
    },
    {
      key: "groupeSanguin",
      label: t.col_group,
      render: (r) => (
        <span className="text-xs font-black bg-sand text-primary px-2 py-1 rounded-xl">
          {r.groupeSanguin}
        </span>
      ),
    },
    {
      key: "niveauRisque",
      label: t.col_risk,
      sortable: true,
      render: (r) => (
        <span className={`text-xs font-black px-2 py-1 rounded-xl ${riskStyles[r.niveauRisque]}`}>
          {riskLabels[r.niveauRisque]}
        </span>
      ),
    },
    {
      key: "eligible",
      label: t.col_eligible,
      render: (r) => (
        <span className={`text-xs font-black px-2 py-1 rounded-xl ${r.eligible ? "bg-success-light text-success" : "bg-primary-light text-primary"}`}>
          {r.eligible ? t.yes : t.no}
        </span>
      ),
    },
    {
      key: "dateEvaluation",
      label: t.col_date,
      sortable: true,
      render: (r) => (
        <span className="text-primary/40 font-bold">
          {new Date(r.dateEvaluation).toLocaleDateString(t.date_locale)}
        </span>
      ),
    },
  ];

  const load = useCallback(async () => {
    setLoading(true);
    const filters: FilterOptions = { page, limit: 20, search, region, groupeSanguin: groupe, niveauRisque: risque, eligible };
    try {
      const res = await api.getEvaluations(filters);
      setEvals(res.data);
      setTotal(res.total);
      setOffline(false);
    } catch {
      setOffline(true);
      const filtered = applyFilters(MOCK_EVALS, { search, region, groupe, risque, eligible });
      const start = (page - 1) * 20;
      setEvals(filtered.slice(start, start + 20));
      setTotal(filtered.length);
    } finally {
      setLoading(false);
    }
  }, [page, search, region, groupe, risque, eligible]);

  useEffect(() => { load(); }, [load]);

  function handleReset() {
    setSearch(""); setRegion(""); setGroupe(""); setRisque(""); setEligible(""); setPage(1);
  }

  return (
    <>
      <Header title={t.evals_title} subtitle={`${total} ${t.evals_count}`} />
      <div className="p-6 space-y-4">
        {offline && <AlertBanner message={t.offline_banner} />}
        <FilterBar
          search={search}
          onSearchChange={(v) => { setSearch(v); setPage(1); }}
          filters={[
            {
              key: "region",
              label: t.filter_wilaya,
              value: region,
              onChange: (v) => { setRegion(v); setPage(1); },
              options: REGIONS.map((w) => ({ value: w, label: translateRegionName(w, lang) })),
            },
            {
              key: "groupe",
              label: t.filter_blood,
              value: groupe,
              onChange: (v) => { setGroupe(v); setPage(1); },
              options: BLOOD_GROUPS.map((g) => ({ value: g, label: g })),
            },
            {
              key: "risque",
              label: t.filter_risk,
              value: risque,
              onChange: (v) => { setRisque(v); setPage(1); },
              options: [
                { value: "faible", label: t.opt_risk_low },
                { value: "modere", label: t.opt_risk_mid },
                { value: "eleve", label: t.opt_risk_high },
              ],
            },
            {
              key: "eligible",
              label: t.filter_eligibility,
              value: eligible,
              onChange: (v) => { setEligible(v); setPage(1); },
              options: [
                { value: "true", label: t.opt_eligible },
                { value: "false", label: t.opt_non_eligible },
              ],
            },
          ]}
          onReset={handleReset}
        />

        <DataTable<Evaluation>
          columns={columns}
          data={evals}
          total={total}
          page={page}
          pageSize={20}
          onPageChange={setPage}
          loading={loading}
          onRowClick={(row) => setSelected(row)}
          emptyMessage={t.no_evals}
        />

        {selected && (
          <EvalDetailModal ev={selected} onClose={() => setSelected(null)} />
        )}
      </div>
    </>
  );
}
