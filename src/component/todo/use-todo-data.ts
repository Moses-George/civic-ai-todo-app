"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { todoApi, type TodoItem } from "@/lib/todo-api";

const LISTS_KEY = ["lists"] as const;
const itemsKey = (listId: string) => ["items", listId] as const;

export function useTodoLists() {
  return useQuery({
    queryKey: LISTS_KEY,
    queryFn: todoApi.getLists,
  });
}

export function useTodoItems(listId: string | undefined) {
  return useQuery({
    queryKey: ["items", listId],
    queryFn: () => todoApi.getItems(listId!),
    enabled: Boolean(listId),
  });
}

export function useTodoMutations() {
  const queryClient = useQueryClient();
  const refreshList = async (listId?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: LISTS_KEY }),
      ...(listId
        ? [queryClient.invalidateQueries({ queryKey: itemsKey(listId) })]
        : []),
    ]);
  };
  const createList = useMutation({
    mutationFn: todoApi.createList,
    onSuccess: () => refreshList(),
  });
  const renameList = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      todoApi.renameList(id, name),
    onSuccess: () => refreshList(),
  });
  const deleteList = useMutation({
    mutationFn: todoApi.deleteList,
    onSuccess: () => refreshList(),
  });
  const createItem = useMutation({
    mutationFn: ({
      listId,
      text,
      dueAt,
    }: {
      listId: string;
      text: string;
      dueAt: string | null;
    }) => todoApi.createItem(listId, text, dueAt),
    onSuccess: (_item, input) => refreshList(input.listId),
  });
  const updateItem = useMutation({
    mutationFn: ({
      listId,
      itemId,
      update,
    }: {
      listId: string;
      itemId: string;
      update: { text?: string; isDone?: boolean; dueAt?: string | null };
    }) => todoApi.updateItem(listId, itemId, update),
    onSuccess: (_item, input) => refreshList(input.listId),
  });
  const deleteItem = useMutation({
    mutationFn: ({ listId, itemId }: { listId: string; itemId: string }) =>
      todoApi.deleteItem(listId, itemId),
    onSuccess: (_item, input) => refreshList(input.listId),
  });
  const clearCompleted = useMutation({
    mutationFn: todoApi.clearCompleted,
    onSuccess: (_result, listId) => refreshList(listId),
  });
  const reorderItems = useMutation({
    mutationFn: ({
      listId,
      itemIds,
    }: {
      listId: string;
      itemIds: string[];
    }) => todoApi.reorderItems(listId, itemIds),
    onMutate: async ({ listId, itemIds }) => {
      const key = itemsKey(listId);
      await queryClient.cancelQueries({ queryKey: key });
      const previousItems = queryClient.getQueryData<TodoItem[]>(key);
      if (previousItems) {
        const byId = new Map(previousItems.map((item) => [item.id, item]));
        queryClient.setQueryData(
          key,
          itemIds.flatMap((id, position) => {
            const item = byId.get(id);
            return item ? [{ ...item, position }] : [];
          }),
        );
      }
      return { listId, previousItems };
    },
    onError: (_error, _input, context) => {
      if (context?.previousItems) {
        queryClient.setQueryData(
          itemsKey(context.listId),
          context.previousItems,
        );
      }
    },
    onSettled: (_result, _error, input) => refreshList(input.listId),
  });

  const mutations = {
    createList,
    renameList,
    deleteList,
    createItem,
    updateItem,
    deleteItem,
    clearCompleted,
    reorderItems,
  };

  const errors = Object.values(mutations)
    .map((mutation) => mutation.error?.message)
    .filter((message): message is string => Boolean(message));

  return { mutations, errors };
}

export type TodoMutations = ReturnType<typeof useTodoMutations>["mutations"];
