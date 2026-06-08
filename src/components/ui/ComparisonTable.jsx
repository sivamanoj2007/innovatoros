export default function ComparisonTable({ headers = [], rows = [] }) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-white/10 bg-surface/95 shadow-glow">
      <table className="min-w-full divide-y divide-white/10 text-left text-sm text-muted">
        <thead className="bg-white/5 text-white">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-6 py-4 font-semibold tracking-[0.08em] uppercase">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className={rowIndex % 2 === 0 ? "bg-white/2" : "bg-transparent"}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-6 py-5 text-white">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
