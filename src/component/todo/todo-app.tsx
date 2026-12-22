"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import type { TodoList } from "@/lib/todo-api";
import { ShareManager } from "@/component/todo/share-manager";
import { TodoComposer } from "@/component/todo/todo-composer";
import { TodoHeader } from "@/component/todo/todo-header";
import { TodoListHeader } from "@/component/todo/todo-list-header";
import { TodoSidebar } from "@/component/todo/todo-sidebar";
import { TodoTaskList } from "@/component/todo/todo-task-list";
import { useTheme } from "@/component/todo/use-theme";
import { useTodoItems, useTodoLists, useTodoMutations } from "@/component/todo/use-todo-data";

type TodoAppProps = {
  user: {
    name: string;
    email: string;
  };
};

export function TodoApp({ user }: TodoAppProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [sharePanelOpen, setSharePanelOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [operationError, setOperationError] = useState("");
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const { theme, toggleTheme } = useTheme();
  const listsQuery = useTodoLists();
  const lists = useMemo(() => listsQuery.data ?? [], [listsQuery.data]);
  const requestedListId = searchParams.get("listId") ?? undefined;
  const itemsPage = searchParams.get("view") === "tasks";
  const activeList =
    lists.find((list) => list.id === requestedListId) ?? lists[0];
  const itemsQuery = useTodoItems(activeList?.id);
  const items = itemsQuery.data ?? [];
  const { mutations, errors: mutationErrors } = useTodoMutations();

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;

    if (deleteDialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!deleteDialogOpen && dialog.open) {
      dialog.close();
    }
  }, [deleteDialogOpen]);

  useEffect(() => {
    if (!listsQuery.isSuccess) return;
    const selectedList = lists.find((list) => list.id === requestedListId);
    if (selectedList || (!requestedListId && lists.length === 0)) return;

    const params = new URLSearchParams(searchParams.toString());
    if (lists[0]) {
      params.set("listId", lists[0].id);
    } else {
      params.delete("listId");
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [lists, listsQuery.isSuccess, pathname, requestedListId, router, searchParams]);

  useEffect(() => {
    function handleSessionExpired() {
      queryClient.clear();
      router.replace("/signin");
      router.refresh();
    }

    window.addEventListener("todo-session-expired", handleSessionExpired);
    return () =>
      window.removeEventListener("todo-session-expired", handleSessionExpired);
  }, [queryClient, router]);

  function selectList(listId: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("listId", listId);
    params.set("view", "tasks");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
    setSharePanelOpen(false);
    setOperationError("");
  }

  function openLists() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("view");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    setSharePanelOpen(false);
  }

  async function handleSignOut() {
    try {
      const result = await signOut();
      if (result.error) throw new Error(result.error.message);
      queryClient.clear();
      router.replace("/signin");
      router.refresh();
    } catch (error) {
      setOperationError(
        error instanceof Error ? error.message : "Unable to sign out.",
      );
    }
  }

  function createList(name: string) {
    setOperationError("");
    mutations.createList.mutate(name, {
      onSuccess: (list: TodoList) => selectList(list.id),
      onError: (error) => setOperationError(error.message),
    });
  }

  function renameList(name: string) {
    if (!activeList) return;
    setOperationError("");
    mutations.renameList.mutate(
      { id: activeList.id, name },
      { onError: (error) => setOperationError(error.message) },
    );
  }

  function confirmDeleteList() {
    if (!activeList) return;
    setOperationError("");
    mutations.deleteList.mutate(activeList.id, {
      onSuccess: () => {
        setSharePanelOpen(false);
        setDeleteDialogOpen(false);
        const params = new URLSearchParams(searchParams.toString());
        params.delete("listId");
        params.delete("view");
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, {
          scroll: false,
        });
      },
      onError: (error) => setOperationError(error.message),
    });
  }

  function addItem(text: string, dueAt: string | null) {
    if (!activeList) return;
    setOperationError("");
    mutations.createItem.mutate(
      { listId: activeList.id, text, dueAt },
      { onError: (error) => setOperationError(error.message) },
    );
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-background px-3.5 pb-9 pt-7 sm:px-6 sm:pt-12">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[220px] bg-[url('/bg-images/bg-mobile-light.jpg')] bg-cover bg-center dark:bg-[url('/bg-images/bg-mobile-dark.jpg')] sm:h-[300px] sm:bg-[url('/bg-images/bg-desktop-light.jpg')] sm:dark:bg-[url('/bg-images/bg-desktop-dark.jpg')]"
      />
      <div className="mx-auto max-w-[1000px]">
        <TodoHeader
          onSignOut={handleSignOut}
          onToggleTheme={toggleTheme}
          theme={theme}
          userName={user.name || user.email}
        />

        {itemsPage && activeList ? (
          <section
            aria-label={`${activeList.name} tasks`}
            className="mx-auto mt-8 w-full max-w-[720px] md:mt-10"
          >
            <button
              className="mb-3 inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-white transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              onClick={openLists}
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={18} />
              All lists
            </button>
            <TodoListHeader
              key={`list-header-${activeList.id}`}
              list={activeList}
              onDelete={() => setDeleteDialogOpen(true)}
              onManageShares={() => setSharePanelOpen((open) => !open)}
              onRename={renameList}
              saving={mutations.renameList.isPending}
            />
            {sharePanelOpen && activeList.isOwner && (
              <ShareManager
                listId={activeList.id}
                onClose={() => setSharePanelOpen(false)}
              />
            )}
            <TodoComposer
              onAdd={addItem}
              saving={mutations.createItem.isPending}
            />
            <TodoTaskList
              key={`task-list-${activeList.id}`}
              error={itemsQuery.isError ? itemsQuery.error.message : undefined}
              items={items}
              listId={activeList.id}
              loading={itemsQuery.isLoading}
              mutations={mutations}
            />
            {(operationError || mutationErrors[0]) && (
              <p
                aria-live="assertive"
                className="mt-3 rounded bg-surface px-3 py-2.5 text-sm text-red-600 shadow"
                role="alert"
              >
                {operationError || mutationErrors[0]}
              </p>
            )}
          </section>
        ) : (
          <div className="mx-auto mt-8 w-full max-w-[620px] md:mt-10">
            <TodoSidebar
              activeListId={activeList?.id}
              creating={mutations.createList.isPending}
              error={listsQuery.isError ? listsQuery.error.message : undefined}
              lists={lists}
              loading={listsQuery.isLoading}
              onCreate={createList}
              onSelect={selectList}
            />
            {(operationError || mutationErrors[0]) && (
              <p
                aria-live="assertive"
                className="mt-3 rounded bg-surface px-3 py-2.5 text-sm text-red-600 shadow"
                role="alert"
              >
                {operationError || mutationErrors[0]}
              </p>
            )}
          </div>
        )}
        {deleteDialogOpen && activeList && (
          <dialog
            aria-describedby="delete-list-description"
            aria-labelledby="delete-list-title"
            className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-slate-950/55"
            onCancel={(event) => {
              event.preventDefault();
              if (!mutations.deleteList.isPending) {
                setDeleteDialogOpen(false);
              }
            }}
            onClose={() => setDeleteDialogOpen(false)}
            ref={deleteDialogRef}
          >
            <div className="p-5 sm:p-6">
              <h2 className="text-lg font-bold" id="delete-list-title">
                Delete this list?
              </h2>
              <p
                className="mt-2 text-sm leading-6 text-muted"
                id="delete-list-description"
              >
                Delete &quot;{activeList.name}&quot; and all of its tasks? This cannot be
                undone.
              </p>
              {operationError && (
                <p className="mt-3 text-sm text-red-600" role="alert">
                  {operationError}
                </p>
              )}
              <div className="mt-6 flex justify-end gap-2">
                <button
                  autoFocus
                  className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-background focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:opacity-50"
                  disabled={mutations.deleteList.isPending}
                  onClick={() => setDeleteDialogOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:opacity-50"
                  disabled={mutations.deleteList.isPending}
                  onClick={confirmDeleteList}
                  type="button"
                >
                  {mutations.deleteList.isPending ? "Deleting..." : "Delete list"}
                </button>
              </div>
            </div>
          </dialog>
        )}
        <p className="mt-8 text-center text-sm text-foreground/75">
          A little progress adds up.
        </p>
      </div>
    </main>
  );
}
