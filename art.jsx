import React from "react";
// Original decorative motifs. No external image requests for the initial lessons.
export default function Art({ type }) {
  if (type.startsWith("https://"))
    return <img alt="Lesson illustration" src={type} />;
  const dome = type === "dome",
    lotus = type === "lotus",
    lamp = type === "lamp";
  const repeat = (n, fn) =>
    Array.from({ length: n }, (_, i) => <g key={i}>{fn(i)}</g>);
  return (
    <svg viewBox="0 0 500 300" aria-hidden="true">
      <rect
        width="500"
        height="300"
        fill={
          dome ? "#174b45" : lotus ? "#922f3d" : lamp ? "#363b60" : "#b65128"
        }
      />
      <g fill="none" stroke="#ffd699" opacity=".3">
        {repeat(10, (i) => (
          <circle cx="250" cy="147" r={90 + i * 12} />
        ))}
      </g>
      <g fill="#ffcc79">
        {repeat(24, (i) => (
          <circle
            cx={26 + i * 19}
            cy={24 + ((i * 43) % 87)}
            r={(i % 3) + 0.6}
          />
        ))}
      </g>
      {dome ? (
        <>
          <circle cx="250" cy="145" r="112" fill="#e89251" />
          <path fill="#29665b" d="M0 191Q70 131 160 204T500 158V300H0" />
          <g fill="#fff0cb" stroke="#b97846" strokeWidth="2">
            {[90, 410, 137, 363].map((x) => (
              <g key={x} transform={"translate(" + x + " 0)"}>
                <path d="M-9 248L-5 119H5L9 248M-9 118Q-10 107 0 99Q10 107 9 118Z" />
                <path d="M-10 127H10M-10 165H10M-10 202H10M0 99V88" />
              </g>
            ))}
            <path d="M162 244V165H338V244M208 158C176 109 245 92 250 62C255 92 324 109 292 158Z" />
            <path d="M250 62V37M243 48H257M205 154H295V245H205Z" />
            {[182, 318].map((x) => (
              <path
                key={x}
                transform={"translate(" + x + " 0)"}
                d="M-16 165V145Q-22 134 0 116Q22 134 16 145V165Z"
              />
            ))}
            <path
              d="M219 244V204Q218 188 250 170Q282 188 281 204V244"
              fill="#24514c"
            />
            {repeat(4, (i) => (
              <g
                transform={
                  "translate(" +
                  (i < 2 ? 171 + i * 19 : 300 + (i - 2) * 19) +
                  " 0)"
                }
                fill="#be7349"
              >
                {[180, 214].map((y) => (
                  <path
                    key={y}
                    transform={"translate(0 " + y + ")"}
                    d="M0 22V5L6 0L12 5V22Z"
                  />
                ))}
              </g>
            ))}
            <path d="M60 244H440V253H60Z" />
          </g>
          <path fill="#78aaa0" d="M210 255H290L365 300H135Z" />
          {repeat(6, (i) => (
            <path
              stroke="#ffe9b8"
              d={
                "M" + (210 - i * 10) + " " + (258 + i * 8) + "h" + (60 + i * 18)
              }
            />
          ))}
        </>
      ) : (
        <g
          transform="translate(250 150)"
          fill="#ffca73"
          stroke="#ffebbc"
          strokeWidth="2"
        >
          {repeat(lotus ? 12 : 24, (i) => (
            <g transform={"rotate(" + i * (lotus ? 30 : 15) + ")"}>
              <path
                fill={i % 2 ? "#db773a" : "#ffbe67"}
                d={
                  lotus
                    ? "M0 0Q-57-61 0-126Q57-61 0 0Z"
                    : "M0-62L-10-97L0-115L10-97Z"
                }
              />
              <circle cy="-131" r="3" />
            </g>
          ))}
          <circle r="65" fill="#792f31" />
          {lamp ? (
            <path d="M-50 12H50Q0 75-50 12M0 5Q-29-6 4-50Q29-8 0 5" />
          ) : (
            repeat(12, (i) => (
              <ellipse
                rx="8"
                ry="28"
                cy="-29"
                transform={"rotate(" + i * 30 + ")"}
              />
            ))
          )}
        </g>
      )}
    </svg>
  );
}
