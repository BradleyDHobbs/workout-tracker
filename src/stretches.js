// Stretch database with target muscles, instructions, and SVG icon hints
// Each stretch is tagged with muscle groups so days can pull relevant ones

const STRETCHES = {
  chest_doorway: {
    name: "Doorway Chest Stretch",
    target: "Chest & Front Delts",
    hold: "30s each side",
    instruction: "Place forearm on a doorframe at 90\u00b0, step through until you feel the stretch across your chest. Keep core tight.",
    icon: "chest",
    muscles: ["chest", "shoulders"],
  },
  lat_hang: {
    name: "Dead Hang / Lat Stretch",
    target: "Lats & Thoracic Spine",
    hold: "30\u201345s",
    instruction: "Hang from a pull-up bar or grip a high point, let your body weight decompress. Breathe deeply and let your lats lengthen.",
    icon: "back",
    muscles: ["lats", "back"],
  },
  shoulder_cross: {
    name: "Cross-Body Shoulder Stretch",
    target: "Rear Delts & Upper Back",
    hold: "30s each side",
    instruction: "Pull one arm across your chest with the opposite hand. Keep the shoulder down, don't shrug.",
    icon: "shoulders",
    muscles: ["shoulders", "back"],
  },
  overhead_tricep: {
    name: "Overhead Tricep Stretch",
    target: "Triceps & Lats",
    hold: "30s each side",
    instruction: "Reach one arm overhead, bend at the elbow. Use the other hand to gently press the elbow back. Feel the stretch along the back of your arm.",
    icon: "arms",
    muscles: ["triceps", "lats"],
  },
  standing_quad: {
    name: "Standing Quad Stretch",
    target: "Quadriceps & Hip Flexors",
    hold: "30s each side",
    instruction: "Stand on one leg, grab the opposite ankle and pull heel toward glute. Keep knees together, push hips slightly forward.",
    icon: "legs",
    muscles: ["quads", "hip_flexors"],
  },
  hip_flexor_lunge: {
    name: "Kneeling Hip Flexor Stretch",
    target: "Hip Flexors & Psoas",
    hold: "45s each side",
    instruction: "Kneel on one knee, front foot flat. Push hips forward while keeping torso upright. Squeeze the glute of the back leg. This is critical if you sit at a desk.",
    icon: "hips",
    muscles: ["hip_flexors", "quads"],
  },
  hamstring_toe_touch: {
    name: "Standing Hamstring Stretch",
    target: "Hamstrings & Lower Back",
    hold: "30\u201345s",
    instruction: "Stand with feet hip-width, hinge at the hips and reach toward toes. Keep a slight bend in the knees. Don't bounce.",
    icon: "legs",
    muscles: ["hamstrings", "lower_back"],
  },
  pigeon_stretch: {
    name: "Pigeon Stretch",
    target: "Glutes & Hip Rotators",
    hold: "45\u201360s each side",
    instruction: "From all fours, bring one knee forward behind the wrist. Extend the back leg. Lower your torso over the front leg. Deep breather.",
    icon: "hips",
    muscles: ["glutes", "hips"],
  },
  cat_cow: {
    name: "Cat-Cow Stretch",
    target: "Spine & Core",
    hold: "10 reps, slow",
    instruction: "On all fours, alternate between arching your back (cow) and rounding it (cat). Move with your breath \u2014 inhale down, exhale up.",
    icon: "back",
    muscles: ["lower_back", "core"],
  },
  child_pose: {
    name: "Child's Pose",
    target: "Lower Back & Lats",
    hold: "45\u201360s",
    instruction: "Kneel and sit back onto your heels, extend arms forward on the floor. Let your forehead rest down. Breathe into your lower back.",
    icon: "back",
    muscles: ["lower_back", "lats"],
  },
  seated_twist: {
    name: "Seated Spinal Twist",
    target: "Obliques & Thoracic Spine",
    hold: "30s each side",
    instruction: "Sit with one leg extended, cross the other over. Twist toward the bent knee, using your elbow for leverage. Look over your back shoulder.",
    icon: "core",
    muscles: ["obliques", "back"],
  },
  calf_wall: {
    name: "Wall Calf Stretch",
    target: "Calves & Achilles",
    hold: "30s each side",
    instruction: "Face a wall, step one foot back. Press the back heel into the floor while leaning into the wall. Keep the back leg straight.",
    icon: "legs",
    muscles: ["calves"],
  },
  shoulder_behind: {
    name: "Behind-Back Shoulder Stretch",
    target: "Shoulders & Chest",
    hold: "30s",
    instruction: "Clasp hands behind your back, straighten arms and lift them gently. Open your chest and squeeze shoulder blades together.",
    icon: "shoulders",
    muscles: ["shoulders", "chest"],
  },
  wrist_flexor: {
    name: "Wrist & Forearm Stretch",
    target: "Forearms & Wrists",
    hold: "20s each direction",
    instruction: "Extend one arm, pull fingers back with the other hand, then push them down. Good for grip recovery after heavy pulling.",
    icon: "arms",
    muscles: ["forearms"],
  },
  neck_tilt: {
    name: "Neck Side Tilt",
    target: "Neck & Upper Traps",
    hold: "20s each side",
    instruction: "Tilt ear toward shoulder, gently press with your hand. Keep the opposite shoulder down. Don't force it.",
    icon: "neck",
    muscles: ["neck", "traps"],
  },
};

// Icon SVGs for each body area
export const STRETCH_ICONS = {
  chest: { emoji: "\uD83E\uDDB4", label: "Chest" },
  back: { emoji: "\uD83E\uDDB4", label: "Back" },
  shoulders: { emoji: "\uD83D\uDCAA", label: "Shoulders" },
  arms: { emoji: "\uD83D\uDCAA", label: "Arms" },
  legs: { emoji: "\uD83E\uDDB5", label: "Legs" },
  hips: { emoji: "\uD83E\uDDB4", label: "Hips" },
  core: { emoji: "\uD83C\uDFAF", label: "Core" },
  neck: { emoji: "\uD83D\uDE4E", label: "Neck" },
};

// Map workout section types to the muscle groups they work
function getMusclesWorked(day) {
  const muscles = new Set();

  day.sections.forEach((sec) => {
    if (sec.type === "strength") {
      sec.exercises.forEach((ex) => {
        const name = ex.name.toLowerCase();
        // Chest
        if (name.includes("chest") || name.includes("pec")) {
          muscles.add("chest");
          muscles.add("shoulders");
        }
        // Back
        if (name.includes("lat") || name.includes("row") || name.includes("pulldown")) {
          muscles.add("lats");
          muscles.add("back");
        }
        // Shoulders
        if (name.includes("shoulder") || name.includes("lateral") || name.includes("delt")) {
          muscles.add("shoulders");
        }
        // Legs
        if (name.includes("leg") || name.includes("squat")) {
          muscles.add("quads");
          muscles.add("hamstrings");
          muscles.add("hip_flexors");
        }
        // Glutes / hips
        if (name.includes("hip") || name.includes("glute")) {
          muscles.add("glutes");
          muscles.add("hips");
        }
        // Core
        if (name.includes("ab") || name.includes("crunch") || name.includes("rotary") || name.includes("torso")) {
          muscles.add("core");
          muscles.add("obliques");
        }
        // Back extension
        if (name.includes("back ext")) {
          muscles.add("lower_back");
        }
        // Arms
        if (name.includes("curl") || name.includes("bicep")) {
          muscles.add("forearms");
        }
        if (name.includes("tricep")) {
          muscles.add("triceps");
        }
      });
    }
    if (sec.type === "swim") {
      muscles.add("shoulders");
      muscles.add("lats");
      muscles.add("chest");
      muscles.add("hip_flexors");
      muscles.add("core");
    }
    if (sec.type === "cardio") {
      muscles.add("calves");
      muscles.add("hip_flexors");
      muscles.add("quads");
    }
  });

  return muscles;
}

// Get recommended stretches for a given workout day, sorted by relevance
export function getStretchesForDay(day) {
  const musclesWorked = getMusclesWorked(day);

  // Score each stretch by how many of its target muscles were worked
  const scored = Object.entries(STRETCHES).map(([id, stretch]) => {
    const hits = stretch.muscles.filter((m) => musclesWorked.has(m)).length;
    return { id, ...stretch, relevance: hits };
  });

  // Only include stretches that match at least one worked muscle
  return scored
    .filter((s) => s.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance);
}

export default STRETCHES;
