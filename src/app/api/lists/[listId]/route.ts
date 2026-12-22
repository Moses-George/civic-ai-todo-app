import prisma from "@/lib/prisma";
import {
  findOwnedList,
  getAuthenticatedUser,
  invalidRequestResponse,
  parseJsonObject,
  unauthorizedResponse,
  validatedText,
} from "@/lib/api-auth";

type RouteContext = { params: Promise<{ listId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId } = await context.params;
  const body = await parseJsonObject(request);
  if (!body) {
    return invalidRequestResponse("Enter a list name.");
  }

  const name = validatedText(body.name);
  if (!name || name.length > 80) {
    return invalidRequestResponse("List names must be between 1 and 80 characters.");
  }

  const result = await prisma.todoList.updateMany({
    where: { id: listId, userId: user.id },
    data: { name },
  });

  if (result.count === 0) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  return Response.json({ id: listId, name });
}

export async function DELETE(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId } = await context.params;
  const list = await findOwnedList(listId, user.id);
  if (!list) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  await prisma.todoList.deleteMany({
    where: { id: listId, userId: user.id },
  });

  return new Response(null, { status: 204 });
}
