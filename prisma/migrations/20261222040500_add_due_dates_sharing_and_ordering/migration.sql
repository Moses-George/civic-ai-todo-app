ALTER TABLE "todo_item"
ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "dueAt" TIMESTAMP(3);

DROP INDEX "todo_item_listId_idx";
CREATE INDEX "todo_item_listId_position_idx"
ON "todo_item"("listId", "position");

CREATE TABLE "todo_list_share" (
    "id" TEXT NOT NULL,
    "listId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "todo_list_share_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "todo_list_share_listId_userId_key"
ON "todo_list_share"("listId", "userId");
CREATE INDEX "todo_list_share_userId_idx"
ON "todo_list_share"("userId");

ALTER TABLE "todo_list_share"
ADD CONSTRAINT "todo_list_share_listId_fkey"
FOREIGN KEY ("listId") REFERENCES "todo_list"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "todo_list_share"
ADD CONSTRAINT "todo_list_share_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
