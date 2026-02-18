import React from "react";

const PRIORITY_COLORS = { low: "#22c55e", medium: "#f59e0b", high: "#f97316", critical: "#dc2626" };
const CATEGORY_ICONS = { billing: "💳", technical: "🔧", account: "👤", general: "📋" };

export default function StatsDashboard({ stats }) {
  if (!stats) return <div style={styles.loading}>Loading stats...</div>;

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>📊 Dashboard</h2>
      <div style={styles.topRow}>
        <StatCard label="Total Tickets" value={stats.total_tickets} color="#4f46e5" />
        <StatCard label="Open Tickets" value={stats.open_tickets} color="#3b82f6" />
        <StatCard label="Avg / Day" value={stats.avg_tickets_per_day} color="#8b5cf6" />
      </div>

      <div style={styles.row}>
        <div style={styles.breakdown}>
          <h3 style={styles.subheading}>Priority Breakdown</h3>
          {Object.entries(stats.priority_breakdown).map(([priority, count]) => (
            <div key={priority} style={styles.barRow}>
              <span style={styles.barLabel}>{priority}</span>
              <div style={styles.barTrack}>
                <div
                  style={{
                    ...styles.barFill,
                    width: stats.total_tickets ? `${(count / stats.total_tickets) * 100}%` : "0%",
                    background: PRIORITY_COLORS[priority],
                  }}
                />
              </div>
              <span style={styles.barCount}>{count}</span>
            </div>
          ))}
        </div>

        <div style={styles.breakdown}>
          <h3 style={styles.subheading}>Category Breakdown</h3>
          {Object.entries(stats.category_breakdown).map(([cat, count]) => (
            <div key={cat} style={styles.barRow}>
              <span style={styles.barLabel}>{CATEGORY_ICONS[cat]} {cat}</span>
              <div style={styles.barTrack}>
                <div
                  style={{
                    ...styles.barFill,
                    width: stats.total_tickets ? `${(count / stats.total_tickets) * 100}%` : "0%",
                    background: "#4f46e5",
                  }}
                />
              </div>
              <span style={styles.barCount}>{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{ ...styles.card, borderTop: `4px solid ${color}` }}>
      <div style={{ ...styles.cardValue, color }}>{value}</div>
      <div style={styles.cardLabel}>{label}</div>
    </div>
  );
}

const styles = {
  container: { background: "#fff", borderRadius: 8, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.1)", marginBottom: 24 },
  heading: { margin: "0 0 20px", color: "#1a1a2e", fontSize: 20 },
  subheading: { fontSize: 14, fontWeight: 700, color: "#555", margin: "0 0 12px" },
  loading: { padding: 20, color: "#888" },
  topRow: { display: "flex", gap: 16, marginBottom: 20 },
  row: { display: "flex", gap: 20 },
  card: { flex: 1, background: "#f9fafb", borderRadius: 8, padding: 16, textAlign: "center" },
  cardValue: { fontSize: 32, fontWeight: 800 },
  cardLabel: { fontSize: 13, color: "#888", marginTop: 4 },
  breakdown: { flex: 1 },
  barRow: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 },
  barLabel: { width: 80, fontSize: 12, color: "#555", textTransform: "capitalize", flexShrink: 0 },
  barTrack: { flex: 1, height: 12, background: "#f3f4f6", borderRadius: 6, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 6, transition: "width 0.3s" },
  barCount: { width: 30, fontSize: 12, color: "#888", textAlign: "right" },
};
