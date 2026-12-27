import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { QuizEditor, Photo, Quiz, Stats } from "./features";
async function api(path, data) {
  const response = await fetch(
    "/api/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Hub": "1" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
const link = (path, label) => (
  <a className="btn" href={"#" + path}>
    {label}
  </a>
);
function form(event) {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.currentTarget));
}
function App() {
  const [data, set] = useState(),
    [route, go] = useState(location.hash.slice(1) || "home"),
    [error, fail] = useState(""),
    [notice, tell] = useState("");
  const [page, key] = route.split("/"),
    id = Number(key),
    user = data?.user,
    admin = user?.role === "admin",
    editor = admin || user?.role === "teacher";
  async function load() {
    set(await api("home"));
  }
  async function act(action, body = {}, dest, message) {
    try {
      fail("");
      tell("");
      const r = await api(action, body);
      await load();
      if (dest) location.hash = dest;
      if (message) tell(message);
      return r;
    } catch (e) {
      fail(e.message);
    }
  }
  useEffect(() => {
    load().catch((e) => fail(e.message));
    function change() {
      go(location.hash.slice(1) || "home");
      fail("");
      tell("");
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (user && page === "lesson") act("view", { id });
  }, [route, user?.id]);
  if (!data) return <main>{error || "Opening the collection…"}</main>;
  const { lessons, categories, progress, drafts, users, reports } = data;
  const l = lessons.find((item) => item.id === id),
    p = progress.find((row) => row.lid === id);
  function screen() {
    if (page === "home" || page === "explore")
      return (
        <>
          {page === "home" && (
            <section className="hero">
              <div>
                <small>INDIA &nbsp; / &nbsp; DIGITAL COLLECTION</small>
                <h1>
                  Discover India’s
                  <br />
                  <i>living heritage.</i>
                </h1>
                <p>
                  Read the stories behind monuments, festivals and performing
                  arts. Test what you learn along the way.
                </p>
                {link("explore", "Explore lessons ↗")}
              </div>
              <a className="feature" href="#explore">
                <img src="/photos/4.jpg" alt="Stone chariot at Hampi" />
                <span>Hampi · Hardeep Asrani / Wikimedia Commons · CC0</span>
              </a>
            </section>
          )}
          <Library {...{ lessons, progress, categories }} />
        </>
      );
    if (page === "signup" || page === "login" || (!user && page !== "lesson")) {
      const signup = page === "signup";
      return (
        <form
          key={page}
          className="panel narrow"
          onSubmit={(e) => act("auth", { ...form(e), signup }, "explore")}
        >
          <small>HERITAGE LEARNING HUB</small>
          <h2>{signup ? "Create account" : "Welcome back"}</h2>
          {signup && (
            <label>
              Full name
              <input name="name" required maxLength="60" />
            </label>
          )}
          <label>
            Email
            <input type="email" name="email" required />
          </label>
          <label>
            Password · 10 or more characters
            <input name="password" type="password" minLength="10" required />
          </label>
          {signup && (
            <details>
              <summary>Administrator invitation</summary>
              <input placeholder="Private code" type="password" name="code" />
            </details>
          )}
          <button>{signup ? "Register" : "Sign in"}</button>{" "}
          <a href={signup ? "#login" : "#signup"}>
            {signup ? "Already registered?" : "Create account"}
          </a>
        </form>
      );
    }
    if (page === "lesson" && l)
      return (
        <article key={id}>
          <a href="#explore">← Collection</a>
          <div className="spread">
            <div>
              <small>
                {l.category} / {l.state} / {l.period}
              </small>
              <h1>{l.title}</h1>
              <strong>{l.goal}</strong>
              <p>{l.body}</p>
              <h3>Class activity</h3>
              <p>{l.activity}</p>
              <a href={l.source} target="_blank" rel="noreferrer">
                Read source ↗
              </a>
              　
              {l.video && (
                <a target="_blank" rel="noreferrer" href={l.video}>
                  Watch film ↗
                </a>
              )}
            </div>
            <Photo lesson={l} detail />
          </div>
          {user ? (
            <>
              <div className="row">
                {link("quiz/" + id, "Take quiz →")}
                <a href={"/api/pdf/" + id}>Download PDF ↓</a>
                {editor && link("edit/" + id, "Edit lesson")}
              </div>
              <form
                className="panel"
                onSubmit={(e) => {
                  const f = form(e);
                  act(
                    "rate",
                    { id, rating: +f.rating, feedback: f.feedback },
                    null,
                    "Feedback saved.",
                  );
                }}
              >
                <label>
                  How useful was this lesson? (5 is best)
                  <select name="rating" defaultValue={p?.rating || 5}>
                    {[5, 4, 3, 2, 1].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Report any factual errors
                  <input
                    name="feedback"
                    defaultValue={p?.feedback}
                    maxLength="500"
                  />
                </label>
                <button>Save feedback</button>
              </form>
            </>
          ) : (
            link("login", "Sign in for quizzes and PDFs")
          )}
        </article>
      );
    if (page === "quiz" && l)
      return (
        <Quiz
          key={id}
          lesson={l}
          submit={(choice) => act("quiz", { id, choice })}
        />
      );
    if (page === "progress")
      return (
        <>
          <h2>My progress</h2>
          <Stats
            items={[
              ["Lessons opened", progress.length],
              ["In progress", progress.filter((r) => r.score == null).length],
              [
                "Perfect scores",
                progress.filter((r) => r.score === r.total).length,
              ],
            ]}
          />
          <progress
            aria-label="Quizzes completed"
            max={lessons.length || 1}
            value={progress.filter((r) => r.score != null).length}
          />
          <p>
            {progress.filter((r) => r.score != null).length} of {lessons.length}{" "}
            quizzes completed · best scores
          </p>
          {lessons.map((x) => {
            const r = progress.find((v) => v.lid === x.id);
            return (
              <a className="panel row" key={x.id} href={"#lesson/" + x.id}>
                {x.title}
                <strong>
                  {r?.score != null
                    ? r.score +
                      "/" +
                      r.total +
                      (r.previous_score != null
                        ? " · Earlier quiz " +
                          r.previous_score +
                          "/" +
                          r.previous_total
                        : "")
                    : r
                      ? "Reading"
                      : "Start →"}
                </strong>
              </a>
            );
          })}
        </>
      );
    if (page === "edit" && editor)
      return (
        <form
          className="panel"
          key={route}
          onSubmit={(e) => {
            const content = form(e);
            content.questions = JSON.parse(content.questions);
            Object.assign(content, content.questions[0]);
            act("draft", { id, content }, "studio");
          }}
        >
          <h2>{l ? "Edit lesson" : "New lesson"}</h2>
          <label>
            Category
            <select required name="category" defaultValue={l?.category}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          {Object.entries({
            title: "Title",
            state: "State",
            period: "Period",
            goal: "Subject and learning objective",
            body: "Historical description",
            activity: "Class activity",
            source: "Reference URL",
            video: "Video page URL (optional)",
            art: "Image URL or motif (dome, lamp, circle, lotus)",
          }).map(([k, label]) => (
            <label key={k}>
              {label}
              {k === "body" ? (
                <textarea rows="7" name={k} required defaultValue={l?.body} />
              ) : (
                <input
                  name={k}
                  required={k !== "video"}
                  defaultValue={l?.[k]}
                />
              )}
            </label>
          ))}
          <QuizEditor initial={l?.questions} />
          <button>Submit for approval</button>
        </form>
      );
    if (page === "studio" && editor)
      return (
        <>
          <h2>{admin ? "Admin dashboard" : "Teacher studio"}</h2>
          <Stats
            items={[
              ["Published", lessons.length],
              ["Awaiting review", drafts.length],
              admin
                ? ["Accounts", users.length]
                : ["Categories", categories.length],
            ]}
          />
          {link("edit", "+ New lesson")}{" "}
          {admin && link("manage", "Users & categories")}
          <h3>Awaiting approval ({drafts.length})</h3>
          {drafts.map((d) => (
            <details className="panel" key={d.id}>
              <summary>
                {d.content.title} · {d.name} · {d.target ? "Revision" : "New"}
              </summary>
              {Object.entries(d.content)
                .filter(([k]) => k !== "questions")
                .map(([k, v]) => (
                  <p key={k}>
                    <b>{k}</b> — {k === "answer" ? ["A", "B"][v] : v}
                  </p>
                ))}
              {d.content.questions?.slice(1).map((q, i) => (
                <p key={i}>
                  <b>Question {i + 2}</b> {q.question}
                  <br />
                  A. {q.a} · B. {q.b} · Correct {q.answer ? "B" : "A"}
                </p>
              ))}
              {admin && (
                <>
                  <button onClick={() => act("approve", { id: d.id })}>
                    Approve
                  </button>{" "}
                  <button onClick={() => act("reject", { id: d.id })}>
                    Reject
                  </button>
                </>
              )}
            </details>
          ))}
          <h3>Published</h3>
          {lessons.map((x) => (
            <div className="row panel" key={x.id}>
              <a href={"#lesson/" + x.id}>{x.title}</a>
              <a href={"#edit/" + x.id}>Edit</a>
              {admin && (
                <button
                  onClick={() =>
                    confirm("Delete lesson, drafts and scores permanently?") &&
                    act("delete", { id: x.id })
                  }
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </>
      );
    if (page === "manage" && admin) {
      const students = users.filter((u) => u.role === "student"),
        unique = (arr) => new Set(arr.map((r) => r.uid)).size,
        ratings = reports.filter((r) => r.rating),
        percent = (a, b) => (b ? Math.round((100 * a) / b) + "%" : "—");
      return (
        <>
          <h2>Learning activity</h2>
          <p>
            {unique(reports.filter((r) => r.active))} active students in 30 days
            · {percent(unique(reports), students.length)} opened a lesson ·{" "}
            {percent(
              reports.filter((r) => r.score != null).length,
              reports.length,
            )}{" "}
            viewed lessons with quiz submitted · Satisfaction{" "}
            {ratings.length
              ? (
                  ratings.reduce((a, r) => a + r.rating, 0) / ratings.length
                ).toFixed(1) + "/5"
              : "—"}
          </p>
          {reports
            .filter((r) => r.feedback)
            .map((r) => (
              <p key={r.uid + "-" + r.lid}>
                {lessons.find((x) => x.id === r.lid)?.title} — {r.feedback}
              </p>
            ))}
          <h3>Users</h3>
          {users.map((u) => (
            <label key={u.id}>
              {u.name} · {u.email}
              <select
                disabled={u.id === user.id}
                value={u.role}
                onChange={(e) =>
                  confirm("Change account permissions?") &&
                  act("role", { id: u.id, role: e.target.value })
                }
              >
                {["student", "teacher", "admin"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ))}
          <h3>Categories</h3>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() =>
                confirm("Remove category?") && act("remove", { category })
              }
            >
              {category} ×
            </button>
          ))}
          <form onSubmit={(e) => act("add", form(e))}>
            <input name="category" required placeholder="New category" />
            <button>Add category</button>
          </form>
        </>
      );
    }
    return <a href="#explore">Page unavailable. Return to collection →</a>;
  }
  return (
    <>
      <header>
        <nav data-page={page}>
          <a className="brand" href="#home">
            ❋ Heritage Learning Hub
          </a>
          <a href="#explore">Explore</a>
          {user && <a href="#progress">My progress</a>}
          {editor && <a href="#studio">{admin ? "Admin" : "Studio"}</a>}
          {user ? (
            <button onClick={() => act("logout", {}, "home")}>
              Sign out · {user.name} ({user.role})
            </button>
          ) : (
            link("login", "Sign in")
          )}
        </nav>
      </header>
      <main>
        {(notice || error) && <aside role="status">{error || notice}</aside>}
        {screen()}
      </main>
    </>
  );
}
function Library({ lessons, categories, progress }) {
  const [q, search] = useState(""),
    [state, choose] = useState(""),
    [category, filter] = useState("");
  const [limit, expand] = useState(12);
  const matches = lessons.filter(
    (l) =>
      (!state || l.state === state) &&
      (!category || l.category === category) &&
      (l.title + " " + l.body + " " + l.category + " " + l.state)
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <>
      <div className="row">
        <div>
          <small>
            Explore India · {matches.length} of {lessons.length} lessons
          </small>
          <h2>Lesson collection</h2>
        </div>
        <div className="row">
          <input
            type="search"
            aria-label="Search"
            placeholder="Search lessons…"
            onChange={(e) => search(e.target.value)}
          />
          {[
            [categories, filter, "All categories"],
            [[...new Set(lessons.map((l) => l.state))], choose, "All states"],
          ].map(([items, set, label]) => (
            <select
              key={label}
              aria-label={label}
              onChange={(e) => set(e.target.value)}
            >
              <option value="">{label}</option>
              {items.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          ))}
        </div>
      </div>
      <div className="grid">
        {matches.slice(0, limit).map((l) => (
          <a className="card" key={l.id} href={"#lesson/" + l.id}>
            <Photo lesson={l} />
            <div>
              <small>
                {l.category} · {l.state}
              </small>
              <h3>{l.title}</h3>
              <span className="topic">{l.goal.split("•").pop()}</span>
              <span className="bottom">
                {progress.some((r) => r.lid === l.id && r.score != null)
                  ? "Quiz completed ✓"
                  : "Open lesson →"}{" "}
                <em>{l.questions.length} Q</em>
              </span>
            </div>
          </a>
        ))}
      </div>
      {matches.length > limit && (
        <p>
          <button onClick={() => expand(limit + 12)}>
            Show more lessons ({matches.length - limit} left)
          </button>
        </p>
      )}
      {!matches.length && (
        <p>No matching lessons. Try another state or category.</p>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
