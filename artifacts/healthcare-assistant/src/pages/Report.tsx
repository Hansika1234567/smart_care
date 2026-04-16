import { useGetDashboardSummary, useGetHistory } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, Activity, Pill, CalendarDays } from "lucide-react";
import { format } from "date-fns";

export default function Report() {
  const { data: summary } = useGetDashboardSummary();
  const { data: history } = useGetHistory();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-6 max-w-4xl mx-auto w-full">
      <div className="flex justify-between items-center mb-8 print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Health Report</h1>
          <p className="text-muted-foreground">Generate and download your clinical summary</p>
        </div>
        <Button onClick={handlePrint} className="gap-2" data-testid="button-download-pdf">
          <Download className="h-4 w-4" /> Download PDF
        </Button>
      </div>

      {/* Printable Area */}
      <div className="bg-card text-card-foreground p-8 rounded-xl border shadow-sm print:shadow-none print:border-none print:p-0">
        
        <div className="border-b pb-6 mb-6 flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-primary rounded-lg flex items-center justify-center text-primary-foreground print:bg-primary print:text-white">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Clinical Health Summary</h2>
              <p className="text-muted-foreground font-medium">Sanjeevani AI Healthcare</p>
            </div>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            <p>Generated: {format(new Date(), "MMMM dd, yyyy")}</p>
            <p>Patient ID: PAT-8492-IN</p>
          </div>
        </div>

        <div className="grid gap-8">
          
          {/* Vitals Summary */}
          <section>
            <h3 className="text-lg font-bold flex items-center gap-2 mb-4 border-b pb-2">
              <Activity className="h-5 w-5 text-primary" /> Vitals Average (Last 7 Days)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-muted/30 p-4 rounded-lg border">
                <p className="text-sm text-muted-foreground font-medium mb-1">Heart Rate</p>
                <p className="text-2xl font-bold">{summary?.avg_heart_rate || "--"} <span className="text-sm font-normal">bpm</span></p>
              </div>
              <div className="bg-muted/30 p-4 rounded-lg border">
                <p className="text-sm text-muted-foreground font-medium mb-1">Blood Pressure</p>
                <p className="text-2xl font-bold">{summary?.avg_systolic_bp || "--"}/{summary?.avg_diastolic_bp || "--"}</p>
              </div>
              <div className="bg-muted/30 p-4 rounded-lg border">
                <p className="text-sm text-muted-foreground font-medium mb-1">Blood Oxygen</p>
                <p className="text-2xl font-bold">{summary?.avg_spo2 || "--"} <span className="text-sm font-normal">%</span></p>
              </div>
              <div className="bg-muted/30 p-4 rounded-lg border">
                <p className="text-sm text-muted-foreground font-medium mb-1">Glucose</p>
                <p className="text-2xl font-bold">{summary?.avg_glucose || "--"} <span className="text-sm font-normal">mg/dL</span></p>
              </div>
            </div>
          </section>

          {/* Adherence */}
          <section>
            <h3 className="text-lg font-bold flex items-center gap-2 mb-4 border-b pb-2">
              <Pill className="h-5 w-5 text-primary" /> Medication Adherence
            </h3>
            <div className="flex gap-8 items-center bg-muted/30 p-6 rounded-lg border">
              <div className="flex-1">
                <div className="flex justify-between mb-2">
                  <span className="font-medium">Overall Adherence</span>
                  <span className="font-bold text-primary">
                    {summary ? Math.round((summary.medications_taken / (summary.medications_taken + summary.medications_missed)) * 100) : "--"}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-3">
                  <div 
                    className="bg-primary h-3 rounded-full" 
                    style={{ width: summary ? `${(summary.medications_taken / (summary.medications_taken + summary.medications_missed)) * 100}%` : "0%" }}
                  />
                </div>
              </div>
              <div className="flex gap-6 text-center">
                <div>
                  <p className="text-3xl font-bold text-emerald-600">{summary?.medications_taken || 0}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Taken</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-destructive">{summary?.medications_missed || 0}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Missed</p>
                </div>
              </div>
            </div>
          </section>

          {/* Recent Visits */}
          <section>
            <h3 className="text-lg font-bold flex items-center gap-2 mb-4 border-b pb-2">
              <CalendarDays className="h-5 w-5 text-primary" /> Recent Consultations
            </h3>
            <div className="space-y-4">
              {history?.doctor_visits?.slice(0, 3).map(visit => (
                <div key={visit.id} className="flex gap-4 p-4 border rounded-lg bg-card break-inside-avoid">
                  <div className="w-24 shrink-0 text-sm font-semibold text-muted-foreground">
                    {format(new Date(visit.date), "MMM dd")}
                  </div>
                  <div>
                    <h4 className="font-bold">Dr. {visit.doctor_name}</h4>
                    <p className="text-sm text-muted-foreground mb-2">{visit.specialty}</p>
                    <p className="text-sm">{visit.notes}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
        
        <div className="mt-12 pt-6 border-t text-center text-sm text-muted-foreground print:mt-auto">
          <p>This is an AI-generated summary report. Please consult your physician for official medical diagnosis.</p>
        </div>
      </div>
    </div>
  );
}