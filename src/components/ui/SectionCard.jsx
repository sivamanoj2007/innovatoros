export default function SectionCard({ title, subtitle, children, className = "" }) {
  return (
    <section className={`rounded-[20px] border border-white/10 bg-surface/95 p-6 shadow-glow ${className}`}>
      {(title || subtitle) && (
        <div className="mb-5">
          {title && <h3 className="text-xl font-semibold text-white">{title}</h3>}
          {subtitle && <p className="text-sm text-muted mt-2">{subtitle}</p>}
        </div>
      )}
      {children}
    </section>
  );
}
