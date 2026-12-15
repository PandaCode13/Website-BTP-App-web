"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

type AuthRecoveryContextValue = {
  email: string;
  setEmail: (email: string) => void;
  resetToken: string | null;
  setResetToken: (token: string | null) => void;
  passwordResetDone: boolean;
  setPasswordResetDone: (done: boolean) => void;
};

const AuthRecoveryContext = createContext<AuthRecoveryContextValue | null>(null);

export function AuthRecoveryProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [passwordResetDone, setPasswordResetDone] = useState(false);
  const value = useMemo(
    () => ({ email, setEmail, resetToken, setResetToken, passwordResetDone, setPasswordResetDone }),
    [email, resetToken, passwordResetDone],
  );

  return <AuthRecoveryContext.Provider value={value}>{children}</AuthRecoveryContext.Provider>;
}

export function useAuthRecovery() {
  const context = useContext(AuthRecoveryContext);
  if (!context) throw new Error("useAuthRecovery doit être utilisé dans AuthRecoveryProvider.");
  return context;
}
