import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({});
const BUCKET = process.env.DATA_BUCKET;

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

function respond(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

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

    return respond(404, { error: "Not found" });
  } catch (e) {
    console.error("Handler error:", e);
    return respond(500, { error: "Internal server error" });
  }
}
