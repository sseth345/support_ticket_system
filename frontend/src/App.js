import React, { useState, useEffect, useCallback } from "react";
import TicketForm from "./components/TicketForm";
import TicketList from "./components/TicketList";
import StatsDashboard from "./components/StatsDashboard";
import { api } from "./api";

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({});
  const [activeTab, setActiveTab] = useState("list");
  const [loading, setLoading] = useState(false);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getTickets(filters);
      setTickets(data);
    } catch (_) {}
    setLoading(false);
  }, [filters]);

  const fetchStats = async () => {
    try {
      const data = await api.getStats();
      setStats(data);
    } catch (_) {}
  };

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  useEffect(() => {
    fetchStats();
  }, []);

  const handleTicketCreated = (newTicket) => {
    setTickets((prev) => [newTicket, ...prev]);
    fetchStats();
  };

  const handleTicketUpdated = (updatedTicket) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === updatedTicket.id ? updatedTicket : t))
    );
    fetchStats();
  };

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <h1 style={styles.title}>🎫 Support Ticket System</h1>
        <nav style={styles.nav}>
          {["list", "submit", "stats"].map((tab) => (
            <button
              key={tab}
              style={{ ...styles.navBtn, ...(activeTab === tab ? styles.navBtnActive : {}) }}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "list" ? "📋 Tickets" : tab === "submit" ? "➕ Submit" : "📊 Stats"}
            </button>
          ))}
        </nav>
      </header>

      <main style={styles.main}>
        {activeTab === "submit" && (
          <TicketForm onTicketCreated={(t) => { handleTicketCreated(t); setActiveTab("list"); }} />
        )}

        {activeTab === "list" && (
          <div>
            <div style={styles.listHeader}>
              <h2 style={styles.listTitle}>All Tickets ({tickets.length})</h2>
              {loading && <span style={styles.loadingText}>Loading...</span>}
            </div>
            <TicketList
              tickets={tickets}
              onTicketUpdated={handleTicketUpdated}
              filters={filters}
              onFilterChange={setFilters}
            />
          </div>
        )}

        {activeTab === "stats" && <StatsDashboard stats={stats} />}
      </main>
    </div>
  );
}

const styles = {
  app: { minHeight: "100vh", background: "#f1f5f9", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },
  header: { background: "#1a1a2e", padding: "16px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  title: { color: "#fff", margin: 0, fontSize: 22, fontWeight: 700 },
  nav: { display: "flex", gap: 8 },
  navBtn: { background: "transparent", color: "#aaa", border: "1px solid #333", padding: "6px 16px", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500 },
  navBtnActive: { background: "#4f46e5", color: "#fff", border: "1px solid #4f46e5" },
  main: { maxWidth: 960, margin: "0 auto", padding: 24 },
  listHeader: { display: "flex", alignItems: "center", gap: 12, marginBottom: 16 },
  listTitle: { margin: 0, fontSize: 20, color: "#1a1a2e" },
  loadingText: { color: "#888", fontSize: 13 },
};
