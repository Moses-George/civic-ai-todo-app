"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Share2, Trash2 } from "lucide-react";
import type { TodoList } from "@/lib/todo-api";

type TodoListHeaderProps = {
  list: TodoList;
  onRename: (name: string) => void;
  onDelete: () => void;
  onManageShares: () => void;
  saving: boolean;
};

export function TodoListHeader({
  list,
  onRename,
  onDelete,
  onManageShares,
  saving,
}: TodoListHeaderProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(list.name);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onRename(trimmed);
    setEditing(false);
  }

  return (
    <div className="mb-4 flex min-h-[54px] flex-col items-stretch gap-3 rounded-2xl border border-border bg-surface p-4 text-foreground shadow-xl shadow-slate-950/10 sm:flex-row sm:items-center sm:justify-between">
      {editing ? (
        <form className="flex min-w-0 flex-1 items-center gap-2" onSubmit={submit}>
          <label className="sr-only" htmlFor="rename-list">
            List name
          </label>
          <input
            autoFocus
            className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"
            id="rename-list"
            maxLength={80}
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
          />
          <button
            className="rounded-lg bg-accent px-3 py-2 text-sm font-bold text-white hover:brightness-105 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            disabled={saving}
            type="submit"
          >
            Save
          </button>
          <button
            className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-background focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            onClick={() => {
              setName(list.name);
              setEditing(false);
            }}
            type="button"
          >
            Cancel
          </button>
        </form>
      ) : (
        <>
          <div className="min-w-0">
            <h1 className="break-words text-[23px] font-bold text-foreground sm:text-[27px]">
              {list.name}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {list.openCount} {list.openCount === 1 ? "task" : "tasks"} left
              {!list.isOwner && ` · Shared by ${list.ownerName}`}
            </p>
          </div>
          <div className="flex flex-wrap justify-start gap-1.5 sm:shrink-0 sm:justify-end sm:gap-2">
            {list.isOwner && (
              <>
                <button
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-surface/90 px-2.5 py-2 text-xs font-medium shadow-sm transition hover:bg-surface focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:px-3 sm:text-sm"
                  onClick={() => onManageShares()}
                  type="button"
                >
                  <Share2 aria-hidden="true" size={15} />
                  Share
                </button>
                <button
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-surface/90 px-2.5 py-2 text-xs font-medium shadow-sm transition hover:bg-surface focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:px-3 sm:text-sm"
                  onClick={() => {
                    setName(list.name);
                    setEditing(true);
                  }}
                  type="button"
                >
                  <Pencil aria-hidden="true" size={14} />
                  Rename
                </button>
                <button
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-surface/90 px-2.5 py-2 text-xs font-medium text-red-600 shadow-sm transition hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/40 sm:px-3 sm:text-sm"
                  onClick={onDelete}
                  type="button"
                >
                  <Trash2 aria-hidden="true" size={14} />
                  Delete
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
