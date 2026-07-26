"use client";

import { createContext, useContext } from "react";

export interface AppChrome {
  authEnabled: boolean;
  userName: string;
  userRole: string;
}

const Ctx = createContext<AppChrome>({
  authEnabled: false,
  userName: "Andi Darma",
  userRole: "Admin Finance",
});

export function AppChromeProvider({
  value,
  children,
}: {
  value: AppChrome;
  children: React.ReactNode;
}) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppChrome() {
  return useContext(Ctx);
}
