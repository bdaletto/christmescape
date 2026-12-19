// Riddle 1, the attic's toy train: one unit of the viewBox is one metre, the bridge 400 long, the train 100.
const BRIDGE = { from: 60, to: 460, top: 170 }
const PILES = [140, 220, 300, 380]

/** A measure line with its two end ticks and its length written above. */
function Measure({ from, to, y, label }: { from: number; to: number; y: number; label: string }) {
  return (
    <g className="drawing-measure">
      <path d={`M${from} ${y - 7}v14M${to} ${y - 7}v14M${from} ${y}H${to}`} />
      <text className="drawing-text" x={(from + to) / 2} y={y - 12}>{label}</text>
    </g>
  )
}

/** The little train on its wooden bridge, the two lengths written above them (puzzles-2). */
export function Train() {
  const { from, to, top } = BRIDGE
  return (
    <svg viewBox="0 0 520 300" role="img" aria-label="Un petit train, une locomotive et deux wagons, sur un long pont de bois au-dessus d'une rivière. Le train mesure 100 m, le pont 400 m.">
      <rect className="drawing-water" x="0" y="272" width="520" height="28" />
      <path className="drawing-rock" d={`M0 ${top}H${from}L${from - 14} 300H0ZM${to} ${top}H520V300H${to + 14}Z`} />
      <path className="drawing-snow" d={`M0 ${top}H${from}v6H0ZM${to} ${top}H520v6H${to}Z`} />
      {PILES.map(x => <rect key={x} className="drawing-wood-dark" x={x - 5} y={top + 12} width="10" height={276 - top} />)}
      <path className="drawing-brace" d={[from, ...PILES].map((x, i, xs) => `M${x} ${top + 12}L${xs[i + 1] ?? to} ${top + 70}M${xs[i + 1] ?? to} ${top + 12}L${x} ${top + 70}`).join('')} />
      <rect className="drawing-wood" x={from} y={top} width={to - from} height="12" rx="2" />
      <path className="drawing-rail" d={`M0 ${top}H520`} />
      {/* from the back: two wagons, then the locomotive heading right, its front 100 m from the back of the last wagon */}
      <g className="drawing-train">
        <rect className="drawing-red" x="130" y="140" width="28" height="24" rx="3" />
        <rect className="drawing-red" x="160" y="140" width="28" height="24" rx="3" />
        <rect className="drawing-green" x="190" y="128" width="16" height="36" rx="2" />
        <rect className="drawing-gold" x="188" y="124" width="20" height="5" rx="2" />
        <rect className="drawing-green" x="206" y="142" width="24" height="22" rx="6" />
        <rect className="drawing-wood-dark" x="218" y="128" width="6" height="14" />
        <circle className="drawing-smoke" cx="232" cy="118" r="6" />
        <circle className="drawing-smoke" cx="248" cy="108" r="7" />
        {[137, 151, 167, 181, 196, 212, 224].map(x => <circle key={x} className="drawing-wheel" cx={x} cy="165" r="5" />)}
      </g>
      <Measure from={from} to={to} y={48} label="400 m" />
      <Measure from={130} to={230} y={96} label="100 m" />
      <path className="drawing-guide" d={`M${from} 56V${top}M${to} 56V${top}`} />
    </svg>
  )
}
