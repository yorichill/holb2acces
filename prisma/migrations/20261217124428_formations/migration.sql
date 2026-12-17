-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "externalId" INTEGER,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "level" TEXT NOT NULL DEFAULT 'Novice',
    "weight" INTEGER NOT NULL DEFAULT 1,
    "author" TEXT,
    "description" TEXT NOT NULL,
    "resources" TEXT NOT NULL DEFAULT '',
    "objectives" TEXT NOT NULL DEFAULT '',
    "requirements" TEXT NOT NULL DEFAULT '',
    "repoName" TEXT,
    "repoDir" TEXT,
    "curated" BOOLEAN NOT NULL DEFAULT false,
    "locked" BOOLEAN NOT NULL DEFAULT false,
    "module" TEXT NOT NULL DEFAULT '',
    "sourceUrl" TEXT,
    "position" INTEGER NOT NULL,
    "startAt" DATETIME NOT NULL,
    "durationDays" INTEGER NOT NULL DEFAULT 1,
    "trackId" TEXT NOT NULL,
    CONSTRAINT "Project_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Project" ("author", "curated", "description", "durationDays", "externalId", "id", "level", "locked", "objectives", "position", "repoDir", "repoName", "requirements", "resources", "slug", "startAt", "title", "trackId", "weight") SELECT "author", "curated", "description", "durationDays", "externalId", "id", "level", "locked", "objectives", "position", "repoDir", "repoName", "requirements", "resources", "slug", "startAt", "title", "trackId", "weight" FROM "Project";
DROP TABLE "Project";
ALTER TABLE "new_Project" RENAME TO "Project";
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");
CREATE TABLE "new_Track" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "offered" BOOLEAN NOT NULL DEFAULT false,
    "refDates" BOOLEAN NOT NULL DEFAULT true,
    "summary" TEXT NOT NULL DEFAULT ''
);
INSERT INTO "new_Track" ("id", "name", "offered", "position", "slug", "summary") SELECT "id", "name", "offered", "position", "slug", "summary" FROM "Track";
DROP TABLE "Track";
ALTER TABLE "new_Track" RENAME TO "Track";
CREATE UNIQUE INDEX "Track_slug_key" ON "Track"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
