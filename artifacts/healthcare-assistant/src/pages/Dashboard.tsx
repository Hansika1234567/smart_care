import { useState } from "react";
import { 
  useGetDashboardSummary, 
  useGetHealthData, 
  useSubmitHealthData, 
  useDetectAnomaly,
  getGetHealthDataQueryKey,
  getGetDashboardSummaryQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Activity, Heart, Droplet, Thermometer, Wind, AlertCircle, Loader2 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { format } from "date-fns";

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [isLogOpen, setIsLogOpen] = useState(false);
  
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  
  const { data: healthData, isLoading: isLoadingHealth } = useGetHealthData(
    { period },
    { query: { queryKey: getGetHealthDataQueryKey({ period }) } }
  );

  const submitMutation = useSubmitHealthData();
  const anomalyMutation = useDetectAnomaly();

  const [formData, setFormData] = useState({
    heart_rate: "",
    systolic_bp: "",
    diastolic_bp: "",
    spo2: "",
    glucose: "",
    temperature: ""
  });
  
  const [anomalyResult, setAnomalyResult] = useState<{status: string, recommendations: string[]} | null>(null);

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      heart_rate: Number(formData.heart_rate),
      systolic_bp: Number(formData.systolic_bp),
      diastolic_bp: Number(formData.diastolic_bp),
      spo2: Number(formData.spo2),
      glucose: Number(formData.glucose),
      temperature: Number(formData.temperature)
    };

    try {
      await submitMutation.mutateAsync({ data: payload });
      const anomaly = await anomalyMutation.mutateAsync({ data: payload });
      
      setAnomalyResult({
        status: anomaly.status,
        recommendations: anomaly.recommendations
      });
      
      queryClient.invalidateQueries({ queryKey: getGetHealthDataQueryKey({ period }) });
      queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      
    } catch (error) {
      console.error("Error logging data", error);
    }
  };

  const resetForm = () => {
    setFormData({
      heart_rate: "",
      systolic_bp: "",
      diastolic_bp: "",
      spo2: "",
      glucose: "",
      temperature: ""
    });
    setAnomalyResult(null);
    setIsLogOpen(false);
  };

  const chartData = (healthData?.data?.map(d => ({
    ...d,
    dateFormatted: format(new Date(d.timestamp), "MMM dd")
  })) ?? []).reverse();

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Health Dashboard</h1>
          <p className="text-muted-foreground">Your vitals overview and trends</p>
        </div>
        
        <Dialog open={isLogOpen} onOpenChange={setIsLogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-log-reading">Log New Reading</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Log Health Vitals</DialogTitle>
              <DialogDescription>Enter your current readings to track your health.</DialogDescription>
            </DialogHeader>
            
            {anomalyResult ? (
              <div className="space-y-4 py-4">
                <div className={`p-4 rounded-lg flex items-start gap-3 border ${
                  anomalyResult.status === "Critical" ? "bg-destructive/10 border-destructive text-destructive" :
                  anomalyResult.status === "Risk" ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-500" :
                  "bg-primary/10 border-primary text-primary"
                }`}>
                  <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-semibold flex items-center gap-2">
                      Status: {anomalyResult.status}
                      <Badge variant={anomalyResult.status === "Normal" ? "default" : "destructive"}>
                        {anomalyResult.status}
                      </Badge>
                    </h4>
                    <ul className="mt-2 text-sm space-y-1">
                      {anomalyResult.recommendations.map((rec, i) => (
                        <li key={i}>• {rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <Button onClick={resetForm} className="w-full">Done</Button>
              </div>
            ) : (
              <form onSubmit={handleLogSubmit} className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="heart_rate">Heart Rate (bpm)</Label>
                    <Input id="heart_rate" type="number" required value={formData.heart_rate} onChange={e => setFormData({...formData, heart_rate: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="spo2">SpO2 (%)</Label>
                    <Input id="spo2" type="number" required value={formData.spo2} onChange={e => setFormData({...formData, spo2: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="systolic_bp">Systolic BP</Label>
                    <Input id="systolic_bp" type="number" required value={formData.systolic_bp} onChange={e => setFormData({...formData, systolic_bp: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="diastolic_bp">Diastolic BP</Label>
                    <Input id="diastolic_bp" type="number" required value={formData.diastolic_bp} onChange={e => setFormData({...formData, diastolic_bp: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="glucose">Glucose (mg/dL)</Label>
                    <Input id="glucose" type="number" required value={formData.glucose} onChange={e => setFormData({...formData, glucose: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="temperature">Temperature (°F)</Label>
                    <Input id="temperature" type="number" step="0.1" required value={formData.temperature} onChange={e => setFormData({...formData, temperature: e.target.value})} />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={submitMutation.isPending || anomalyMutation.isPending}>
                  {(submitMutation.isPending || anomalyMutation.isPending) ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Reading"}
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {isLoadingSummary ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 animate-pulse">
          {[1,2,3,4,5].map(i => <div key={i} className="h-32 bg-muted rounded-xl" />)}
        </div>
      ) : summary && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Avg Heart Rate</CardTitle>
              <Heart className="h-4 w-4 text-rose-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.avg_heart_rate} <span className="text-sm font-normal text-muted-foreground">bpm</span></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Avg Blood Pressure</CardTitle>
              <Activity className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.avg_systolic_bp}/{summary.avg_diastolic_bp}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Avg SpO2</CardTitle>
              <Wind className="h-4 w-4 text-cyan-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.avg_spo2}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Avg Glucose</CardTitle>
              <Droplet className="h-4 w-4 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.avg_glucose} <span className="text-sm font-normal text-muted-foreground">mg/dL</span></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Avg Temp</CardTitle>
              <Thermometer className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.avg_temperature}°F</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="col-span-4">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="space-y-1">
            <CardTitle>Vitals Trends</CardTitle>
            <CardDescription>
              Your health metrics over time
            </CardDescription>
          </div>
          <Select value={period} onValueChange={(v: any) => setPeriod(v)}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoadingHealth ? (
            <div className="h-[350px] flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="dateFormatted" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Legend />
                  <Area type="monotone" name="Heart Rate" dataKey="heart_rate" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorHr)" />
                  <Area type="monotone" name="Systolic BP" dataKey="systolic_bp" stroke="hsl(var(--chart-2))" strokeWidth={2} fillOpacity={0} />
                  <Area type="monotone" name="SpO2" dataKey="spo2" stroke="hsl(var(--chart-3))" strokeWidth={2} fillOpacity={0} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}