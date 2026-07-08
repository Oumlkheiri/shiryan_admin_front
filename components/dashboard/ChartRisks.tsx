"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { RiskData } from "@/types";
import { useT } from "@/components/layout/LangProvider";

interface ChartRisksProps {
  data: RiskData[];
}

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid rgba(150,17,42,0.1)",
  boxShadow: "0 4px 16px rgba(150,17,42,0.1)",
  fontWeight: 700,
  backgroundColor: "#EFE1D5",
  color: "#96112a",
};

export function ChartRisks({ data }: ChartRisksProps) {
  const { t } = useT();

  return (
    <div className="bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card p-6">
      <h3 className="text-base font-black text-primary mb-1">{t.chart_risks_title}</h3>
      <p className="text-xs font-semibold text-primary/40 mb-6 uppercase tracking-[0.18em]">{t.chart_risks_sub}</p>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} strokeWidth={0} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value: number) => [`${value}`, t.tooltip_donors]}
          />
          <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} formatter={(value) => value} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
