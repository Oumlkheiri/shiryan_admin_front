import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  trend?: number;
  icon: LucideIcon;
  color?: "primary" | "success" | "amber";
  suffix?: string;
}

const colorMap = {
  primary: {
    iconBg: "bg-primary-light",
    iconText: "text-primary",
  },
  success: {
    iconBg: "bg-success-light",
    iconText: "text-success",
  },
  amber: {
    iconBg: "bg-sand",
    iconText: "text-amber",
  },
};

export function StatsCard({
  title,
  value,
  trend,
  icon: Icon,
  color = "primary",
  suffix,
}: StatsCardProps) {
  const colors = colorMap[color];
  const trendPositive = trend !== undefined && trend > 0;
  const trendNegative = trend !== undefined && trend < 0;

  return (
    <div className="bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card p-5 flex flex-col gap-3 hover:shadow-card transition-shadow duration-300">
      {/* Title + Icon */}
      <div className="flex items-start justify-between">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-primary/40">{title}</p>
        <div className={`w-9 h-9 rounded-xl ${colors.iconBg} flex items-center justify-center shrink-0`}>
          <Icon className={`w-4 h-4 ${colors.iconText}`} />
        </div>
      </div>

      {/* Value */}
      <p className="text-3xl font-black text-primary leading-none">
        {typeof value === "number" ? value.toLocaleString("fr-FR") : value}
        {suffix && <span className="text-base text-primary/30 ml-1">{suffix}</span>}
      </p>

      {/* Trend */}
      {trend !== undefined && (
        <div className="flex items-center gap-1.5">
          {trendPositive ? (
            <TrendingUp className="w-3.5 h-3.5 text-success shrink-0" />
          ) : trendNegative ? (
            <TrendingDown className="w-3.5 h-3.5 text-primary shrink-0" />
          ) : (
            <Minus className="w-3.5 h-3.5 text-primary/30 shrink-0" />
          )}
          <span className={`text-xs font-black ${trendPositive ? "text-success" : trendNegative ? "text-primary" : "text-primary/30"}`}>
            {trendPositive ? "+" : ""}{trend}%
          </span>
          <span className="text-xs font-semibold text-primary/30">mois dernier</span>
        </div>
      )}
    </div>
  );
}
