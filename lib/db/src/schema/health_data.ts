import { pgTable, serial, real, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const healthDataTable = pgTable("health_data", {
  id: serial("id").primaryKey(),
  heart_rate: real("heart_rate").notNull(),
  systolic_bp: real("systolic_bp").notNull(),
  diastolic_bp: real("diastolic_bp").notNull(),
  spo2: real("spo2").notNull(),
  glucose: real("glucose").notNull(),
  temperature: real("temperature").notNull(),
  status: text("status").notNull().default("Normal"),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertHealthDataSchema = createInsertSchema(healthDataTable).omit({
  id: true,
  created_at: true,
  status: true,
});

export type InsertHealthData = z.infer<typeof insertHealthDataSchema>;
export type HealthData = typeof healthDataTable.$inferSelect;

export const alertsTable = pgTable("alerts", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  message: text("message").notNull(),
  severity: text("severity").notNull().default("low"),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
});

export type Alert = typeof alertsTable.$inferSelect;

export const medicationsTable = pgTable("medications", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  dose: text("dose").notNull(),
  time: text("time").notNull(),
  status: text("status").notNull().default("upcoming"),
  date: text("date").notNull(),
});

export type Medication = typeof medicationsTable.$inferSelect;

export const doctorVisitsTable = pgTable("doctor_visits", {
  id: serial("id").primaryKey(),
  doctor_name: text("doctor_name").notNull(),
  specialty: text("specialty").notNull(),
  date: text("date").notNull(),
  notes: text("notes").notNull().default(""),
  prescription: text("prescription").notNull().default(""),
});

export type DoctorVisit = typeof doctorVisitsTable.$inferSelect;
