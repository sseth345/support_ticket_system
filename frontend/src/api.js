const BASE = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/api`
  : "/api";

export const api = {
  async getTickets(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
    const res = await fetch(`${BASE}/tickets/?${params}`);
    if (!res.ok) throw new Error("Failed to fetch tickets");
    return res.json();
  },

  async createTicket(data) {
    const res = await fetch(`${BASE}/tickets/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(JSON.stringify(err));
    }
    return res.json();
  },

  async updateTicket(id, data) {
    const res = await fetch(`${BASE}/tickets/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update ticket");
    return res.json();
  },

  async getStats() {
    const res = await fetch(`${BASE}/tickets/stats/`);
    if (!res.ok) throw new Error("Failed to fetch stats");
    return res.json();
  },

  async classifyTicket(description) {
    const res = await fetch(`${BASE}/tickets/classify/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    });
    if (!res.ok) return null;
    return res.json();
  },
};
