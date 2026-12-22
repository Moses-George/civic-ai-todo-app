import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function getAuthenticatedUser(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user ?? null;
}

export function unauthorizedResponse() {
  return Response.json({ error: "Please sign in to continue." }, { status: 401 });
}

export function invalidRequestResponse(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

export async function parseJsonObject(
  request: Request,
): Promise<Record<string, unknown> | null> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return null;
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  return body as Record<string, unknown>;
}

export async function findOwnedList(listId: string, userId: string) {
  return prisma.todoList.findFirst({
    where: { id: listId, userId },
    select: { id: true },
  });
}

export async function findAccessibleList(listId: string, userId: string) {
  return prisma.todoList.findFirst({
    where: {
      id: listId,
      OR: [{ userId }, { shares: { some: { userId } } }],
    },
    select: { id: true, userId: true },
  });
}

export function validatedText(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const text = value.trim();
  return text.length > 0 && text.length <= 280 ? text : null;
}

export function parseDueAt(value: unknown): Date | null | undefined {
  if (value === null) {
    return null;
  }
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return undefined;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return undefined;
  }

  return date;
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}
