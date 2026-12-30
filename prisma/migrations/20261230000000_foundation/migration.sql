BEGIN;

CREATE TABLE "Module" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "summary" TEXT,
    "sortOrder" INTEGER NOT NULL,
    "archivedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CHECK (typeof("sortOrder") = 'integer' AND "sortOrder" BETWEEN 0 AND 1000000)
);

CREATE TABLE "Topic" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "bodyMarkdown" TEXT NOT NULL DEFAULT '',
    "contentState" TEXT NOT NULL DEFAULT 'OUTLINE',
    "status" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "prerequisiteText" TEXT,
    "sortOrder" INTEGER NOT NULL,
    "bookmarked" BOOLEAN NOT NULL DEFAULT false,
    "selfChecksJson" TEXT NOT NULL DEFAULT '[]',
    "version" INTEGER NOT NULL DEFAULT 1,
    "archivedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Topic_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CHECK (typeof("sortOrder") = 'integer' AND "sortOrder" BETWEEN 0 AND 1000000),
    CHECK (typeof("version") = 'integer' AND "version" BETWEEN 1 AND 2147483647),
    CHECK ("contentState" IN ('OUTLINE', 'READY')),
    CHECK ("status" IN ('NOT_STARTED', 'IN_PROGRESS', 'UNDERSTOOD', 'REVIEW')),
    CHECK ("bookmarked" IN (0, 1)),
    CHECK (CASE WHEN json_valid("selfChecksJson") THEN json_type("selfChecksJson") = 'array' ELSE 0 END)
);

CREATE TABLE "Outcome" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "topicId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "checked" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Outcome_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CHECK (typeof("sortOrder") = 'integer' AND "sortOrder" BETWEEN 0 AND 1000000),
    CHECK ("checked" IN (0, 1))
);

CREATE TABLE "Preference" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'local',
    "theme" TEXT NOT NULL DEFAULT 'dark',
    "timezone" TEXT NOT NULL,
    "lastOpenedTopicId" TEXT,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Preference_lastOpenedTopicId_fkey" FOREIGN KEY ("lastOpenedTopicId") REFERENCES "Topic" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CHECK ("id" = 'local'),
    CHECK ("theme" IN ('light', 'dark', 'system'))
);

CREATE TABLE "AppMeta" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'local',
    "seedVersion" INTEGER NOT NULL,
    "dataSchemaVersion" INTEGER NOT NULL,
    "workspaceEpoch" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL,
    CHECK ("id" = 'local'),
    CHECK (typeof("seedVersion") = 'integer' AND "seedVersion" >= 0),
    CHECK (typeof("dataSchemaVersion") = 'integer' AND "dataSchemaVersion" >= 1)
);

CREATE UNIQUE INDEX "Module_slug_key" ON "Module"("slug");
CREATE INDEX "Module_sortOrder_id_idx" ON "Module"("sortOrder", "id");
CREATE INDEX "Topic_moduleId_sortOrder_id_idx" ON "Topic"("moduleId", "sortOrder", "id");
CREATE INDEX "Topic_status_archivedAt_idx" ON "Topic"("status", "archivedAt");
CREATE UNIQUE INDEX "Topic_moduleId_slug_key" ON "Topic"("moduleId", "slug");
CREATE INDEX "Outcome_topicId_sortOrder_id_idx" ON "Outcome"("topicId", "sortOrder", "id");

COMMIT;
