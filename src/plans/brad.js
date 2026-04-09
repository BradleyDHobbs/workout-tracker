export const BRAD_PLAN = {
  workoutTypes: [
    {
      id: "strength_swim",
      legacyId: "day1",
      name: "Full Body Strength + Swim",
      desc: "Compound lifts \u2192 Pool conditioning \u2192 Recovery",
      duration: "~60 min",
      color: "#2563eb",
      sections: [
        {
          type: "cardio",
          title: "Warmup",
          subtitle: "5\u201310 min",
          items: [
            { label: "Treadmill Walk", detail: "3.0\u20133.5 mph, 1\u20133% incline \u2014 get the blood flowing" },
          ],
        },
        {
          type: "strength",
          title: "Machine Circuit",
          subtitle: "~25 min \u00b7 Rest 60\u201390s between sets",
          exercises: [
            { id: "d1_legpress", name: "Leg Press", machine: "G3-S70", sets: 3, reps: "10", startWeight: 140 },
            { id: "d1_chestpress", name: "Converging Chest Press", machine: "G3-S13", sets: 3, reps: "10", startWeight: null, note: "Better arc of motion than standard" },
            { id: "d1_latpull", name: "Lat Pulldown", machine: "G3-S30", sets: 3, reps: "10", startWeight: null },
            { id: "d1_row", name: "Diverging Seated Row", machine: "G3-S34", sets: 2, reps: "12", startWeight: null, note: "Independent arms fix imbalances" },
            { id: "d1_shoulder", name: "Shoulder Press", machine: "G3-S20", sets: 2, reps: "10", startWeight: 60 },
            { id: "d1_backext", name: "Back Extension", machine: "G3-S52", sets: 2, reps: "12", startWeight: null, note: "Protects lower back, pairs w/ ab crunch" },
            { id: "d1_abcrunch", name: "Ab Crunch", machine: "G3-S51", sets: 2, reps: "12", startWeight: 70 },
          ],
        },
        {
          type: "swim",
          title: "Post-Lift Conditioning",
          subtitle: "~20 min \u00b7 500 yds",
          items: [
            { label: "Warmup", detail: "200 easy freestyle" },
            { label: "Main", detail: "4 \u00d7 50 moderate (15s rest)" },
            { label: "Cooldown", detail: "100 easy choice stroke" },
          ],
        },
        { type: "recovery", title: "Post-Workout" },
      ],
    },
    {
      id: "swim_conditioning",
      legacyId: "day2",
      name: "Swim Conditioning",
      desc: "Endurance focus \u00b7 Interval training \u00b7 Full recovery",
      duration: "~50 min",
      color: "#0891b2",
      sections: [
        {
          type: "swim",
          title: "Interval Session",
          subtitle: "~35 min \u00b7 1,600 yds",
          items: [
            { label: "Warmup", detail: "200 easy free + 4\u00d750 build" },
            { label: "Main", detail: "8\u00d7100 moderate (15\u201320s rest)", note: "Start at 8, add 1/wk \u2192 10" },
            { label: "Cooldown", detail: "200 easy choice" },
          ],
        },
        { type: "recovery", title: "Full Protocol" },
      ],
    },
    {
      id: "full_body_cardio",
      legacyId: "day3",
      name: "Full Body + Accessories + Cardio",
      desc: "Volume day \u00b7 Supersets \u00b7 Cardio finisher",
      duration: "~60 min",
      color: "#059669",
      sections: [
        {
          type: "cardio",
          title: "Warmup",
          subtitle: "5\u201310 min",
          items: [
            { label: "Treadmill Walk", detail: "3.0\u20133.5 mph, 1\u20133% incline \u2014 get the blood flowing" },
          ],
        },
        {
          type: "strength",
          title: "Compounds",
          subtitle: "~20 min \u00b7 Rest 60\u201390s",
          exercises: [
            { id: "d3_legext", name: "Leg Extension", machine: "G3-S71", sets: 3, reps: "12", startWeight: null, note: "Swap from Leg Press \u2014 different stimulus" },
            { id: "d3_chestpress", name: "Chest Press", machine: "G3-S10", sets: 3, reps: "10", startWeight: null, note: "Standard press vs Day 1 converging" },
            { id: "d3_divlat", name: "Diverging Lat Pulldown", machine: "G3-S33", sets: 3, reps: "10", startWeight: null, note: "Independent arms vs Day 1 standard" },
            { id: "d3_legcurl", name: "Prone Leg Curl", machine: "G3-S73", sets: 2, reps: "12", startWeight: 90 },
          ],
        },
        {
          type: "strength",
          title: "Accessory Supersets",
          subtitle: "~12 min \u00b7 No rest between pairs, 60s between supersets",
          exercises: [
            { id: "d3_pecfly", name: "Pec Fly \u2192 Rear Delt", machine: "G3-S22", sets: 2, reps: "12 each", startWeight: null, superset: "A" },
            { id: "d3_lateral", name: "Lateral Raise", machine: "G3-S21", sets: 2, reps: "12\u201315", startWeight: null, superset: "A" },
            { id: "d3_curl", name: "Arm Curl", machine: "G3-S40", sets: 2, reps: "12", startWeight: 50, superset: "B" },
            { id: "d3_tricep", name: "Triceps Press", machine: "G3-S42", sets: 2, reps: "12", startWeight: null, superset: "B", note: "Added \u2014 you had no tricep work" },
            { id: "d3_rotary", name: "Rotary Torso", machine: "G3-S55", sets: 2, reps: "12/side", startWeight: null, superset: "C", note: "Targets obliques / love handles" },
            { id: "d3_abcrunch", name: "Ab Crunch", machine: "G3-S51", sets: 2, reps: "12", startWeight: 70, superset: "C" },
          ],
        },
        {
          type: "cardio",
          title: "Steady-State Finisher",
          subtitle: "15\u201320 min",
          items: [
            { label: "Incline Walk", detail: "3.0\u20133.5 mph, 10\u201312% incline" },
            { label: "OR Bike", detail: "Moderate resistance, 70\u201380 RPM" },
          ],
        },
        { type: "recovery", title: "Post-Workout" },
      ],
    },
    {
      id: "active_recovery",
      legacyId: "day4",
      name: "Active Recovery \u2014 Climbmill",
      desc: "Low-key cardio \u00b7 Use on a rest day when energy allows",
      duration: "~30 min",
      color: "#d97706",
      optional: true,
      sections: [
        {
          type: "cardio",
          title: "Climbmill Session",
          subtitle: "20\u201325 min total",
          items: [
            { label: "Warmup", detail: "3 min easy pace, level 3\u20134" },
            { label: "Main", detail: "15\u201320 min steady, level 5\u20137. Light fingertip touch only \u2014 no gripping rails.", note: "Start at 15 min, add 1 min/wk" },
            { label: "Cooldown", detail: "2 min easy pace, level 2\u20133" },
          ],
        },
        { type: "recovery", title: "Recovery" },
      ],
    },
  ],
};
