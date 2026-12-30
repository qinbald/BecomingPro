BEGIN;

CREATE TABLE "Note" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "topicId" TEXT,
    "title" TEXT NOT NULL,
    "bodyMarkdown" TEXT NOT NULL DEFAULT '',
    "kind" TEXT NOT NULL DEFAULT 'GENERAL',
    "tagText" TEXT,
    "pinned" BOOLEAN NOT NULL DEFAULT false,
    "version" INTEGER NOT NULL DEFAULT 1,
    "archivedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Note_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CHECK ("kind" IN ('GENERAL', 'PRACTICE')),
    CHECK ("pinned" IN (0, 1)),
    CHECK (typeof("version") = 'integer' AND "version" BETWEEN 1 AND 2147483647)
);

CREATE TABLE "Resource" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "topicId" TEXT,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "url" TEXT,
    "citation" TEXT,
    "notes" TEXT,
    "attribution" TEXT,
    "studyStatus" TEXT NOT NULL DEFAULT 'SAVED',
    "archivedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Resource_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CHECK ("type" IN ('DOC', 'VIDEO', 'ARTICLE', 'BOOK', 'RFC', 'TOOL', 'OTHER')),
    CHECK ("studyStatus" IN ('SAVED', 'READ')),
    CHECK (("url" IS NOT NULL AND length(trim("url")) > 0) OR ("citation" IS NOT NULL AND length(trim("citation")) > 0))
);

CREATE TABLE "Image" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "originalName" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "bytes" BLOB NOT NULL,
    "size" INTEGER NOT NULL,
    "sha256" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK ("mime" IN ('image/png', 'image/jpeg', 'image/webp')),
    CHECK (typeof("size") = 'integer' AND "size" > 0 AND "size" <= 5242880 AND length("bytes") = "size"),
    CHECK (length("sha256") = 64)
);

CREATE TABLE "Illustration" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "topicId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "caption" TEXT,
    "kind" TEXT NOT NULL,
    "imageId" TEXT,
    "diagramKey" TEXT,
    "externalUrl" TEXT,
    "source" TEXT,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Illustration_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Illustration_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "Image" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CHECK (typeof("sortOrder") = 'integer' AND "sortOrder" BETWEEN 0 AND 1000000),
    CHECK ("kind" IN ('BUILTIN', 'IMAGE', 'LINK')),
    CHECK (
        ("kind" = 'BUILTIN' AND "diagramKey" IN ('topology', 'osi', 'packet', 'arp', 'subnet', 'tcp', 'dns', 'dhcp', 'vlan') AND "imageId" IS NULL AND "externalUrl" IS NULL)
        OR ("kind" = 'IMAGE' AND "imageId" IS NOT NULL AND "diagramKey" IS NULL AND "externalUrl" IS NULL)
        OR ("kind" = 'LINK' AND "externalUrl" IS NOT NULL AND length(trim("externalUrl")) > 0 AND "imageId" IS NULL AND "diagramKey" IS NULL)
    )
);

CREATE INDEX "Note_topicId_idx" ON "Note"("topicId");
CREATE INDEX "Note_archivedAt_pinned_updatedAt_idx" ON "Note"("archivedAt", "pinned", "updatedAt");
CREATE INDEX "Resource_topicId_type_idx" ON "Resource"("topicId", "type");
CREATE INDEX "Resource_archivedAt_idx" ON "Resource"("archivedAt");
CREATE INDEX "Image_sha256_idx" ON "Image"("sha256");
CREATE INDEX "Illustration_topicId_sortOrder_id_idx" ON "Illustration"("topicId", "sortOrder", "id");
CREATE INDEX "Illustration_imageId_idx" ON "Illustration"("imageId");

COMMIT;
