import type { Transaction } from "./types";

export function sortByDisplayOrder(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    const aOrder = a.sortOrder;
    const bOrder = b.sortOrder;

    if (aOrder !== undefined && bOrder !== undefined) return aOrder - bOrder;
    if (aOrder !== undefined) return -1;
    if (bOrder !== undefined) return 1;
    return b.date.localeCompare(a.date);
  });
}

export function reorderGroup(
  group: Transaction[],
  activeId: string,
  overId: string,
): Transaction[] {
  const oldIndex = group.findIndex((t) => t.id === activeId);
  const newIndex = group.findIndex((t) => t.id === overId);
  if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return group;

  const next = [...group];
  const [moved] = next.splice(oldIndex, 1);
  next.splice(newIndex, 0, moved);
  return next.map((t, index) => ({ ...t, sortOrder: index }));
}

export function nextSortOrder(group: Transaction[]): number {
  if (group.length === 0) return 0;
  return Math.max(...group.map((t) => t.sortOrder ?? 0)) + 1;
}
