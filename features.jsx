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
