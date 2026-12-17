export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="topbar-brand">
      <div className={`brand-mark ${compact ? "small" : ""}`}>WFH</div>
      <span>Workforce Hub</span>
    </div>
  );
}
