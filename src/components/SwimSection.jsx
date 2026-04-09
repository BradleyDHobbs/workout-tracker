import Badge, { BADGE_COLORS } from "./Badge";
import Checkbox from "./Checkbox";

export default function SwimSection({ section, day, weekData, setWeekData }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        <Badge type="swim" />
        <span style={{ fontSize: 15, fontWeight: 700, color: "#1a1a2e" }}>{section.title}</span>
        <span style={{ fontSize: 11, color: "#5a5a7a", marginLeft: "auto" }}>{section.subtitle}</span>
      </div>
      {section.items.map((item, i) => {
        const key = `${day.id}_swim_${i}`;
        return (
          <div
            key={key}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: 10,
              padding: "10px 12px",
              marginBottom: 6,
            }}
          >
            <Checkbox
              checked={weekData.swim[key] || false}
              onChange={() => {
                const updated = { ...weekData, swim: { ...weekData.swim } };
                updated.swim[key] = !updated.swim[key];
                setWeekData(updated);
              }}
              color={BADGE_COLORS.swim}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e" }}>{item.label}</div>
              <div style={{ fontSize: 12, color: "#5a5a7a" }}>{item.detail}</div>
              {item.note && <div style={{ fontSize: 10, color: "#d97706", fontStyle: "italic" }}>{item.note}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
