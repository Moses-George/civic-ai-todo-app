"use client";

export type TodoFilter = "all" | "open" | "done";

type TodoFiltersProps = {
  filter: TodoFilter;
  openCount: number;
  hasCompleted: boolean;
  clearing: boolean;
  onChange: (filter: TodoFilter) => void;
  onClearCompleted: () => void;
};

export function TodoFilters({
  filter,
  openCount,
  hasCompleted,
  clearing,
  onChange,
  onClearCompleted,
}: TodoFiltersProps) {
  return (
    <footer className="flex min-h-[54px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2.5 text-xs text-muted sm:px-4 sm:text-[13px]">
      <span>{openCount} items left</span>
      <nav
        aria-label="Filter tasks"
        className="order-1 flex w-full justify-center gap-4 rounded bg-surface p-2 shadow-lg shadow-slate-950/5 sm:order-none sm:w-auto sm:gap-2 sm:bg-transparent sm:p-0 sm:shadow-none"
      >
        {(["all", "open", "done"] as const).map((value) => (
          <button
            aria-pressed={filter === value}
            className={`rounded px-1 py-1 font-bold focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
              filter === value
                ? "text-accent"
                : "text-muted hover:text-foreground"
            }`}
            key={value}
            onClick={() => onChange(value)}
            type="button"
          >
            {value === "open" ? "Open" : value === "done" ? "Done" : "All"}
          </button>
        ))}
      </nav>
      <button
        className="ml-auto rounded px-1 py-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-default disabled:opacity-50"
        disabled={!hasCompleted || clearing}
        onClick={onClearCompleted}
        type="button"
      >
        Clear completed
      </button>
    </footer>
  );
}
