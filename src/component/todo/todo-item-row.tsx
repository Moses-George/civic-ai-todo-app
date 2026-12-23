"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, Check, GripVertical, Pencil, Trash2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { formatDueDate, isOverdue } from "@/lib/todo-domain";
import type { TodoItem } from "@/lib/todo-api";

type TodoItemRowProps = {
  item: TodoItem;
  onToggle: () => void;
  onEdit: (text: string, dueAt: string | null) => void;
  onDelete: () => void;
};

export function TodoItemRow({
  item,
  onToggle,
  onEdit,
  onDelete,
}: TodoItemRowProps) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(item.text);
  const [dueAt, setDueAt] = useState(item.dueAt?.slice(0, 10) ?? "");
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });
  const overdue = isOverdue(item.dueAt, item.isDone);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onEdit(trimmed, dueAt || null);
    setEditing(false);
  }

  return (
    <li
      ref={setNodeRef}
      className={`group flex min-h-[70px] items-center gap-2.5 border-b border-border px-2.5 py-2.5 sm:gap-4 sm:px-5 ${
        isDragging ? "z-10 bg-accent/10 shadow-lg" : ""
      }`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      <button
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${item.text}. Use arrow keys to move.`}
        className="flex size-8 touch-none cursor-grab items-center justify-center rounded-lg text-muted hover:bg-background hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none active:cursor-grabbing"
        type="button"
      >
        <GripVertical aria-hidden="true" size={18} />
      </button>
      <button
        aria-label={item.isDone ? `Mark ${item.text} as open` : `Mark ${item.text} as done`}
        aria-pressed={item.isDone}
        className={`flex size-6 shrink-0 items-center justify-center rounded-full border transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:outline-none ${
          item.isDone
            ? "border-transparent bg-gradient-to-br from-cyan-300 to-fuchsia-500 text-sm text-white"
            : "border-border hover:border-accent"
        }`}
        onClick={onToggle}
        type="button"
      >
        {item.isDone && <Check aria-hidden="true" size={14} strokeWidth={3} />}
      </button>
      {editing ? (
        <form
          className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:flex-nowrap"
          onSubmit={submit}
        >
          <label className="sr-only" htmlFor={`edit-${item.id}`}>
            Edit task description
          </label>
          <input
            autoFocus
            className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
            id={`edit-${item.id}`}
            maxLength={280}
            onChange={(event) => setText(event.target.value)}
            required
            value={text}
          />
          <label className="sr-only" htmlFor={`due-${item.id}`}>
            Due date
          </label>
          <input
            className="min-h-10 rounded-lg border border-border bg-background px-2 text-xs text-foreground outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
            id={`due-${item.id}`}
            onChange={(event) => setDueAt(event.target.value)}
            type="date"
            value={dueAt}
          />
          <button
            className="rounded-lg bg-accent px-3 py-2 text-xs font-bold text-white focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            type="submit"
          >
            Save
          </button>
          <button
            className="rounded-lg px-2.5 py-2 text-xs text-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
            onClick={() => setEditing(false)}
            type="button"
          >
            Cancel
          </button>
        </form>
      ) : (
        <>
          <button
            className={`min-w-0 flex-1 rounded py-1 text-left text-[15px] leading-6 text-foreground hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
              item.isDone ? "text-muted line-through" : ""
            }`}
            onClick={() => {
              setText(item.text);
              setDueAt(item.dueAt?.slice(0, 10) ?? "");
              setEditing(true);
            }}
            type="button"
          >
            <span className="block break-words">{item.text}</span>
            {item.dueAt && (
              <span
                className={`mt-1 inline-flex items-center gap-1 text-xs no-underline ${
                  overdue ? "font-bold text-red-600 dark:text-red-400" : "text-muted"
                }`}
              >
                <CalendarDays aria-hidden="true" size={13} />
                {overdue ? "Overdue · " : "Due "}
                <time dateTime={item.dueAt}>
                  {formatDueDate(item.dueAt)}
                </time>
              </span>
            )}
          </button>
          <div className="flex shrink-0 items-center gap-1">
            <button
              aria-label={`Edit ${item.text}`}
              className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-background hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
              onClick={() => {
                setText(item.text);
                setDueAt(item.dueAt?.slice(0, 10) ?? "");
                setEditing(true);
              }}
              type="button"
            >
              <Pencil aria-hidden="true" size={17} />
            </button>
            <button
              aria-label={`Delete ${item.text}`}
              className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none dark:hover:bg-red-950/30"
              onClick={onDelete}
              type="button"
            >
              <Trash2 aria-hidden="true" size={17} />
            </button>
          </div>
        </>
      )}
    </li>
  );
}
