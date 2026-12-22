export type TodoList = {
  id: string;
  name: string;
  openCount: number;
  isOwner: boolean;
  ownerName: string;
};

export type TodoItem = {
  id: string;
  text: string;
  isDone: boolean;
  position: number;
  dueAt: string | null;
};

export type ListShare = {
  id: string;
  name: string;
  email: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (response.status === 401 && typeof window !== "undefined") {
    window.dispatchEvent(new Event("todo-session-expired"));
  }

  if (!response.ok) {
    const result = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(result?.error ?? "Something went wrong. Please try again.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const todoApi = {
  getLists: () => request<TodoList[]>("/api/lists"),
  createList: (name: string) =>
    request<TodoList>("/api/lists", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  renameList: (listId: string, name: string) =>
    request<TodoList>(`/api/lists/${encodeURIComponent(listId)}`, {
      method: "PATCH",
      body: JSON.stringify({ name }),
    }),
  deleteList: (listId: string) =>
    request<void>(`/api/lists/${encodeURIComponent(listId)}`, {
      method: "DELETE",
    }),
  getItems: (listId: string) =>
    request<TodoItem[]>(
      `/api/lists/${encodeURIComponent(listId)}/items`,
    ),
  createItem: (listId: string, text: string, dueAt: string | null) =>
    request<TodoItem>(`/api/lists/${encodeURIComponent(listId)}/items`, {
      method: "POST",
      body: JSON.stringify({ text, dueAt }),
    }),
  updateItem: (
    listId: string,
    itemId: string,
    update: { text?: string; isDone?: boolean; dueAt?: string | null },
  ) =>
    request<TodoItem>(
      `/api/lists/${encodeURIComponent(listId)}/items/${encodeURIComponent(itemId)}`,
      { method: "PATCH", body: JSON.stringify(update) },
    ),
  deleteItem: (listId: string, itemId: string) =>
    request<void>(
      `/api/lists/${encodeURIComponent(listId)}/items/${encodeURIComponent(itemId)}`,
      { method: "DELETE" },
    ),
  clearCompleted: (listId: string) =>
    request<{ deletedCount: number }>(
      `/api/lists/${encodeURIComponent(listId)}/items?completed=true`,
      { method: "DELETE" },
    ),
  reorderItems: (listId: string, itemIds: string[]) =>
    request<{ success: boolean }>(
      `/api/lists/${encodeURIComponent(listId)}/items`,
      { method: "PATCH", body: JSON.stringify({ itemIds }) },
    ),
  getShares: (listId: string) =>
    request<ListShare[]>(`/api/lists/${encodeURIComponent(listId)}/shares`),
  addShare: (listId: string, email: string) =>
    request<ListShare>(`/api/lists/${encodeURIComponent(listId)}/shares`, {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  removeShare: (listId: string, shareId: string) =>
    request<void>(
      `/api/lists/${encodeURIComponent(listId)}/shares/${encodeURIComponent(shareId)}`,
      { method: "DELETE" },
    ),
};
