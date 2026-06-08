import { useEffect, useMemo, useState } from "react";

const STITCH_ENDPOINT = "https://stitch.googleapis.com/mcp";

function summarizeData(data) {
  if (!data) return null;

  if (Array.isArray(data)) {
    return {
      type: "array",
      count: data.length,
      keys: [],
    };
  }

  if (typeof data === "object") {
    return {
      type: "object",
      count: Object.keys(data).length,
      keys: Object.keys(data).slice(0, 10),
    };
  }

  return {
    type: typeof data,
    count: 0,
    keys: [],
  };
}

export default function Dashboard() {
  const [stitchData, setStitchData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const apiKey = import.meta.env.VITE_STITCH_API_KEY;

  useEffect(() => {
    if (!apiKey) {
      setError("Missing Stitch API key. Add VITE_STITCH_API_KEY to .env.");
      return;
    }

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(STITCH_ENDPOINT, {
          headers: {
            "X-Goog-Api-Key": apiKey,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`Request failed: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        setStitchData(data);
      } catch (err) {
        setError(err.message || "Unable to fetch Stitch data.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [apiKey]);

  const summary = useMemo(() => summarizeData(stitchData), [stitchData]);

  return (
    <div className="page page-dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Welcome back, innovator.</h1>
          <p>Dashboard data loads dynamically from your Stitch endpoint.</p>
        </div>
        <div className="dashboard-status">
          <span className="status-dot" />
          <span>{loading ? "Syncing with Stitch…" : "Live data connected"}</span>
        </div>
      </header>

      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Stitch Response Type</span>
          <div className="metric-value">{summary?.type ?? "unknown"}</div>
        </div>
        <div className="metric-card">
          <span className="metric-label">Top-level keys</span>
          <div className="metric-value">{summary?.count ?? "—"}</div>
        </div>
        <div className="metric-card">
          <span className="metric-label">Fetch status</span>
          <div className="metric-value">{loading ? "Loading" : error ? "Error" : "Ready"}</div>
        </div>
      </div>

      <section className="section dashboard-content">
        <div className="data-panel">
          <h2>Stitch API Preview</h2>
          {error ? (
            <div className="message message-error">{error}</div>
          ) : loading ? (
            <div className="message message-loading">Fetching layout data…</div>
          ) : stitchData ? (
            <pre>{JSON.stringify(stitchData, null, 2)}</pre>
          ) : (
            <div className="message message-loading">No data received yet.</div>
          )}
        </div>

        {summary?.keys?.length > 0 && (
          <div className="data-summary">
            <h3>Top-level keys</h3>
            <ul>
              {summary.keys.map((key) => (
                <li key={key}>{key}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
