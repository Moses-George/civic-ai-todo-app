"use client";

import { useState, type FormEvent } from "react";
import { Check, ChevronRight, ChevronRightCircle, ListPlus, Plus } from "lucide-react";
import type { TodoList } from "@/lib/todo-api";

type TodoSidebarProps = {
  lists: TodoList[];
  activeListId?: string;
  loading: boolean;
  error?: string;
  creating: boolean;
  onSelect: (listId: string) => void;
  onCreate: (name: string) => void;
};

export function TodoSidebar({
  lists,
  activeListId,
  loading,
  error,
  creating,
  onSelect,
  onCreate,
}: TodoSidebarProps) {
  const [name, setName] = useState("");

  function submitList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate(trimmed);
    setName("");
  }

  return (
    <aside
      aria-label="Your lists"
      className="h-fit w-full rounded-2xl border border-border bg-surface p-4 shadow-xl shadow-slate-950/10 sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-lg font-bold text-foreground sm:text-xl">
          <ListPlus aria-hidden="true" className="text-accent" size={21} />
          My lists
        </h1>
        <span className="rounded-full bg-background px-2.5 py-1 text-xs font-semibold text-muted">
          {lists.length}
        </span>
      </div>
      <form
        className="mb-4 flex items-center gap-2 rounded-xl border border-border bg-background p-1.5 transition focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/10"
        onSubmit={submitList}
      >
        <label className="sr-only" htmlFor="new-list">
          New list name
        </label>
        <input
          className="h-10 min-w-0 flex-1 rounded-lg bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted"
          id="new-list"
          maxLength={80}
          onChange={(event) => setName(event.target.value)}
          placeholder="Create a list..."
          required
          value={name}
        />
        <button
          aria-label="Create list"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-white transition hover:brightness-105 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-50"
          disabled={creating}
          type="submit"
        >
          <Plus aria-hidden="true" size={20} />
        </button>
      </form>

      {loading ? (
        <p className="px-1 py-2 text-sm text-muted">Loading your lists...</p>
      ) : error ? (
        <p className="px-1 py-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : lists.length === 0 ? (
        <p className="px-1 py-2 text-sm leading-5 text-muted">
          Your lists will show up here. Create one to get started.
        </p>
      ) : (
        <nav aria-label="Lists">
          <ul className="grid gap-1.5">
            {lists.map((list) => (
              <li key={list.id}>
                <button
                  aria-current={activeListId === list.id ? "page" : undefined}
                  className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
                    activeListId === list.id
                      ? "bg-accent/10 font-bold text-accent"
                      : "text-foreground hover:bg-background"
                  }`}
                  onClick={() => onSelect(list.id)}
                  type="button"
                >
                  <div className="flex items-center gap-2">
                    {/* <div className="flex-1 min-w-0 overflow-hidden"> */}
                      <span className="block truncate md:whitespace-normal md:max-w-none max-w-[20ch]">
                        {list.name}
                      </span>
                    {/* </div> */}
                    <span className="text-[12px] px-2.5 py-1 bg-gray-200 rounded-full">
                      {list.openCount}
                    </span>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
                    {/* {activeListId === list.id && (
                      <Check
                        aria-hidden="true"
                        className="text-accent"
                        size={16}
                      />
                    )} */}
                    {!list.isOwner && <span>Shared</span>}
                    {/* <span>{list.openCount}</span> */}
                    <ChevronRight color="" className="text-gray-400" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </aside>
  );
}
