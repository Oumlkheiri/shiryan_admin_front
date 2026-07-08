"use client";

import { Search, Bell, ChevronDown } from "lucide-react";
import { getUser } from "@/lib/auth";
import { useState, useEffect } from "react";
import { useT } from "@/components/layout/LangProvider";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [search, setSearch] = useState("");
  const { t } = useT();

  useEffect(() => {
    setUser(getUser());
  }, []);

  return (
    <header className="sticky top-0 z-20 bg-cream/90 backdrop-blur-md border-b border-primary/10 px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Title */}
        <div className="min-w-0">
          <h1 className="text-xl font-black text-primary truncate">{title}</h1>
          {subtitle && (
            <p className="text-sm text-primary/50 font-semibold">{subtitle}</p>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Search */}
          <div className="hidden md:flex items-center gap-2 bg-white/60 border border-primary/15 rounded-2xl px-4 py-2 w-64 backdrop-blur">
            <Search className="w-4 h-4 text-primary/30 shrink-0" />
            <input
              type="text"
              placeholder={t.search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-sm text-primary placeholder-primary/30 outline-none w-full font-semibold"
            />
          </div>

          {/* Notifications */}
          <button className="relative w-10 h-10 flex items-center justify-center bg-white/60 border border-primary/15 rounded-2xl hover:bg-primary/5 transition-colors backdrop-blur">
            <Bell className="w-4 h-4 text-primary/50" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" />
          </button>

          {/* Profile */}
          <button className="flex items-center gap-2 bg-white/60 border border-primary/15 rounded-2xl px-3 py-2 hover:bg-primary/5 transition-colors backdrop-blur">
            <div className="w-7 h-7 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-cream text-xs font-black">
                {user?.name?.charAt(0)?.toUpperCase() ?? "A"}
              </span>
            </div>
            <span className="hidden md:block text-sm font-bold text-primary max-w-28 truncate">
              {user?.name ?? "Admin"}
            </span>
            <ChevronDown className="w-3 h-3 text-primary/40" />
          </button>
        </div>
      </div>
    </header>
  );
}
