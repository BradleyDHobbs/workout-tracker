import { useState, useCallback, useEffect } from "react";
import { USERS } from "./plans";
import { fetchUsers, fetchPlan, fetchWeekData, saveWeekData } from "./api";
import { getWeekKey, formatWeekRange, getWeekNumber, shiftWeek } from "./calendarWeek";
import UserSelector from "./components/UserSelector";
import DayView from "./components/DayView";
import WeeklyNotes from "./components/WeeklyNotes";
import ProgressReport from "./components/ProgressReport";

function initWeekData(plan) {
  const data = { exercises: {}, swim: {}, recovery: {}, cardio: {}, notes: "", energy: "", bodyweight: "", milesWalked: "", milesBiked: "" };
  plan.days.forEach((day) => {
    day.sections.forEach((sec) => {
      if (sec.type === "strength") {
        sec.exercises.forEach((ex) => {
          data.exercises[ex.id] = { weights: Array(4).fill(""), completed: Array(4).fill(false) };
        });
      }
      if (sec.type === "swim") {
        sec.items.forEach((_, i) => {
          data.swim[`${day.id}_swim_${i}`] = false;
        });
      }
      // Recovery items are engine-generated, no pre-init needed
      if (sec.type === "cardio") {
        sec.items.forEach((_, i) => {
          data.cardio[`${day.id}_cardio_${i}`] = false;
        });
      }
    });
  });
  return data;
}

function mergeWeekData(saved, plan) {
  const fresh = initWeekData(plan);
  if (!saved) return fresh;
  return {
    ...fresh,
    ...saved,
    exercises: { ...fresh.exercises, ...saved.exercises },
    swim: { ...fresh.swim, ...saved.swim },
    recovery: { ...fresh.recovery, ...saved.recovery },
    cardio: { ...fresh.cardio, ...saved.cardio },
  };
}

export default function WorkoutTracker() {
  const [users, setUsers] = useState(USERS);
  const [currentUserId, setCurrentUserId] = useState(() => localStorage.getItem("selectedUser") || "brad");
  const [plan, setPlan] = useState(null);
  const [currentWeekKey, setCurrentWeekKey] = useState(() => getWeekKey(new Date()));
  const [weekData, setWeekDataState] = useState(null);
  const [activeDay, setActiveDay] = useState(0);
  const [view, setView] = useState("workout"); // "workout" | "log" | "progress"
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState("");

  // Load user data
  const loadUser = useCallback(async (userId, weekKey) => {
    setLoading(true);
    try {
      const [userList, userPlan] = await Promise.all([
        fetchUsers(),
        fetchPlan(userId),
      ]);
      setUsers(userList);
      setPlan(userPlan);

      const wk = weekKey || getWeekKey(new Date());
      setCurrentWeekKey(wk);
      const raw = await fetchWeekData(userId, wk);
      setWeekDataState(mergeWeekData(raw, userPlan));
      setActiveDay(0);
    } catch (e) {
      console.error("Failed to load user data:", e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadUser(currentUserId);
  }, [currentUserId, loadUser]);

  const switchUser = (userId) => {
    localStorage.setItem("selectedUser", userId);
    setCurrentUserId(userId);
  };

  // Auto-save with debounce
  const setWeekData = useCallback(
    (newData) => {
      setWeekDataState(newData);
      setSaveStatus("saving");
      clearTimeout(window._saveTimeout);
      window._saveTimeout = setTimeout(async () => {
        await saveWeekData(currentUserId, currentWeekKey, newData);
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus(""), 1500);
      }, 500);
    },
    [currentUserId, currentWeekKey]
  );

  const changeWeek = async (dir) => {
    const newKey = shiftWeek(currentWeekKey, dir);
    setCurrentWeekKey(newKey);
    const raw = await fetchWeekData(currentUserId, newKey);
    setWeekDataState(mergeWeekData(raw, plan));
  };

  const goToCurrentWeek = async () => {
    const now = getWeekKey(new Date());
    setCurrentWeekKey(now);
    const raw = await fetchWeekData(currentUserId, now);
    setWeekDataState(mergeWeekData(raw, plan));
  };

  const resetWeek = async () => {
    if (confirm("Reset all data for " + formatWeekRange(currentWeekKey) + "?")) {
      const fresh = initWeekData(plan);
      setWeekDataState(fresh);
      await saveWeekData(currentUserId, currentWeekKey, fresh);
    }
  };

  if (loading || !plan || !weekData) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontFamily: "system-ui" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#2563eb", marginBottom: 8 }}>Loading tracker...</div>
        </div>
      </div>
    );
  }

  const currentUser = users.find((u) => u.id === currentUserId) || users[0];

  return (
    <div
      style={{
        maxWidth: 480,
        margin: "0 auto",
        fontFamily: "'SF Pro Display', -apple-system, system-ui, sans-serif",
        background: "#f3f4f6",
        minHeight: "100vh",
        paddingBottom: 80,
      }}
    >
      {/* Top header */}
      <div
        style={{
          background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
          padding: "20px 16px 16px",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: -0.5 }}>WORKOUT TRACKER</div>
            <UserSelector users={users} currentUserId={currentUserId} onChange={switchUser} />
          </div>
          <div
            style={{
              fontSize: 9,
              background: "rgba(255,255,255,0.1)",
              padding: "4px 8px",
              borderRadius: 4,
              color: "rgba(255,255,255,0.7)",
            }}
          >
            {saveStatus === "saving" ? "Saving..." : saveStatus === "saved" ? "\u2713 Saved" : ""}
          </div>
        </div>

        {/* Week selector */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 12 }}>
          <button
            onClick={() => changeWeek(-1)}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              color: "#fff",
              width: 36,
              height: 36,
              borderRadius: 8,
              fontSize: 18,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {"\u2039"}
          </button>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'SF Mono', monospace" }}>W{getWeekNumber(currentWeekKey)}</div>
            <div
              onClick={goToCurrentWeek}
              style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", cursor: "pointer", marginTop: 2 }}
            >
              {formatWeekRange(currentWeekKey)}
              {currentWeekKey !== getWeekKey(new Date()) && (
                <span style={{ marginLeft: 6, fontSize: 9, background: "rgba(255,255,255,0.15)", padding: "2px 6px", borderRadius: 4 }}>
                  TAP FOR TODAY
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => changeWeek(1)}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              color: "#fff",
              width: 36,
              height: 36,
              borderRadius: 8,
              fontSize: 18,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {"\u203A"}
          </button>
        </div>

        {/* Quick stats */}
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", fontWeight: 600, letterSpacing: 0.5 }}>BODYWEIGHT</label>
            <input
              type="text"
              inputMode="decimal"
              value={weekData.bodyweight || ""}
              onChange={(e) => setWeekData({ ...weekData, bodyweight: e.target.value })}
              placeholder="lbs"
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8,
                color: "#fff",
                padding: "8px 10px",
                fontSize: 14,
                fontWeight: 600,
                marginTop: 4,
                outline: "none",
                fontFamily: "'SF Mono', monospace",
              }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", fontWeight: 600, letterSpacing: 0.5 }}>ENERGY (1–10)</label>
            <input
              type="text"
              inputMode="numeric"
              value={weekData.energy || ""}
              onChange={(e) => setWeekData({ ...weekData, energy: e.target.value })}
              placeholder="—"
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8,
                color: "#fff",
                padding: "8px 10px",
                fontSize: 14,
                fontWeight: 600,
                marginTop: 4,
                outline: "none",
                fontFamily: "'SF Mono', monospace",
              }}
            />
          </div>
        </div>

        {/* Cardio tracking row */}
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", fontWeight: 600, letterSpacing: 0.5 }}>MILES WALKED/RAN</label>
            <input
              type="text"
              inputMode="decimal"
              value={weekData.milesWalked || ""}
              onChange={(e) => setWeekData({ ...weekData, milesWalked: e.target.value })}
              placeholder="0"
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8,
                color: "#fff",
                padding: "8px 10px",
                fontSize: 14,
                fontWeight: 600,
                marginTop: 4,
                outline: "none",
                fontFamily: "'SF Mono', monospace",
              }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", fontWeight: 600, letterSpacing: 0.5 }}>MILES BIKED</label>
            <input
              type="text"
              inputMode="decimal"
              value={weekData.milesBiked || ""}
              onChange={(e) => setWeekData({ ...weekData, milesBiked: e.target.value })}
              placeholder="0"
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8,
                color: "#fff",
                padding: "8px 10px",
                fontSize: 14,
                fontWeight: 600,
                marginTop: 4,
                outline: "none",
                fontFamily: "'SF Mono', monospace",
              }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          background: "#fff",
          borderBottom: "1px solid #e5e7eb",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        {plan.days.map((day, i) => (
          <button
            key={day.id}
            onClick={() => {
              setActiveDay(i);
              setView("workout");
            }}
            style={{
              flex: 1,
              padding: "12px 4px 10px",
              background: activeDay === i && view === "workout" ? "#fff" : "#f9fafb",
              border: "none",
              borderBottom: activeDay === i && view === "workout" ? `3px solid ${day.color}` : "3px solid transparent",
              cursor: "pointer",
              textAlign: "center",
              transition: "all 0.15s ease",
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, color: activeDay === i && view === "workout" ? day.color : "#9ca3af", letterSpacing: 0.5 }}>
              {day.optional ? "OPT" : day.schedule.substring(0, 3).toUpperCase()}
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: activeDay === i && view === "workout" ? "#1a1a2e" : "#6b7280", marginTop: 2 }}>
              {day.optional ? "Climb" : `Day ${day.number}`}
            </div>
          </button>
        ))}
        <button
          onClick={() => setView("progress")}
          style={{
            flex: 0.7,
            padding: "12px 4px 10px",
            background: view === "progress" ? "#fff" : "#f9fafb",
            border: "none",
            borderBottom: view === "progress" ? "3px solid #059669" : "3px solid transparent",
            cursor: "pointer",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 700, color: view === "progress" ? "#059669" : "#9ca3af", letterSpacing: 0.5 }}>
            STATS
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: view === "progress" ? "#1a1a2e" : "#6b7280", marginTop: 2 }}>Progress</div>
        </button>
        <button
          onClick={() => setView("log")}
          style={{
            flex: 0.7,
            padding: "12px 4px 10px",
            background: view === "log" ? "#fff" : "#f9fafb",
            border: "none",
            borderBottom: view === "log" ? "3px solid #d97706" : "3px solid transparent",
            cursor: "pointer",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 700, color: view === "log" ? "#d97706" : "#9ca3af", letterSpacing: 0.5 }}>
            LOG
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: view === "log" ? "#1a1a2e" : "#6b7280", marginTop: 2 }}>Notes</div>
        </button>
      </div>

      {/* Content */}
      <div style={{ padding: "16px 14px" }}>
        {view === "workout" && (
          <DayView day={plan.days[activeDay]} weekData={weekData} setWeekData={setWeekData} />
        )}
        {view === "progress" && (
          <ProgressReport userId={currentUserId} plan={plan} currentWeekKey={currentWeekKey} />
        )}
        {view === "log" && (
          <WeeklyNotes plan={plan} weekData={weekData} setWeekData={setWeekData} weekLabel={formatWeekRange(currentWeekKey)} onReset={resetWeek} />
        )}
      </div>
    </div>
  );
}
