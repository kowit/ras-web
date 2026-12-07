import clsx from "clsx";
import { HERO_SAMPLE } from "../content";

/** A sample of the module list, showing how a review moves through its modules. */
export function SampleModulesCard() {
  return (
    <ul className="fade-in -top-16 -right-3 md:-top-14 md:-right-6 absolute w-[58%] max-w-[250px] rounded-md border border-line bg-surface px-3.5 py-1 [animation-delay:2.1s]">
      {HERO_SAMPLE.modules.map((module) => (
        <li
          key={module.label}
          className={clsx(
            "flex items-center justify-between gap-2 border-line border-b py-2 text-sm last:border-b-0",
            module.isCurrent ? "font-semibold text-ink" : "text-ink-muted",
          )}
        >
          <span>{module.label}</span>
          <span
            className={clsx(
              "font-medium font-mono text-[10px] uppercase leading-[14px] tracking-[0.08em]",
              module.isCurrent ? "text-ink-muted" : "text-success",
            )}
          >
            {module.status}
          </span>
        </li>
      ))}
    </ul>
  );
}
