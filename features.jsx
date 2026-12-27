import React, { useState } from "react";
import Art from "./art";
import photos from "./photos.json";
export function Photo({ lesson, detail = false }) {
  const p = photos[lesson.source];
  if (!p || p.art !== lesson.art) return <Art type={lesson.art} />;
  const image = (
    <img src={"/photos/" + p.i + ".jpg"} loading="lazy" alt={p.title} />
  );
  return detail ? (
    <figure>
      {image}
      <figcaption>
        <a href={p.page} target="_blank" rel="noreferrer">
          {p.author} · Wikimedia Commons
        </a>{" "}
        · <a href={p.url}>{p.license}</a>
      </figcaption>
    </figure>
  ) : (
    image
  );
}
export function Quiz({ lesson, submit }) {
  const [result, show] = useState(null),
    [busy, setBusy] = useState(false);
  return (
    <section className="panel assessment">
      <small>Knowledge check · {lesson.questions.length} questions</small>
      <h2>{lesson.title}</h2>
      {result ? (
        <>
          <h3 role="status">
            You scored {result.score} / {result.results.length}
          </h3>
          {result.results.map((row, i) => (
            <div className="review" key={i}>
              <strong>{lesson.questions[i].question}</strong>
              <p>
                {row.correct ? "✓ Correct" : "Review this answer"} ·{" "}
                {row.answer}
              </p>
            </div>
          ))}
          <button onClick={() => show(null)}>Try again</button>{" "}
          <a href="#progress">My progress →</a>
        </>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            setBusy(true);
            const r = await submit(
              lesson.questions.map((_, i) => Number(f.get(String(i)))),
            );
            setBusy(false);
            if (r) {
              show(r);
              window.scrollTo(0, 0);
            }
          }}
        >
          {lesson.questions.map((q, i) => (
            <fieldset key={i}>
              <legend>
                {i + 1}. {q.question}
              </legend>
              {[q.a, q.b].map((v, j) => (
                <label key={j}>
                  <input required type="radio" name={i} value={j} /> {v}
                </label>
              ))}
            </fieldset>
          ))}
          <button disabled={busy}>Check answers</button>
        </form>
      )}
      <p>
        <a href={"#lesson/" + lesson.id}>← Review lesson</a>
      </p>
    </section>
  );
}
export function Stats({ items }) {
  return (
    <div className="stats">
      {items.map(([name, value]) => (
        <div key={name}>
          <small>{name}</small>
          <h3>{value}</h3>
        </div>
      ))}
    </div>
  );
}

export function QuizEditor({ initial }) {
  const empty = { question: "", a: "", b: "", answer: 0 };
  const [rows, set] = useState(initial || [empty]);
  function update(index, key, value) {
    set(rows.map((q, i) => (index === i ? { ...q, [key]: value } : q)));
  }
  return (
    <section>
      <h3>Quiz · {rows.length} / 10</h3>
      <input type="hidden" name="questions" value={JSON.stringify(rows)} />
      {rows.map((q, i) => (
        <fieldset key={i}>
          <legend>Question {i + 1}</legend>
          {["question", "a", "b"].map((key, j) => (
            <label key={key}>
              {["Prompt", "Option A", "Option B"][j]}
              <input
                required
                maxLength={500}
                value={q[key]}
                onChange={(e) => update(i, key, e.target.value)}
              />
            </label>
          ))}
          <label>
            Correct answer
            <select
              value={q.answer}
              onChange={(e) => update(i, "answer", Number(e.target.value))}
            >
              <option value="0">A</option>
              <option value="1">B</option>
            </select>
          </label>
          {rows.length > 1 && (
            <button
              type="button"
              onClick={() => set(rows.filter((_, n) => n !== i))}
            >
              Remove question
            </button>
          )}
        </fieldset>
      ))}
      {rows.length < 10 && (
        <button type="button" onClick={() => set([...rows, empty])}>
          + Add question
        </button>
      )}
    </section>
  );
}
