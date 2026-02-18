import React, { useState } from "react";
import { api } from "../api";

const STATUSES = ["open", "in_progress", "resolved", "closed"];
const CATEGORIES = ["billing", "technical", "account", "general"];
const PRIORITIES = ["low", "medium", "high", "critical"];

const PRIORITY_COLORS = {
  low: "#22c55e",
  medium: "#f59e0b",
  high: "#f97316",
  critical: "#dc2626",
};

const STATUS_COLORS = {
  open: "#3b82f6",
  in_progress: "#8b5cf6",
  resolved: "#22c55e",
  closed: "#6b7280",
};

export default function TicketList({ tickets, onTicketUpdated, filters, onFilterChange }) {
  const [updating, setUpdating] = useState(null);

  const handleStatusChange = async (ticket, newStatus) => {
    setUpdating(ticket.id);
    try {
      const updated = await api.updateTicket(ticket.id, { status: newStatus });
      onTicketUpdated(updated);
    } catch (_) {}
    setUpdating(null);
  };

  return (
    <div>
      <div style={styles.filterBar}>
        <input
          style={styles.search}
          placeholder="🔍 Search title & description..."
          value={filters.search || ""}
          onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
        />
        <select style={styles.filterSelect} value={filters.category || ""} onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select style={styles.filterSelect} value={filters.priority || ""} onChange={(e) => onFilterChange({ ...filters, priority: e.target.value })}>
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select style={styles.filterSelect} value={filters.status || ""} onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
      </div>

      {tickets.length === 0 && (
        <div style={styles.empty}>No tickets found. Try adjusting your filters.</div>
      )}

      {tickets.map((ticket) => (
        <div key={ticket.id} style={styles.ticketCard}>
          <div style={styles.ticketHeader}>
            <span style={styles.ticketTitle}>{ticket.title}</span>
            <span style={{ ...styles.badge, background: PRIORITY_COLORS[ticket.priority] }}>
              {ticket.priority}
            </span>
          </div>
          <p style={styles.description}>
            {ticket.description.length > 150
              ? ticket.description.slice(0, 150) + "..."
              : ticket.description}
          </p>
          <div style={styles.ticketMeta}>
            <span style={styles.metaTag}>📂 {ticket.category}</span>
            <span style={{ ...styles.statusBadge, background: STATUS_COLORS[ticket.status] }}>
              {ticket.status.replace("_", " ")}
            </span>
            <span style={styles.date}>
              {new Date(ticket.created_at).toLocaleString()}
            </span>
            <div style={styles.statusChange}>
              <span style={styles.changeLabel}>Change status:</span>
              <select
                style={styles.statusSelect}
                value={ticket.status}
                disabled={updating === ticket.id}
                onChange={(e) => handleStatusChange(ticket, e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace("_", " ")}</option>
                ))}
              </select>
              {updating === ticket.id && <span style={{ fontSize: 12 }}>Saving...</span>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  filterBar: { display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" },
  search: { flex: 2, minWidth: 200, padding: "8px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14 },
  filterSelect: { flex: 1, minWidth: 120, padding: "8px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14, background: "#fff" },
  empty: { textAlign: "center", padding: 40, color: "#888", background: "#fff", borderRadius: 8 },
  ticketCard: { background: "#fff", borderRadius: 8, padding: 16, marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" },
  ticketHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  ticketTitle: { fontWeight: 700, fontSize: 15, color: "#1a1a2e" },
  badge: { color: "#fff", padding: "2px 10px", borderRadius: 12, fontSize: 12, fontWeight: 600 },
  description: { color: "#555", fontSize: 14, margin: "0 0 10px", lineHeight: 1.5 },
  ticketMeta: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", fontSize: 12 },
  metaTag: { background: "#f3f4f6", padding: "2px 8px", borderRadius: 4, color: "#555" },
  statusBadge: { color: "#fff", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600 },
  date: { color: "#aaa", marginLeft: "auto" },
  statusChange: { display: "flex", alignItems: "center", gap: 6, marginLeft: 8 },
  changeLabel: { color: "#888" },
  statusSelect: { padding: "2px 6px", border: "1px solid #ddd", borderRadius: 4, fontSize: 12, background: "#fff" },
};
