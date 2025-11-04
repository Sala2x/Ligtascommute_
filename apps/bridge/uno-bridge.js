// uno-bridge.js
import { SerialPort, ReadlineParser } from "serialport";
import axios from "axios";

/**
 * CONFIG:
 * SERIAL_PORT: Windows ex: "COM5", macOS ex: "/dev/tty.usbmodem1101"
 * API_URL: your API root, ex: "http://localhost:4000"
 * API_PATH: your endpoint path, ex: "/reports/emergency"
 * (Optional) API_KEY: if you later add a simple header check on the server
 */
const SERIAL_PORT = process.env.SERIAL_PORT || "COM3";
const BAUD        = Number(process.env.SERIAL_BAUD || 115200);
const API_URL     = process.env.API_URL || "http://localhost:4000";
const API_PATH    = process.env.API_PATH || "/reports/emergency";
const API_KEY     = process.env.API_KEY || ""; // optional

// Fallbacks to inject if the Uno sends minimal JSON
const FALLBACK = {
  busNumber: "BUS-02",
  route: "Cebu - Oslob",
  driverId: 2,
  location: "On-board",
  message: "Emergency button pressed!",
  source: "Emergency Button",
};

const sp = new SerialPort({ path: SERIAL_PORT, baudRate: BAUD });
const parser = sp.pipe(new ReadlineParser({ delimiter: "\n" }));

sp.on("open", () => console.log(`[UNO] Serial opened on ${SERIAL_PORT}`));
sp.on("error", (e) => console.error("[UNO] Serial error:", e));

function buildPayload(jsonLine) {
  let payload = {};
  try {
    payload = JSON.parse(jsonLine);
  } catch (e) {
    console.warn("[Bridge] Non-JSON line ignored:", jsonLine);
    return null;
  }

  // Merge with fallback values for any missing fields
  return {
    busNumber: payload.busNumber ?? FALLBACK.busNumber,
    route:     payload.route     ?? FALLBACK.route,
    driverId:  payload.driverId  ?? FALLBACK.driverId,
    location:  payload.location  ?? FALLBACK.location,
    message:   payload.message   ?? FALLBACK.message,
    source:    payload.source    ?? FALLBACK.source, // keep "Emergency Button"
  };
}

parser.on("data", async (line) => {
  const dataLine = line.trim();
  if (!dataLine) return;

  // Skip early hello
  if (dataLine.includes("uno-ready")) {
    console.log("[UNO] Ready.");
    return;
  }

  console.log("[UNO] <-", dataLine);
  const payload = buildPayload(dataLine);
  if (!payload) return;

  try {
    const url = `${API_URL}${API_PATH}`;
    const headers = { "Content-Type": "application/json" };
    if (API_KEY) headers["x-api-key"] = API_KEY; // optional simple protection

    const { data } = await axios.post(url, payload, { headers });
    console.log("[API] ->", data);
  } catch (err) {
    const msg = err?.response?.data || err.message;
    console.error("[Bridge] POST failed:", msg);
  }
});
