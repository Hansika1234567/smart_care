import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const emergencyLocationsTable = pgTable("emergency_locations", {
  id: serial("id").primaryKey(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  address: text("address").notNull().default(""),
  shared_with: text("shared_with").notNull().default("caretaker"),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEmergencyLocationSchema = createInsertSchema(emergencyLocationsTable).omit({
  id: true,
  timestamp: true,
});

export type InsertEmergencyLocation = z.infer<typeof insertEmergencyLocationSchema>;
export type EmergencyLocation = typeof emergencyLocationsTable.$inferSelect;

export const bloodRequestsTable = pgTable("blood_requests", {
  id: serial("id").primaryKey(),
  blood_group: text("blood_group").notNull(),
  patient_name: text("patient_name").notNull(),
  hospital: text("hospital").notNull(),
  location: text("location").notNull(),
  contact: text("contact").notNull(),
  urgency: text("urgency").notNull().default("normal"),
  status: text("status").notNull().default("open"),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BloodRequest = typeof bloodRequestsTable.$inferSelect;

export const emergencyContactsTable = pgTable("emergency_contacts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  relation: text("relation").notNull().default("Other"),
  notify_on_emergency: text("notify_on_emergency").notNull().default("yes"),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type EmergencyContact = typeof emergencyContactsTable.$inferSelect;
