export default function UserSelector({ users, currentUserId, onChange }) {
  const current = users.find((u) => u.id === currentUserId) || users[0];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <select
        value={currentUserId}
        onChange={(e) => onChange(e.target.value)}
        style={{
          background: "rgba(255,255,255,0.12)",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: 8,
          color: "#fff",
          padding: "6px 10px",
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
          outline: "none",
          appearance: "none",
          WebkitAppearance: "none",
          paddingRight: 28,
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 8px center",
        }}
      >
        {users.map((u) => (
          <option key={u.id} value={u.id} style={{ color: "#1a1a2e" }}>
            {u.name}
          </option>
        ))}
      </select>
      <span style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", fontStyle: "italic" }}>
        {current.goal}
      </span>
    </div>
  );
}
