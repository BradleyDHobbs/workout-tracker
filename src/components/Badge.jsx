const BADGE_COLORS = {
  strength: "#2563eb",
  swim: "#0891b2",
  cardio: "#059669",
  recovery: "#7c3aed",
};

const BADGE_LABELS = {
  strength: "STRENGTH",
  swim: "SWIM",
  cardio: "CARDIO",
  recovery: "RECOVERY",
};

export { BADGE_COLORS };

export default function Badge({ type }) {
  return (
    <span
      style={{
        background: BADGE_COLORS[type],
        color: "#fff",
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: 1,
        padding: "3px 10px",
        borderRadius: 4,
        textTransform: "uppercase",
        fontFamily: "'SF Mono', 'Fira Code', monospace",
        flexShrink: 0,
      }}
    >
      {BADGE_LABELS[type]}
    </span>
  );
}
