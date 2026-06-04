import { suggestWorkout } from "../suggestionEngine";

export default function WorkoutTypePicker({ plan, weekData, customPlans = [], targetDay, targetLabel, onSelect, onClose }) {
  const suggestion = suggestWorkout({
    workoutTypes: plan.workoutTypes,
    weekData,
    targetDay,
  });

  const suggestedType = plan.workoutTypes.find((wt) => wt.id === suggestion.suggestedTypeId);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        zIndex: 100,
        padding: 0,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: "20px 20px 0 0",
          width: "100%",
          maxWidth: 480,
          padding: "20px 16px 32px",
          maxHeight: "80vh",
          overflowY: "auto",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 16 }}>
          <div
            style={{
              width: 40,
              height: 4,
              background: "#d1d5db",
              borderRadius: 2,
              margin: "0 auto 12px",
            }}
          />
          <div style={{ fontSize: 16, fontWeight: 800, color: "#1a1a2e" }}>
            {targetLabel}
          </div>
          <div style={{ fontSize: 12, color: "#5a5a7a", marginTop: 2 }}>
            What workout are you doing?
          </div>
        </div>

        {/* Suggested workout */}
        {suggestedType && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#059669", letterSpacing: 0.5, marginBottom: 6 }}>
              SUGGESTED
            </div>
            <button
              onClick={() => onSelect(suggestedType.id)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 14px",
                background: `${suggestedType.color}08`,
                border: `2px solid ${suggestedType.color}`,
                borderRadius: 12,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: suggestedType.color,
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#1a1a2e" }}>
                  {suggestedType.name}
                </div>
                <div style={{ fontSize: 11, color: "#5a5a7a", marginTop: 2 }}>
                  {suggestedType.desc}
                </div>
                <div style={{ fontSize: 10, color: "#059669", fontStyle: "italic", marginTop: 3 }}>
                  {suggestion.reason}
                </div>
              </div>
              <div style={{ fontSize: 11, color: "#9ca3af", fontFamily: "'SF Mono', monospace", flexShrink: 0 }}>
                {suggestedType.duration}
              </div>
            </button>
          </div>
        )}

        {/* All workout types */}
        <div style={{ fontSize: 10, fontWeight: 700, color: "#6b7280", letterSpacing: 0.5, marginBottom: 6 }}>
          ALL WORKOUTS
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {plan.workoutTypes.map((wt) => {
            const isSuggested = wt.id === suggestion.suggestedTypeId;
            const isDoneThisWeek = Object.values(weekData.days || {}).some(
              (d) => d.workoutTypeId === wt.id
            );

            return (
              <button
                key={wt.id}
                onClick={() => onSelect(wt.id)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 14px",
                  background: isSuggested ? `${wt.color}05` : "#fff",
                  border: `1.5px solid ${isSuggested ? wt.color : "#e5e7eb"}`,
                  borderRadius: 12,
                  cursor: "pointer",
                  textAlign: "left",
                  opacity: wt.optional ? 0.8 : 1,
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: wt.color,
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e" }}>
                    {wt.name}
                    {wt.optional && (
                      <span style={{ fontSize: 9, color: "#d97706", fontWeight: 600, marginLeft: 6 }}>
                        OPTIONAL
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: "#5a5a7a" }}>{wt.desc}</div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontSize: 11, color: "#9ca3af", fontFamily: "'SF Mono', monospace" }}>
                    {wt.duration}
                  </div>
                  {isDoneThisWeek && (
                    <div style={{ fontSize: 9, color: "#059669", fontWeight: 600, marginTop: 2 }}>
                      DONE
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* AI-generated custom plans */}
        {customPlans.length > 0 && (
          <>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#f59e0b", letterSpacing: 0.5, marginTop: 12, marginBottom: 6 }}>
              AI-GENERATED
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {customPlans.map((wt) => (
                <button
                  key={wt.id}
                  onClick={() => onSelect(wt.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 14px",
                    background: "#fffbeb",
                    border: "1.5px solid #fef3c7",
                    borderRadius: 12,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: wt.color || "#f59e0b", flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e" }}>
                      {wt.name}
                      <span style={{ fontSize: 8, fontWeight: 700, background: "#f59e0b", color: "#fff", padding: "2px 5px", borderRadius: 3, marginLeft: 6, letterSpacing: 0.5 }}>AI</span>
                    </div>
                    <div style={{ fontSize: 11, color: "#5a5a7a" }}>{wt.desc}</div>
                  </div>
                  <div style={{ fontSize: 11, color: "#9ca3af", fontFamily: "'SF Mono', monospace", flexShrink: 0 }}>{wt.duration}</div>
                </button>
              ))}
            </div>
          </>
        )}

        <button
          onClick={onClose}
          style={{
            width: "100%",
            padding: 12,
            marginTop: 12,
            background: "#f3f4f6",
            border: "none",
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 600,
            color: "#6b7280",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
