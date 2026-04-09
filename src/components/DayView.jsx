import StrengthSection from "./StrengthSection";
import SwimSection from "./SwimSection";
import CardioSection from "./CardioSection";
import RecoverySection from "./RecoverySection";

export default function DayView({ day, weekData, setWeekData, calendarDay, calendarDate, onRemove }) {
  // Calculate completion
  let total = 0;
  let done = 0;
  day.sections.forEach((sec) => {
    if (sec.type === "strength") {
      sec.exercises.forEach((ex) => {
        const d = weekData.exercises[ex.id];
        for (let i = 0; i < ex.sets; i++) {
          total++;
          if (d && d.completed[i]) done++;
        }
      });
    }
    if (sec.type === "swim") {
      sec.items.forEach((_, i) => {
        total++;
        if (weekData.swim[`${day.id}_swim_${i}`]) done++;
      });
    }
    if (sec.type === "cardio") {
      sec.items.forEach((_, i) => {
        total++;
        if (weekData.cardio[`${day.id}_cardio_${i}`]) done++;
      });
    }
  });
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div>
      {day.optional && (
        <div
          style={{
            background: `${day.color}15`,
            border: `1.5px dashed ${day.color}`,
            borderRadius: 10,
            padding: "10px 14px",
            marginBottom: 12,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span style={{ fontSize: 16 }}>⚡</span>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: day.color }}>OPTIONAL WORKOUT</div>
            <div style={{ fontSize: 11, color: "#5a5a7a" }}>Do this when energy is good. No guilt if you skip it.</div>
          </div>
        </div>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "16px 0 12px",
          borderBottom: `3px solid ${day.color}`,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            width: 12,
            height: 40,
            borderRadius: 6,
            background: day.color,
          }}
        />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 800, textTransform: "uppercase", letterSpacing: 0.5, color: "#1a1a2e" }}>
            {day.name}
          </div>
          <div style={{ fontSize: 11, color: "#5a5a7a" }}>{day.desc}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          {calendarDate && (
            <div style={{ fontSize: 13, fontWeight: 700, fontFamily: "'SF Mono', 'Fira Code', monospace", color: day.color }}>
              {calendarDate}
            </div>
          )}
          <div style={{ fontSize: 11, color: "#5a5a7a" }}>{day.duration}</div>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: "#5a5a7a" }}>PROGRESS</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: day.color, fontFamily: "'SF Mono', monospace" }}>{pct}%</span>
        </div>
        <div style={{ height: 6, background: "#e5e7eb", borderRadius: 3, overflow: "hidden" }}>
          <div
            style={{
              height: "100%",
              width: `${pct}%`,
              background: day.color,
              borderRadius: 3,
              transition: "width 0.3s ease",
            }}
          />
        </div>
      </div>

      {day.sections.map((sec, i) => {
        if (sec.type === "strength")
          return <StrengthSection key={i} section={sec} weekData={weekData} setWeekData={setWeekData} />;
        if (sec.type === "swim")
          return <SwimSection key={i} section={sec} day={day} weekData={weekData} setWeekData={setWeekData} />;
        if (sec.type === "cardio")
          return <CardioSection key={i} section={sec} day={day} weekData={weekData} setWeekData={setWeekData} />;
        if (sec.type === "recovery")
          return <RecoverySection key={i} section={sec} day={day} weekData={weekData} setWeekData={setWeekData} />;
        return null;
      })}

      {/* Remove workout button */}
      {onRemove && (
        <button
          onClick={onRemove}
          style={{
            width: "100%",
            padding: "10px",
            marginTop: 16,
            borderRadius: 10,
            border: "1.5px solid #fca5a5",
            background: "#fff",
            color: "#dc2626",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Remove workout from this day
        </button>
      )}
    </div>
  );
}
