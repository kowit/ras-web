"use client";

import { useDocumentsPanel } from "../hooks";

/** A sample placeholder page: a plan for drawings, lines of text otherwise. */
export function DocumentSheet() {
  const { sheet } = useDocumentsPanel();
  return (
    <svg
      width={sheet.width}
      height={sheet.height}
      viewBox="0 0 560 380"
      role="img"
      aria-label={sheet.label}
      className="block max-w-none"
    >
      <rect
        x="1"
        y="1"
        width="558"
        height="378"
        fill="var(--surface)"
        stroke="var(--line-strong)"
      />
      <rect
        x="12"
        y="12"
        width="536"
        height="356"
        fill="none"
        stroke="var(--line)"
      />
      {sheet.isDrawing ? (
        <g stroke="var(--ink-muted)" fill="none" strokeWidth="1">
          <rect x="60" y="60" width="300" height="220" />
          <path d="M60 170h300M200 60v220M260 170v110M60 120h140" />
          <circle cx="330" cy="90" r="14" />
        </g>
      ) : (
        sheet.lines.map((line) => (
          <rect
            key={line.key}
            x="40"
            y={line.y}
            width={line.width}
            height="6"
            rx="1"
            fill="var(--line)"
          />
        ))
      )}
      <rect
        x="400"
        y="300"
        width="148"
        height="68"
        fill="none"
        stroke="var(--line-strong)"
      />
      <text
        x="410"
        y="322"
        fontSize="10"
        fill="var(--ink-muted)"
        fontFamily="var(--font-geist-mono)"
      >
        SAMPLE
      </text>
      <text
        x="410"
        y="342"
        fontSize="11"
        fill="var(--ink)"
        fontFamily="var(--font-geist-mono)"
      >
        {sheet.stamp}
      </text>
    </svg>
  );
}
