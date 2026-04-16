import { useState } from "react";
import { useGetHistory, useGetMedications, useGetDoctorVisits } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Clock, Stethoscope, Pill, CheckCircle2, XCircle, Info, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function History() {
  const { data: history, isLoading: isLoadingHistory } = useGetHistory();
  const { data: medicationsData, isLoading: isLoadingMeds } = useGetMedications();
  const { data: visitsData, isLoading: isLoadingVisits } = useGetDoctorVisits();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "text-destructive border-destructive bg-destructive/10";
      case "high": return "text-orange-500 border-orange-500 bg-orange-500/10";
      case "medium": return "text-amber-500 border-amber-500 bg-amber-500/10";
      default: return "text-blue-500 border-blue-500 bg-blue-500/10";
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto w-full">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Health History</h1>
        <p className="text-muted-foreground">Your complete medical timeline</p>
      </div>

      <Tabs defaultValue="alerts" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md mb-6">
          <TabsTrigger value="alerts" data-testid="tab-alerts">Alerts</TabsTrigger>
          <TabsTrigger value="medications" data-testid="tab-medications">Medications</TabsTrigger>
          <TabsTrigger value="visits" data-testid="tab-visits">Doctor Visits</TabsTrigger>
        </TabsList>
        
        <TabsContent value="alerts" className="space-y-4">
          {isLoadingHistory ? (
            <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : history?.alerts?.length === 0 ? (
            <Card className="bg-muted/50 border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                <CheckCircle2 className="h-12 w-12 text-primary/50 mb-4" />
                <p>No recent health alerts. You're doing great!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="relative border-l-2 border-muted ml-4 pl-6 space-y-8 pb-4">
              {history?.alerts?.map((alert) => (
                <div key={alert.id} className="relative">
                  <div className={`absolute -left-[35px] h-4 w-4 rounded-full border-2 bg-background ${
                    alert.severity === "critical" ? "border-destructive" : 
                    alert.severity === "high" ? "border-orange-500" : "border-primary"
                  }`} />
                  <Card>
                    <CardHeader className="pb-3 flex flex-row items-start justify-between space-y-0">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                            {alert.severity.toUpperCase()}
                          </Badge>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(alert.timestamp), "MMM dd, yyyy • hh:mm a")}
                          </span>
                        </div>
                        <CardTitle className="text-lg">{alert.type}</CardTitle>
                      </div>
                      <AlertCircle className={`h-5 w-5 ${alert.severity === "critical" ? "text-destructive" : "text-muted-foreground"}`} />
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">{alert.message}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="medications" className="space-y-4">
          {isLoadingMeds ? (
            <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {medicationsData?.medications?.map((med) => (
                <Card key={med.id}>
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className={`p-3 rounded-full shrink-0 ${
                      med.status === "taken" ? "bg-primary/10 text-primary" : 
                      med.status === "missed" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"
                    }`}>
                      <Pill className="h-6 w-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-base truncate">{med.name}</h4>
                        <Badge variant={
                          med.status === "taken" ? "default" : 
                          med.status === "missed" ? "destructive" : "secondary"
                        }>
                          {med.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{med.dose}</p>
                      <div className="flex items-center gap-4 text-xs font-medium">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" /> {med.time}
                        </span>
                        <span className="text-muted-foreground">
                          {format(new Date(med.date), "MMM dd, yyyy")}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="visits" className="space-y-4">
          {isLoadingVisits ? (
            <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : (
            <div className="space-y-4">
              {visitsData?.visits?.map((visit) => (
                <Card key={visit.id}>
                  <CardHeader className="flex flex-row items-center gap-4 pb-2">
                    <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Stethoscope className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">Dr. {visit.doctor_name}</CardTitle>
                      <CardDescription>{visit.specialty} • {format(new Date(visit.date), "MMMM dd, yyyy")}</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="pl-20">
                    <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                      <div>
                        <h5 className="font-medium text-sm text-foreground mb-1">Notes</h5>
                        <p className="text-sm text-muted-foreground">{visit.notes}</p>
                      </div>
                      {visit.prescription && (
                        <div>
                          <h5 className="font-medium text-sm text-foreground mb-1">Prescription</h5>
                          <p className="text-sm text-muted-foreground">{visit.prescription}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}