"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import type { BloodTypeData } from "@/types";
import { useT } from "@/components/layout/LangProvider";

const BLOOD_COLORS = [
  "#96112a", "#b0203c", "#c84060", "#d96080",
  "#1f8f5f", "#2aaf78", "#3dcf91", "#70e0b0",
];

interface BloodTypeChartProps {
  data: BloodTypeData[];
}

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid rgba(150,17,42,0.1)",
  boxShadow: "0 4px 16px rgba(150,17,42,0.1)",
  fontWeight: 700,
  backgroundColor: "#EFE1D5",
  color: "#96112a",
};

export function BloodTypeChart({ data }: BloodTypeChartProps) {
  const { t } = useT();

  return (
    <div className="bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card p-6">
      <h3 className="text-base font-black text-primary mb-1">{t.chart_blood_title}</h3>
      <p className="text-xs font-semibold text-primary/40 mb-4 uppercase tracking-[0.18em]">{t.chart_blood_sub}</p>
      <div className="flex gap-4">
        <ResponsiveContainer width="55%" height={220}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" outerRadius={85} dataKey="count" paddingAngle={2}>
              {data.map((_, i) => (
                <Cell key={i} fill={BLOOD_COLORS[i % BLOOD_COLORS.length]} strokeWidth={0} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v: number, _n, props) => [
                `${v} (${props.payload?.percentage ?? 0}%)`,
                props.payload?.type ?? "",
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 flex flex-col justify-center gap-2">
          {data.map((item, i) => (
            <div key={item.type} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: BLOOD_COLORS[i % BLOOD_COLORS.length] }}
                />
                <span className="text-xs font-black text-primary">{item.type}</span>
              </div>
              <span className="text-xs font-bold text-primary/50">{item.percentage}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
