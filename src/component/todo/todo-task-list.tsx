"use client";

import { useMemo, useState } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { TodoFilters, type TodoFilter } from "@/component/todo/todo-filters";
import { TodoItemRow } from "@/component/todo/todo-item-row";
import { reorderVisibleItemIds } from "@/lib/todo-domain";
import type { TodoItem } from "@/lib/todo-api";
import type { TodoMutations } from "@/component/todo/use-todo-data";

type TodoTaskListProps = {
  listId: string;
  items: TodoItem[];
  loading: boolean;
  error?: string;
  mutations: TodoMutations;
};

export function TodoTaskList({
  listId,
  items,
  loading,
  error,
  mutations,
}: TodoTaskListProps) {
  const [filter, setFilter] = useState<TodoFilter>("all");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const visibleItems = useMemo(
    () =>
      items.filter((item) =>
        filter === "open"
          ? !item.isDone
          : filter === "done"
            ? item.isDone
            : true,
      ),
    [filter, items],
  );

  function reorder(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const reorderedIds = reorderVisibleItemIds(
      items.map((item) => item.id),
      visibleItems.map((item) => item.id),
      String(active.id),
      String(over.id),
    );
    if (reorderedIds.length !== items.length) return;
    mutations.reorderItems.mutate({ listId, itemIds: reorderedIds });
  }

  const openCount = items.filter((item) => !item.isDone).length;

  return (
    <section
      aria-label="Tasks"
      className="overflow-hidden rounded-md bg-surface shadow-xl shadow-slate-950/10"
    >
      {loading ? (
        <p className="px-5 py-8 text-center text-muted">Loading tasks...</p>
      ) : error ? (
        <p className="px-5 py-8 text-center text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : visibleItems.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted">
          {items.length === 0
            ? "Nothing here yet. Add your first task above."
            : "No tasks match this filter."}
        </p>
      ) : (
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={reorder}
          sensors={sensors}
        >
          <SortableContext
            items={visibleItems.map((item) => item.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul
              aria-label="Tasks. Use the reorder buttons and arrow keys to change task order."
              className="m-0 list-none p-0"
            >
              {visibleItems.map((item) => (
                <TodoItemRow
                  item={item}
                  key={item.id}
                  onDelete={() =>
                    mutations.deleteItem.mutate({ listId, itemId: item.id })
                  }
                  onEdit={(text, dueAt) =>
                    mutations.updateItem.mutate({
                      listId,
                      itemId: item.id,
                      update: { text, dueAt },
                    })
                  }
                  onToggle={() =>
                    mutations.updateItem.mutate({
                      listId,
                      itemId: item.id,
                      update: { isDone: !item.isDone },
                    })
                  }
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      <TodoFilters
        clearing={mutations.clearCompleted.isPending}
        filter={filter}
        hasCompleted={items.some((item) => item.isDone)}
        onChange={setFilter}
        onClearCompleted={() => mutations.clearCompleted.mutate(listId)}
        openCount={openCount}
      />
    </section>
  );
}
