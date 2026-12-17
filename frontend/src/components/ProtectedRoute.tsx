import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import type { User } from "../types.ts";

export function ProtectedRoute({
  user,
  loading,
  children,
}: {
  user: User | null;
  loading: boolean;
  children: ReactNode;
}) {
  const location = useLocation();
  if (loading)
    return <div className="state-screen">Loading your workspace…</div>;
  if (!user)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
