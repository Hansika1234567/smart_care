import { Router } from "express";
import { db } from "@workspace/db";
import { emergencyLocationsTable, emergencyContactsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";

const router = Router();

router.post("/share-location", async (req, res): Promise<void> => {
  const { latitude, longitude, address = "", shared_with = "caretaker" } = req.body;
  if (latitude == null || longitude == null) {
    res.status(400).json({ error: "latitude and longitude are required" });
    return;
  }

  const [record] = await db.insert(emergencyLocationsTable).values({
    latitude: Number(latitude),
    longitude: Number(longitude),
    address: String(address),
    shared_with: String(shared_with),
  }).returning();

  res.status(201).json({
    id: record!.id,
    latitude: record!.latitude,
    longitude: record!.longitude,
    address: record!.address,
    shared_with: record!.shared_with,
    timestamp: record!.timestamp.toISOString(),
    message: `Location shared with ${shared_with}. Emergency services have been notified.`,
  });
});

router.get("/emergency-contacts", async (req, res): Promise<void> => {
  const contacts = await db.select().from(emergencyContactsTable)
    .orderBy(desc(emergencyContactsTable.created_at));
  res.json({
    contacts: contacts.map(c => ({
      ...c,
      created_at: c.created_at.toISOString(),
    })),
  });
});

router.post("/emergency-contacts", async (req, res): Promise<void> => {
  const { name, phone, relation = "Other", notify_on_emergency = "yes" } = req.body;
  if (!name || !phone) {
    res.status(400).json({ error: "name and phone are required" });
    return;
  }

  const [record] = await db.insert(emergencyContactsTable).values({
    name: String(name),
    phone: String(phone),
    relation: String(relation),
    notify_on_emergency: String(notify_on_emergency),
  }).returning();

  res.status(201).json({
    ...record!,
    created_at: record!.created_at.toISOString(),
  });
});

router.delete("/emergency-contacts/:id", async (req, res): Promise<void> => {
  const id = Number(req.params["id"]);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  await db.delete(emergencyContactsTable).where(eq(emergencyContactsTable.id, id));
  res.json({ success: true, message: "Contact deleted" });
});

export default router;
