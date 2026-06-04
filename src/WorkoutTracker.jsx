import { useState, useCallback, useEffect } from "react";
import { USERS } from "./plans";
import { fetchUsers, fetchPlan, fetchWeekData, saveWeekData, fetchCustomPlans } from "./api";
import { getWeekKey, formatWeekRange, getWeekNumber, shiftWeek, getDaysOfWeek, getDowFromDate } from "./calendarWeek";
import UserSelector from "./components/UserSelector";
import DayView from "./components/DayView";
import WeeklyNotes from "./components/WeeklyNotes";
import ProgressReport from "./components/ProgressReport";
import CalendarGrid from "./components/CalendarGrid";
import WorkoutTypePicker from "./components/WorkoutTypePicker";
import ChatButton from "./components/ChatButton";
import ChatPanel from "./components/ChatPanel";

// Legacy schedule label → dow mapping for migration
const LEGACY_SCHEDULE_MAP = {
  Monday: "mon",
  Tuesday: "tue",
  Wednesday: "wed",
  Thursday: "thu",
  Friday: "fri",
  Saturday: "sat",
  Sunday: "sun",
};

function initWeekData() {
  return {
    days: {},
    notes: "",
    energy: "",
    bodyweight: "",
    milesWalked: "",
    milesBiked: "",
  };
}

function initDayData(workoutType) {
  const data = { workoutTypeId: workoutType.id, exercises: {}, swim: {}, cardio: {}, recovery: {} };
  workoutType.sections.forEach((sec) => {
    if (sec.type === "strength") {
      sec.exercises.forEach((ex) => {
        data.exercises[ex.id] = { weights: Array(ex.sets || 4).fill(""), completed: Array(ex.sets || 4).fill(false) };
      });
    }
    if (sec.type === "swim") {
      sec.items.forEach((_, i) => {
        data.swim[`${workoutType.id}_swim_${i}`] = false;
      });
    }
    if (sec.type === "cardio") {
      sec.items.forEach((_, i) => {
        data.cardio[`${workoutType.id}_cardio_${i}`] = false;
      });
    }
  });
  return data;
}

/**
 * Migrate V1 flat week data to V2 per-calendar-day format
 */
function migrateV1ToV2(saved, plan) {
  const migrated = initWeekData();
  migrated.bodyweight = saved.bodyweight || "";
  migrated.energy = saved.energy || "";
  migrated.notes = saved.notes || "";
  migrated.milesWalked = saved.milesWalked || "";
  migrated.milesBiked = saved.milesBiked || "";

  // Map each workout type to a calendar day using its legacyId
  plan.workoutTypes.forEach((wt) => {
    if (!wt.legacyId) return;

    // Determine which dow this legacy day maps to
    // Use the old schedule field from the original plan structure
    const legacyScheduleMap = {
      day1: "mon",
      day2: "wed",
      day3: "fri",
    };
    const dow = legacyScheduleMap[wt.legacyId];
    if (!dow) return;

    const dayData = { workoutTypeId: wt.id, exercises: {}, swim: {}, cardio: {}, recovery: {} };
    let hasAnyData = false;

    // Migrate exercises
    wt.sections.forEach((sec) => {
      if (sec.type === "strength") {
        sec.exercises.forEach((ex) => {
          if (saved.exercises?.[ex.id]) {
            dayData.exercises[ex.id] = saved.exercises[ex.id];
            hasAnyData = true;
          } else {
            dayData.exercises[ex.id] = { weights: Array(ex.sets || 4).fill(""), completed: Array(ex.sets || 4).fill(false) };
          }
        });
      }
      if (sec.type === "swim") {
        sec.items.forEach((_, i) => {
          const oldKey = `${wt.legacyId}_swim_${i}`;
          const newKey = `${wt.id}_swim_${i}`;
          if (saved.swim?.[oldKey] !== undefined) {
            dayData.swim[newKey] = saved.swim[oldKey];
            hasAnyData = true;
          } else {
            dayData.swim[newKey] = false;
          }
        });
      }
      if (sec.type === "cardio") {
        sec.items.forEach((_, i) => {
          const oldKey = `${wt.legacyId}_cardio_${i}`;
          const newKey = `${wt.id}_cardio_${i}`;
          if (saved.cardio?.[oldKey] !== undefined) {
            dayData.cardio[newKey] = saved.cardio[oldKey];
            hasAnyData = true;
          } else {
            dayData.cardio[newKey] = false;
          }
        });
      }
    });

    // Migrate recovery
    const recoveryKeys = ["cold_plunge", "sauna", "red_light", "foam_roll", "stretch"];
    recoveryKeys.forEach((rk) => {
      const oldKey = `${wt.legacyId}_rec_${rk}`;
      const newKey = `${wt.id}_rec_${rk}`;
      if (saved.recovery?.[oldKey] !== undefined) {
        dayData.recovery[newKey] = saved.recovery[oldKey];
        hasAnyData = true;
      }
    });

    if (hasAnyData) {
      migrated.days[dow] = dayData;
    }
  });

  return migrated;
}

function mergeWeekData(saved, plan) {
  if (!saved) return initWeekData();

  // Detect V1 format (has flat exercises map, no days map)
  if (saved.exercises && !saved.days) {
    return migrateV1ToV2(saved, plan);
  }

  // V2 format — merge top-level fields
  return {
    days: saved.days || {},
    bodyweight: saved.bodyweight || "",
    energy: saved.energy || "",
    notes: saved.notes || "",
    milesWalked: saved.milesWalked || "",
    milesBiked: saved.milesBiked || "",
  };
}

/**
 * Helper to look up exercise data across both V1 and V2 week data formats
 * Used by ProgressReport for historical lookback
 */
export function getExerciseFromWeekData(weekData, exerciseId) {
  if (!weekData) return null;

  // V2 format: search across all calendar days
  if (weekData.days) {
    for (const dow of Object.keys(weekData.days)) {
      const dayExercises = weekData.days[dow]?.exercises;
      if (dayExercises?.[exerciseId]) {
        return dayExercises[exerciseId];
      }
    }
  }

  // V1 format fallback
  if (weekData.exercises?.[exerciseId]) {
    return weekData.exercises[exerciseId];
  }

  return null;
}

/**
 * Get completion stats across both V1 and V2 formats
 */
export function getWeekCompletion(weekData, plan) {
  if (!weekData) return 0;

  let total = 0;
  let done = 0;

  const workoutTypes = plan.workoutTypes || plan.days || [];

  // V2 format: iterate calendar days
  if (weekData.days) {
    for (const [dow, dayData] of Object.entries(weekData.days)) {
      if (!dayData.workoutTypeId) continue;
      const wt = workoutTypes.find((w) => w.id === dayData.workoutTypeId);
      if (!wt) continue;

      wt.sections.forEach((sec) => {
        if (sec.type === "strength") {
          sec.exercises.forEach((ex) => {
            const d = dayData.exercises?.[ex.id];
            for (let i = 0; i < ex.sets; i++) {
              total++;
              if (d?.completed[i]) done++;
            }
          });
        }
        if (sec.type === "swim") {
          sec.items.forEach((_, i) => {
            total++;
            if (dayData.swim?.[`${wt.id}_swim_${i}`]) done++;
          });
        }
        if (sec.type === "cardio") {
          sec.items.forEach((_, i) => {
            total++;
            if (dayData.cardio?.[`${wt.id}_cardio_${i}`]) done++;
          });
        }
      });
    }
    return total > 0 ? Math.round((done / total) * 100) : 0;
  }

  // V1 format fallback
  workoutTypes.forEach((day) => {
    day.sections.forEach((sec) => {
      if (sec.type === "strength") {
        sec.exercises.forEach((ex) => {
          const d = weekData.exercises?.[ex.id];
          for (let i = 0; i < ex.sets; i++) {
            total++;
            if (d?.completed[i]) done++;
          }
        });
      }
      if (sec.type === "swim") {
        sec.items.forEach((_, i) => {
          total++;
          if (weekData.swim?.[`${day.id}_swim_${i}`]) done++;
        });
      }
      if (sec.type === "cardio") {
        sec.items.forEach((_, i) => {
          total++;
          if (weekData.cardio?.[`${day.id}_cardio_${i}`]) done++;
        });
      }
    });
  });

  return total > 0 ? Math.round((done / total) * 100) : 0;
}

export default function WorkoutTracker() {
  const [users, setUsers] = useState(USERS);
  const [currentUserId, setCurrentUserId] = useState(() => localStorage.getItem("selectedUser") || "brad");
  const [plan, setPlan] = useState(null);
  const [currentWeekKey, setCurrentWeekKey] = useState(() => getWeekKey(new Date()));
  const [weekData, setWeekDataState] = useState(null);
  const [selectedDow, setSelectedDow] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerDow, setPickerDow] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [customPlans, setCustomPlans] = useState([]);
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

      // Auto-select today's dow if it has a workout, otherwise null
      const todayDow = getDowFromDate(new Date());
      const todayWeekKey = getWeekKey(new Date());
      if (wk === todayWeekKey) {
        setSelectedDow(todayDow);
      } else {
        setSelectedDow(null);
      }

      // Load custom AI-generated plans
      fetchCustomPlans(userId).then(setCustomPlans).catch(() => setCustomPlans([]));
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
    setSelectedDow(null);
    const raw = await fetchWeekData(currentUserId, newKey);
    setWeekDataState(mergeWeekData(raw, plan));
  };

  const goToCurrentWeek = async () => {
    const now = getWeekKey(new Date());
    setCurrentWeekKey(now);
    setSelectedDow(getDowFromDate(new Date()));
    const raw = await fetchWeekData(currentUserId, now);
    setWeekDataState(mergeWeekData(raw, plan));
  };

  const resetWeek = async () => {
    if (confirm("Reset all data for " + formatWeekRange(currentWeekKey) + "?")) {
      const fresh = initWeekData();
      setWeekDataState(fresh);
      setSelectedDow(null);
      await saveWeekData(currentUserId, currentWeekKey, fresh);
    }
  };

  // Handle calendar day tap
  const handleDayTap = (dow) => {
    setView("workout");
    const dayData = weekData.days?.[dow];
    if (dayData?.workoutTypeId) {
      // Day has a workout — show it
      setSelectedDow(dow);
      setShowPicker(false);
    } else {
      // Empty day — show workout type picker
      setPickerDow(dow);
      setShowPicker(true);
    }
  };

  // Handle workout type selection from picker
  const handleWorkoutTypeSelect = (typeId) => {
    const wt = plan.workoutTypes.find((w) => w.id === typeId)
      || customPlans.find((w) => w.id === typeId);
    if (!wt) return;

    const dayData = initDayData(wt);
    const updated = {
      ...weekData,
      days: { ...weekData.days, [pickerDow]: dayData },
    };
    setWeekData(updated);
    setSelectedDow(pickerDow);
    setShowPicker(false);
    setPickerDow(null);
  };

  // Remove a workout from a day
  const handleRemoveWorkout = (dow) => {
    if (!confirm("Remove this workout from " + dow.toUpperCase() + "?")) return;
    const updated = { ...weekData, days: { ...weekData.days } };
    delete updated.days[dow];
    setWeekData(updated);
    setSelectedDow(null);
  };

  // Handle AI-generated workout: add to current/selected day
  const handleAIWorkout = (workout) => {
    const targetDow = selectedDow || getDowFromDate(new Date());
    const dayData = initDayData(workout);
    const updated = {
      ...weekData,
      days: { ...weekData.days, [targetDow]: dayData },
    };
    setWeekData(updated);
    setSelectedDow(targetDow);
    setChatOpen(false);
    setView("workout");
    // Refresh custom plans list
    fetchCustomPlans(currentUserId).then(setCustomPlans).catch(() => {});
  };

  // Get scoped data for DayView (extracts the per-day data into the flat format sub-components expect)
  const getScopedData = (dow) => {
    const dayData = weekData.days?.[dow];
    if (!dayData) return null;
    return {
      exercises: dayData.exercises || {},
      swim: dayData.swim || {},
      cardio: dayData.cardio || {},
      recovery: dayData.recovery || {},
    };
  };

  // Update scoped data back into the nested weekData
  const setScopedData = (dow) => (scopedData) => {
    const updated = {
      ...weekData,
      days: {
        ...weekData.days,
        [dow]: {
          ...weekData.days[dow],
          exercises: scopedData.exercises,
          swim: scopedData.swim,
          cardio: scopedData.cardio,
          recovery: scopedData.recovery,
        },
      },
    };
    setWeekData(updated);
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
  const selectedDayData = selectedDow ? weekData.days?.[selectedDow] : null;
  const selectedWorkoutType = selectedDayData
    ? (plan.workoutTypes.find((wt) => wt.id === selectedDayData.workoutTypeId)
      || customPlans.find((wt) => wt.id === selectedDayData.workoutTypeId))
    : null;
  const scopedData = selectedDow ? getScopedData(selectedDow) : null;

  // Get label for the picker day
  const pickerDayInfo = pickerDow ? getDaysOfWeek(currentWeekKey).find((d) => d.dow === pickerDow) : null;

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
          padding: "16px 16px 14px",
          color: "#fff",
        }}
      >
        {/* User toggle */}
        <div style={{ marginBottom: 14 }}>
          <UserSelector users={users} currentUserId={currentUserId} onChange={switchUser} />
        </div>

        {/* Week selector + save status */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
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
            {saveStatus && (
              <div style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", marginTop: 4 }}>
                {saveStatus === "saving" ? "Saving..." : "\u2713 Saved"}
              </div>
            )}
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
      </div>

      {/* Calendar Grid + View Tabs */}
      <CalendarGrid
        weekKey={currentWeekKey}
        weekData={weekData}
        plan={plan}
        selectedDow={view === "workout" ? selectedDow : null}
        onDayTap={handleDayTap}
      />
      <div
        style={{
          display: "flex",
          background: "#fff",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <button
          onClick={() => setView("progress")}
          style={{
            flex: 1,
            padding: "10px 4px 8px",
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
        </button>
        <button
          onClick={() => setView("log")}
          style={{
            flex: 1,
            padding: "10px 4px 8px",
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
        </button>
      </div>

      {/* Content */}
      <div style={{ padding: "16px 14px" }}>
        {view === "workout" && selectedWorkoutType && scopedData && (
          <DayView
            day={selectedWorkoutType}
            weekData={scopedData}
            setWeekData={setScopedData(selectedDow)}
            calendarDay={selectedDow}
            calendarDate={getDaysOfWeek(currentWeekKey).find((d) => d.dow === selectedDow)?.label}
            onRemove={() => handleRemoveWorkout(selectedDow)}
          />
        )}
        {view === "workout" && !selectedWorkoutType && (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📅</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1a2e", marginBottom: 6 }}>
              {selectedDow ? "No workout logged" : "Select a day"}
            </div>
            <div style={{ fontSize: 13, color: "#5a5a7a", lineHeight: 1.5 }}>
              Tap a day on the calendar to log a workout or view your progress.
            </div>
          </div>
        )}
        {view === "progress" && (
          <ProgressReport userId={currentUserId} plan={plan} currentWeekKey={currentWeekKey} />
        )}
        {view === "log" && (
          <WeeklyNotes plan={plan} weekData={weekData} setWeekData={setWeekData} weekLabel={formatWeekRange(currentWeekKey)} onReset={resetWeek} />
        )}
      </div>

      {/* Workout Type Picker Modal */}
      {showPicker && pickerDow && (
        <WorkoutTypePicker
          plan={plan}
          weekData={weekData}
          customPlans={customPlans}
          targetDay={pickerDow}
          targetLabel={pickerDayInfo ? `${pickerDayInfo.dowLabel}, ${pickerDayInfo.label}` : pickerDow.toUpperCase()}
          onSelect={handleWorkoutTypeSelect}
          onClose={() => { setShowPicker(false); setPickerDow(null); }}
        />
      )}

      {/* AI Chat */}
      {!chatOpen && <ChatButton onClick={() => setChatOpen(true)} />}
      {chatOpen && (
        <ChatPanel
          userId={currentUserId}
          weekKey={currentWeekKey}
          onUseWorkout={handleAIWorkout}
          onClose={() => setChatOpen(false)}
        />
      )}
    </div>
  );
}
