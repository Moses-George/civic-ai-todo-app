import { describe, expect, it } from "vitest";
import {
  getLocalDateKey,
  isOverdue,
  reorderItemIds,
  reorderVisibleItemIds,
} from "./todo-domain";

describe("todo date helpers", () => {
  it("marks open tasks overdue only after their due date", () => {
    const today = new Date(2026, 11, 22, 12);

    expect(isOverdue("2026-12-21T00:00:00.000Z", false, today)).toBe(true);
    expect(isOverdue("2026-12-22T00:00:00.000Z", false, today)).toBe(false);
    expect(isOverdue("2026-12-21T00:00:00.000Z", true, today)).toBe(false);
    expect(isOverdue(null, false, today)).toBe(false);
  });

  it("keeps local calendar dates stable", () => {
    expect(getLocalDateKey(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});

describe("todo ordering", () => {
  it("moves a task to its requested position", () => {
    expect(reorderItemIds(["a", "b", "c"], "c", "a")).toEqual([
      "c",
      "a",
      "b",
    ]);
  });

  it("reorders filtered tasks while keeping hidden tasks in place", () => {
    expect(
      reorderVisibleItemIds(
        ["open-a", "done", "open-b"],
        ["open-a", "open-b"],
        "open-b",
        "open-a",
      ),
    ).toEqual(["open-b", "done", "open-a"]);
  });
});
