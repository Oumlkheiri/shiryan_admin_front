"use client";

import { useState } from "react";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "@/components/layout/LangProvider";

export interface Column<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T extends object> {
  columns: Column<T>[];
  data: T[];
  total?: number;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onSort?: (key: string, dir: "asc" | "desc") => void;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  emptyMessage?: string;
}

export function DataTable<T extends object>({
  columns,
  data,
  total = 0,
  page = 1,
  pageSize = 20,
  onPageChange,
  onSort,
  onRowClick,
  loading,
  emptyMessage,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const { t } = useT();

  const totalPages = Math.ceil(total / pageSize);

  function handleSort(key: string) {
    const newDir = sortKey === key && sortDir === "asc" ? "desc" : "asc";
    setSortKey(key);
    setSortDir(newDir);
    onSort?.(key, newDir);
  }

  return (
    <div className="bg-white/76 backdrop-blur rounded-2xl border border-primary/10 shadow-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-beige/60 border-b border-primary/10">
            <tr>
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  className={`text-left rtl:text-right text-xs font-black text-primary/40 uppercase tracking-[0.18em] px-5 py-4 whitespace-nowrap ${col.className ?? ""}`}
                >
                  {col.sortable ? (
                    <button
                      onClick={() => handleSort(String(col.key))}
                      className="flex items-center gap-1 hover:text-primary transition-colors"
                    >
                      {col.label}
                      <span className="flex flex-col">
                        <ChevronUp className={`w-3 h-3 -mb-1 ${sortKey === col.key && sortDir === "asc" ? "text-primary" : "text-primary/20"}`} />
                        <ChevronDown className={`w-3 h-3 ${sortKey === col.key && sortDir === "desc" ? "text-primary" : "text-primary/20"}`} />
                      </span>
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-primary/5">
                  {columns.map((col) => (
                    <td key={String(col.key)} className="px-5 py-4">
                      <div className="h-4 bg-sand/60 rounded-xl animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-16 text-primary/40 font-bold text-sm">
                  {emptyMessage ?? t.no_donors}
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <tr
                  key={i}
                  onClick={() => onRowClick?.(row)}
                  className={`border-b border-primary/5 transition-colors ${
                    onRowClick ? "cursor-pointer hover:bg-primary-light/50" : "hover:bg-beige/40"
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={String(col.key)}
                      className={`px-5 py-4 text-sm font-bold text-primary/70 ${col.className ?? ""}`}
                    >
                      {col.render
                        ? col.render(row)
                        : String((row as Record<string, unknown>)[col.key as string] ?? "")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-4 border-t border-primary/10">
          <p className="text-xs font-bold text-primary/40">
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} {t.pagination_of}{" "}
            {total} {t.pagination_results}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange?.(page - 1)}
              disabled={page <= 1}
              className="w-8 h-8 flex items-center justify-center rounded-xl border border-primary/20 text-primary/50 disabled:opacity-40 hover:bg-primary/5 hover:border-primary/40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
              return (
                <button
                  key={p}
                  onClick={() => onPageChange?.(p)}
                  className={`w-8 h-8 flex items-center justify-center rounded-xl text-xs font-black transition-colors ${
                    p === page
                      ? "bg-primary text-cream shadow-card-sm"
                      : "border border-primary/20 text-primary/60 hover:bg-primary/5 hover:border-primary/40"
                  }`}
                >
                  {p}
                </button>
              );
            })}
            <button
              onClick={() => onPageChange?.(page + 1)}
              disabled={page >= totalPages}
              className="w-8 h-8 flex items-center justify-center rounded-xl border border-primary/20 text-primary/50 disabled:opacity-40 hover:bg-primary/5 hover:border-primary/40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
