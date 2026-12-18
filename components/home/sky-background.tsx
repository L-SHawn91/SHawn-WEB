// Decorative homepage sky. Pure markup + CSS (server component, no hydration state):
//  - Day Pastel (light theme): soft blush / lavender / sky gradient with gentle glow.
//  - Night Constellation (dark theme): deep sky, stars, faint constellation lines, slow twinkle.
// The two layers are switched by the `dark` class set by next-themes, so the header sun/moon toggle swaps them.
// Stars and constellations are generic decoration only; they encode no data.

type Pt = readonly [number, number]; // percent of viewport width/height
type Constellation = { nodes: readonly Pt[]; edges: readonly (readonly [number, number])[] };

// Deterministic pseudo-random star field (same output on server and client).
function starField(count: number, seed: number) {
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  return Array.from({ length: count }, (_, i) => ({
    x: (rnd() * 100).toFixed(2),
    y: (rnd() * 100).toFixed(2),
    r: (0.5 + rnd() * 1.1).toFixed(2),
    o: (0.35 + rnd() * 0.55).toFixed(2),
    twinkle: i % 4 === 0,
    delay: (rnd() * 6).toFixed(2),
    dur: (4 + rnd() * 5).toFixed(2),
  }));
}

const STARS = starField(120, 20261218);

// Hand-placed, stylised shapes kept clear of the centered search area. Landscape vs portrait sets.
const LANDSCAPE: readonly Constellation[] = [
  { // zig-zag "W" shape, upper right
    nodes: [[69, 13], [73, 22], [78, 14], [83, 24], [88, 15]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  { // bowl + handle, left
    nodes: [[6, 58], [13, 56], [15, 63], [8, 65], [18, 50], [22, 44], [25, 37]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4], [4, 5], [5, 6]],
  },
  { // belt + shoulders, lower right
    nodes: [[73, 71], [79, 73], [85, 75], [71, 61], [87, 63], [72, 85], [87, 87]],
    edges: [[0, 1], [1, 2], [3, 0], [4, 2], [3, 4], [0, 5], [2, 6]],
  },
];

const PORTRAIT: readonly Constellation[] = [
  {
    nodes: [[52, 13], [60, 18], [69, 12], [78, 20], [88, 14]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  {
    nodes: [[8, 76], [18, 74], [20, 81], [10, 83], [30, 70]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4]],
  },
  {
    nodes: [[62, 84], [72, 86], [82, 88], [60, 76], [84, 78]],
    edges: [[0, 1], [1, 2], [3, 0], [4, 2], [3, 4]],
  },
];

function Constellations({ set }: { set: readonly Constellation[] }) {
  return (
    <>
      {set.map((c, ci) => (
        <g key={ci}>
          {c.edges.map(([a, b], ei) => (
            <line
              key={ei}
              x1={`${c.nodes[a][0]}%`}
              y1={`${c.nodes[a][1]}%`}
              x2={`${c.nodes[b][0]}%`}
              y2={`${c.nodes[b][1]}%`}
              stroke="#b9c8ff"
              strokeOpacity="0.28"
              strokeWidth="0.8"
            />
          ))}
          {c.nodes.map(([x, y], ni) => (
            <circle key={ni} cx={`${x}%`} cy={`${y}%`} r="1.9" fill="#eaf0ff" fillOpacity="0.9" />
          ))}
        </g>
      ))}
    </>
  );
}

export function SkyBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Day Pastel */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          background:
            "radial-gradient(60% 45% at 82% 8%, rgba(255, 233, 196, 0.85), rgba(255, 233, 196, 0) 70%)," +
            "radial-gradient(55% 45% at 12% 90%, rgba(255, 214, 224, 0.75), rgba(255, 214, 224, 0) 70%)," +
            "linear-gradient(180deg, #fdeee8 0%, #efe9fb 48%, #d8ebf8 100%)",
        }}
      >
        <div className="absolute -left-24 top-[18%] h-44 w-[28rem] rounded-full bg-white/45 blur-3xl" />
        <div className="absolute -right-20 top-[46%] h-40 w-[26rem] rounded-full bg-white/40 blur-3xl" />
        <div className="absolute left-[30%] bottom-[8%] h-32 w-[24rem] rounded-full bg-white/35 blur-3xl" />
      </div>

      {/* Night Constellation */}
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          background:
            "radial-gradient(70% 50% at 50% 108%, rgba(42, 157, 143, 0.20), rgba(42, 157, 143, 0) 70%)," +
            "radial-gradient(50% 40% at 85% 0%, rgba(123, 107, 168, 0.22), rgba(123, 107, 168, 0) 70%)," +
            "linear-gradient(180deg, #060b1d 0%, #0a1630 55%, #0b1d36 100%)",
        }}
      >
        <svg className="absolute inset-0 h-full w-full" width="100%" height="100%" focusable="false">
          {STARS.map((st, i) => (
            <circle
              key={i}
              cx={`${st.x}%`}
              cy={`${st.y}%`}
              r={st.r}
              fill="#ffffff"
              fillOpacity={st.o}
              className={st.twinkle ? "sky-twinkle" : undefined}
              style={st.twinkle ? { animationDelay: `${st.delay}s`, animationDuration: `${st.dur}s` } : undefined}
            />
          ))}
          <g className="hidden md:block">
            <Constellations set={LANDSCAPE} />
          </g>
          <g className="md:hidden">
            <Constellations set={PORTRAIT} />
          </g>
        </svg>
      </div>
    </div>
  );
}
