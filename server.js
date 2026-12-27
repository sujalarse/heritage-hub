const { more, questions } = require("./collection");
const express = require("express"),
  crypto = require("node:crypto"),
  hash = require("node:util").promisify(crypto.scrypt);
const seed = require("./seed"),
  PDF = require("pdfkit");
const prod = process.env.NODE_ENV === "production";
if (prod && !process.env.DATABASE_URL) throw Error("Supply DATABASE_URL");
const db = process.env.DATABASE_URL
  ? new (require("pg").Pool)({ connectionString: process.env.DATABASE_URL })
  : new (require("@electric-sql/pglite").PGlite)(
      process.env.TEST_DB ? "memory://" : "./data",
    );
async function query(sql, ...args) {
  return (await db.query(sql, args)).rows;
}
async function one(...args) {
  return (await query(...args))[0];
}
function check(ok, message = "Access denied", status = 403) {
  if (!ok) throw Object.assign(Error(message), { status });
}
async function init() {
  for (const sql of [
    "create table if not exists users(id serial primary key,name text,email text unique,password text,role text)",
    "create table if not exists sessions(token text primary key,uid int references users,expires timestamptz)",
    "create table if not exists categories(name text primary key)",
    "create table if not exists lessons(id serial primary key,content jsonb)",
    "create table if not exists drafts(id serial primary key,target int references lessons on delete cascade,author int references users,content jsonb)",
    "create table if not exists progress(uid int references users,lid int references lessons on delete cascade,score int,rating int,feedback text,seen timestamptz default now(),primary key(uid,lid))",
    "create table if not exists versions(id int primary key)",
  ])
    await query(sql);
  if (!(await one("select * from versions where id=1"))) {
    for (const lesson of seed) {
      await query(
        "insert into categories values($1) on conflict do nothing",
        lesson.category,
      );
      await query(
        "insert into lessons(content) values($1)",
        JSON.stringify(lesson),
      );
    }
    await query("insert into versions values(1)");
  }
  await query(
    "alter table progress add column if not exists total int default 1",
  );
  await query(
    "alter table progress add column if not exists previous_score int",
  );
  if (!(await one("select * from versions where id=2"))) {
    await query(
      "insert into categories values('Monument') on conflict do nothing",
    );
    for (const item of more)
      await query(
        "insert into lessons(content) select $1::jsonb where not exists(select from lessons where content->>'source'=$2)",
        JSON.stringify(item),
        item.source,
      );
    await query("insert into versions values(2) on conflict do nothing");
  }

  await query(
    "alter table progress add column if not exists previous_total int default 1",
  );
  if (!(await one("select * from versions where id=3"))) {
    for (const item of require("./atlas")) {
      await query(
        "insert into categories values($1) on conflict do nothing",
        item.category,
      );
      await query(
        "insert into lessons(content) select $1::jsonb where not exists(select from lessons where content->>'source'=$2)",
        JSON.stringify(item),
        item.source,
      );
    }
    await query("insert into versions values(3) on conflict do nothing");
  }
}
const app = express();
app.get("/health", async (req, res) => {
  await query("select 1");
  res.json({ ok: true });
});

if (prod) app.set("trust proxy", 1);
app.use(
  require("helmet")({
    contentSecurityPolicy: {
      directives: {
        "upgrade-insecure-requests": prod ? [] : null,
        "img-src": ["'self'", "https:", "data:"],
      },
    },
  }),
  express.static("public"),
  express.json(),
);
app.use("/api", async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.method === "POST")
    check(req.is("application/json") && req.get("X-Hub") === "1");
  req.token = req.headers.cookie?.match(/(?:^|; )hub=([a-f0-9]+)/)?.[1] || "";
  req.user = await one(
    "select id,name,email,role from users join sessions on uid=id where token=$1 and expires>now()",
    req.token,
  );
  next();
});
app.post(
  "/api/auth",
  require("express-rate-limit").rateLimit({
    windowMs: 600000,
    limit: 30,
    message: { error: "Please try again in ten minutes." },
  }),
  async (req, res) => {
    let { email, password, name, signup } = req.body;
    email = String(email || "")
      .trim()
      .toLowerCase();
    check(
      /^\S+@\S+\.\S+$/.test(email) &&
        email.length < 255 &&
        typeof password === "string" &&
        password.length >= 10 &&
        password.length <= 150,
      "Enter an email and a password of 10–150 characters.",
      400,
    );
    let u = await one("select * from users where email=$1", email);
    const salt =
      u?.password.split(".")[0] || crypto.randomBytes(16).toString("hex");
    const digest =
      salt + "." + (await hash(password, salt, 64)).toString("hex");
    if (signup) {
      check(
        !u && typeof name === "string" && name.trim() && name.length <= 60,
        "Check your name or try signing in.",
        400,
      );
      const code = req.body.code;
      let role = "student";
      if (code !== undefined && code !== "") {
        check(
          process.env.ADMIN_CODE?.trim(),
          "Admin invitations are disabled. No account was created.",
          400,
        );
        check(
          typeof code === "string" &&
            code.trim() === process.env.ADMIN_CODE.trim(),
          "Invalid administrator invitation. No account was created.",
          400,
        );
        role = "admin";
      }
      u = await one(
        "insert into users(name,email,password,role) values($1,$2,$3,$4) returning id",
        name.trim(),
        email,
        digest,
        role,
      );
    } else
      check(
        u &&
          crypto.timingSafeEqual(Buffer.from(u.password), Buffer.from(digest)),
        "Email or password incorrect.",
        401,
      );
    const token = crypto.randomBytes(32).toString("hex");
    await query(
      "delete from sessions where expires<=now() or token=$1",
      req.token,
    );
    await query(
      "insert into sessions values($1,$2,now()+interval '1 day')",
      token,
      u.id,
    );
    res
      .cookie("hub", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: prod,
        maxAge: 86400000,
      })
      .json({});
  },
);
app.get("/api/home", async ({ user }, res) => {
  const admin = user?.role === "admin",
    editor = admin || user?.role === "teacher";
  res.json({
    user,
    lessons: (await query("select * from lessons order by id")).map(
      ({ id, content }) => ({
        ...content,
        id,
        questions: editor
          ? questions(content)
          : questions(content).map(({ answer, ...q }) => q),
        answer: editor ? content.answer : undefined,
      }),
    ),
    categories: (await query("select * from categories order by name")).map(
      (c) => c.name,
    ),
    progress: user
      ? await query("select * from progress where uid=$1", user.id)
      : [],
    users: admin
      ? await query("select id,name,email,role from users order by id")
      : [],
    drafts: editor
      ? await query(
          "select drafts.*,name from drafts join users on author=users.id where $1 or author=$2",
          admin,
          user.id,
        )
      : [],
    reports: admin
      ? await query(
          "select progress.*, seen>now()-interval '30 days' as active from progress join users on users.id=uid where role='student'",
        )
      : [],
  });
});
app.use("/api", (req, res, next) => {
  check(req.user, "Sign in first.", 401);
  next();
});
app.get("/api/pdf/:id", async (req, res) => {
  const l = (
    await one("select content from lessons where id=$1", req.params.id)
  )?.content;
  check(l, "Lesson unavailable", 404);
  const doc = new PDF({ margin: 52 });
  res.attachment("heritage-lesson.pdf");
  doc.pipe(res);
  doc
    .fillColor("#17554c")
    .fontSize(12)
    .text("HERITAGE LEARNING HUB     /     STUDY SHEET")
    .moveDown();
  doc.font("Times-Bold").fontSize(30).text(l.title).moveDown(0.4);
  for (const line of [
    l.state + "  /  " + l.period,
    l.goal,
    l.body,
    "Class activity",
    l.activity,
    "Knowledge check",
    ...questions(l).map(
      (q, i) => i + 1 + ". " + q.question + "\nA. " + q.a + "\nB. " + q.b,
    ),
    l.source,
  ])
    doc.font("Helvetica").fontSize(12).text(line, { lineGap: 3 }).moveDown(0.7);
  doc.end();
});
app.post("/api/:action", async (req, res) => {
  const { action } = req.params,
    { id, choice, rating, feedback, role, category, content } = req.body,
    { id: uid, role: mine } = req.user;
  const admin = mine === "admin";
  if (action === "logout") {
    await query("delete from sessions where token=$1", req.token);
    res.clearCookie("hub");
  } else if (["view", "quiz", "rate"].includes(action)) {
    const l = await one("select content from lessons where id=$1", id);
    check(l, "Lesson unavailable", 404);
    await query(
      "insert into progress(uid,lid) values($1,$2) on conflict(uid,lid) do update set seen=now()",
      uid,
      id,
    );
    if (action === "quiz") {
      const quiz = questions(l.content);
      check(
        Array.isArray(choice) &&
          choice.length === quiz.length &&
          choice.every((v) => [0, 1].includes(v)),
        "Answer every question. Refresh if the lesson changed.",
        400,
      );
      const results = quiz.map((q, i) => ({
        correct: q.answer === choice[i],
        answer: q.answer ? q.b : q.a,
      }));
      const score = results.filter((r) => r.correct).length;
      await query(
        "update progress set previous_total=case when total<>$4 then total else previous_total end, previous_score=case when total<>$4 then score else previous_score end,score=case when total=$4 then greatest(score,$3) else $3 end,total=$4 where uid=$1 and lid=$2",
        uid,
        id,
        score,
        quiz.length,
      );
      return res.json({ score, results });
    }
    if (action === "rate") {
      check(
        [1, 2, 3, 4, 5].includes(rating) &&
          typeof feedback === "string" &&
          feedback.length <= 500,
      );
      await query(
        "update progress set rating=$3,feedback=$4 where uid=$1 and lid=$2",
        uid,
        id,
        rating,
        feedback,
      );
    }
  } else if (action === "draft") {
    check(admin || mine === "teacher");
    const clean = {};
    for (const key of Object.keys(seed[0])) {
      if (key === "answer") continue;
      const value = content[key];
      check(
        typeof value === "string" &&
          value.length <= 3000 &&
          (key === "video" || value.trim()),
        "Check " + key,
        400,
      );
      clean[key] = value.trim();
    }
    check(
      [0, 1].includes(content.answer) &&
        (await one(
          "select name from categories where name=$1",
          clean.category,
        )),
    );
    clean.answer = content.answer;
    if (content.questions !== undefined) {
      check(
        Array.isArray(content.questions) &&
          content.questions.length > 0 &&
          content.questions.length <= 10,
        "Use 1 to 10 questions.",
        400,
      );
      clean.questions = content.questions.map((q) => {
        check(
          q &&
            [q.question, q.a, q.b].every(
              (x) => typeof x === "string" && x.trim() && x.length <= 500,
            ) &&
            [0, 1].includes(q.answer) &&
            q.a.trim().toLowerCase() !== q.b.trim().toLowerCase(),
          "Provide a question and two different answers.",
          400,
        );
        return {
          question: q.question.trim(),
          a: q.a.trim(),
          b: q.b.trim(),
          answer: q.answer,
        };
      });
      Object.assign(clean, clean.questions[0]);
    }
    const links = [clean.source];
    if (clean.video) links.push(clean.video);
    if (!["circle", "lamp", "lotus", "dome"].includes(clean.art))
      links.push(clean.art);
    for (const url of links)
      check(
        /^https:\/\/[^\s]+$/.test(url) && URL.canParse(url),
        "Use HTTPS links.",
        400,
      );
    await query(
      "insert into drafts(target,author,content) values($1,$2,$3)",
      id || null,
      uid,
      JSON.stringify(clean),
    );
  } else {
    check(admin);
    switch (action) {
      case "approve":
        await query(
          "with d as (delete from drafts where id=$1 returning target,content), edited as (update lessons set content=d.content from d where lessons.id=d.target returning lessons.id) insert into lessons(content) select content from d where target is null",
          id,
        );
        break;
      case "reject":
        await query("delete from drafts where id=$1", id);
        break;
      case "delete":
        await query("delete from lessons where id=$1", id);
        break;
      case "role":
        check(
          ["teacher", "student", "admin"].includes(role) && Number(id) !== uid,
        );
        await query("update users set role=$1 where id=$2", role, id);
        break;
      case "add":
        check(
          typeof category === "string" &&
            category.trim() &&
            category.length < 60,
        );
        await query(
          "insert into categories values($1) on conflict do nothing",
          category.trim(),
        );
        break;
      case "remove":
        check(
          (
            await query(
              "delete from categories where name=$1 and not exists(select 1 from lessons where content->>'category'=$1 union all select 1 from drafts where content->>'category'=$1) returning name",
              category,
            )
          ).length,
          "Move lessons and drafts first.",
          400,
        );
        break;
      default:
        check(false);
    }
  }
  res.json({});
});
app.use((err, req, res, next) => {
  if (!err.status) console.error(err.code || err.name);
  res.status(err.status || 500).json({
    error:
      err.status === 403 ||
      err.status === 400 ||
      err.status === 401 ||
      err.status === 404
        ? err.message
        : "Request failed. Check your input and retry.",
  });
});
if (require.main === module)
  init().then(() => {
    const port = process.env.PORT || 3000;
    app.listen(port, prod ? "0.0.0.0" : "127.0.0.1", () =>
      console.log("Heritage Hub ready on port " + port),
    );
  });
module.exports = { app, init, db };
