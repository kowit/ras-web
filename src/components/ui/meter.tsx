type MeterProps = {
  /** Filled share, from 0 to 100. */
  percent: number;
  /** When set, the bar is announced as a progress bar with this name and value. */
  progress?: { label: string; value: number; max: number; text: string };
};

const TRACK = "mt-1.5 h-1 overflow-hidden rounded-xs bg-line";

/** A thin progress line in the action color. */
export function Meter({ percent, progress }: MeterProps) {
  const fill = (
    <span className="block h-full bg-signal" style={{ width: `${percent}%` }} />
  );
  return progress ? (
    <div
      role="progressbar"
      aria-label={progress.label}
      aria-valuemin={0}
      aria-valuemax={progress.max}
      aria-valuenow={progress.value}
      aria-valuetext={progress.text}
      className={TRACK}
    >
      {fill}
    </div>
  ) : (
    <div aria-hidden="true" className={TRACK}>
      {fill}
    </div>
  );
}
