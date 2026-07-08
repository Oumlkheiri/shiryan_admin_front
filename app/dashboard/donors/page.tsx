"use client";

import { useEffect, useState, useCallback } from "react";
import { Download, FileText, Trash2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { FilterBar } from "@/components/ui/FilterBar";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { api } from "@/lib/api";
import { exportToCSV, exportToPDF } from "@/lib/export";
import { useT } from "@/components/layout/LangProvider";
import { translateRegionName } from "@/lib/i18n";
import { REGIONS } from "@/lib/regions";
import type { Donor, FilterOptions } from "@/types";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const NOMS = ["Ould Cheikh", "Mint Ahmed", "Diallo", "Ba", "Ould Brahim", "Mint Mohamed", "Ould Salem", "Ould Abdallah"];
const PRENOMS_M = ["Mohamed", "Ahmed", "Sidi", "Hamidou", "Ibrahima", "Moussa", "Ismail", "Abdallah"];
const PRENOMS_F = ["Fatima", "Mariam", "Aminata", "Aïcha", "Khadija", "Oumou", "Zeinabou", "Hawa"];

const MOCK_DONORS: Donor[] = Array.from({ length: 36 }, (_, i) => ({
  id: `D${String(i + 1).padStart(3, "0")}`,
  nom: NOMS[i % NOMS.length],
  prenom: i % 2 === 0 ? PRENOMS_M[i % PRENOMS_M.length] : PRENOMS_F[i % PRENOMS_F.length],
  telephone: `+222 ${20 + (i % 6)}${String(1000000 + i * 123456).slice(0, 7)}`,
  groupeSanguin: BLOOD_GROUPS[i % 8],
  region: REGIONS[i % REGIONS.length],
  nombreTests: (i % 6) + 1,
  statut: i % 7 === 0 ? "aucun" : i % 3 === 1 ? "non-eligible" : "eligible",
  dateInscription: new Date(2024, i % 12, (i % 28) + 1).toISOString(),
}));

function applyFilters(
  data: Donor[],
  { search, region, groupe, statut }: { search: string; region: string; groupe: string; statut: string }
): Donor[] {
  let result = data;
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (d) =>
        d.nom.toLowerCase().includes(q) ||
        d.prenom.toLowerCase().includes(q) ||
        d.telephone.includes(q) ||
        d.id.toLowerCase().includes(q)
    );
  }
  if (region) result = result.filter((d) => d.region === region);
  if (groupe) result = result.filter((d) => d.groupeSanguin === groupe);
  if (statut) result = result.filter((d) => d.statut === statut);
  return result;
}

export default function DonorsPage() {
  const { t, lang } = useT();
  const [donors, setDonors] = useState<Donor[]>(MOCK_DONORS.slice(0, 20));
  const [total, setTotal] = useState(MOCK_DONORS.length);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");
  const [groupe, setGroupe] = useState("");
  const [statut, setStatut] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [actionError, setActionError] = useState(false);

  const loadDonors = useCallback(async () => {
    setLoading(true);
    const filters: FilterOptions = { page, limit: 20, search, region, groupeSanguin: groupe, statut };
    try {
      const res = await api.getDonors(filters);
      setDonors(res.data);
      setTotal(res.total);
      setOffline(false);
    } catch {
      setOffline(true);
      const filtered = applyFilters(MOCK_DONORS, { search, region, groupe, statut });
      const start = (page - 1) * 20;
      setDonors(filtered.slice(start, start + 20));
      setTotal(filtered.length);
    } finally {
      setLoading(false);
    }
  }, [page, search, region, groupe, statut]);

  useEffect(() => { loadDonors(); }, [loadDonors]);

  function handleReset() {
    setSearch(""); setRegion(""); setGroupe(""); setStatut(""); setPage(1);
  }

  async function handleDelete(id: string) {
    try {
      await api.deleteDonor(id);
      setDonors((ds) => ds.filter((d) => d.id !== id));
      setTotal((total) => total - 1);
      setActionError(false);
    } catch {
      setActionError(true);
    }
    setConfirmDeleteId(null);
  }

  function handleExportCSV() {
    exportToCSV(
      donors.map((d) => ({
        ID: d.id, Nom: d.nom, Prénom: d.prenom, Téléphone: d.telephone,
        "Groupe sanguin": d.groupeSanguin, Wilaya: d.region,
        "Nombre tests": d.nombreTests, Statut: d.statut,
      })),
      "donneurs"
    );
  }

  async function handleExportPDF() {
    await exportToPDF(
      ["ID", "Nom", "Prénom", "Téléphone", "Groupe", "Wilaya", "Tests", "Statut"],
      donors.map((d) => [d.id, d.nom, d.prenom, d.telephone, d.groupeSanguin, d.region, d.nombreTests, d.statut]),
      "Liste des donneurs — Mauritanie",
      "donneurs"
    );
  }

  const columns: Column<Donor>[] = [
    { key: "id", label: t.col_id, sortable: true },
    {
      key: "nom",
      label: t.col_fullname,
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-black text-primary">{r.prenom} {r.nom}</p>
          <p className="text-xs text-primary/40">
            {r.dateInscription ? new Date(r.dateInscription).toLocaleDateString(t.date_locale) : ""}
          </p>
        </div>
      ),
    },
    { key: "telephone", label: t.col_phone },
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
      key: "region",
      label: t.col_wilaya,
      sortable: true,
      render: (r) => translateRegionName(r.region, lang),
    },
    {
      key: "nombreTests",
      label: t.col_tests,
      sortable: true,
      render: (r) => <span className="font-black text-primary">{r.nombreTests}</span>,
    },
    {
      key: "statut",
      label: t.col_status,
      render: (r) => {
        const styles = {
          eligible: "bg-success-light text-success",
          "non-eligible": "bg-primary-light text-primary",
          aucun: "bg-sand text-primary/50",
        };
        const labels = {
          eligible: t.statut_eligible,
          "non-eligible": t.statut_non_eligible,
          aucun: t.statut_aucun,
        };
        return (
          <span className={`text-xs font-black px-2 py-1 rounded-xl ${styles[r.statut] ?? styles.aucun}`}>
            {labels[r.statut] ?? r.statut}
          </span>
        );
      },
    },
    {
      key: "actions",
      label: "",
      render: (r) =>
        confirmDeleteId === r.id ? (
          <div className="flex items-center gap-1.5">
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(r.id); }}
              className="text-xs font-black px-2.5 py-1.5 rounded-xl bg-primary text-cream hover:bg-primary-hover transition-colors"
            >
              {t.confirm}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(null); }}
              className="text-xs font-bold px-2.5 py-1.5 rounded-xl border border-primary/20 text-primary/50 hover:border-primary/40 transition-colors"
            >
              {t.cancel}
            </button>
          </div>
        ) : (
          <button
            onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(r.id); }}
            className="w-8 h-8 flex items-center justify-center rounded-xl border border-primary/10 text-primary/30 hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-colors"
            title={t.delete_donor}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        ),
    },
  ];

  return (
    <>
      <Header title={t.donors_title} subtitle={`${total} ${t.donors_registered}`} />
      <div className="p-6 space-y-4">
        {offline && <AlertBanner message={t.offline_banner} />}
        {actionError && <AlertBanner message={t.action_failed} />}
        <div className="flex flex-wrap items-center justify-between gap-3">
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
                key: "statut",
                label: t.filter_status,
                value: statut,
                onChange: (v) => { setStatut(v); setPage(1); },
                options: [
                  { value: "eligible", label: t.statut_eligible },
                  { value: "non-eligible", label: t.statut_non_eligible },
                  { value: "aucun", label: t.statut_aucun },
                ],
              },
            ]}
            onReset={handleReset}
          />
          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-white/76 border border-primary/20 rounded-2xl text-sm font-bold text-primary hover:border-primary/50 hover:bg-primary/5 transition-colors shadow-card-sm"
            >
              <Download className="w-4 h-4" /> CSV
            </button>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-cream rounded-2xl text-sm font-bold hover:bg-primary-hover transition-colors shadow-card-sm"
            >
              <FileText className="w-4 h-4" /> PDF
            </button>
          </div>
        </div>

        <DataTable<Donor>
          columns={columns}
          data={donors}
          total={total}
          page={page}
          pageSize={20}
          onPageChange={setPage}
          loading={loading}
          emptyMessage={t.no_donors}
        />
      </div>
    </>
  );
}
