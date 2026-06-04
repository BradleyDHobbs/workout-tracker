export default function ChatWorkoutCard({ workout, onAddToDay, onSaveForLater }) {
  const sectionSummary = workout.sections
    ?.filter((s) => s.type !== "recovery")
    .map((s) => {
      if (s.type === "strength") return `${s.exercises?.length || 0} exercises`;
      if (s.type === "swim") return `${s.items?.length || 0} swim sets`;
      if (s.type === "cardio") return `${s.items?.length || 0} cardio items`;
      return s.title;
    })
    .join(" + ");

  return (
    <div
      style={{
        background: "#fff",
        border: `2px solid ${workout.color || "#f59e0b"}`,
        borderRadius: 12,
        padding: "12px 14px",
        marginTop: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: workout.color || "#f59e0b",
            flexShrink: 0,
          }}
        />
        <div style={{ fontSize: 14, fontWeight: 700, color: "#1a1a2e" }}>{workout.name}</div>
        <span
          style={{
            fontSize: 8,
            fontWeight: 700,
            background: "#f59e0b",
            color: "#fff",
            padding: "2px 5px",
            borderRadius: 3,
            letterSpacing: 0.5,
          }}
        >
          AI
        </span>
      </div>
      {workout.desc && (
        <div style={{ fontSize: 11, color: "#5a5a7a", marginBottom: 6 }}>{workout.desc}</div>
      )}
      <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 10 }}>
        {workout.duration} {sectionSummary ? `\u00b7 ${sectionSummary}` : ""}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={onAddToDay}
          style={{
            flex: 1,
            padding: "8px 12px",
            borderRadius: 8,
            border: "none",
            background: workout.color || "#f59e0b",
            color: "#fff",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Add to Today
        </button>
        <button
          onClick={onSaveForLater}
          style={{
            flex: 1,
            padding: "8px 12px",
            borderRadius: 8,
            border: "1.5px solid #e5e7eb",
            background: "#fff",
            color: "#6b7280",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Save for Later
        </button>
      </div>
    </div>
  );
}
