export function StatusBadge({
  status,
}: {
  status: "ACTIVE" | "INACTIVE" | "Submitted";
}) {
  const label =
    status === "ACTIVE"
      ? "Active"
      : status === "INACTIVE"
        ? "Inactive"
        : status;
  return (
    <span
      className={`status-badge ${status === "INACTIVE" ? "inactive-badge" : ""}`}
    >
      {label}
    </span>
  );
}
