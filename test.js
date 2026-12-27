const test = require("node:test"),
  assert = require("node:assert/strict");
delete process.env.DATABASE_URL;
process.env.TEST_DB = "1";
process.env.NODE_ENV = "test";
process.env.ADMIN_CODE = "test-only";
const { app, init, db } = require("./server");
test("Student, teacher and administrator workflow", async (t) => {
  await init();
  await db.query(
    "alter table progress drop column total, drop column previous_score",
  );
  await db.query("delete from versions where id=2");

  await init();
  await init();
  const server = app.listen(0, "127.0.0.1");
  await require("events").once(server, "listening");
  t.after(async () => {
    server.close();
    await db.close();
  });
  let cookie = "";
  async function api(path, data, status = 200) {
    const r = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method: data ? "POST" : "GET",
        headers: { cookie, "X-Hub": "1", "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );
    assert.equal(r.status, status, path);
    if (path === "auth" && r.ok)
      cookie = r.headers.get("set-cookie").split(";")[0];
    return path.startsWith("pdf")
      ? Buffer.from(await r.arrayBuffer())
      : r.json();
  }
  const student = {
    name: "Test",
    email: "student@example.org",
    password: "testing12345",
    signup: true,
    role: "admin",
  };
  await api("auth", { ...student, code: "wrong" }, 400);
  delete process.env.ADMIN_CODE;
  await api("auth", { ...student, code: "test-only" }, 400);
  process.env.ADMIN_CODE = "test-only";
  await api("auth", student);
  const home = await api("home");
  assert.equal(home.user.role, "student");
  assert.equal(home.lessons[0].answer, undefined);
  await api("delete", { id: 1 }, 403);
  await api("view", { id: 1 });
  await db.query("update progress set score=1,total=1 where lid=1");
  assert.equal((await api("quiz", { id: 1, choice: [1, 0, 1] })).score, 3);
  assert.equal(home.lessons.length, 30);
  assert.ok(
    home.lessons.every(
      (l) =>
        l.questions.length === 3 &&
        l.questions.every((q) => q.answer === undefined),
    ),
  );
  await api("quiz", { id: 1, choice: [1] }, 400);
  await api("quiz", { id: 1, choice: [0, 1, 0] });
  assert.equal((await api("home")).progress[0].score, 3);
  assert.equal((await api("home")).progress[0].previous_score, 1);
  await api("rate", { id: 1, rating: 4, feedback: "Test" });
  assert.equal((await api("pdf/1")).toString("ascii", 0, 4), "%PDF");
  await api("logout", {});
  await api("pdf/1", undefined, 401);
  await api("auth", {
    ...student,
    email: "admin@example.org",
    code: " test-only ",
  });
  const admin = cookie;
  await api("role", { id: home.user.id, role: "teacher" });
  cookie = "";
  await api("auth", { ...student, signup: false });
  const content = { ...require("./seed")[0], title: "Revision" };
  content.questions = (await api("home")).lessons[0].questions.slice(0, 2);
  await api("draft", { content: { ...content, questions: [] } }, 400);
  await api(
    "draft",
    {
      content: {
        ...content,
        questions: [{ question: "Test", a: "A", b: "A", answer: 0 }],
      },
    },
    400,
  );
  await api("draft", { id: 1, content });
  await api("approve", { id: 1 }, 403);
  cookie = admin;
  await api("approve", { id: 1 });
  assert.equal((await api("home")).lessons[0].title, "Revision");
  assert.equal((await api("home")).lessons[0].questions.length, 2);
  assert.equal((await api("quiz", { id: 1, choice: [1, 0] })).score, 2);
  await api("draft", { content });
  await api("approve", { id: 2 });
  assert.equal((await api("home")).lessons.length, 31);
  await api("delete", { id: 31 });
  await api("add", { category: "Test" });
  await api("remove", { category: "Test" });
});
