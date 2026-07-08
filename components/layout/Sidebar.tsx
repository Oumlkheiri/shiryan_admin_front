"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Building2,
  BarChart3,
  CalendarCheck,
  LogOut,
  Menu,
  X,
  Heart,
  Languages,
} from "lucide-react";
import { removeToken } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useT } from "@/components/layout/LangProvider";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { t, lang, setLang } = useT();

  const navItems = [
    { href: "/dashboard", label: t.nav_dashboard, icon: LayoutDashboard },
    { href: "/dashboard/donors", label: t.nav_donors, icon: Users },
    { href: "/dashboard/evaluations", label: t.nav_evaluations, icon: ClipboardList },
    { href: "/dashboard/centers", label: t.nav_centers, icon: Building2 },
    { href: "/dashboard/bookings", label: t.nav_bookings, icon: CalendarCheck },
    { href: "/dashboard/statistics", label: t.nav_statistics, icon: BarChart3 },
  ];

  function handleLogout() {
    removeToken();
    document.cookie = "admin_token=; Max-Age=0; path=/";
    router.push("/auth/login");
  }

  const NavContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-cream/10">
        <div className="w-10 h-10 rounded-full bg-cream/15 flex items-center justify-center">
          <Heart className="w-5 h-5 text-cream fill-cream" />
        </div>
        <div>
          <p className="text-cream font-black text-sm leading-tight">شِريان | Shiryan</p>
          <p className="text-cream/50 text-xs font-semibold">{t.nav_admin}</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/dashboard" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 ${
                active
                  ? "bg-cream/15 text-cream"
                  : "text-cream/60 hover:bg-cream/10 hover:text-cream"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 pb-6">
        <div className="h-px bg-cream/10 mb-3" />

        {/* Language toggle */}
        <button
          onClick={() => setLang(lang === "fr" ? "ar" : "fr")}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-cream/50 hover:bg-cream/10 hover:text-cream transition-all duration-200 mb-1"
        >
          <Languages className="w-4 h-4 shrink-0" />
          {lang === "fr" ? "عربي" : "Français"}
        </button>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-cream/50 hover:bg-cream/10 hover:text-cream transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          {t.nav_logout}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed top-4 left-4 rtl:left-auto rtl:right-4 z-50 w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-card text-cream"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-primary/30 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`lg:hidden fixed top-0 left-0 rtl:left-auto rtl:right-0 z-50 h-full w-64 bg-primary border-r rtl:border-r-0 rtl:border-l border-cream/10 flex flex-col transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full"
        }`}
      >
        <button
          onClick={() => setOpen(false)}
          className="absolute top-4 right-4 rtl:right-auto rtl:left-4 w-8 h-8 flex items-center justify-center text-cream/40 hover:text-cream transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
        <NavContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-primary border-r rtl:border-r-0 rtl:border-l border-cream/10 fixed top-0 left-0 rtl:left-auto rtl:right-0 z-30">
        <NavContent />
      </aside>
    </>
  );
}
