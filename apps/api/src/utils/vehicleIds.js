// apps/api/src/utils/vehicleIds.js
import { prisma } from "../lib/prisma.js";

/* ---------- constants ---------- */
const BUS_KEY = {
  AIRCON: "BUS_AIRCON",
  NON_AIRCON: "BUS_NON_AIRCON",
};
const PLATE_KEY = {
  AIRCON: "PLATE_AIRCON",
  NON_AIRCON: "PLATE_NON_AIRCON",
};

/* ---------- helpers ---------- */
function formatBus(n) {
  // BUS-01, BUS-22, BUS-105
  return `BUS-${String(n).padStart(2, "0")}`;
}

function randomLetters() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let result = "";
  for (let i = 0; i < 3; i++) result += letters[Math.floor(Math.random() * letters.length)];
  return result;
}
function randomDigits() {
  let result = "";
  for (let i = 0; i < 4; i++) result += Math.floor(Math.random() * 10);
  return result;
}
// realistic plate: ABC-1234
function formatPlate() {
  return `${randomLetters()}-${randomDigits()}`;
}

/* ---------- generate (authoritative) ---------- */
export async function generateBusAndPlate(vehicleType) {
  return prisma.$transaction(async (tx) => {
    // upsert counters
    await tx.counter.upsert({
      where: { key: BUS_KEY[vehicleType] },
      create: { key: BUS_KEY[vehicleType], value: 0 },
      update: {},
    });
    // increment bus counter
    const busInc = await tx.counter.update({
      where: { key: BUS_KEY[vehicleType] },
      data: { value: { increment: 1 } },
    });

    // generate unique plate
    let plateNumber = formatPlate();
    while (await tx.driver.findUnique({ where: { plateNumber } })) {
      plateNumber = formatPlate();
    }

    return {
      busNumber: formatBus(busInc.value),
      plateNumber,
    };
  });
}

/* ---------- preview (for UI) ---------- */
export async function previewBusAndPlate(vehicleType) {
  const bus = await prisma.counter.findUnique({
    where: { key: BUS_KEY[vehicleType] },
    select: { value: true },
  });
  const nextBus = (bus?.value ?? 0) + 1;

  return {
    busNumber: formatBus(nextBus),
    plateNumber: formatPlate(), // preview only
  };
}
