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
    "position" INTEGER NOT NULL,
    "startAt" DATETIME NOT NULL,
    "durationDays" INTEGER NOT NULL DEFAULT 1,
    "trackId" TEXT NOT NULL,
    CONSTRAINT "Project_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Project" ("author", "description", "durationDays", "externalId", "id", "level", "objectives", "position", "repoDir", "repoName", "requirements", "resources", "slug", "startAt", "title", "trackId", "weight") SELECT "author", "description", "durationDays", "externalId", "id", "level", "objectives", "position", "repoDir", "repoName", "requirements", "resources", "slug", "startAt", "title", "trackId", "weight" FROM "Project";
DROP TABLE "Project";
ALTER TABLE "new_Project" RENAME TO "Project";
CREATE UNIQUE INDEX "Project_externalId_key" ON "Project"("externalId");
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
