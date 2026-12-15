"use client";

/**
 * The locale and the "UI" strings for client components. next-intl stays on the server:
 * its client runtime (with an ICU parser) would add several KB to every page, and client
 * components only need plain strings with {name} slots. Plurals are resolved on the server.
 */
import { createContext, useContext, type ReactNode } from "react";

type Value = { locale: string; ui: Record<string, string> };
const ClientTextContext = createContext<Value>({ locale: "en", ui: {} });

export function ClientText({ locale, ui, children }: Value & { children: ReactNode }) {
  return <ClientTextContext.Provider value={{ locale, ui }}>{children}</ClientTextContext.Provider>;
}

export function useClientLocale() {
  return useContext(ClientTextContext).locale;
}

/** t(key, { name: "value" }): the string for key with its {name} slots filled. */
export function useUI() {
  const { ui } = useContext(ClientTextContext);
  return (key: string, vars: Record<string, string | number> = {}) =>
    (ui[key] ?? key).replace(/\{(\w+)\}/g, (slot, name: string) => (name in vars ? String(vars[name]) : slot));
}
