import prisma from "@/lib/prisma";
import {
  findAccessibleList,
  getAuthenticatedUser,
  isStringArray,
  invalidRequestResponse,
  parseDueAt,
  parseJsonObject,
  unauthorizedResponse,
  validatedText,
} from "@/lib/api-auth";

type RouteContext = { params: Promise<{ listId: string }> };

export async function GET(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId } = await context.params;
  const list = await findAccessibleList(listId, user.id);
  if (!list) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  const items = await prisma.todoItem.findMany({
    where: { listId },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { id: true, text: true, isDone: true, position: true, dueAt: true },
  });

  return Response.json(items);
}

export async function POST(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId } = await context.params;
  const list = await findAccessibleList(listId, user.id);
  if (!list) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  const body = await parseJsonObject(request);
  if (!body) {
    return invalidRequestResponse("Enter a task.");
  }

  const text = validatedText(body.text);
  if (!text) {
    return invalidRequestResponse("Tasks must be between 1 and 280 characters.");
  }
  const dueAt = parseDueAt(body.dueAt ?? null);
  if (dueAt === undefined) {
    return invalidRequestResponse("Choose a valid due date.");
  }
  const position = await prisma.todoItem.aggregate({
    where: { listId },
    _max: { position: true },
  });

  const item = await prisma.todoItem.create({
    data: {
      text,
      listId,
      dueAt,
      position: (position._max.position ?? -1) + 1,
    },
    select: {
      id: true,
      text: true,
      isDone: true,
      position: true,
      dueAt: true,
    },
  });

  return Response.json(item, { status: 201 });
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId } = await context.params;
  const list = await findAccessibleList(listId, user.id);
  if (!list) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  const body = await parseJsonObject(request);
  if (!body || !isStringArray(body.itemIds)) {
    return invalidRequestResponse("Provide the ordered task IDs.");
  }
  if (new Set(body.itemIds).size !== body.itemIds.length) {
    return invalidRequestResponse("Task IDs must be unique.");
  }

  const existingItems = await prisma.todoItem.findMany({
    where: { listId },
    select: { id: true },
  });
  const existingIds = new Set(existingItems.map((item) => item.id));
  if (
    existingItems.length !== body.itemIds.length ||
    body.itemIds.some((itemId) => !existingIds.has(itemId))
  ) {
    return invalidRequestResponse("The ordered tasks do not match this list.");
  }

  await prisma.$transaction(
    body.itemIds.map((id, position) =>
      prisma.todoItem.updateMany({
        where: { id, listId },
        data: { position },
      }),
    ),
  );

  return Response.json({ success: true });
}

export async function DELETE(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId } = await context.params;
  const list = await findAccessibleList(listId, user.id);
  if (!list) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  if (new URL(request.url).searchParams.get("completed") !== "true") {
    return invalidRequestResponse("Only completed tasks can be cleared.");
  }

  const result = await prisma.todoItem.deleteMany({
    where: { listId, isDone: true },
  });

  return Response.json({ deletedCount: result.count });
}
