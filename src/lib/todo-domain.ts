export function getLocalDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isOverdue(
  dueAt: string | null,
  isDone: boolean,
  today = new Date(),
) {
  return Boolean(dueAt && !isDone && dueAt.slice(0, 10) < getLocalDateKey(today));
}

export function formatDueDate(dueAt: string) {
  return new Date(dueAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function reorderItemIds(
  itemIds: string[],
  activeId: string,
  overId: string,
) {
  const from = itemIds.indexOf(activeId);
  const to = itemIds.indexOf(overId);
  if (from < 0 || to < 0 || from === to) {
    return itemIds;
  }

  const result = [...itemIds];
  const [moved] = result.splice(from, 1);
  result.splice(to, 0, moved);
  return result;
}

export function reorderVisibleItemIds(
  allItemIds: string[],
  visibleItemIds: string[],
  activeId: string,
  overId: string,
) {
  const from = visibleItemIds.indexOf(activeId);
  const to = visibleItemIds.indexOf(overId);
  if (from < 0 || to < 0 || from === to) {
    return allItemIds;
  }

  const reorderedVisible = [...visibleItemIds];
  const [moved] = reorderedVisible.splice(from, 1);
  reorderedVisible.splice(to, 0, moved);

  let visibleIndex = 0;
  return allItemIds.map((id) =>
    visibleItemIds.includes(id)
      ? (reorderedVisible[visibleIndex++] ?? id)
      : id,
  );
}
