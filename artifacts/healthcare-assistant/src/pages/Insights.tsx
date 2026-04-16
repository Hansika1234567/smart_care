import { useGetInsights } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, TrendingUp, TrendingDown, Minus, Loader2, HeartPulse, Activity } from "lucide-react";

export default function Insights() {
  const { data, isLoading } = useGetInsights();

  const getTrendIcon = (trend: string) => {
    switch(trend) {
      case "up": return <TrendingUp className="h-5 w-5" />;
      case "down": return <TrendingDown className="h-5 w-5" />;
      default: return <Minus className="h-5 w-5" />;
    }
  };

  const getSeverityStyles = (severity: string) => {
    switch(severity) {
      case "critical": return "bg-destructive/10 text-destructive border-destructive/20";
      case "warning": return "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20";
      default: return "bg-primary/10 text-primary border-primary/20";
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto w-full">
      <div className="flex items-start gap-4 mb-8">
        <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Lightbulb className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">AI Health Insights</h1>
          <p className="text-muted-foreground">Personalized analysis based on your 7-day vitals trends</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {data?.insights?.map((insight, idx) => (
            <Card key={idx} className="overflow-hidden border-border/50">
              <div className={`h-1.5 w-full ${
                insight.severity === "critical" ? "bg-destructive" :
                insight.severity === "warning" ? "bg-orange-500" : "bg-primary"
              }`} />
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className={`capitalize font-semibold ${getSeverityStyles(insight.severity)}`}>
                    {insight.severity}
                  </Badge>
                  <div className={`p-2 rounded-full ${
                    insight.trend === 'up' ? 'bg-rose-500/10 text-rose-500' :
                    insight.trend === 'down' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground'
                  }`}>
                    {getTrendIcon(insight.trend)}
                  </div>
                </div>
                <CardTitle className="text-xl flex items-center gap-2">
                  {insight.metric.includes("Heart") ? <HeartPulse className="h-5 w-5 text-muted-foreground" /> : <Activity className="h-5 w-5 text-muted-foreground" />}
                  {insight.metric}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-base text-foreground font-medium">{insight.message}</p>
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">AI Recommendation</h4>
                  <p className="text-sm">{insight.recommendation}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}