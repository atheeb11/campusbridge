const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const opportunities = require("./opportunities.json");

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

function sendJson(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

async function handleGemini(request, response) {
  if (request.method !== "POST") {
    sendJson(response, 405, { error: "Use POST for Gemini requests." });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    sendJson(response, 503, {
      error: "Gemini is not configured yet. Set GEMINI_API_KEY on the server and restart the app.",
    });
    return;
  }

  let rawBody = "";
  for await (const chunk of request) {
    rawBody += chunk;
    if (rawBody.length > 12_000) {
      sendJson(response, 413, { error: "That request is too long. Please shorten it and try again." });
      return;
    }
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    sendJson(response, 400, { error: "The request body must be valid JSON." });
    return;
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  const mode = body.mode;
  const language = typeof body.language === "string" ? body.language.trim().slice(0, 60) : "";
  if (!text || text.length > 4_000 || !["translate", "advice", "opportunities"].includes(mode)) {
    sendJson(response, 400, { error: "Provide text (up to 4,000 characters) and a supported mode." });
    return;
  }

  const instruction = mode === "translate"
    ? `Translate the following student community post into ${language || "English"}. Preserve its meaning and friendly tone. Return only the translation.`
    : mode === "opportunities"
      ? "You are UniConnect's opportunity assistant. Recommend only entries from the supplied official-source catalogue. Do not invent deadlines, funding amounts, eligibility, or application requirements. Explain why an entry may fit, clearly say what must be verified, and include the exact official source URL. If the catalogue has no suitable match, say so and ask one useful follow-up question."
      : "You are UniConnect, a warm and practical guide for international students. Give a concise, supportive answer. If relevant, suggest one concrete next step.";
  const prompt = mode === "opportunities"
    ? `${instruction}\n\nOfficial-source catalogue:\n${JSON.stringify(opportunities)}\n\nStudent request:\n${text}`
    : `${instruction}\n\n${text}`;

  try {
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 500, temperature: 0.4 },
        }),
        signal: AbortSignal.timeout(20_000),
      },
    );
    const result = await geminiResponse.json();
    if (!geminiResponse.ok) {
      console.error("Gemini request failed:", result.error?.message || geminiResponse.statusText);
      sendJson(response, 502, { error: "Gemini could not complete that request. Please try again." });
      return;
    }

    const answer = result.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();
    if (!answer) {
      sendJson(response, 502, { error: "Gemini returned an empty response. Please try again." });
      return;
    }
    sendJson(response, 200, { answer });
  } catch (error) {
    console.error("Gemini request error:", error.message);
    sendJson(response, 502, { error: "Could not reach Gemini. Check your connection and try again." });
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  if (url.pathname === "/api/gemini") {
    await handleGemini(request, response);
    return;
  }

  const requestedPath = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = path.resolve(root, `.${requestedPath}`);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, file) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }
    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(file);
  });
});

server.listen(port, () => {
  console.log(`UniConnect is running at http://localhost:${port}`);
});
