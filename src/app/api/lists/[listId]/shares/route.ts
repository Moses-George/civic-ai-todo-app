import prisma from "@/lib/prisma";
import {
  findOwnedList,
  getAuthenticatedUser,
  invalidRequestResponse,
  parseJsonObject,
  unauthorizedResponse,
} from "@/lib/api-auth";

type RouteContext = { params: Promise<{ listId: string }> };

export async function GET(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId } = await context.params;
  const list = await findOwnedList(listId, user.id);
  if (!list) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  const shares = await prisma.todoListShare.findMany({
    where: { listId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      user: { select: { name: true, email: true } },
    },
  });

  return Response.json(
    shares.map(({ id, user: sharedUser }) => ({
      id,
      name: sharedUser.name,
      email: sharedUser.email,
    })),
  );
}

export async function POST(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const { listId } = await context.params;
  const list = await findOwnedList(listId, user.id);
  if (!list) {
    return Response.json({ error: "List not found." }, { status: 404 });
  }

  const body = await parseJsonObject(request);
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return invalidRequestResponse("Enter a valid email address.");
  }

  const recipient = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    select: { id: true, name: true, email: true },
  });
  if (!recipient) {
    return Response.json(
      { error: "No CivicAi Todo account uses that email address." },
      { status: 404 },
    );
  }
  if (recipient.id === user.id) {
    return invalidRequestResponse("You already own this list.");
  }

  const share = await prisma.todoListShare.upsert({
    where: { listId_userId: { listId, userId: recipient.id } },
    create: { listId, userId: recipient.id },
    update: {},
    select: { id: true },
  });

  return Response.json(
    { id: share.id, name: recipient.name, email: recipient.email },
    { status: 201 },
  );
}
