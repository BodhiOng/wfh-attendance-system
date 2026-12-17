import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import type { Role, User } from "../types.ts";

export function RoleGuard({
  user,
  roles,
  children,
}: {
  user: User;
  roles: Role[];
  children: ReactNode;
}) {
  return roles.includes(user.role) ? (
    <>{children}</>
  ) : (
    <Navigate to="/forbidden" replace />
  );
}
