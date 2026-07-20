// Signature visual: a protractor-style arc gauge. Ticks read like the degree
// marks on a geometry-set protractor -- fitting for an aptitude/quant app.
export default function MasteryDial({ value = 0, label = "Mastery", size = 132 }) {
  const pct = Math.max(0, Math.min(1, value));
  const r = size / 2 - 14;
  const cx = size / 2;
  const cy = size / 2;
  const startAngle = 180;
  const endAngle = 0;
  const sweep = (startAngle - endAngle) * pct;
  const angleToPoint = (deg) => {
    const rad = (Math.PI * deg) / 180;
    return [cx - r * Math.cos(rad), cy - r * Math.sin(rad)];
  };
  const [x1, y1] = angleToPoint(startAngle);
  const [x2, y2] = angleToPoint(startAngle - sweep);
  const largeArc = sweep > 180 ? 1 : 0;

  const color = pct >= 0.7 ? "var(--growth)" : pct >= 0.4 ? "var(--amber)" : "var(--coral)";

  const ticks = Array.from({ length: 11 }, (_, i) => {
    const deg = 180 - i * 18;
    const [tx1, ty1] = angleToPoint(deg);
    const rad = (Math.PI * deg) / 180;
    const [tx2, ty2] = [cx - (r + 7) * Math.cos(rad), cy - (r + 7) * Math.sin(rad)];
    return <line key={i} x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="var(--line-strong)" strokeWidth="1.5" />;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <svg width={size} height={size / 1.65 + 10} viewBox={`0 0 ${size} ${size / 1.65 + 10}`}>
        {ticks}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="var(--line)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {pct > 0 && (
          <path
            d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
          />
        )}
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="22"
          fontWeight="500"
          fill="var(--ink)"
        >
          {Math.round(pct * 100)}%
        </text>
      </svg>
      <div className="stat-label">{label}</div>
    </div>
  );
}
