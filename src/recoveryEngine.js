// Smart Recovery Engine — rules-based scoring
// Clean interface: day in, scored recovery items out
// Architected for future Claude API swap

/**
 * Analyze a workout day and return scored recovery recommendations
 * @param {object} day - A day object from the plan (with sections)
 * @returns {Array<{id, label, duration, priority, reason}>}
 */
export function scoreRecovery(day) {
  const ctx = analyzeDay(day);
  const items = [];

  // Cold Plunge
  items.push(scoreColdPlunge(ctx));

  // Sauna
  items.push(scoreSauna(ctx));

  // Red Light Therapy — only suggest on swim endurance days
  const redLight = scoreRedLight(ctx);
  if (redLight) items.push(redLight);

  // Foam Roll — only when there's strength work
  const foamRoll = scoreFoamRoll(ctx);
  if (foamRoll) items.push(foamRoll);

  // Stretch — always last (do after sauna when warmest)
  items.push(scoreStretch(ctx));

  // Sort: recommended first, optional second, skip last
  const order = { recommended: 0, optional: 1, skip: 2 };
  items.sort((a, b) => order[a.priority] - order[b.priority]);

  return items;
}

// --- Day Analysis ---

function analyzeDay(day) {
  const sections = day.sections || [];
  const hasStrength = sections.some((s) => s.type === "strength");
  const hasSwim = sections.some((s) => s.type === "swim");
  const hasCardio = sections.some((s) => s.type === "cardio");
  const isOptional = !!day.optional;

  let exerciseCount = 0;
  let totalSets = 0;
  let hasSupersets = false;
  let hasLowerBody = false;
  let hasUpperBody = false;

  sections.filter((s) => s.type === "strength").forEach((sec) => {
    sec.exercises.forEach((ex) => {
      exerciseCount++;
      totalSets += ex.sets;
      if (ex.superset) hasSupersets = true;

      const name = ex.name.toLowerCase();
      if (name.includes("leg") || name.includes("hip") || name.includes("glute") || name.includes("curl") && name.includes("prone")) {
        hasLowerBody = true;
      }
      if (name.includes("chest") || name.includes("lat") || name.includes("row") || name.includes("shoulder") || name.includes("press") || name.includes("curl") || name.includes("tricep") || name.includes("fly") || name.includes("delt")) {
        hasUpperBody = true;
      }
    });
  });

  // Estimate swim yardage from description
  let swimYards = 0;
  sections.filter((s) => s.type === "swim").forEach((sec) => {
    const sub = (sec.subtitle || "").toLowerCase();
    const match = sub.match(/([\d,]+)\s*yds?/);
    if (match) swimYards += parseInt(match[1].replace(",", ""), 10);
  });

  return {
    hasStrength, hasSwim, hasCardio, isOptional,
    exerciseCount, totalSets, hasSupersets,
    hasLowerBody, hasUpperBody, swimYards,
    dayName: day.name,
  };
}

// --- Individual Scorers ---

function scoreColdPlunge(ctx) {
  const base = { id: "cold_plunge", label: "Cold Plunge" };

  if (ctx.isOptional && !ctx.hasStrength) {
    return {
      ...base,
      duration: "2\u20133 min",
      priority: "skip",
      reason: `Overkill for a light ${ctx.dayName.toLowerCase()} day \u2014 save cold exposure for strength days`,
    };
  }

  if (ctx.hasStrength && ctx.exerciseCount >= 5) {
    return {
      ...base,
      duration: ctx.hasSwim ? "1\u20132 min" : "2\u20133 min",
      priority: "recommended",
      reason: `${ctx.exerciseCount} exercises across ${ctx.totalSets} sets${ctx.hasSwim ? " plus swim" : ""} \u2014 cold exposure reduces inflammation`,
    };
  }

  if (ctx.hasSwim && ctx.swimYards >= 1000) {
    return {
      ...base,
      duration: "2\u20134 min",
      priority: "recommended",
      reason: `${ctx.swimYards.toLocaleString()} yards of swimming \u2014 cold plunge is your primary recovery tool today`,
    };
  }

  if (ctx.hasStrength) {
    return {
      ...base,
      duration: "1\u20132 min",
      priority: "optional",
      reason: "Light strength day \u2014 cold plunge helps but isn't critical",
    };
  }

  return {
    ...base,
    duration: "2\u20133 min",
    priority: "optional",
    reason: "No heavy lifting today, but cold exposure has general recovery benefits",
  };
}

function scoreSauna(ctx) {
  const base = { id: "sauna", label: "Sauna" };

  if (ctx.hasStrength && ctx.totalSets >= 15) {
    return {
      ...base,
      duration: "10\u201315 min",
      priority: "recommended",
      reason: `${ctx.totalSets} total sets hit multiple muscle groups \u2014 sauna increases blood flow for recovery`,
    };
  }

  if (ctx.hasStrength) {
    return {
      ...base,
      duration: "10\u201315 min",
      priority: "recommended",
      reason: "Strength day \u2014 heat therapy accelerates muscle recovery",
    };
  }

  if (ctx.hasSwim && !ctx.hasStrength) {
    return {
      ...base,
      duration: "8\u201312 min",
      priority: "optional",
      reason: "Feels good but not critical after swim-only \u2014 your call",
    };
  }

  return {
    ...base,
    duration: "10\u201315 min",
    priority: "optional",
    reason: "Nice if you have time, not necessary after light cardio",
  };
}

function scoreRedLight(ctx) {
  if (!ctx.hasSwim) return null; // Only relevant for swim days

  if (ctx.swimYards >= 1000) {
    return {
      id: "red_light",
      label: "Red Light Therapy",
      duration: "10\u201315 min",
      priority: "optional",
      reason: `${ctx.swimYards.toLocaleString()} yards is real endurance work \u2014 red light aids tissue recovery`,
    };
  }

  return {
    id: "red_light",
    label: "Red Light Therapy",
    duration: "10\u201315 min",
    priority: "optional",
    reason: "General recovery benefit after swim conditioning",
  };
}

function scoreFoamRoll(ctx) {
  if (!ctx.hasStrength) return null;

  if (ctx.hasLowerBody) {
    return {
      id: "foam_roll",
      label: "Foam Roll",
      duration: "5 min",
      priority: "recommended",
      reason: "Lower body work needs foam rolling \u2014 focus on quads, hamstrings, and glutes",
    };
  }

  return {
    id: "foam_roll",
    label: "Foam Roll",
    duration: "5 min",
    priority: "optional",
    reason: "Upper body day \u2014 roll out lats and shoulders if they feel tight",
  };
}

function scoreStretch(ctx) {
  const base = { id: "stretch", label: "Stretch", priority: "recommended" };

  if (ctx.hasStrength && ctx.hasSupersets) {
    return {
      ...base,
      duration: "5\u201310 min",
      reason: "Supersets leave muscles tight and pumped \u2014 stretch everything, do this after sauna when muscles are warmest",
    };
  }

  if (ctx.hasStrength && ctx.exerciseCount >= 5) {
    return {
      ...base,
      duration: "5\u201310 min",
      reason: `${ctx.exerciseCount} exercises hit major muscle groups \u2014 thorough stretch after sauna when muscles are warmest`,
    };
  }

  if (ctx.hasSwim) {
    return {
      ...base,
      duration: "5 min",
      reason: "Loosen shoulders and hips after swimming \u2014 stretch after sauna when muscles are warmest",
    };
  }

  return {
    ...base,
    duration: "5 min",
    reason: "Always stretch, even on easy days \u2014 do this last when muscles are warmest",
  };
}
