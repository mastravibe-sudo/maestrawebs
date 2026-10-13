"use client";

import { createContext, useContext, type ReactNode } from "react";

const SiteIdContext = createContext<string | null>(null);

export function SiteIdProvider({
  siteId,
  children,
}: {
  siteId: string;
  children: ReactNode;
}) {
  return (
    <SiteIdContext.Provider value={siteId}>
      {children}
    </SiteIdContext.Provider>
  );
}

export function useSiteId(): string | null {
  return useContext(SiteIdContext);
}
