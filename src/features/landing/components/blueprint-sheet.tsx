import { ELEVATION } from "../content";

const { building } = ELEVATION;

/** A sample building elevation drawn as drafting linework. Decorative. */
export function BlueprintSheet() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 520 400"
      fill="none"
      className="block h-auto w-full rounded-md border border-line bg-surface text-signal-text"
    >
      <rect x="10" y="10" width="500" height="380" stroke="var(--line)" />
      {ELEVATION.gridLines.map((line) => (
        <g key={line.letter}>
          <line
            pathLength="1"
            x1={line.x}
            y1="56"
            x2={line.x}
            y2="350"
            stroke="var(--line-strong)"
            strokeWidth="0.75"
            className="draw-in"
            style={{ animationDelay: line.delay }}
          />
          <g className="fade-in" style={{ animationDelay: line.delay }}>
            <circle cx={line.x} cy="42" r="13" stroke="currentColor" />
            <text
              x={line.x}
              y="46"
              textAnchor="middle"
              fontSize="11"
              fontFamily="var(--font-geist-mono)"
              fill="currentColor"
            >
              {line.letter}
            </text>
          </g>
        </g>
      ))}
      {ELEVATION.levels.map((level) => (
        <g key={level.name}>
          <line
            pathLength="1"
            x1={building.left}
            y1={level.y}
            x2="446"
            y2={level.y}
            stroke="currentColor"
            strokeWidth="1"
            className="draw-in"
            style={{ animationDelay: level.delay }}
          />
          <g className="fade-in" style={{ animationDelay: level.delay }}>
            <path
              d={`M446 ${level.y}l8 -7h-16z`}
              fill="currentColor"
              stroke="none"
            />
            <text
              x="460"
              y={level.y + 4}
              fontSize="10"
              fontFamily="var(--font-geist-mono)"
              fill="var(--ink-muted)"
            >
              {level.name}
            </text>
          </g>
        </g>
      ))}
      <rect
        pathLength="1"
        x={building.left}
        y={building.top}
        width={building.right - building.left}
        height={building.ground - building.top}
        stroke="currentColor"
        strokeWidth="2"
        className="draw-in"
        style={{ animationDelay: "0.5s" }}
      />
      {ELEVATION.windows.map((window) => (
        <rect
          key={window.key}
          x={window.x}
          y={window.y}
          width="28"
          height="24"
          stroke="var(--line-strong)"
          strokeWidth="0.75"
          className="fade-in"
          style={{ animationDelay: window.delay }}
        />
      ))}
      <line
        pathLength="1"
        x1="40"
        y1={building.ground}
        x2="480"
        y2={building.ground}
        stroke="var(--ink)"
        strokeWidth="2"
        className="draw-in"
      />
      <g className="fade-in" style={{ animationDelay: "1.6s" }}>
        <path
          d={`M${building.left} 362h${building.right - building.left}M${building.left} 356v12M${building.right} 356v12`}
          stroke="var(--ink-muted)"
          strokeWidth="0.75"
        />
        <path
          d={`M${building.left - 4} 366l8 -8M${building.right - 4} 366l8 -8`}
          stroke="var(--ink-muted)"
        />
      </g>
    </svg>
  );
}
