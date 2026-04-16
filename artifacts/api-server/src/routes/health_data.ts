import { Router } from "express";
import { db } from "@workspace/db";
import {
  healthDataTable,
  alertsTable,
  medicationsTable,
  doctorVisitsTable,
} from "@workspace/db";
import { SubmitHealthDataBody, GetHealthDataQueryParams } from "@workspace/api-zod";
import { desc, gte, sql } from "drizzle-orm";

const router = Router();

function detectStatus(data: {
  heart_rate: number;
  systolic_bp: number;
  diastolic_bp: number;
  spo2: number;
  glucose: number;
  temperature: number;
}): "Normal" | "Risk" | "Critical" {
  const criticalFlags = [
    data.heart_rate < 40 || data.heart_rate > 150,
    data.systolic_bp > 180 || data.systolic_bp < 80,
    data.diastolic_bp > 120,
    data.spo2 < 90,
    data.glucose > 400 || data.glucose < 50,
    data.temperature > 40 || data.temperature < 35,
  ];
  const riskFlags = [
    data.heart_rate < 50 || data.heart_rate > 120,
    data.systolic_bp > 140 || data.systolic_bp < 90,
    data.diastolic_bp > 90,
    data.spo2 < 95,
    data.glucose > 200 || data.glucose < 70,
    data.temperature > 38.5 || data.temperature < 36,
  ];
  if (criticalFlags.some(Boolean)) return "Critical";
  if (riskFlags.some(Boolean)) return "Risk";
  return "Normal";
}

router.post("/health-data", async (req, res): Promise<void> => {
  const parseResult = SubmitHealthDataBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const data = parseResult.data;
  const status = detectStatus({
    heart_rate: data.heart_rate,
    systolic_bp: data.systolic_bp,
    diastolic_bp: data.diastolic_bp,
    spo2: data.spo2,
    glucose: data.glucose,
    temperature: data.temperature,
  });

  const [record] = await db.insert(healthDataTable).values({
    heart_rate: data.heart_rate,
    systolic_bp: data.systolic_bp,
    diastolic_bp: data.diastolic_bp,
    spo2: data.spo2,
    glucose: data.glucose,
    temperature: data.temperature,
    status,
    timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
  }).returning();

  if (status === "Critical" || status === "Risk") {
    await db.insert(alertsTable).values({
      type: "Vital Alert",
      message: `${status} reading detected: HR ${data.heart_rate}, BP ${data.systolic_bp}/${data.diastolic_bp}, SpO2 ${data.spo2}%`,
      severity: status === "Critical" ? "critical" : "high",
    });
  }

  res.status(201).json({
    ...record,
    timestamp: record!.timestamp.toISOString(),
    created_at: record!.created_at.toISOString(),
  });
});

router.get("/health-data", async (req, res): Promise<void> => {
  const parseResult = GetHealthDataQueryParams.safeParse(req.query);
  const period = parseResult.success ? (parseResult.data.period ?? "weekly") : "weekly";

  let since = new Date();
  if (period === "daily") since.setDate(since.getDate() - 1);
  else if (period === "monthly") since.setDate(since.getDate() - 30);
  else since.setDate(since.getDate() - 7);

  const data = await db.select().from(healthDataTable)
    .where(gte(healthDataTable.timestamp, since))
    .orderBy(desc(healthDataTable.timestamp))
    .limit(200);

  res.json({
    data: data.map(r => ({
      ...r,
      timestamp: r.timestamp.toISOString(),
      created_at: r.created_at.toISOString(),
    })),
    period,
  });
});

router.get("/history", async (req, res): Promise<void> => {
  const [alerts, medications, doctor_visits] = await Promise.all([
    db.select().from(alertsTable).orderBy(desc(alertsTable.timestamp)).limit(50),
    db.select().from(medicationsTable).orderBy(desc(medicationsTable.id)).limit(50),
    db.select().from(doctorVisitsTable).orderBy(desc(doctorVisitsTable.id)).limit(20),
  ]);

  res.json({
    alerts: alerts.map(a => ({ ...a, timestamp: a.timestamp.toISOString() })),
    medications,
    doctor_visits,
  });
});

router.get("/medications", async (req, res): Promise<void> => {
  const medications = await db.select().from(medicationsTable)
    .orderBy(desc(medicationsTable.id)).limit(50);
  res.json({ medications });
});

router.get("/doctor-visits", async (req, res): Promise<void> => {
  const visits = await db.select().from(doctorVisitsTable)
    .orderBy(desc(doctorVisitsTable.id)).limit(20);
  res.json({ visits });
});

router.get("/dashboard-summary", async (req, res): Promise<void> => {
  const since = new Date();
  since.setDate(since.getDate() - 7);

  const [stats, criticalCount, medStats] = await Promise.all([
    db.select({
      avg_heart_rate: sql<number>`AVG(heart_rate)`,
      avg_systolic_bp: sql<number>`AVG(systolic_bp)`,
      avg_diastolic_bp: sql<number>`AVG(diastolic_bp)`,
      avg_spo2: sql<number>`AVG(spo2)`,
      avg_glucose: sql<number>`AVG(glucose)`,
      avg_temperature: sql<number>`AVG(temperature)`,
      total_readings: sql<number>`COUNT(*)`,
    }).from(healthDataTable).where(gte(healthDataTable.timestamp, since)),
    db.select({ count: sql<number>`COUNT(*)` }).from(alertsTable)
      .where(gte(alertsTable.timestamp, since)),
    db.select({
      taken: sql<number>`COUNT(*) FILTER (WHERE status = 'taken')`,
      missed: sql<number>`COUNT(*) FILTER (WHERE status = 'missed')`,
    }).from(medicationsTable),
  ]);

  const s = stats[0]!;
  const round = (v: number | null) => v ? Math.round((v + Number.EPSILON) * 10) / 10 : 0;

  res.json({
    avg_heart_rate: round(s.avg_heart_rate),
    avg_systolic_bp: round(s.avg_systolic_bp),
    avg_diastolic_bp: round(s.avg_diastolic_bp),
    avg_spo2: round(s.avg_spo2),
    avg_glucose: round(s.avg_glucose),
    avg_temperature: round(s.avg_temperature),
    total_readings: Number(s.total_readings),
    critical_alerts: Number(criticalCount[0]?.count ?? 0),
    medications_taken: Number(medStats[0]?.taken ?? 0),
    medications_missed: Number(medStats[0]?.missed ?? 0),
    last_updated: new Date().toISOString(),
  });
});

router.post("/anomaly", async (req, res): Promise<void> => {
  const data = req.body;
  const flags: string[] = [];
  const recommendations: string[] = [];

  if (data.heart_rate < 50 || data.heart_rate > 120) {
    flags.push(`Heart rate ${data.heart_rate} bpm is ${data.heart_rate < 50 ? "too low" : "too high"}`);
    recommendations.push("Consult a cardiologist for heart rate evaluation");
  }
  if (data.systolic_bp > 140 || data.systolic_bp < 90) {
    flags.push(`Systolic BP ${data.systolic_bp} mmHg is abnormal`);
    recommendations.push("Monitor BP daily and reduce sodium intake");
  }
  if (data.diastolic_bp > 90) {
    flags.push(`Diastolic BP ${data.diastolic_bp} mmHg is high`);
    recommendations.push("Reduce stress and avoid caffeine");
  }
  if (data.spo2 < 95) {
    flags.push(`SpO2 ${data.spo2}% is below normal`);
    recommendations.push("Practice deep breathing exercises; seek emergency care if below 90%");
  }
  if (data.glucose > 200 || data.glucose < 70) {
    flags.push(`Glucose ${data.glucose} mg/dL is ${data.glucose < 70 ? "too low" : "too high"}`);
    recommendations.push("Consult your endocrinologist and adjust diet");
  }
  if (data.temperature > 38.5 || data.temperature < 36) {
    flags.push(`Temperature ${data.temperature}°C is abnormal`);
    recommendations.push("Monitor temperature and seek medical attention if persistent");
  }

  const criticalCount = [
    data.heart_rate < 40 || data.heart_rate > 150,
    data.systolic_bp > 180 || data.systolic_bp < 80,
    data.spo2 < 90,
    data.glucose > 400 || data.glucose < 50,
    data.temperature > 40 || data.temperature < 35,
  ].filter(Boolean).length;

  const status = criticalCount > 0 ? "Critical" : flags.length > 0 ? "Risk" : "Normal";
  const score = Math.min(100, flags.length * 20 + criticalCount * 15);

  if (flags.length === 0) {
    recommendations.push("All vitals are within normal range. Keep up the healthy lifestyle!");
  }

  res.json({ status, flags, score, recommendations });
});

export default router;
