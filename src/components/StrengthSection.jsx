import { useState } from "react";
import Badge, { BADGE_COLORS } from "./Badge";
import WeightInput from "./WeightInput";
import Checkbox from "./Checkbox";
import { getMachine } from "../machines";

function MachineModal({ machine, onClose }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: 16,
          maxWidth: 360,
          width: "100%",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        <img
          src={machine.image}
          alt={machine.name}
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            background: "#f9fafb",
          }}
        />
        <div style={{ padding: "14px 16px" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1a2e", marginBottom: 2 }}>{machine.name}</div>
          <div style={{ fontSize: 11, color: "#5a5a7a", fontFamily: "'SF Mono', monospace", marginBottom: 10 }}>{machine.model}</div>
          <div style={{ display: "flex", gap: 8 }}>
            <a
              href={machine.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex: 1,
                textAlign: "center",
                padding: "8px 12px",
                borderRadius: 8,
                background: "#2563eb",
                color: "#fff",
                fontSize: 12,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              View on Matrix
            </a>
            <button
              onClick={onClose}
              style={{
                flex: 1,
                padding: "8px 12px",
                borderRadius: 8,
                border: "1.5px solid #e5e7eb",
                background: "#fff",
                color: "#5a5a7a",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StrengthSection({ section, weekData, setWeekData }) {
  const [showMachine, setShowMachine] = useState(null);

  const updateExercise = (exId, field, index, value) => {
    const updated = { ...weekData };
    if (!updated.exercises[exId]) {
      updated.exercises[exId] = { weights: Array(4).fill(""), completed: Array(4).fill(false) };
    }
    updated.exercises[exId] = { ...updated.exercises[exId] };
    updated.exercises[exId][field] = [...updated.exercises[exId][field]];
    updated.exercises[exId][field][index] = value;
    setWeekData(updated);
  };

  let currentSuperset = null;

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        <Badge type="strength" />
        <span style={{ fontSize: 15, fontWeight: 700, color: "#1a1a2e" }}>{section.title}</span>
        <span style={{ fontSize: 11, color: "#5a5a7a", marginLeft: "auto" }}>{section.subtitle}</span>
      </div>

      {section.exercises.map((ex) => {
        const exData = weekData.exercises[ex.id] || { weights: Array(4).fill(""), completed: Array(4).fill(false) };
        const machine = getMachine(ex.machine);
        let showSupersetLabel = false;
        if (ex.superset && ex.superset !== currentSuperset) {
          currentSuperset = ex.superset;
          showSupersetLabel = true;
        }

        return (
          <div key={ex.id}>
            {showSupersetLabel && (
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#d97706",
                  letterSpacing: 1,
                  padding: "6px 0 2px",
                  fontFamily: "'SF Mono', 'Fira Code', monospace",
                  borderTop: "1px dashed #e5e7eb",
                  marginTop: 4,
                }}
              >
                SUPERSET {ex.superset}
              </div>
            )}
            <div
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 10,
                padding: "10px 12px",
                marginBottom: 6,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#1a1a2e" }}>{ex.name}</div>
                  <div style={{ fontSize: 11, color: "#5a5a7a" }}>
                    {ex.machine} · {ex.sets}×{ex.reps}
                    {ex.startWeight ? ` · Start: ${ex.startWeight} lbs` : ""}
                  </div>
                  {ex.note && <div style={{ fontSize: 10, color: "#d97706", fontStyle: "italic", marginTop: 2 }}>{ex.note}</div>}
                </div>
                {machine && (
                  <button
                    onClick={() => setShowMachine({ ...machine, model: ex.machine })}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      border: "1.5px solid #e5e7eb",
                      background: "#f9fafb",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      marginLeft: 8,
                    }}
                    title={`View ${machine.name}`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5a7a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                  </button>
                )}
              </div>

              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {Array.from({ length: ex.sets }).map((_, i) => (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    <span style={{ fontSize: 9, color: "#9ca3af", fontWeight: 600 }}>SET {i + 1}</span>
                    <WeightInput
                      value={exData.weights[i] || ""}
                      onChange={(v) => updateExercise(ex.id, "weights", i, v)}
                      placeholder={ex.startWeight ? String(ex.startWeight) : "lbs"}
                    />
                    <Checkbox
                      checked={exData.completed[i] || false}
                      onChange={() => updateExercise(ex.id, "completed", i, !exData.completed[i])}
                      color={BADGE_COLORS.strength}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}

      {showMachine && <MachineModal machine={showMachine} onClose={() => setShowMachine(null)} />}
    </div>
  );
}
