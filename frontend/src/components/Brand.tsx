import { APP_NAME } from "../lib/config.ts";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="topbar-brand">
      <div className={`brand-mark ${compact ? "small" : ""}`}>WFH</div>
      <span>{APP_NAME}</span>
    </div>
  );
}
