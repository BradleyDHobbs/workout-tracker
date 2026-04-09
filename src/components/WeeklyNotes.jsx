export default function WeeklyNotes({ plan, weekData, setWeekData, weekLabel, onReset }) {
  return (
    <div>
      <div style={{ fontSize: 16, fontWeight: 800, color: "#1a1a2e", marginBottom: 12 }}>WEEKLY NOTES</div>

      <textarea
        value={weekData.notes || ""}
        onChange={(e) => setWeekData({ ...weekData, notes: e.target.value })}
        placeholder="How did this week go? Any pain, wins, or adjustments?"
        rows={6}
        style={{
          width: "100%",
          border: "1.5px solid #e5e7eb",
          borderRadius: 10,
          padding: 12,
          fontSize: 14,
          fontFamily: "inherit",
          resize: "vertical",
          outline: "none",
          marginBottom: 16,
        }}
      />

      <div
        style={{
          background: "#eff6ff",
          borderLeft: "4px solid #2563eb",
          padding: "12px 14px",
          borderRadius: "0 10px 10px 0",
          marginBottom: 16,
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 700, color: "#2563eb", marginBottom: 4 }}>PROGRESSION RULE</div>
        <div style={{ fontSize: 12, color: "#1a1a2e", lineHeight: 1.5 }}>
          Hit all target reps across all sets → increase weight by <strong>5–10 lbs</strong> next session. If not → repeat same
          weight. Effort target: <strong>7/10</strong>.
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", marginBottom: 8 }}>MACHINES IN YOUR PLAN</div>
        {plan.days.map((day) =>
          day.sections
            .filter((s) => s.type === "strength")
            .map((sec) =>
              sec.exercises.map((ex) => (
                <div
                  key={ex.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                    borderBottom: "1px solid #f3f4f6",
                    fontSize: 12,
                  }}
                >
                  <span style={{ color: "#1a1a2e", fontWeight: 600 }}>{ex.name}</span>
                  <span style={{ color: "#5a5a7a", fontFamily: "'SF Mono', monospace", fontSize: 11 }}>{ex.machine}</span>
                </div>
              ))
            )
        )}
      </div>

      <button
        onClick={onReset}
        style={{
          width: "100%",
          padding: "12px",
          borderRadius: 10,
          border: "1.5px solid #fca5a5",
          background: "#fff",
          color: "#dc2626",
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Reset {weekLabel} Data
      </button>
    </div>
  );
}
