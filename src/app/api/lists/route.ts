import prisma from "@/lib/prisma";
import {
  getAuthenticatedUser,
  invalidRequestResponse,
  parseJsonObject,
  unauthorizedResponse,
  validatedText,
} from "@/lib/api-auth";

export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const lists = await prisma.todoList.findMany({
    where: {
      OR: [{ userId: user.id }, { shares: { some: { userId: user.id } } }],
    },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      userId: true,
      user: { select: { name: true } },
      _count: {
        select: {
          items: { where: { isDone: false } },
        },
      },
    },
  });

  return Response.json(
    lists.map(({ _count, userId, user: owner, ...list }) => ({
      ...list,
      isOwner: userId === user.id,
      ownerName: owner.name,
      openCount: _count.items,
    })),
  );
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const body = await parseJsonObject(request);
  if (!body) {
    return invalidRequestResponse("Enter a list name.");
  }

  const name = validatedText(body.name);
  if (!name || name.length > 80) {
    return invalidRequestResponse("List names must be between 1 and 80 characters.");
  }

  const list = await prisma.todoList.create({
    data: { name, userId: user.id },
    select: { id: true, name: true },
  });

  return Response.json(
    { ...list, openCount: 0, isOwner: true, ownerName: user.name },
    { status: 201 },
  );
}
