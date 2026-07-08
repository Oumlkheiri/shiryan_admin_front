"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { ChartDonors } from "@/components/dashboard/ChartDonors";
import { ChartRisks } from "@/components/dashboard/ChartRisks";
import { ChartRegions } from "@/components/dashboard/ChartRegions";
import { BloodTypeChart } from "@/components/dashboard/BloodTypeChart";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, RadialBarChart, RadialBar,
} from "recharts";
import { api } from "@/lib/api";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { useT } from "@/components/layout/LangProvider";
import type { MonthlyData, RiskData, RegionData, BloodTypeData } from "@/types";

const MOCK_MONTHLY: MonthlyData[] = [
  { mois: "Jan", evaluations: 210, eligibles: 145, nonEligibles: 65 },
  { mois: "Fév", evaluations: 240, eligibles: 165, nonEligibles: 75 },
  { mois: "Mar", evaluations: 290, eligibles: 200, nonEligibles: 90 },
  { mois: "Avr", evaluations: 270, eligibles: 185, nonEligibles: 85 },
  { mois: "Mai", evaluations: 320, eligibles: 220, nonEligibles: 100 },
  { mois: "Jun", evaluations: 410, eligibles: 285, nonEligibles: 125 },
  { mois: "Jul", evaluations: 260, eligibles: 175, nonEligibles: 85 },
  { mois: "Aoû", evaluations: 230, eligibles: 155, nonEligibles: 75 },
  { mois: "Sep", evaluations: 295, eligibles: 200, nonEligibles: 95 },
  { mois: "Oct", evaluations: 330, eligibles: 230, nonEligibles: 100 },
  { mois: "Nov", evaluations: 350, eligibles: 245, nonEligibles: 105 },
  { mois: "Déc", evaluations: 315, eligibles: 220, nonEligibles: 95 },
];

const MOCK_RISKS: RiskData[] = [
  { name: "Faible", value: 1240, color: "#1f8f5f" },
  { name: "Modéré", value: 510, color: "#cf7d20" },
  { name: "Élevé", value: 195, color: "#96112a" },
];

const MOCK_REGIONS: RegionData[] = [
  { region: "Nouakchott Ouest", donneurs: 780, dons: 620 },
  { region: "Dakhlet Nouadhibou", donneurs: 310, dons: 245 },
  { region: "Assaba", donneurs: 195, dons: 155 },
  { region: "Gorgol", donneurs: 165, dons: 130 },
  { region: "Trarza", donneurs: 140, dons: 110 },
  { region: "Adrar", donneurs: 110, dons: 85 },
];

const MOCK_BLOOD: BloodTypeData[] = [
  { type: "O+", count: 680, percentage: 37 },
  { type: "A+", count: 490, percentage: 27 },
  { type: "B+", count: 310, percentage: 17 },
  { type: "AB+", count: 110, percentage: 6 },
  { type: "O-", count: 95, percentage: 5 },
  { type: "A-", count: 60, percentage: 3 },
  { type: "B-", count: 40, percentage: 2 },
  { type: "AB-", count: 20, percentage: 1 },
];

const ELIGIBILITY_GAUGE = [{ name: "eligibility", value: 68, fill: "#1f8f5f" }];

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid rgba(150,17,42,0.1)",
  boxShadow: "0 4px 16px rgba(150,17,42,0.1)",
  fontWeight: 700,
  backgroundColor: "#EFE1D5",
  color: "#96112a",
};

const cardClass = "bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card p-6";

export default function StatisticsPage() {
  const { t } = useT();
  const [period, setPeriod] = useState("1y");
  const [monthly, setMonthly] = useState<MonthlyData[]>(MOCK_MONTHLY);
  const [risks, setRisks] = useState<RiskData[]>(MOCK_RISKS);
  const [regions, setRegions] = useState<RegionData[]>(MOCK_REGIONS);
  const [bloodTypes, setBloodTypes] = useState<BloodTypeData[]>(MOCK_BLOOD);
  const [offline, setOffline] = useState(false);

  const periods = [
    { value: "7d", label: t.period_7d },
    { value: "30d", label: t.period_30d },
    { value: "3m", label: t.period_3m },
    { value: "6m", label: t.period_6m },
    { value: "1y", label: t.period_1y },
  ];

  useEffect(() => {
    Promise.allSettled([
      api.getMonthlyChartData().then(setMonthly),
      api.getRisksChartData().then(setRisks),
      api.getRegionsChartData().then(setRegions),
      api.getBloodTypesChartData().then(setBloodTypes),
    ]).then((results) =>
      setOffline(results.some((r) => r.status === "rejected"))
    );
  }, [period]);

  return (
    <>
      <Header title={t.stats_title} subtitle={t.stats_subtitle} />
      <div className="p-6 space-y-6">
        {offline && <AlertBanner message={t.offline_banner} />}
        {/* Period selector */}
        <div className="flex items-center gap-2 flex-wrap">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-4 py-2 rounded-2xl text-sm font-bold transition-colors ${
                period === p.value
                  ? "bg-primary text-cream shadow-card-sm"
                  : "bg-white/76 border border-primary/20 text-primary/60 hover:border-primary/50 hover:text-primary"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <ChartDonors data={monthly} />
          </div>
          {/* Gauge */}
          <div className={`${cardClass} flex flex-col`}>
            <h3 className="text-base font-black text-primary mb-1">{t.eligibility_gauge_title}</h3>
            <p className="text-xs font-semibold text-primary/40 mb-4 uppercase tracking-[0.18em]">{t.eligibility_gauge_sub}</p>
            <div className="relative flex-1 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={200}>
                <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="80%" startAngle={180} endAngle={0} data={ELIGIBILITY_GAUGE}>
                  <RadialBar dataKey="value" cornerRadius={10} background={{ fill: "#e8d8c4" }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ paddingTop: "10%" }}>
                <span className="text-4xl font-black text-success">68%</span>
                <span className="text-xs font-bold text-primary/40">{t.eligible_plural}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartRisks data={risks} />
          <BloodTypeChart data={bloodTypes} />
        </div>

        {/* Row 3 */}
        <ChartRegions data={regions} />

        {/* Trend line */}
        <div className={cardClass}>
          <h3 className="text-base font-black text-primary mb-1">{t.trend_title}</h3>
          <p className="text-xs font-semibold text-primary/40 mb-6 uppercase tracking-[0.18em]">{t.trend_subtitle}</p>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthly} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#c7b7a3" strokeOpacity={0.4} />
              <XAxis dataKey="mois" tick={{ fontSize: 11, fontWeight: 700, fill: "#96112a", opacity: 0.5 }} />
              <YAxis tick={{ fontSize: 11, fontWeight: 700, fill: "#96112a", opacity: 0.5 }} domain={[0, 100]} unit="%" />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v, _n, props) => {
                  const num = Number(v);
                  const total = (props.payload as Record<string, number>)?.evaluations ?? 1;
                  return [`${Math.round((num / total) * 100)}%`, t.eligibility_gauge_title];
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
              <Line type="monotone" dataKey="eligibles" name={t.series_eligible} stroke="#1f8f5f" strokeWidth={2.5} dot={{ fill: "#1f8f5f", strokeWidth: 0, r: 4 }} />
              <Line type="monotone" dataKey="nonEligibles" name={t.series_non_eligible} stroke="#96112a" strokeWidth={2.5} dot={{ fill: "#96112a", strokeWidth: 0, r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly comparison */}
        <div className={cardClass}>
          <h3 className="text-base font-black text-primary mb-1">{t.volume_title}</h3>
          <p className="text-xs font-semibold text-primary/40 mb-6 uppercase tracking-[0.18em]">{t.volume_subtitle}</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthly} margin={{ top: 4, right: 4, left: -16, bottom: 0 }} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="#c7b7a3" strokeOpacity={0.4} />
              <XAxis dataKey="mois" tick={{ fontSize: 11, fontWeight: 700, fill: "#96112a", opacity: 0.5 }} />
              <YAxis tick={{ fontSize: 11, fontWeight: 700, fill: "#96112a", opacity: 0.5 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
              <Bar dataKey="evaluations" name={t.series_evals} fill="#96112a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="eligibles" name={t.series_eligible} fill="#1f8f5f" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
