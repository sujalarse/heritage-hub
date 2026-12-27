// Run with node verify-live.js. Only public GET requests are sent.
const assert = require("node:assert/strict");
const { performance } = require("node:perf_hooks");
const base = "https://heritage-learning-hub-sujal.onrender.com";
async function read(path, type) {
  const start = performance.now();
  const response = await fetch(base + path, {
    signal: AbortSignal.timeout(90000),
    redirect: "error",
  });
  assert.equal(response.status, 200, path + " returned HTTP " + response.status);
  assert.ok(response.headers.get("content-type")?.includes(type), path + " unexpected content");
  const data = await response.text();
  assert.ok(data.length > 0, path + " is empty");
  console.log("PASS", path, Math.round(performance.now()-start), "ms");
  return type === "json" ? JSON.parse(data) : data;
}
async function check() {
  assert.equal((await read("/health", "json")).ok, true);
  const html = await read("/", "text/html");
  assert.ok(html.includes("Heritage Learning Hub"));
  await read("/style.css", "text/css");
  await read("/app.js", "javascript");
  const data = await read("/api/home", "json");
  assert.ok(!data.user, "Unexpected public user session");
  for (const key of ["users","drafts","reports","progress"]) {
    assert.equal(data[key]?.length, 0, "Check visitor visibility of " + key);
  }
  assert.ok(data.lessons.length > 0, "Empty collection");
  const questions = data.lessons.flatMap(l => l.questions);
  assert.ok(data.lessons.every(l => l.questions.length && !("answer" in l)));
  assert.ok(questions.every(q => q.question && q.a && q.b && !("answer" in q)));
  console.log("PASS", data.lessons.length, "lessons and", questions.length, "questions. Public answer fields absent.");
  console.log("These timings measure requests, not a full browser page load.");
}
check().catch(err => {
  console.error("FAIL", err.message);
  process.exitCode = 1;
});
