export default function UserSelector({ users, currentUserId, onChange }) {
  return (
    <div style={{ display: "flex", background: "rgba(255,255,255,0.08)", borderRadius: 10, padding: 3 }}>
      {users.map((u) => {
        const active = u.id === currentUserId;
        return (
          <button
            key={u.id}
            onClick={() => onChange(u.id)}
            style={{
              flex: 1,
              padding: "8px 16px",
              borderRadius: 8,
              border: "none",
              background: active ? "rgba(255,255,255,0.18)" : "transparent",
              color: active ? "#fff" : "rgba(255,255,255,0.45)",
              fontSize: 13,
              fontWeight: active ? 700 : 500,
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: active ? (u.id === "brad" ? "#2563eb" : "#e11d48") : "rgba(255,255,255,0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 700,
                color: active ? "#fff" : "rgba(255,255,255,0.4)",
                flexShrink: 0,
              }}
            >
              {u.name.charAt(0)}
            </span>
            {u.name}
          </button>
        );
      })}
    </div>
  );
}
