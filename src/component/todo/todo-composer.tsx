"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, Plus } from "lucide-react";

type TodoComposerProps = {
  saving: boolean;
  onAdd: (text: string, dueAt: string | null) => void;
};

export function TodoComposer({ saving, onAdd }: TodoComposerProps) {
  const [text, setText] = useState("");
  const [dueAt, setDueAt] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed, dueAt || null);
    setText("");
    setDueAt("");
  }

  return (
    <form
      className="mb-5 rounded-2xl border border-border bg-surface p-3 shadow-xl shadow-slate-950/10 sm:p-4"
      onSubmit={submit}
    >
      <label className="sr-only" htmlFor="new-task">
        Task description
      </label>
      <input
        className="h-12 w-full rounded-xl border border-border bg-background px-4 text-base text-foreground outline-none transition placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/10 sm:h-[54px]"
        id="new-task"
        maxLength={280}
        onChange={(event) => setText(event.target.value)}
        placeholder="Create a new task..."
        required
        value={text}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-3 text-sm text-muted transition hover:border-accent focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/10">
          <CalendarDays aria-hidden="true" className="text-accent" size={17} />
          <span>Due date</span>
          <input
            aria-label="Due date (optional)"
            className="max-w-[145px] bg-transparent text-foreground outline-none"
            id="new-task-due"
            onChange={(event) => setDueAt(event.target.value)}
            type="date"
            value={dueAt}
          />
        </label>
        <button
          className="flex h-10 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-bold text-white shadow-sm shadow-accent/20 transition hover:-translate-y-0.5 hover:brightness-105 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-50"
          disabled={saving}
          type="submit"
        >
          <Plus aria-hidden="true" size={18} />
          Add task
        </button>
      </div>
    </form>
  );
}
