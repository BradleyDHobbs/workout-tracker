import { getDaysOfWeek } from "../calendarWeek";

export default function CalendarGrid({ weekKey, weekData, plan, selectedDow, onDayTap }) {
  const days = getDaysOfWeek(weekKey);
  const loggedDays = weekData.days || {};

  return (
    <div
      style={{
        display: "flex",
        background: "#fff",
        borderBottom: "1px solid #e5e7eb",
        position: "sticky",
        top: 0,
        zIndex: 10,
        padding: "8px 4px 6px",
        gap: 2,
      }}
    >
      {days.map(({ dow, dayOfMonth, dowLabel, isToday }) => {
        const dayData = loggedDays[dow];
        const hasWorkout = !!dayData?.workoutTypeId;
        const workoutType = hasWorkout
          ? plan.workoutTypes.find((wt) => wt.id === dayData.workoutTypeId)
          : null;
        const isSelected = selectedDow === dow;
        const color = workoutType?.color || "#2563eb";

        return (
          <button
            key={dow}
            onClick={() => onDayTap(dow)}
            style={{
              flex: 1,
              padding: "4px 2px 6px",
              background: isSelected ? (hasWorkout ? `${color}10` : "#f0f9ff") : "transparent",
              border: "none",
              borderBottom: isSelected
                ? `3px solid ${hasWorkout ? color : "#93c5fd"}`
                : "3px solid transparent",
              borderRadius: "6px 6px 0 0",
              cursor: "pointer",
              textAlign: "center",
              transition: "all 0.15s ease",
              position: "relative",
            }}
          >
            <div
              style={{
                fontSize: 9,
                fontWeight: 700,
                color: isSelected ? "#1a1a2e" : "#9ca3af",
                letterSpacing: 0.3,
                marginBottom: 2,
              }}
            >
              {dowLabel.charAt(0)}
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: isToday ? 800 : 600,
                color: isToday ? "#2563eb" : isSelected ? "#1a1a2e" : "#6b7280",
                lineHeight: 1.2,
              }}
            >
              {dayOfMonth}
            </div>
            {/* Workout indicator dot */}
            <div style={{ height: 8, marginTop: 3, display: "flex", justifyContent: "center" }}>
              {hasWorkout && (
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: color,
                  }}
                />
              )}
            </div>
            {/* Today ring */}
            {isToday && (
              <div
                style={{
                  position: "absolute",
                  top: 14,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  border: "2px solid #2563eb",
                  pointerEvents: "none",
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
