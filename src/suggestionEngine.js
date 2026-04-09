/**
 * Suggestion Engine — recommends the best workout type for a given day
 *
 * Interface designed for future Claude API swap:
 *   suggestWorkout(context) → { suggestedTypeId, confidence, reason, alternatives }
 *
 * V1: Simple rules-based implementation
 */

const DOW_ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

/**
 * @param {object} context
 * @param {Array} context.workoutTypes - available workout types from the plan
 * @param {object} context.weekData - current week data (new format with days map)
 * @param {string} context.targetDay - the dow key being planned (e.g., "wed")
 * @returns {{ suggestedTypeId: string, confidence: number, reason: string, alternatives: Array }}
 */
export function suggestWorkout({ workoutTypes, weekData, targetDay }) {
  const loggedDays = weekData.days || {};
  const targetIdx = DOW_ORDER.indexOf(targetDay);

  // What workout types have been done this week?
  const doneTypeIds = new Set();
  const dayEntries = [];
  for (const [dow, entry] of Object.entries(loggedDays)) {
    if (entry.workoutTypeId) {
      doneTypeIds.add(entry.workoutTypeId);
      dayEntries.push({ dow, idx: DOW_ORDER.indexOf(dow), typeId: entry.workoutTypeId });
    }
  }

  // Find what was done on the previous day (if anything)
  const prevDayIdx = targetIdx - 1;
  const prevDayDow = prevDayIdx >= 0 ? DOW_ORDER[prevDayIdx] : null;
  const prevDayTypeId = prevDayDow && loggedDays[prevDayDow]?.workoutTypeId;

  // Score each workout type
  const nonOptional = workoutTypes.filter((wt) => !wt.optional);
  const optional = workoutTypes.filter((wt) => wt.optional);

  const scored = nonOptional.map((wt) => {
    let score = 10;
    let reasons = [];

    // Prefer types not yet done this week
    if (!doneTypeIds.has(wt.id)) {
      score += 5;
      reasons.push("not yet done this week");
    } else {
      score -= 3;
      reasons.push("already done this week");
    }

    // Avoid repeating the same type as the previous day
    if (prevDayTypeId === wt.id) {
      score -= 8;
      reasons.push("same as yesterday");
    }

    // If all non-optional types are done, slightly boost types done least recently
    if (doneTypeIds.size >= nonOptional.length) {
      const lastDone = dayEntries
        .filter((e) => e.typeId === wt.id)
        .sort((a, b) => b.idx - a.idx)[0];
      if (lastDone) {
        const daysSince = targetIdx - lastDone.idx;
        score += Math.min(daysSince, 3);
      }
    }

    return { wt, score, reasons };
  });

  // Sort by score descending
  scored.sort((a, b) => b.score - a.score);

  // If all non-optional are done and we haven't reached many days, suggest optional
  const allNonOptionalDone = nonOptional.every((wt) => doneTypeIds.has(wt.id));
  if (allNonOptionalDone && optional.length > 0) {
    const optionalNotDone = optional.filter((wt) => !doneTypeIds.has(wt.id));
    if (optionalNotDone.length > 0) {
      scored.unshift({
        wt: optionalNotDone[0],
        score: 20,
        reasons: ["all main workouts done, try an optional one"],
      });
    }
  }

  const best = scored[0];
  const alternatives = scored.slice(1).map((s) => ({
    typeId: s.wt.id,
    reason: s.reasons[0] || "",
  }));

  // Add optional types to alternatives if not already the suggestion
  optional.forEach((wt) => {
    if (best.wt.id !== wt.id) {
      alternatives.push({ typeId: wt.id, reason: "optional workout" });
    }
  });

  return {
    suggestedTypeId: best.wt.id,
    confidence: Math.min(best.score / 20, 1),
    reason: best.reasons.join(", "),
    alternatives,
  };
}
