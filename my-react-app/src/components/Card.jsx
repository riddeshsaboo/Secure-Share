import React from "react";

export const Card = ({ heading, desc, icon, onClick }) => {
  return (
    <div className="glass-card" onClick={onClick} style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "16px" }}>
      <div style={{ padding: "16px", borderRadius: "12px", background: "rgba(255,255,255,0.05)" }}>
        {icon}
      </div>
      <div>
        <h3 style={{ margin: "0 0 8px 0", fontSize: "1.25rem", color: "var(--text-main)" }}>{heading}</h3>
        <p style={{ margin: 0, color: "var(--text-muted)", lineHeight: "1.5" }}>{desc}</p>
      </div>
      <button className="btn-secondary" style={{ marginTop: "auto", width: "100%", justifyContent: "center" }}>
        Open Feature
      </button>
    </div>
  );
};