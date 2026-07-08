"use client";

import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { dict } from "@/lib/i18n";
import type { Lang, T } from "@/lib/i18n";

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: T;
  dir: "ltr" | "rtl";
}

const LangCtx = createContext<LangContextValue>({
  lang: "fr",
  setLang: () => {},
  t: dict.fr,
  dir: "ltr",
});

export function useT() {
  return useContext(LangCtx);
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fr");

  function setLang(l: Lang) {
    setLangState(l);
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = l;
  }

  useEffect(() => {
    document.documentElement.dir = "ltr";
    document.documentElement.lang = "fr";
  }, []);

  return (
    <LangCtx.Provider
      value={{ lang, setLang, t: dict[lang], dir: lang === "ar" ? "rtl" : "ltr" }}
    >
      {children}
    </LangCtx.Provider>
  );
}
