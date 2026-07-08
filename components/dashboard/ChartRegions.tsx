"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { RegionData } from "@/types";
import { useT } from "@/components/layout/LangProvider";
import { translateRegionName } from "@/lib/i18n";
import Link from "next/link";

interface ChartRegionsProps {
  data: RegionData[];
}

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid rgba(150,17,42,0.1)",
  boxShadow: "0 4px 16px rgba(150,17,42,0.1)",
  fontWeight: 700,
  backgroundColor: "#EFE1D5",
  color: "#96112a",
};

export function ChartRegions({ data }: ChartRegionsProps) {
  const { t, lang } = useT();
  const localizedData = data.map((item) => ({
    ...item,
    region: translateRegionName(item.region, lang),
  }));
  const isArabic = lang === "ar";

  return (
    <div className="bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card p-6">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-base font-black text-primary">{t.chart_regions_title}</h3>
        <Link href="/dashboard/statistics" className="text-xs font-bold text-primary/50 hover:text-primary transition-colors px-3 py-1 rounded-xl border border-primary/15 hover:bg-primary/5">
          {t.see_all}
        </Link>
      </div>
      <p className="text-xs font-semibold text-primary/40 mb-6 uppercase tracking-[0.18em]">{t.chart_regions_sub}</p>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={localizedData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#c7b7a3" strokeOpacity={0.4} />
          <XAxis
            dataKey="region"
            tick={{ fontSize: 10, fontWeight: 700, fill: "#96112a", opacity: 0.5 }}
            interval={0}
            angle={isArabic ? 25 : -25}
            textAnchor={isArabic ? "start" : "end"}
            height={60}
          />
          <YAxis tick={{ fontSize: 11, fontWeight: 700, fill: "#96112a", opacity: 0.5 }} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
          <Bar dataKey="donneurs" name={t.series_donors} fill="#96112a" radius={[6, 6, 0, 0]} />
          <Bar dataKey="dons" name={t.series_dons} fill="#1f8f5f" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
