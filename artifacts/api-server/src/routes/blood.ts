import { Router } from "express";
import { db } from "@workspace/db";
import { bloodRequestsTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

const STATIC_DONORS = [
  { id: 1, name: "Rahul Sharma", blood_group: "O+", location: "Hyderabad, Banjara Hills", distance_km: 1.2, phone: "+91 98765 43210", last_donated: "2025-12-15", available: true },
  { id: 2, name: "Priya Reddy", blood_group: "A+", location: "Hyderabad, Madhapur", distance_km: 2.5, phone: "+91 87654 32109", last_donated: "2026-01-20", available: true },
  { id: 3, name: "Mohammed Ali", blood_group: "B+", location: "Hyderabad, Jubilee Hills", distance_km: 3.1, phone: "+91 76543 21098", last_donated: "2025-11-10", available: true },
  { id: 4, name: "Ananya Gupta", blood_group: "AB+", location: "Hyderabad, Gachibowli", distance_km: 4.7, phone: "+91 65432 10987", last_donated: "2026-02-05", available: true },
  { id: 5, name: "Suresh Babu", blood_group: "O-", location: "Hyderabad, Secunderabad", distance_km: 5.3, phone: "+91 54321 09876", last_donated: "2025-09-30", available: false },
  { id: 6, name: "Lakshmi Devi", blood_group: "A-", location: "Hyderabad, Ameerpet", distance_km: 2.8, phone: "+91 43210 98765", last_donated: "2026-03-12", available: true },
  { id: 7, name: "Vikram Singh", blood_group: "B-", location: "Hyderabad, Kukatpally", distance_km: 6.2, phone: "+91 32109 87654", last_donated: "2025-10-20", available: true },
  { id: 8, name: "Deepa Nair", blood_group: "AB-", location: "Hyderabad, Kondapur", distance_km: 3.9, phone: "+91 21098 76543", last_donated: "2026-01-08", available: true },
  { id: 9, name: "Arun Kumar", blood_group: "O+", location: "Hyderabad, Uppal", distance_km: 7.1, phone: "+91 10987 65432", last_donated: "2025-12-28", available: true },
  { id: 10, name: "Sneha Patel", blood_group: "A+", location: "Hyderabad, LB Nagar", distance_km: 8.5, phone: "+91 09876 54321", last_donated: "2026-02-14", available: false },
];

router.post("/blood-request", async (req, res): Promise<void> => {
  const { blood_group, patient_name, hospital, location, contact, urgency = "normal" } = req.body;
  if (!blood_group || !patient_name || !hospital || !location || !contact) {
    res.status(400).json({ error: "All fields (blood_group, patient_name, hospital, location, contact) are required" });
    return;
  }

  const [record] = await db.insert(bloodRequestsTable).values({
    blood_group: String(blood_group),
    patient_name: String(patient_name),
    hospital: String(hospital),
    location: String(location),
    contact: String(contact),
    urgency: String(urgency),
    status: "open",
  }).returning();

  res.status(201).json({
    ...record!,
    created_at: record!.created_at.toISOString(),
  });
});

router.get("/blood-request", async (req, res): Promise<void> => {
  const requests = await db.select().from(bloodRequestsTable)
    .orderBy(desc(bloodRequestsTable.created_at))
    .limit(50);
  res.json({
    requests: requests.map(r => ({ ...r, created_at: r.created_at.toISOString() })),
    total: requests.length,
  });
});

router.get("/donors", async (req, res): Promise<void> => {
  const bloodGroup = req.query["blood_group"] as string | undefined;
  const donors = bloodGroup
    ? STATIC_DONORS.filter(d => d.blood_group.toLowerCase() === bloodGroup.toLowerCase())
    : STATIC_DONORS;
  res.json({ donors, total: donors.length });
});

export default router;
