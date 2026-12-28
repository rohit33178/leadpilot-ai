export function IntelligenceVisual() {
  return (
    <svg
      viewBox="0 0 520 300"
      className="w-full"
      role="img"
      aria-label="Abstract connected intelligence network"
    >
      <defs>
        <linearGradient id="network-line" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#00E5FF" stopOpacity=".8" />
          <stop offset="1" stopColor="#8B5CF6" stopOpacity=".65" />
        </linearGradient>
        <radialGradient id="network-glow">
          <stop stopColor="#00E5FF" stopOpacity=".18" />
          <stop offset="1" stopColor="#00E5FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="260" cy="150" rx="210" ry="145" fill="url(#network-glow)" />
      <g fill="none" stroke="url(#network-line)">
        <ellipse cx="260" cy="150" rx="202" ry="77" transform="rotate(-18 260 150)" opacity=".5" />
        <ellipse cx="260" cy="150" rx="170" ry="65" transform="rotate(18 260 150)" opacity=".45" />
        <path
          d="M260 46 355 99 355 199 260 254 165 199 165 99Z M260 46 260 254 M165 99 355 199 M355 99 165 199"
          opacity=".75"
        />
        <path
          d="M260 76 327 114 327 186 260 224 193 186 193 114Z M260 76 327 186 193 186 260 76 M193 114 327 114 260 224 193 114"
          opacity=".8"
        />
        <path d="M58 185 165 99 M355 99 458 95 M355 199 433 231 M165 199 94 244" opacity=".55" />
      </g>
      <g fill="#00E5FF">
        {[
          [260, 46],
          [165, 99],
          [355, 199],
          [260, 224],
          [58, 185],
          [458, 95],
        ].map(([x, y]) => (
          <circle key={x + '-' + y} cx={x} cy={y} r="3.5" />
        ))}
      </g>
      <g fill="#8B5CF6">
        {[
          [355, 99],
          [165, 199],
          [260, 254],
          [94, 244],
          [433, 231],
        ].map(([x, y]) => (
          <circle key={x + '-' + y} cx={x} cy={y} r="3.5" />
        ))}
      </g>
    </svg>
  );
}

