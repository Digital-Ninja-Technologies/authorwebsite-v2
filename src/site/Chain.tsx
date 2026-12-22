// Hero graphic: a risk event travels from a fourth party, through your supplier, to you.
const C = 300;
const ring = (n: number, r: number, off: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + off; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; });
const R1 = ring(6, 112, -Math.PI / 2 + 0.2);
const R2 = ring(12, 200, -Math.PI / 2 + 0.05);
const R3 = ring(18, 262, 0.1);
const o3 = 8, o2 = 5, o1 = 2; // the highlighted chain: R3[8] → R2[5] → R1[2] → you
const p = (a: [number, number], b: [number, number]) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;

export default function Chain() {
  return (
    <div className="ch" role="img" aria-label="Diagram: a breach at a fourth-party supplier travels through your vendor and reaches you.">
      <div className="ch__legend" aria-hidden="true"><span><b />Your organization and your vendor</span><span><b className="s" />Risk exposure travelling</span></div>
      <svg viewBox="0 0 600 600" aria-hidden="true">
        <g className="ch-spin">
          {R1.map((n, i) => <path key={"a" + i} className="ch-base" d={p([C, C], n)} />)}
          {R2.map((n, i) => <path key={"b" + i} className="ch-base" d={p(R1[Math.floor(i / 2)], n)} />)}
          {R2.map((n, i) => <path key={"c" + i} className="ch-base" d={p(n, R3[Math.round(i * 1.5) % 18])} />)}
          {R3.map((n, i) => <circle key={"d" + i} className="ch-dot ch-dot--3" cx={n[0]} cy={n[1]} r={5} />)}
          {R2.map((n, i) => <circle key={"e" + i} className="ch-dot" cx={n[0]} cy={n[1]} r={9} />)}
          {R1.map((n, i) => <circle key={"f" + i} className="ch-dot ch-dot--1" cx={n[0]} cy={n[1]} r={13} />)}
          <path className="ch-hot ch-e1" pathLength={1} d={p(R3[o3], R2[o2])} />
          <path className="ch-hot ch-e2" pathLength={1} d={p(R2[o2], R1[o1])} />
          <path className="ch-hot ch-e3" pathLength={1} d={p(R1[o1], [C, C])} />
          <circle className="ch-dot ch-n3" cx={R3[o3][0]} cy={R3[o3][1]} r={9} />
          <circle className="ch-dot ch-n2" cx={R2[o2][0]} cy={R2[o2][1]} r={12} />
          <circle className="ch-dot ch-dot--1 ch-n1" cx={R1[o1][0]} cy={R1[o1][1]} r={15} />
        </g>
        <circle className="ch-ripple" cx={C} cy={C} r={36} />
        <circle className="ch-core" cx={C} cy={C} r={36} />
      </svg>
      <span className="ch__you" aria-hidden="true">You</span>
      <div className="ch__cap" aria-hidden="true"><i /><span>A fourth party is breached.</span><span>Your supplier is exposed.</span><span>Now it’s your problem.</span></div>
    </div>
  );
}
