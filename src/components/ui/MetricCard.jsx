export default function MetricCard({ label, value, description, variant = "none", className = "" }) {
  const variantClasses = {
    high: "border-accent/30 bg-white/5 text-white",
    medium: "border-white/10 bg-white/5 text-white",
    low: "border-rose-500/20 bg-white/5 text-white",
    none: "border-white/10 bg-white/5 text-white",
  };

  return (
    <div className={`rounded-[20px] border p-5 shadow-glow ${variantClasses[variant]} ${className}`}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm uppercase tracking-[0.2em] text-muted">{label}</p>
        <span className="text-3xl font-semibold text-white">{value}</span>
      </div>
      {description && <p className="mt-3 text-sm text-muted">{description}</p>}
    </div>
  );
}
