const original = require("./seed");
const more = [
  [
    "Hampi",
    "Karnataka",
    "14th–16th centuries",
    241,
    "Read a city through its water systems",
    "Hampi preserves the remains of the capital of the Vijayanagara Empire in the Tungabhadra basin. Temples stood alongside markets, homes and water tanks. Imagine a busy market day. Traders, residents and visitors all needed water. The tanks help us read the city as a place where people worked and lived as well as worshipped.",
    "Sketch a route between a market and a water tank. Who might use it?",
    "Which empire ruled from this city?",
    "Vijayanagara",
    "Mughal",
    0,
    "dome",
  ],
  [
    "Konark Sun Temple",
    "Odisha",
    "13th century",
    246,
    "Recognise symbolism in architecture",
    "At Konark, builders used stone to represent the chariot of Surya, the sun god. The carved wheels turn an enormous building into an image of movement. Its eastern orientation connects the structure to the rising sun. Notice how artists can suggest a journey with an object that stands still.",
    "Draw a wheel and mark two details that suggest movement.",
    "Whose chariot does the temple represent?",
    "Shiva’s",
    "Surya’s",
    1,
    "circle",
  ],
  [
    "Sanchi",
    "Madhya Pradesh",
    "From the 3rd century BCE",
    524,
    "Compare buildings at a Buddhist site",
    "The hill at Sanchi preserves Buddhist monuments made over many generations. Look beyond the rounded stupas. Monasteries, pillars and temples also stand on the hill. Each type of building contributes a different kind of evidence about the community. Many surviving monuments date to the second and first centuries BCE.",
    "Make a table of structures and questions each raises about community life.",
    "Which tradition connects these monuments?",
    "Buddhism",
    "Jainism",
    0,
    "lotus",
  ],
  [
    "Qutb Minar",
    "Delhi",
    "Delhi Sultanate",
    233,
    "Distinguish a landmark from a complex",
    "The tower is one part of a larger complex. A ceremonial gateway called the Alai Darwaza, the tomb of Iltutmish and the Iron Pillar stand within the same site. A visitor who studies only the tower misses evidence about how people entered the complex and commemorated rulers.",
    "Design a walking tour with a stop at the gateway and another at the tomb.",
    "What was the Alai Darwaza?",
    "A tomb",
    "A ceremonial gateway",
    1,
    "lamp",
  ],
].map(
  ([
    title,
    state,
    period,
    num,
    goal,
    body,
    activity,
    question,
    a,
    b,
    answer,
    art,
  ]) => ({
    title,
    state,
    period,
    goal: "History • " + goal,
    body,
    activity,
    question,
    a,
    b,
    answer,
    art,
    source: "https://whc.unesco.org/en/list/" + num + "/",
    category: "Monument",
    video: "",
  }),
);
const pairs = [
  [
    ["Who commissioned the memorial?", "Shah Jahan", "Iltutmish", 0],
    ["Where is the tomb?", "Delhi", "Agra", 1],
  ],
  [
    ["Which festival features Garba?", "Navaratri", "Durga Puja in Kolkata", 0],
    ["Which direction do the dancers move?", "Clockwise", "Anticlockwise", 1],
  ],
  [
    ["How long is the worship described here?", "Ten days", "One day", 0],
    [
      "Which sound accompanies the celebration?",
      "Only silence",
      "Bengali drums",
      1,
    ],
  ],
  [
    [
      "Where were traditional performances held?",
      "Markets",
      "Temple theatres",
      1,
    ],
    ["What recalls the sacred setting?", "An oil lamp", "A water tank", 0],
  ],
  [
    ["Which basin contains Hampi?", "Ganga", "Tungabhadra", 1],
    ["Which structures helped store water?", "Tanks", "Gateways", 0],
  ],
  [
    ["What suggests movement?", "Carved wheels", "Still water", 0],
    ["Which direction connects the building to sunrise?", "West", "East", 1],
  ],
  [
    ["Where are the monuments situated?", "A hill", "A harbour", 0],
    ["What else stands near the stupas?", "A lighthouse", "Monasteries", 1],
  ],
  [
    ["Whose tomb is mentioned?", "Iltutmish", "Shah Jahan", 0],
    ["Which material gives the pillar its name?", "Marble", "Iron", 1],
  ],
];
const all = [...original, ...more];
function questions(l) {
  if (l.questions?.length) return l.questions;
  const index = all.findIndex(
    (x) => x.source === l.source && x.question === l.question,
  );
  return [
    l,
    ...(pairs[index] || []).map(([question, a, b, answer]) => ({
      question,
      a,
      b,
      answer,
    })),
  ].map(({ question, a, b, answer }) => ({ question, a, b, answer }));
}
module.exports = { more, questions };
