import React, { useState, useRef } from "react";
import { api } from "../api";

const CATEGORIES = ["billing", "technical", "account", "general"];
const PRIORITIES = ["low", "medium", "high", "critical"];

export default function TicketForm({ onTicketCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [classifying, setClassifying] = useState(false);
  const [llmSuggested, setLlmSuggested] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const debounceRef = useRef(null);

  const handleDescriptionChange = (e) => {
    const val = e.target.value;
    setDescription(val);
    setLlmSuggested(false);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.trim().length < 20) return;

    debounceRef.current = setTimeout(async () => {
      setClassifying(true);
      try {
        const result = await api.classifyTicket(val);
        if (result && result.suggested_category) {
          setCategory(result.suggested_category);
          setPriority(result.suggested_priority);
          setLlmSuggested(true);
        }
      } catch (_) {}
      setClassifying(false);
    }, 800);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !category || !priority) {
      setError("All fields are required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const ticket = await api.createTicket({ title, description, category, priority });
      setTitle("");
      setDescription("");
      setCategory("");
      setPriority("");
      setLlmSuggested(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      onTicketCreated(ticket);
    } catch (err) {
      setError(err.message);
    }
    setSubmitting(false);
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.heading}>Submit a Support Ticket</h2>
      <form onSubmit={handleSubmit}>
        <div style={styles.field}>
          <label style={styles.label}>Title *</label>
          <input
            style={styles.input}
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Brief summary of your issue"
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Description *</label>
          <textarea
            style={{ ...styles.input, height: 100, resize: "vertical" }}
            value={description}
            onChange={handleDescriptionChange}
            placeholder="Describe your issue in detail (min 20 chars for AI classification)"
          />
          {classifying && (
            <span style={styles.classifyingBadge}>🤖 AI classifying...</span>
          )}
          {llmSuggested && !classifying && (
            <span style={styles.suggestedBadge}>✨ AI suggestions applied — you can edit below</span>
          )}
        </div>

        <div style={styles.row}>
          <div style={{ ...styles.field, flex: 1 }}>
            <label style={styles.label}>Category *</label>
            <select style={styles.select} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">-- Select --</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div style={{ ...styles.field, flex: 1 }}>
            <label style={styles.label}>Priority *</label>
            <select style={styles.select} value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="">-- Select --</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>✅ Ticket submitted successfully!</div>}

        <button style={styles.button} type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Ticket"}
        </button>
      </form>
    </div>
  );
}

const styles = {
  card: { background: "#fff", borderRadius: 8, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.1)", marginBottom: 24 },
  heading: { margin: "0 0 20px", color: "#1a1a2e", fontSize: 20 },
  field: { marginBottom: 16 },
  row: { display: "flex", gap: 16 },
  label: { display: "block", marginBottom: 4, fontWeight: 600, fontSize: 13, color: "#555" },
  input: { width: "100%", padding: "8px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14, boxSizing: "border-box" },
  select: { width: "100%", padding: "8px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14, background: "#fff", boxSizing: "border-box" },
  button: { background: "#4f46e5", color: "#fff", border: "none", padding: "10px 24px", borderRadius: 6, fontSize: 14, fontWeight: 600, cursor: "pointer", marginTop: 8 },
  error: { background: "#fef2f2", color: "#dc2626", padding: "8px 12px", borderRadius: 6, marginBottom: 12, fontSize: 13 },
  success: { background: "#f0fdf4", color: "#16a34a", padding: "8px 12px", borderRadius: 6, marginBottom: 12, fontSize: 13 },
  classifyingBadge: { fontSize: 12, color: "#7c3aed", display: "inline-block", marginTop: 4 },
  suggestedBadge: { fontSize: 12, color: "#059669", display: "inline-block", marginTop: 4 },
};
