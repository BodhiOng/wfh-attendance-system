import type { ReactNode } from "react";

export function Alert({
  kind = "error",
  children,
}: {
  kind?: "error" | "success";
  children: ReactNode;
}) {
  return (
    <div
      className={kind === "success" ? "success-message" : "form-error"}
      role={kind === "success" ? "status" : "alert"}
    >
      {children}
    </div>
  );
}
