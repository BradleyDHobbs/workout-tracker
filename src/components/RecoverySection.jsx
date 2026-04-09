import { useState } from "react";
import Badge, { BADGE_COLORS } from "./Badge";
import { getStretchesForDay, STRETCH_ICONS } from "../stretches";
import StretchIcon from "./StretchIcons";
import { scoreRecovery } from "../recoveryEngine";

const PRIORITY_CONFIG = {
  recommended: {
    badge: "DO THIS",
    badgeBg: "#059669",
    badgeColor: "#fff",
    cardBorder: "#d1fae5",
    cardBg: "#f0fdf4",
    opacity: 1,
  },
  optional: {
    badge: "NICE TO HAVE",
    badgeBg: "#d97706",
    badgeColor: "#fff",
    cardBorder: "#fef3c7",
    cardBg: "#fffbeb",
    opacity: 0.9,
  },
  skip: {
    badge: "SKIP TODAY",
    badgeBg: "#9ca3af",
    badgeColor: "#fff",
    cardBorder: "#e5e7eb",
    cardBg: "#f9fafb",
    opacity: 0.55,
  },
};

const PRIORITY_ORDER = { recommended: 0, optional: 1, skip: 2 };

function StretchGuide({ day }) {
  const stretches = getStretchesForDay(day);
  const [expandedId, setExpandedId] = useState(null);

  return (
    <div
      style={{
        marginTop: 8,
        borderTop: "1px dashed #d1d5db",
        paddingTop: 10,
      }}
    >
      <div style={{ fontSize: 10, fontWeight: 700, color: "#7c3aed", letterSpacing: 0.5, marginBottom: 8 }}>
        RECOMMENDED STRETCHES ({stretches.length})
      </div>
      <div style={{ fontSize: 10, color: "#5a5a7a", fontStyle: "italic", marginBottom: 10 }}>
        Do these after sauna when muscles are warm and pliable
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {stretches.map((stretch) => {
          const isExpanded = expandedId === stretch.id;
          const icon = STRETCH_ICONS[stretch.icon];

          return (
            <div
              key={stretch.id}
              style={{
                background: "#fff",
                border: isExpanded ? "1.5px solid #7c3aed" : "1px solid #e5e7eb",
                borderRadius: 10,
                overflow: "hidden",
                transition: "all 0.15s ease",
              }}
            >
              <button
                onClick={() => setExpandedId(isExpanded ? null : stretch.id)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 10px",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span style={{ fontSize: 18, flexShrink: 0 }}>{icon?.emoji || "\uD83E\uDDB4"}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#1a1a2e" }}>{stretch.name}</div>
                  <div style={{ fontSize: 10, color: "#5a5a7a" }}>{stretch.target}</div>
                </div>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: "#7c3aed",
                    fontFamily: "'SF Mono', monospace",
                    flexShrink: 0,
                  }}
                >
                  {stretch.hold}
                </span>
                <span
                  style={{
                    fontSize: 14,
                    color: "#9ca3af",
                    transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.15s ease",
                    flexShrink: 0,
                  }}
                >
                  {"\u25BE"}
                </span>
              </button>

              {isExpanded && (
                <div
                  style={{
                    padding: "0 10px 10px 10px",
                    borderTop: "1px solid #f3f4f6",
                  }}
                >
                  {/* SVG illustration */}
                  <div style={{ display: "flex", justifyContent: "center", padding: "8px 0 4px", background: "#faf5ff", borderRadius: 8, marginTop: 8 }}>
                    <StretchIcon stretchId={stretch.id} />
                  </div>
                  <div
                    style={{
                      background: "#f5f3ff",
                      borderRadius: 8,
                      padding: "10px 12px",
                      marginTop: 8,
                    }}
                  >
                    <div style={{ fontSize: 10, fontWeight: 700, color: "#7c3aed", marginBottom: 4, letterSpacing: 0.5 }}>
                      HOW TO DO IT
                    </div>
                    <div style={{ fontSize: 12, color: "#1a1a2e", lineHeight: 1.5 }}>
                      {stretch.instruction}
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 6,
                      marginTop: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    {stretch.muscles.map((m) => (
                      <span
                        key={m}
                        style={{
                          fontSize: 9,
                          fontWeight: 600,
                          padding: "2px 8px",
                          borderRadius: 10,
                          background: "#ede9fe",
                          color: "#7c3aed",
                          textTransform: "uppercase",
                          letterSpacing: 0.3,
                        }}
                      >
                        {m.replace("_", " ")}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function RecoverySection({ section, day, weekData, setWeekData }) {
  const [stretchExpanded, setStretchExpanded] = useState(false);

  // Use the recovery engine to score items dynamically
  const sortedItems = scoreRecovery(day);

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <Badge type="recovery" />
        <span style={{ fontSize: 15, fontWeight: 700, color: "#1a1a2e" }}>{section.title}</span>
      </div>
      <div style={{ fontSize: 10, color: "#5a5a7a", marginBottom: 10, fontStyle: "italic", paddingLeft: 2 }}>
        Optimal order: Cold Plunge → Sauna → Stretch (stretch last when muscles are warmest)
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {sortedItems.map((item, sortedIdx) => {
          const key = `${day.id}_rec_${item.id}`;
          const done = weekData.recovery[key] || false;

          // Old string format fallback
          if (typeof item === "string") {
            return (
              <button
                key={key}
                onClick={() => {
                  const updated = { ...weekData, recovery: { ...weekData.recovery } };
                  updated.recovery[key] = !done;
                  setWeekData(updated);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 20,
                  border: done ? "none" : "1.5px solid #e5e7eb",
                  background: done ? BADGE_COLORS.recovery : "#fff",
                  color: done ? "#fff" : "#5a5a7a",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {done && (
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8.5L6.5 12L13 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                {item}
              </button>
            );
          }

          const config = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.optional;
          const isStretch = item.id === "stretch";

          return (
            <div key={key}>
              <button
                onClick={() => {
                  const updated = { ...weekData, recovery: { ...weekData.recovery } };
                  updated.recovery[key] = !done;
                  setWeekData(updated);
                }}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: done ? `1.5px solid ${BADGE_COLORS.recovery}` : `1.5px solid ${config.cardBorder}`,
                  background: done ? `${BADGE_COLORS.recovery}10` : config.cardBg,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                  opacity: done ? 1 : config.opacity,
                  textAlign: "left",
                  width: "100%",
                }}
              >
                {/* Checkbox */}
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    border: done ? "none" : "2px solid #d1d5db",
                    background: done ? BADGE_COLORS.recovery : "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                >
                  {done && (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8.5L6.5 12L13 4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3, flexWrap: "wrap" }}>
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 700,
                        letterSpacing: 0.5,
                        padding: "2px 6px",
                        borderRadius: 3,
                        background: done ? BADGE_COLORS.recovery : config.badgeBg,
                        color: config.badgeColor,
                        fontFamily: "'SF Mono', 'Fira Code', monospace",
                        flexShrink: 0,
                      }}
                    >
                      {done ? "DONE" : config.badge}
                    </span>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: done ? BADGE_COLORS.recovery : "#1a1a2e",
                        textDecoration: done ? "line-through" : "none",
                      }}
                    >
                      {item.label}
                    </span>
                    <span style={{ fontSize: 11, color: "#9ca3af", fontFamily: "'SF Mono', monospace" }}>
                      {item.duration}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: done ? "#9ca3af" : "#5a5a7a",
                      fontStyle: "italic",
                      lineHeight: 1.4,
                    }}
                  >
                    {item.reason}
                  </div>
                </div>

                {/* Expand arrow for stretch */}
                {isStretch && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setStretchExpanded(!stretchExpanded);
                    }}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 6,
                      background: stretchExpanded ? "#7c3aed" : "#f3f4f6",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <span style={{ fontSize: 12, color: stretchExpanded ? "#fff" : "#5a5a7a" }}>
                      {stretchExpanded ? "\u25B4" : "?"}
                    </span>
                  </div>
                )}
              </button>

              {/* Expandable stretch guide */}
              {isStretch && stretchExpanded && (
                <StretchGuide day={day} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
