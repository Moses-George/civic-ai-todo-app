import prisma from "@/lib/prisma";
import {
  findAccessibleList,
  getAuthenticatedUser,
  invalidRequestResponse,
  parseDueAt,
  parseJsonObject,
  unauthorizedResponse,
  validatedText,
} from "@/lib/api-auth";

type RouteContext = { params: Promise<{ listId: string; itemId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId, itemId } = await context.params;
  const list = await findAccessibleList(listId, user.id);
  if (!list) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  const body = await parseJsonObject(request);
  if (!body) {
    return invalidRequestResponse("Provide a task update.");
  }

  const data: { text?: string; isDone?: boolean; dueAt?: Date | null } = {};
  if ("text" in body) {
    const text = validatedText(body.text);
    if (!text) {
      return invalidRequestResponse("Tasks must be between 1 and 280 characters.");
    }
    data.text = text;
  }

  if ("isDone" in body) {
    if (typeof body.isDone !== "boolean") {
      return invalidRequestResponse("Task completion must be true or false.");
    }
    data.isDone = body.isDone;
  }

  if ("dueAt" in body) {
    const dueAt = parseDueAt(body.dueAt);
    if (dueAt === undefined) {
      return invalidRequestResponse("Choose a valid due date.");
    }
    data.dueAt = dueAt;
  }

  if (Object.keys(data).length === 0) {
    return invalidRequestResponse("Provide a task update.");
  }

  const result = await prisma.todoItem.updateMany({
    where: { id: itemId, listId },
    data,
  });

  if (result.count === 0) {
    return Response.json({ error: "Task not found." }, { status: 404 });
  }

  const item = await prisma.todoItem.findFirst({
    where: { id: itemId, listId },
    select: {
      id: true,
      text: true,
      isDone: true,
      position: true,
      dueAt: true,
    },
  });

  if (!item) {
    return Response.json({ error: "Task not found." }, { status: 404 });
  }

  return Response.json(item);
}

export async function DELETE(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId, itemId } = await context.params;
  const list = await findAccessibleList(listId, user.id);
  if (!list) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  const result = await prisma.todoItem.deleteMany({
    where: { id: itemId, listId },
  });
  if (result.count === 0) {
    return Response.json({ error: "Task not found." }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
