// Heather's workout plan
export const HEATHER_PLAN = {
  workoutTypes: [
    {
      id: "upper_body",
      legacyId: "day1",
      name: "Upper Body",
      desc: "Push + Pull \u00b7 Machine circuit",
      duration: "~45 min",
      color: "#e11d48",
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
          title: "Upper Circuit",
          subtitle: "~30 min \u00b7 Rest 60s between sets",
          exercises: [
            { id: "s1_chestpress", name: "Chest Press", machine: "G3-S10", sets: 3, reps: "10", startWeight: null },
            { id: "s1_latpull", name: "Lat Pulldown", machine: "G3-S30", sets: 3, reps: "10", startWeight: null },
            { id: "s1_shoulder", name: "Shoulder Press", machine: "G3-S20", sets: 3, reps: "10", startWeight: null },
            { id: "s1_row", name: "Seated Row", machine: "G3-S34", sets: 3, reps: "12", startWeight: null },
            { id: "s1_curl", name: "Arm Curl", machine: "G3-S40", sets: 2, reps: "12", startWeight: null },
            { id: "s1_tricep", name: "Triceps Press", machine: "G3-S42", sets: 2, reps: "12", startWeight: null },
          ],
        },
        {
          type: "recovery", title: "Post-Workout",
        },
      ],
    },
    {
      id: "lower_body",
      legacyId: "day2",
      name: "Lower Body",
      desc: "Legs + Core \u00b7 Build strength base",
      duration: "~45 min",
      color: "#7c3aed",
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
          title: "Lower Circuit",
          subtitle: "~30 min \u00b7 Rest 60\u201390s between sets",
          exercises: [
            { id: "s2_legpress", name: "Leg Press", machine: "G3-S70", sets: 3, reps: "10", startWeight: null },
            { id: "s2_legext", name: "Leg Extension", machine: "G3-S71", sets: 3, reps: "12", startWeight: null },
            { id: "s2_legcurl", name: "Prone Leg Curl", machine: "G3-S73", sets: 3, reps: "12", startWeight: null },
            { id: "s2_abcrunch", name: "Ab Crunch", machine: "G3-S51", sets: 3, reps: "15", startWeight: null },
            { id: "s2_backext", name: "Back Extension", machine: "G3-S52", sets: 2, reps: "12", startWeight: null },
          ],
        },
        {
          type: "cardio",
          title: "Cardio Finisher",
          subtitle: "15 min",
          items: [
            { label: "Incline Walk", detail: "3.0 mph, 8\u201310% incline" },
          ],
        },
        {
          type: "recovery", title: "Post-Workout",
        },
      ],
    },
    {
      id: "full_body_cardio",
      legacyId: "day3",
      name: "Full Body + Cardio",
      desc: "Mix day \u00b7 Lighter weights, more reps",
      duration: "~50 min",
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
          title: "Full Body Circuit",
          subtitle: "~25 min \u00b7 Rest 45\u201360s",
          exercises: [
            { id: "s3_legpress", name: "Leg Press", machine: "G3-S70", sets: 2, reps: "12", startWeight: null },
            { id: "s3_chestpress", name: "Chest Press", machine: "G3-S10", sets: 2, reps: "12", startWeight: null },
            { id: "s3_latpull", name: "Lat Pulldown", machine: "G3-S30", sets: 2, reps: "12", startWeight: null },
            { id: "s3_shoulder", name: "Shoulder Press", machine: "G3-S20", sets: 2, reps: "12", startWeight: null },
            { id: "s3_abcrunch", name: "Ab Crunch", machine: "G3-S51", sets: 2, reps: "15", startWeight: null },
          ],
        },
        {
          type: "cardio",
          title: "Cardio",
          subtitle: "20 min",
          items: [
            { label: "Bike or Treadmill", detail: "Moderate effort, conversational pace" },
          ],
        },
        {
          type: "recovery", title: "Post-Workout",
        },
      ],
    },
  ],
};
