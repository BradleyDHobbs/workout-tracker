import { S3Client, GetObjectCommand, PutObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";

const s3 = new S3Client({});
const BUCKET = process.env.DATA_BUCKET;

// ---- S3 Helpers ----

async function getJson(key) {
  try {
    const res = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
    const body = await res.Body.transformToString();
    return JSON.parse(body);
  } catch (e) {
    if (e.name === "NoSuchKey") return null;
    throw e;
  }
}

async function putJson(key, data) {
  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: JSON.stringify(data),
      ContentType: "application/json",
    })
  );
}

async function listJsonKeys(prefix) {
  const res = await s3.send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: prefix }));
  return (res.Contents || []).map((obj) => obj.Key);
}

function respond(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

// ---- Auth ----

function validateChatToken(event) {
  const token = event.headers?.["x-chat-token"] || event.headers?.["X-Chat-Token"];
  const expected = process.env.CHAT_API_TOKEN;
  return expected && token === expected;
}

// ---- AI Providers ----

// Full Matrix Fitness equipment catalog available at the gym
const KNOWN_MACHINES = [
  // --- Aura G3 Single Station Strength (Selectorized) ---
  "G3-S10 Chest Press",
  "G3-S12 Pectoral Fly",
  "G3-S13 Converging Chest Press",
  "G3-S14 Incline Press",
  "G3-S20 Shoulder Press",
  "G3-S21 Lateral Raise",
  "G3-S22 Rear Delt / Pec Fly",
  "G3-S23 Converging Shoulder Press",
  "G3-S30 Lat Pulldown",
  "G3-S31 Seated Row",
  "G3-S33 Diverging Lat Pulldown",
  "G3-S34 Diverging Seated Row",
  "G3-S35 Pulldown",
  "G3-S40 Arm Curl",
  "G3-S42 Triceps Press",
  "G3-S43 Triceps Extension",
  "G3-S50 Abdominal",
  "G3-S51 Abdominal Crunch",
  "G3-S52 Back Extension",
  "G3-S55 Rotary Torso",
  "G3-S60 Dip / Chin Assist",
  "G3-S70 Leg Press",
  "G3-S71 Leg Extension",
  "G3-S72 Seated Leg Curl",
  "G3-S73 Prone Leg Curl",
  "G3-S74 Hip Adductor",
  "G3-S75 Hip Abductor",
  "G3-S76 Rotary Hip",
  "G3-S77 Calf Press",
  // --- Cardio Equipment ---
  "Treadmill (T7xe / T5x / T3xe)",
  "Upright Bike (U7xe / U5x / U3xe)",
  "Recumbent Bike (R7xe / R5x / R3xe)",
  "ClimbMill (C7xe / C5x / C3x)",
  "Ascent Trainer / Elliptical (A7xe / A5x / A3xe)",
  "Stepper (S7xe / S5x)",
  "Rower (RXP)",
];

function buildSystemPrompt(plan, weekData, customPlans) {
  const workoutTypes = plan?.workoutTypes || plan?.days || [];
  const typesSummary = workoutTypes.map((wt) => {
    const sections = wt.sections.map((s) => {
      if (s.type === "strength") return `${s.title} (${s.exercises?.length || 0} exercises)`;
      if (s.type === "swim") return `${s.title} (${s.items?.length || 0} swim sets)`;
      if (s.type === "cardio") return `${s.title}`;
      return s.title;
    });
    return `- ${wt.name} [${wt.duration}]: ${sections.join(", ")}`;
  }).join("\n");

  const weekSummary = weekData?.days
    ? Object.entries(weekData.days).map(([dow, d]) => {
        const wt = workoutTypes.find((w) => w.id === d.workoutTypeId);
        return `- ${dow.toUpperCase()}: ${wt?.name || d.workoutTypeId}`;
      }).join("\n")
    : "No workouts logged yet this week.";

  const customSummary = customPlans?.length
    ? customPlans.map((p) => `- ${p.name} [${p.duration}]`).join("\n")
    : "None yet.";

  return `You are an AI workout coach for a personal fitness tracking app. You help users with workout questions, machine guidance, stretching advice, and creating custom workout plans.

AVAILABLE WORKOUT TYPES IN USER'S PLAN:
${typesSummary}

THIS WEEK'S LOGGED WORKOUTS:
${weekSummary}

PAST AI-GENERATED CUSTOM PLANS:
${customSummary}

AVAILABLE GYM MACHINES (Matrix Fitness Aura G3 line):
${KNOWN_MACHINES.join(", ")}

RESPONSE FORMAT — You MUST respond with valid JSON matching this schema:
{
  "type": "answer" | "create_workout",
  "message": "Your human-readable response to the user",
  "workout": null | { workout object — only for create_workout }
}

When type is "create_workout", the workout object MUST follow this exact structure:
{
  "id": "ai_<slug>_<timestamp>",
  "name": "Workout Name",
  "desc": "Short description",
  "duration": "~30 min",
  "color": "#f59e0b",
  "aiGenerated": true,
  "sections": [
    {
      "type": "strength" | "cardio" | "swim" | "recovery",
      "title": "Section Title",
      "subtitle": "Optional details",
      "exercises": [  // only for type "strength"
        { "id": "ai_<exercise_slug>_<timestamp>", "name": "Exercise Name", "machine": "G3-S70", "sets": 3, "reps": "10" }
      ],
      "items": [  // only for type "cardio" or "swim"
        { "label": "Item Name", "detail": "Instructions" }
      ]
    }
  ]
}

RULES:
- Use timestamp ${Date.now()} for generating unique IDs
- Only reference machines from the AVAILABLE GYM MACHINES list
- For strength exercises, always include id, name, sets, reps
- Always include a recovery section at the end: { "type": "recovery", "title": "Post-Workout" }
- Keep responses concise and actionable
- If the user asks about a machine, stretch, or recovery, use type "answer"
- If the user asks to create/generate/build a workout, use type "create_workout"
- Respond ONLY with the JSON object, no markdown fences or extra text`;
}

async function callClaude(systemPrompt, userMessage) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Claude API ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.content[0].text;
}

async function callOpenAI(systemPrompt, userMessage) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI API ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

async function callAI(systemPrompt, userMessage) {
  const provider = process.env.AI_PROVIDER || "claude";
  const raw = provider === "openai"
    ? await callOpenAI(systemPrompt, userMessage)
    : await callClaude(systemPrompt, userMessage);

  try {
    // Strip markdown fences if present
    const cleaned = raw.replace(/^```json?\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim();
    return JSON.parse(cleaned);
  } catch {
    // If AI didn't return valid JSON, wrap as answer
    return { type: "answer", message: raw };
  }
}

// ---- Custom Plans Helpers ----

async function listCustomPlans(userId) {
  const keys = await listJsonKeys(`users/${userId}/custom-plans/`);
  if (keys.length === 0) return [];
  const plans = await Promise.all(keys.map((k) => getJson(k)));
  return plans.filter(Boolean);
}

// ---- Handler ----

export async function handler(event) {
  const method = event.requestContext?.http?.method || event.httpMethod;
  const path = event.rawPath || event.path;
  const qs = event.queryStringParameters || {};

  try {
    // GET /users
    if (method === "GET" && path === "/users") {
      const data = await getJson("users.json");
      return respond(200, data || []);
    }

    // GET /users/{userId}/plan
    const planMatch = path.match(/^\/users\/([^/]+)\/plan$/);
    if (method === "GET" && planMatch) {
      const userId = planMatch[1];
      const data = await getJson(`users/${userId}/plan.json`);
      return data ? respond(200, data) : respond(404, { error: "Plan not found" });
    }

    // GET/PUT /users/{userId}/meta
    const metaMatch = path.match(/^\/users\/([^/]+)\/meta$/);
    if (metaMatch) {
      const userId = metaMatch[1];
      if (method === "GET") {
        const data = await getJson(`users/${userId}/meta.json`);
        return respond(200, data || { currentWeek: 1, version: 2 });
      }
      if (method === "PUT") {
        const body = JSON.parse(event.body);
        await putJson(`users/${userId}/meta.json`, body);
        return respond(200, body);
      }
    }

    // GET /users/{userId}/weeks?keys=2026-W10,2026-W11,...  (batch)
    const weeksBatchMatch = path.match(/^\/users\/([^/]+)\/weeks$/);
    if (method === "GET" && weeksBatchMatch) {
      const userId = weeksBatchMatch[1];
      const keys = (qs.keys || "").split(",").filter(Boolean);
      const promises = keys.map((k) => getJson(`users/${userId}/weeks/${k}.json`));
      const results = await Promise.all(promises);
      return respond(200, results);
    }

    // GET/PUT /users/{userId}/weeks/{weekKey}  (e.g., 2026-W15)
    const weekMatch = path.match(/^\/users\/([^/]+)\/weeks\/(\d{4}-W\d{2})$/);
    if (weekMatch) {
      const userId = weekMatch[1];
      const weekKey = weekMatch[2];
      if (method === "GET") {
        const data = await getJson(`users/${userId}/weeks/${weekKey}.json`);
        return respond(200, data);
      }
      if (method === "PUT") {
        const body = JSON.parse(event.body);
        await putJson(`users/${userId}/weeks/${weekKey}.json`, body);
        return respond(200, body);
      }
    }

    // POST /users/{userId}/chat
    const chatMatch = path.match(/^\/users\/([^/]+)\/chat$/);
    if (method === "POST" && chatMatch) {
      if (!validateChatToken(event)) {
        return respond(401, { error: "Unauthorized" });
      }

      const userId = chatMatch[1];
      const body = JSON.parse(event.body);
      const { message, context } = body;

      // Load context from S3 in parallel
      const [plan, weekData, customPlansList] = await Promise.all([
        getJson(`users/${userId}/plan.json`),
        context?.weekKey ? getJson(`users/${userId}/weeks/${context.weekKey}.json`) : null,
        listCustomPlans(userId),
      ]);

      const systemPrompt = buildSystemPrompt(plan, weekData, customPlansList);
      const aiResponse = await callAI(systemPrompt, message);

      // If AI generated a workout, save it as a custom plan
      if (aiResponse.type === "create_workout" && aiResponse.workout) {
        const planId = aiResponse.workout.id || `ai_custom_${Date.now()}`;
        aiResponse.workout.id = planId;
        await putJson(`users/${userId}/custom-plans/${planId}.json`, aiResponse.workout);
      }

      return respond(200, aiResponse);
    }

    // GET /users/{userId}/custom-plans
    const customPlansMatch = path.match(/^\/users\/([^/]+)\/custom-plans$/);
    if (method === "GET" && customPlansMatch) {
      const userId = customPlansMatch[1];
      const plans = await listCustomPlans(userId);
      return respond(200, plans);
    }

    return respond(404, { error: "Not found" });
  } catch (e) {
    console.error("Handler error:", e);
    return respond(500, { error: "Internal server error" });
  }
}
