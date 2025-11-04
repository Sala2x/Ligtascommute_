-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Driver" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "route" TEXT,
    "driverLicense" TEXT,
    "vehicleType" TEXT NOT NULL DEFAULT 'NON_AIRCON',
    "busNumber" TEXT,
    "plateNumber" TEXT,
    CONSTRAINT "Driver_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Driver" ("driverLicense", "id", "route", "status", "userId") SELECT "driverLicense", "id", "route", "status", "userId" FROM "Driver";
DROP TABLE "Driver";
ALTER TABLE "new_Driver" RENAME TO "Driver";
CREATE UNIQUE INDEX "Driver_userId_key" ON "Driver"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
