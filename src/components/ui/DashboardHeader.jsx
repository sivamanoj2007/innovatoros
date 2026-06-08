export default function DashboardHeader({ title, subtitle, meta }) {
  return (
    <div className="rounded-[20px] border border-white/10 bg-surface/95 p-6 shadow-glow">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-accent">{meta}</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
}
