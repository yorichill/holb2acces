-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Track" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "offered" BOOLEAN NOT NULL DEFAULT false,
    "summary" TEXT NOT NULL DEFAULT ''
);
INSERT INTO "new_Track" ("id", "name", "offered", "position", "slug", "summary") SELECT "id", "name", "offered", "position", "slug", "summary" FROM "Track";
DROP TABLE "Track";
ALTER TABLE "new_Track" RENAME TO "Track";
CREATE UNIQUE INDEX "Track_slug_key" ON "Track"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

