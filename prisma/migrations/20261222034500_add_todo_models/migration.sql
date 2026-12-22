CREATE TABLE "todo_list" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "todo_list_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "todo_item" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isDone" BOOLEAN NOT NULL DEFAULT false,
    "listId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "todo_item_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "todo_list_userId_idx" ON "todo_list"("userId");
CREATE INDEX "todo_item_listId_idx" ON "todo_item"("listId");

ALTER TABLE "todo_list"
ADD CONSTRAINT "todo_list_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "todo_item"
ADD CONSTRAINT "todo_item_listId_fkey"
FOREIGN KEY ("listId") REFERENCES "todo_list"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
