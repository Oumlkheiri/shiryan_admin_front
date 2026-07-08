"use client";

import { AlertTriangle } from "lucide-react";

export function AlertBanner({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 bg-sand text-amber px-5 py-3 rounded-2xl text-sm font-bold border border-amber/20">
      <AlertTriangle className="w-4 h-4 shrink-0" />
      {message}
    </div>
  );
}
