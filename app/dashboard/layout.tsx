"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { LangProvider } from "@/components/layout/LangProvider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LangProvider>
      <div className="min-h-screen bg-cream">
        <Sidebar />
        <div className="lg:pl-64 rtl:lg:pl-0 rtl:lg:pr-64">
          <main className="min-h-screen">{children}</main>
        </div>
      </div>
    </LangProvider>
  );
}
