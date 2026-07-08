"use client";

import { Search, X } from "lucide-react";
import { useT } from "@/components/layout/LangProvider";

interface FilterBarProps {
  search?: string;
  onSearchChange?: (v: string) => void;
  filters?: {
    key: string;
    label: string;
    options: { value: string; label: string }[];
    value: string;
    onChange: (v: string) => void;
  }[];
  onReset?: () => void;
}

export function FilterBar({ search, onSearchChange, filters, onReset }: FilterBarProps) {
  const { t } = useT();

  return (
    <div className="bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card-sm p-4 flex flex-wrap items-center gap-3">
      {onSearchChange !== undefined && (
        <div className="flex items-center gap-2 bg-beige/60 border border-primary/15 rounded-2xl px-4 py-2 flex-1 min-w-52">
          <Search className="w-4 h-4 text-primary/30 shrink-0" />
          <input
            type="text"
            placeholder={t.search}
            value={search ?? ""}
            onChange={(e) => onSearchChange(e.target.value)}
            className="bg-transparent text-sm text-primary placeholder-primary/30 outline-none w-full font-semibold"
          />
        </div>
      )}

      {filters?.map((f) => (
        <select
          key={f.key}
          value={f.value}
          onChange={(e) => f.onChange(e.target.value)}
          className="bg-beige/60 border border-primary/15 rounded-2xl px-4 py-2 text-sm font-bold text-primary/70 outline-none cursor-pointer hover:border-primary/40 transition-colors"
        >
          <option value="">{f.label}</option>
          {f.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ))}

      {onReset && (
        <button
          onClick={onReset}
          className="flex items-center gap-1 px-3 py-2 text-sm font-bold text-primary/40 hover:text-primary rounded-2xl hover:bg-primary/5 transition-colors"
        >
          <X className="w-4 h-4" />
          {t.reset}
        </button>
      )}
    </div>
  );
}
