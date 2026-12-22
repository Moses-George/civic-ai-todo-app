import {
  findOwnedList,
  getAuthenticatedUser,
  unauthorizedResponse,
} from "@/lib/api-auth";
import prisma from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ listId: string; shareId: string }>;
};

export async function DELETE(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId, shareId } = await context.params;
  const list = await findOwnedList(listId, user.id);
  if (!list) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  const result = await prisma.todoListShare.deleteMany({
    where: { id: shareId, listId },
  });
  if (result.count === 0) {
    return Response.json({ error: "Share not found." }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
