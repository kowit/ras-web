import { Tag } from "@/components/ui/tag";
import type { SavedResponseView } from "../model";

export function SavedResponse({ response }: { response: SavedResponseView }) {
  return (
    <div className="border-line border-t py-2.5">
      <div className="flex justify-between gap-2.5 text-[15px]">
        <strong className="font-bold">{response.module}</strong>
        {response.score ? (
          <span className="mono">{response.score}</span>
        ) : (
          <Tag tone="plain">Draft</Tag>
        )}
      </div>
      <ul className="mt-1.5">
        {response.answers.map((answer) => (
          <li
            key={answer.key}
            className="flex justify-between gap-2.5 py-[3px] text-[13px]"
          >
            <span className="text-ink-muted">{answer.question}</span>
            <strong className="font-bold">{answer.answer}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
