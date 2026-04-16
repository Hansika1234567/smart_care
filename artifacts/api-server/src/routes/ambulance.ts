import { Router } from "express";

const router = Router();

const BASE_LAT = 17.385;
const BASE_LNG = 78.4867;

const drivers = [
  { name: "Rajesh Kumar", vehicle: "TS 09 EA 1234" },
  { name: "Mohammed Salim", vehicle: "TS 10 BZ 5678" },
  { name: "Suresh Babu", vehicle: "AP 16 CF 9012" },
];

router.get("/ambulance", async (req, res): Promise<void> => {
  const now = Date.now();
  const offset = (now % 10000) / 10000;
  const driver = drivers[Math.floor(now / 60000) % drivers.length]!;

  const lat = BASE_LAT + (Math.sin(offset * Math.PI * 2) * 0.02);
  const lng = BASE_LNG + (Math.cos(offset * Math.PI * 2) * 0.02);

  const distance = 1.5 + Math.abs(Math.sin(offset * Math.PI)) * 3;
  const eta = Math.ceil(distance * 2.5);

  res.json({
    lat: Math.round(lat * 10000) / 10000,
    lng: Math.round(lng * 10000) / 10000,
    distance_km: Math.round(distance * 10) / 10,
    eta_minutes: eta,
    driver_name: driver.name,
    vehicle_number: driver.vehicle,
    status: distance < 1 ? "Arriving" : distance < 2 ? "Very Close" : "En Route",
  });
});

export default router;
