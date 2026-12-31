-- CreateTable
CREATE TABLE "custom_tag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    CONSTRAINT "custom_tag_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "custom_item_tag" (
    "itemId" INTEGER NOT NULL,
    "tagId" TEXT NOT NULL,

    PRIMARY KEY ("itemId", "tagId"),
    CONSTRAINT "custom_item_tag_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "items" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "custom_item_tag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "custom_tag" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "custom_tag_id_key" ON "custom_tag"("id");

-- CreateIndex
CREATE UNIQUE INDEX "custom_tag_ownerId_normalizedName_key" ON "custom_tag"("ownerId", "normalizedName");

-- CreateIndex
CREATE INDEX "custom_item_tag_tagId_idx" ON "custom_item_tag"("tagId");
