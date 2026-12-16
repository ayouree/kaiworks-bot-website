"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

export function MoveButtons({
  index,
  length,
  onMove,
}: {
  index: number;
  length: number;
  onMove: (from: number, to: number) => void;
}) {
  return (
    <div className="flex shrink-0 flex-col">
      <button
        type="button"
        title="Naikkan"
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
        className="text-ink-400 transition hover:text-ink-100 disabled:opacity-20"
      >
        <ChevronUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="Turunkan"
        disabled={index === length - 1}
        onClick={() => onMove(index, index + 1)}
        className="text-ink-400 transition hover:text-ink-100 disabled:opacity-20"
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
