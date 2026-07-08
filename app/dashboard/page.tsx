"use client";

import { useEffect, useState } from "react";
import { Users, ClipboardList, Percent, Building2, Droplets } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { ChartDonors } from "@/components/dashboard/ChartDonors";
import { ChartRisks } from "@/components/dashboard/ChartRisks";
import { ChartRegions } from "@/components/dashboard/ChartRegions";
import { BloodTypeChart } from "@/components/dashboard/BloodTypeChart";
import { RecentEvaluations } from "@/components/dashboard/RecentEvaluations";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { api } from "@/lib/api";
import { useT } from "@/components/layout/LangProvider";
import type {
  DashboardStats,
  MonthlyData,
  RiskData,
  RegionData,
  BloodTypeData,
  Evaluation,
} from "@/types";

const MOCK_STATS: DashboardStats = {
  totalDonors: 1840,
  totalTests: 3420,
  eligibilityRate: 68,
  totalCenters: 3,
  totalDonations: 2276,
  donorsTrend: 14,
  testsTrend: 9,
  rateTrend: -2,
  centersTrend: 0,
  donationsTrend: 11,
};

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

const MOCK_EVALUATIONS: Evaluation[] = [
  {
    id: "1",
    donorId: "D001",
    donorNom: "Ould Cheikh",
    donorPrenom: "Mohamed",
    donorTelephone: "+222 22 34 56 78",
    region: "Nouakchott Ouest",
    groupeSanguin: "O+",
    dateEvaluation: "2026-05-23T10:30:00",
    niveauRisque: "faible",
    eligible: true,
    motifs: [],
    recommandations: ["Revenir dans 30 jours"],
    reponses: {},
  },
  {
    id: "2",
    donorId: "D002",
    donorNom: "Mint Ahmed",
    donorPrenom: "Fatima",
    donorTelephone: "+222 36 12 34 56",
    region: "Dakhlet Nouadhibou",
    groupeSanguin: "A+",
    dateEvaluation: "2026-05-22T14:15:00",
    niveauRisque: "modere",
    eligible: false,
    motifs: ["Fievre"],
    recommandations: ["Attendre la disparition complète de la fièvre et le rétablissement"],
    reponses: {},
  },
  {
    id: "3",
    donorId: "D003",
    donorNom: "Diallo",
    donorPrenom: "Ibrahima",
    donorTelephone: "+222 46 78 90 12",
    region: "Assaba",
    groupeSanguin: "B+",
    dateEvaluation: "2026-05-21T09:00:00",
    niveauRisque: "faible",
    eligible: true,
    motifs: [],
    recommandations: [],
    reponses: {},
  },
];

export default function DashboardPage() {
  const { t } = useT();
  const [stats, setStats] = useState<DashboardStats>(MOCK_STATS);
  const [monthly, setMonthly] = useState<MonthlyData[]>(MOCK_MONTHLY);
  const [risks, setRisks] = useState<RiskData[]>(MOCK_RISKS);
  const [regions, setRegions] = useState<RegionData[]>(MOCK_REGIONS);
  const [bloodTypes, setBloodTypes] = useState<BloodTypeData[]>(MOCK_BLOOD);
  const [evaluations, setEvaluations] = useState<Evaluation[]>(MOCK_EVALUATIONS);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    Promise.allSettled([
      api.getStats().then(setStats),
      api.getMonthlyChartData().then(setMonthly),
      api.getRisksChartData().then(setRisks),
      api.getRegionsChartData().then(setRegions),
      api.getBloodTypesChartData().then(setBloodTypes),
      api.getRecentEvaluations().then(setEvaluations),
    ]).then((results) =>
      setOffline(results.some((r) => r.status === "rejected"))
    );
  }, []);

  return (
    <>
      <Header title={t.dash_title} subtitle={t.dash_subtitle} />
      <div className="p-6 space-y-6">
        {offline && <AlertBanner message={t.offline_banner} />}
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatsCard title={t.stat_donors} value={stats.totalDonors} trend={stats.donorsTrend} icon={Users} color="primary" />
          <StatsCard title={t.stat_tests} value={stats.totalTests} trend={stats.testsTrend} icon={ClipboardList} color="primary" />
          <StatsCard title={t.stat_eligibility} value={stats.eligibilityRate} suffix="%" trend={stats.rateTrend} icon={Percent} color="success" />
          <StatsCard title={t.stat_centers} value={stats.totalCenters} trend={stats.centersTrend} icon={Building2} color="amber" />
          <StatsCard title={t.stat_donations} value={stats.totalDonations} trend={stats.donationsTrend} icon={Droplets} color="primary" />
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <ChartDonors data={monthly} />
          </div>
          <ChartRisks data={risks} />
        </div>

        {/* Charts row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <ChartRegions data={regions} />
          </div>
          <BloodTypeChart data={bloodTypes} />
        </div>

        {/* Recent evaluations */}
        <RecentEvaluations data={evaluations} />
      </div>
    </>
  );
}
