import { useState, useEffect } from "react";
import { fetchWeekRange } from "../api";
import { weeksAgo, getWeekNumber, enumerateWeeks, formatWeekRange } from "../calendarWeek";

function getStrengthProgression(weeks, plan) {
  const exercises = [];
  plan.days.forEach((day) => {
    day.sections
      .filter((s) => s.type === "strength")
      .forEach((sec) => {
        sec.exercises.forEach((ex) => {
          const weeklyWeights = weeks.map((w) => {
            if (!w || !w.exercises || !w.exercises[ex.id]) return null;
            // Take the max weight used across sets
            const weights = w.exercises[ex.id].weights
              .filter((v) => v && !isNaN(Number(v)))
              .map(Number);
            return weights.length > 0 ? Math.max(...weights) : null;
          });
          // Only include if there's at least one recorded weight
          if (weeklyWeights.some((w) => w !== null)) {
            exercises.push({ id: ex.id, name: ex.name, machine: ex.machine, weeklyWeights });
          }
        });
      });
  });
  return exercises;
}

function getBodyweightTrend(weeks) {
  return weeks.map((w) => {
    if (!w || !w.bodyweight) return null;
    const n = Number(w.bodyweight);
    return isNaN(n) ? null : n;
  });
}

function getCompletionRates(weeks, plan) {
  return weeks.map((w) => {
    if (!w) return null;
    let total = 0;
    let done = 0;
    plan.days.forEach((day) => {
      day.sections.forEach((sec) => {
        if (sec.type === "strength") {
          sec.exercises.forEach((ex) => {
            const d = w.exercises?.[ex.id];
            for (let i = 0; i < ex.sets; i++) {
              total++;
              if (d && d.completed[i]) done++;
            }
          });
        }
        if (sec.type === "swim") {
          sec.items.forEach((_, i) => {
            total++;
            if (w.swim?.[`${day.id}_swim_${i}`]) done++;
          });
        }
        if (sec.type === "cardio") {
          sec.items.forEach((_, i) => {
            total++;
            if (w.cardio?.[`${day.id}_cardio_${i}`]) done++;
          });
        }
      });
    });
    return total > 0 ? Math.round((done / total) * 100) : 0;
  });
}

function getCardioTotals(weeks) {
  let totalWalked = 0;
  let totalBiked = 0;
  const weeklyWalked = [];
  const weeklyBiked = [];

  weeks.forEach((w) => {
    const walked = w && w.milesWalked ? parseFloat(w.milesWalked) || 0 : 0;
    const biked = w && w.milesBiked ? parseFloat(w.milesBiked) || 0 : 0;
    totalWalked += walked;
    totalBiked += biked;
    weeklyWalked.push(walked || null);
    weeklyBiked.push(biked || null);
  });

  return { totalWalked, totalBiked, weeklyWalked, weeklyBiked };
}

function StatCard({ label, value, unit, color, icon }) {
  return (
    <div
      style={{
        flex: 1,
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        padding: "12px",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 20, marginBottom: 4 }}>{icon}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color, fontFamily: "'SF Mono', monospace" }}>
        {value.toFixed(1)}
      </div>
      <div style={{ fontSize: 10, color: "#5a5a7a", fontWeight: 600, marginTop: 2 }}>{unit}</div>
      <div style={{ fontSize: 9, color: "#9ca3af", marginTop: 2 }}>{label}</div>
    </div>
  );
}

function Sparkline({ values, color = "#2563eb", width = 280, height = 48, label = "" }) {
  const filtered = values.map((v, i) => (v !== null ? { x: i, y: v } : null)).filter(Boolean);
  if (filtered.length < 2) return <span style={{ fontSize: 11, color: "#9ca3af" }}>Not enough data</span>;

  const minY = Math.min(...filtered.map((p) => p.y));
  const maxY = Math.max(...filtered.map((p) => p.y));
  const rangeY = maxY - minY || 1;
  const pad = 4;

  const points = filtered.map((p) => {
    const x = pad + (p.x / (values.length - 1)) * (width - pad * 2);
    const y = height - pad - ((p.y - minY) / rangeY) * (height - pad * 2);
    return `${x},${y}`;
  });

  return (
    <div>
      <svg width={width} height={height} style={{ display: "block" }}>
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {filtered.map((p, i) => {
          const x = pad + (p.x / (values.length - 1)) * (width - pad * 2);
          const y = height - pad - ((p.y - minY) / rangeY) * (height - pad * 2);
          return <circle key={i} cx={x} cy={y} r="3" fill={color} />;
        })}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#9ca3af", marginTop: 2 }}>
        <span>{label ? `${label}: ` : ""}{minY}</span>
        <span>{maxY}</span>
      </div>
    </div>
  );
}

export default function ProgressReport({ userId, plan, currentWeekKey }) {
  const [weeks, setWeeks] = useState([]);
  const [weekKeys, setWeekKeys] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const startKey = weeksAgo(currentWeekKey, 7);
    const keys = enumerateWeeks(startKey, currentWeekKey);
    setWeekKeys(keys);
    fetchWeekRange(userId, keys).then((data) => {
      if (!cancelled) {
        setWeeks(data);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [userId, plan, currentWeekKey]);

  if (loading) {
    return <div style={{ padding: 20, textAlign: "center", color: "#9ca3af" }}>Loading history...</div>;
  }

  const strength = getStrengthProgression(weeks, plan);
  const bodyweight = getBodyweightTrend(weeks);
  const completion = getCompletionRates(weeks, plan);
  const cardioTotals = getCardioTotals(weeks);
  const weekLabels = weekKeys.map((k) => `W${getWeekNumber(k)}`);

  return (
    <div>
      <div style={{ fontSize: 16, fontWeight: 800, color: "#1a1a2e", marginBottom: 4 }}>PROGRESS REPORT</div>
      <div style={{ fontSize: 11, color: "#5a5a7a", marginBottom: 16 }}>
        {formatWeekRange(weekKeys[0])} – {formatWeekRange(weekKeys[weekKeys.length - 1])} ({weekKeys.length} weeks)
      </div>

      {/* Completion rates */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", marginBottom: 8 }}>WEEKLY COMPLETION</div>
        <div style={{ display: "flex", gap: 4, alignItems: "flex-end" }}>
          {completion.map((pct, i) => (
            <div key={i} style={{ flex: 1, textAlign: "center" }}>
              <div
                style={{
                  height: 60,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    maxWidth: 28,
                    height: `${Math.max(2, (pct || 0) * 0.6)}px`,
                    background: pct != null && pct > 0 ? "#2563eb" : "#e5e7eb",
                    borderRadius: "4px 4px 0 0",
                    transition: "height 0.3s ease",
                  }}
                />
              </div>
              <div style={{ fontSize: 9, fontWeight: 700, color: "#2563eb", marginTop: 2 }}>
                {pct != null ? `${pct}%` : "—"}
              </div>
              <div style={{ fontSize: 8, color: "#9ca3af" }}>{weekLabels[i]}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bodyweight trend */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", marginBottom: 8 }}>BODYWEIGHT TREND</div>
        <Sparkline values={bodyweight} color="#059669" label="lbs" />
      </div>

      {/* Cardio totals */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", marginBottom: 8 }}>CARDIO TOTALS</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <StatCard
            icon={"\uD83D\uDEB6"}
            label={`Last ${weekKeys.length} weeks`}
            value={cardioTotals.totalWalked}
            unit="miles walked/ran"
            color="#d97706"
          />
          <StatCard
            icon={"\uD83D\uDEB2"}
            label={`Last ${weekKeys.length} weeks`}
            value={cardioTotals.totalBiked}
            unit="miles biked"
            color="#059669"
          />
        </div>
        {(cardioTotals.totalWalked > 0 || cardioTotals.totalBiked > 0) && (
          <div style={{ display: "flex", gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: "#5a5a7a", marginBottom: 4 }}>Walking/Running</div>
              <Sparkline values={cardioTotals.weeklyWalked} color="#d97706" label="mi" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: "#5a5a7a", marginBottom: 4 }}>Biking</div>
              <Sparkline values={cardioTotals.weeklyBiked} color="#059669" label="mi" />
            </div>
          </div>
        )}
      </div>

      {/* Strength progression */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", marginBottom: 8 }}>STRENGTH PROGRESSION</div>
        {strength.length === 0 && (
          <div style={{ fontSize: 12, color: "#9ca3af", fontStyle: "italic" }}>
            No weight data recorded yet. Start logging weights to see trends.
          </div>
        )}
        {strength.map((ex) => {
          const validWeights = ex.weeklyWeights.filter((w) => w !== null);
          const first = validWeights[0];
          const last = validWeights[validWeights.length - 1];
          const diff = last - first;

          return (
            <div
              key={ex.id}
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 10,
                padding: "10px 12px",
                marginBottom: 8,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e" }}>{ex.name}</div>
                  <div style={{ fontSize: 10, color: "#5a5a7a" }}>{ex.machine}</div>
                </div>
                {diff !== 0 && (
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: diff > 0 ? "#059669" : "#dc2626",
                      fontFamily: "'SF Mono', monospace",
                    }}
                  >
                    {diff > 0 ? "+" : ""}{diff} lbs
                  </span>
                )}
              </div>
              <Sparkline values={ex.weeklyWeights} />
              <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                {ex.weeklyWeights.map((w, i) => (
                  <div key={i} style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: w !== null ? "#1a1a2e" : "#d1d5db" }}>
                      {w !== null ? w : "—"}
                    </div>
                    <div style={{ fontSize: 8, color: "#9ca3af" }}>{weekLabels[i]}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
