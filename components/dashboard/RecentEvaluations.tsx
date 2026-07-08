"use client";

import Link from "next/link";
import type { Evaluation } from "@/types";
import { ArrowRight } from "lucide-react";
import { useT } from "@/components/layout/LangProvider";
import { translateRegionName } from "@/lib/i18n";

const riskStyles = {
  faible: "bg-success-light text-success",
  modere: "bg-sand text-amber",
  eleve: "bg-primary-light text-primary",
};

interface RecentEvaluationsProps {
  data: Evaluation[];
}

export function RecentEvaluations({ data }: RecentEvaluationsProps) {
  const { t, lang } = useT();

  const riskLabels = {
    faible: t.risk_low,
    modere: t.risk_mid,
    eleve: t.risk_high,
  };

  const headers = [t.col_donor, t.col_wilaya, t.col_group, t.col_risk, t.col_eligible, t.col_date];

  return (
    <div className="bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-black text-primary">{t.recent_title}</h3>
        <Link
          href="/dashboard/evaluations"
          className="text-sm font-bold text-primary/60 hover:text-primary flex items-center gap-1 transition-colors"
        >
          {t.see_all} <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-primary/10">
              {headers.map((h) => (
                <th
                  key={h}
                  className="text-left rtl:text-right text-xs font-black text-primary/40 uppercase tracking-[0.18em] pb-3 pr-4 whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((ev) => (
              <tr
                key={ev.id}
                className="border-b border-primary/5 hover:bg-primary/3 transition-colors"
              >
                <td className="py-3 pr-4">
                  <Link
                    href={`/dashboard/evaluations?id=${ev.id}`}
                    className="font-bold text-sm text-primary hover:text-blood-mid transition-colors"
                  >
                    {ev.donorPrenom} {ev.donorNom}
                  </Link>
                  <p className="text-xs text-primary/40">{ev.donorTelephone}</p>
                </td>
                <td className="py-3 pr-4 text-sm font-bold text-primary/70 whitespace-nowrap">
                  {translateRegionName(ev.region, lang)}
                </td>
                <td className="py-3 pr-4">
                  <span className="text-xs font-black bg-sand text-primary px-2 py-1 rounded-xl">
                    {ev.groupeSanguin}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <span className={`text-xs font-black px-2 py-1 rounded-xl ${riskStyles[ev.niveauRisque]}`}>
                    {riskLabels[ev.niveauRisque]}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`text-xs font-black px-2 py-1 rounded-xl ${
                      ev.eligible ? "bg-success-light text-success" : "bg-primary-light text-primary"
                    }`}
                  >
                    {ev.eligible ? t.yes : t.no}
                  </span>
                </td>
                <td className="py-3 text-sm font-bold text-primary/40 whitespace-nowrap">
                  {new Date(ev.dateEvaluation).toLocaleDateString(t.date_locale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.length === 0 && (
          <div className="text-center py-10 text-primary/40 font-bold text-sm">
            {t.no_recent}
          </div>
        )}
      </div>
    </div>
  );
}
