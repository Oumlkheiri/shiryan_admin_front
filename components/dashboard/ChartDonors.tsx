"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { MonthlyData } from "@/types";
import { useT } from "@/components/layout/LangProvider";
import Link from "next/link";

interface ChartDonorsProps {
  data: MonthlyData[];
}

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid rgba(150,17,42,0.1)",
  boxShadow: "0 4px 16px rgba(150,17,42,0.1)",
  fontWeight: 700,
  backgroundColor: "#EFE1D5",
  color: "#96112a",
};

export function ChartDonors({ data }: ChartDonorsProps) {
  const { t } = useT();

  return (
    <div className="bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card p-6">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-base font-black text-primary">{t.chart_monthly_title}</h3>
        <Link href="/dashboard/statistics" className="text-xs font-bold text-primary/50 hover:text-primary transition-colors px-3 py-1 rounded-xl border border-primary/15 hover:bg-primary/5">
          {t.see_all}
        </Link>
      </div>
      <p className="text-xs font-semibold text-primary/40 mb-6 uppercase tracking-[0.18em]">{t.chart_monthly_sub}</p>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="gradEval" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#96112a" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#96112a" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradElig" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1f8f5f" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#1f8f5f" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#c7b7a3" strokeOpacity={0.4} />
          <XAxis dataKey="mois" tick={{ fontSize: 11, fontWeight: 700, fill: "#96112a", opacity: 0.5 }} />
          <YAxis tick={{ fontSize: 11, fontWeight: 700, fill: "#96112a", opacity: 0.5 }} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
          <Area type="monotone" dataKey="evaluations" name={t.series_evals} stroke="#96112a" strokeWidth={2.5} fill="url(#gradEval)" />
          <Area type="monotone" dataKey="eligibles" name={t.series_eligible} stroke="#1f8f5f" strokeWidth={2.5} fill="url(#gradElig)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
