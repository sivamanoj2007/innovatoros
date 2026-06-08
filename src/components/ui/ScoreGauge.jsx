export default function ScoreGauge({ score = 0, label = "Score", details }) {
  const angle = Math.min(100, Math.max(0, score));
  const stroke = Math.round(angle * 2.8);

  return (
    <div className="rounded-[20px] border border-white/10 bg-surface/95 p-6 shadow-glow">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-muted">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-white">{score}%</p>
        </div>
        <div className="relative h-28 w-28">
          <svg viewBox="0 0 120 120" className="h-full w-full">
            <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="14" />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="url(#g)"
              strokeWidth="14"
              strokeDasharray={`${stroke} 280`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
            <defs>
              <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A3FF6F" />
                <stop offset="100%" stopColor="#78E363" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 grid place-items-center text-sm text-muted">{score}%</div>
        </div>
      </div>
      {details && <p className="mt-4 text-sm text-muted">{details}</p>}
    </div>
  );
}
