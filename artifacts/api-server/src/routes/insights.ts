import { Router } from "express";
import { db } from "@workspace/db";
import { healthDataTable } from "@workspace/db";
import { gte, desc } from "drizzle-orm";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/insights", async (req, res): Promise<void> => {
  const since = new Date();
  since.setDate(since.getDate() - 7);

  const rows = await db.select({
    avg_heart_rate: sql<number>`AVG(heart_rate)`,
    min_heart_rate: sql<number>`MIN(heart_rate)`,
    max_heart_rate: sql<number>`MAX(heart_rate)`,
    avg_systolic: sql<number>`AVG(systolic_bp)`,
    min_systolic: sql<number>`MIN(systolic_bp)`,
    max_systolic: sql<number>`MAX(systolic_bp)`,
    avg_spo2: sql<number>`AVG(spo2)`,
    min_spo2: sql<number>`MIN(spo2)`,
    avg_glucose: sql<number>`AVG(glucose)`,
    max_glucose: sql<number>`MAX(glucose)`,
    avg_temp: sql<number>`AVG(temperature)`,
    max_temp: sql<number>`MAX(temperature)`,
    count: sql<number>`COUNT(*)`,
  }).from(healthDataTable).where(gte(healthDataTable.timestamp, since));

  const s = rows[0];
  const insights = [];

  if (!s || Number(s.count) === 0) {
    res.json({
      insights: [
        {
          metric: "No Data",
          trend: "neutral",
          message: "No health readings recorded in the last 7 days.",
          severity: "info",
          recommendation: "Log your first health reading in the Dashboard to start tracking your health trends.",
        },
      ],
      generated_at: new Date().toISOString(),
      period_days: 7,
    });
    return;
  }

  const hr = Number(s.avg_heart_rate);
  const hrMax = Number(s.max_heart_rate);
  const hrMin = Number(s.min_heart_rate);
  if (hrMax - hrMin > 40) {
    insights.push({
      metric: "Heart Rate",
      trend: "unstable",
      message: `Heart rate has been unstable this week, ranging from ${Math.round(hrMin)} to ${Math.round(hrMax)} bpm.`,
      severity: "warning",
      recommendation: "Avoid strenuous activity and monitor heart rate closely. Consult a cardiologist if fluctuations persist.",
    });
  } else if (hr > 100) {
    insights.push({
      metric: "Heart Rate",
      trend: "increasing",
      message: `Average heart rate is elevated at ${Math.round(hr)} bpm.`,
      severity: "warning",
      recommendation: "Practice stress reduction techniques and avoid excessive caffeine. Seek medical advice if above 100 bpm regularly.",
    });
  } else {
    insights.push({
      metric: "Heart Rate",
      trend: "stable",
      message: `Heart rate is stable at an average of ${Math.round(hr)} bpm — within healthy range.`,
      severity: "info",
      recommendation: "Maintain your current activity level and healthy habits.",
    });
  }

  const bp = Number(s.avg_systolic);
  const bpMax = Number(s.max_systolic);
  if (bpMax > 140) {
    insights.push({
      metric: "Blood Pressure",
      trend: "increasing",
      message: `Blood pressure has reached ${Math.round(bpMax)} mmHg — hypertensive range.`,
      severity: bp > 140 ? "critical" : "warning",
      recommendation: "Reduce salt and processed food intake. Take BP medications regularly. Visit your doctor.",
    });
  } else if (bp > 130) {
    insights.push({
      metric: "Blood Pressure",
      trend: "elevated",
      message: `Average systolic BP is ${Math.round(bp)} mmHg — slightly elevated.`,
      severity: "warning",
      recommendation: "Monitor BP daily, reduce sodium, and practice relaxation exercises.",
    });
  } else {
    insights.push({
      metric: "Blood Pressure",
      trend: "normal",
      message: `Blood pressure is well controlled at an average of ${Math.round(bp)} mmHg.`,
      severity: "info",
      recommendation: "Continue your current diet and medication regimen.",
    });
  }

  const spo2 = Number(s.avg_spo2);
  const spo2Min = Number(s.min_spo2);
  if (spo2Min < 90) {
    insights.push({
      metric: "Oxygen Saturation (SpO2)",
      trend: "critical",
      message: `SpO2 dropped to ${Math.round(spo2Min)}% — critically low oxygen levels detected.`,
      severity: "critical",
      recommendation: "Seek emergency medical attention immediately if SpO2 drops below 90%.",
    });
  } else if (spo2 < 95) {
    insights.push({
      metric: "Oxygen Saturation (SpO2)",
      trend: "low",
      message: `Average SpO2 is ${Math.round(spo2)}% — slightly below optimal.`,
      severity: "warning",
      recommendation: "Practice deep breathing exercises. Avoid smoke exposure. Consult a pulmonologist.",
    });
  } else {
    insights.push({
      metric: "Oxygen Saturation (SpO2)",
      trend: "normal",
      message: `SpO2 is healthy at ${Math.round(spo2)}% — good oxygen levels.`,
      severity: "info",
      recommendation: "Keep exercising regularly to maintain good lung function.",
    });
  }

  const glucose = Number(s.avg_glucose);
  const glucoseMax = Number(s.max_glucose);
  if (glucoseMax > 200 || glucose > 180) {
    insights.push({
      metric: "Blood Glucose",
      trend: "consistently high",
      message: `Glucose consistently high — average ${Math.round(glucose)} mg/dL, peak ${Math.round(glucoseMax)} mg/dL.`,
      severity: "critical",
      recommendation: "Review your diabetes medications with your doctor. Follow a strict low-glycemic diet.",
    });
  } else if (glucose > 140) {
    insights.push({
      metric: "Blood Glucose",
      trend: "elevated",
      message: `Average glucose is ${Math.round(glucose)} mg/dL — pre-diabetic range.`,
      severity: "warning",
      recommendation: "Reduce sugar and refined carbohydrates. Increase physical activity. Get HbA1c tested.",
    });
  } else {
    insights.push({
      metric: "Blood Glucose",
      trend: "normal",
      message: `Blood glucose is well managed at ${Math.round(glucose)} mg/dL on average.`,
      severity: "info",
      recommendation: "Continue your healthy diet and exercise routine.",
    });
  }

  const temp = Number(s.avg_temp);
  const tempMax = Number(s.max_temp);
  if (tempMax > 38.5) {
    insights.push({
      metric: "Body Temperature",
      trend: "elevated",
      message: `Temperature reached ${tempMax.toFixed(1)}°C — fever detected this week.`,
      severity: tempMax > 39.5 ? "critical" : "warning",
      recommendation: "Stay hydrated, rest, and take antipyretics as prescribed. Consult a doctor if persistent.",
    });
  } else {
    insights.push({
      metric: "Body Temperature",
      trend: "normal",
      message: `Body temperature normal at an average of ${temp.toFixed(1)}°C.`,
      severity: "info",
      recommendation: "No concerns. Maintain regular check-ups.",
    });
  }

  res.json({
    insights,
    generated_at: new Date().toISOString(),
    period_days: 7,
  });
});

export default router;
