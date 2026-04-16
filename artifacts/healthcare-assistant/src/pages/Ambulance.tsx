import { useState, useEffect } from "react";
import { useGetAmbulanceStatus } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ambulance as AmbulanceIcon, MapPin, Phone, AlertTriangle, Clock, Navigation } from "lucide-react";

export default function Ambulance() {
  const { data: status, isLoading } = useGetAmbulanceStatus();
  
  // Simulated movement state for the dot
  const [position, setPosition] = useState({ x: 30, y: 70 });
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setPosition(prev => {
        // Move towards center (50, 50) simulating approach
        const targetX = 50;
        const targetY = 50;
        const dx = targetX - prev.x;
        const dy = targetY - prev.y;
        
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return prev;
        
        return {
          x: prev.x + dx * 0.05,
          y: prev.y + dy * 0.05
        };
      });
      setPulse(p => !p);
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto w-full h-[calc(100vh-4rem)] flex flex-col">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <AmbulanceIcon className="h-8 w-8 text-destructive" />
          Emergency Tracker
        </h1>
        <p className="text-muted-foreground">Live tracking for dispatched ambulance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        <Card className="lg:col-span-2 overflow-hidden flex flex-col border-2 relative">
          <div className="absolute top-4 left-4 z-10 bg-background/90 backdrop-blur-sm p-3 rounded-lg border shadow-sm">
            <div className="flex items-center gap-2 font-bold text-lg">
              <Clock className="h-5 w-5 text-primary" /> 
              ETA: {status?.eta_minutes || "--"} mins
            </div>
            <p className="text-sm text-muted-foreground">{status?.distance_km || "--"} km away</p>
          </div>
          
          <CardContent className="p-0 flex-1 relative bg-[#e5e3df]">
            {/* Fake map background using SVG grid pattern to look like streets */}
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="hsl(var(--muted))" strokeWidth="2"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              {/* Route line */}
              <path d={`M ${position.x}% ${position.y}% L 50% 50%`} fill="none" stroke="hsl(var(--primary))" strokeWidth="4" strokeDasharray="8 4" className="opacity-50" />
            </svg>

            {/* Destination Pin */}
            <div className="absolute transform -translate-x-1/2 -translate-y-full" style={{ left: '50%', top: '50%' }}>
              <MapPin className="h-8 w-8 text-primary drop-shadow-md" />
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-4 h-1 bg-black/20 rounded-[50%] blur-[2px]" />
            </div>

            {/* Moving Ambulance Pin */}
            <div 
              className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-linear"
              style={{ left: `${position.x}%`, top: `${position.y}%` }}
            >
              <div className="relative">
                <div className={`absolute -inset-4 bg-destructive/20 rounded-full blur-sm transition-opacity duration-500 ${pulse ? 'opacity-100' : 'opacity-40'}`} />
                <div className="bg-destructive text-destructive-foreground p-2 rounded-full shadow-lg relative z-10">
                  <Navigation className="h-5 w-5 rotate-45" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="bg-destructive/5 border-destructive/20">
            <CardContent className="p-6 text-center space-y-4">
              <div className="h-16 w-16 mx-auto bg-destructive/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
              <div>
                <h3 className="font-bold text-xl text-destructive mb-1">Ambulance Dispatched</h3>
                <p className="text-sm text-muted-foreground">Stay calm. Help is on the way to your registered location.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">Vehicle Details</h4>
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-muted rounded-md flex items-center justify-center text-lg font-bold">
                    🚑
                  </div>
                  <div>
                    <p className="font-bold text-lg">{status?.vehicle_number || "MH-12-AB-3456"}</p>
                    <p className="text-sm text-muted-foreground">Advanced Life Support (ALS)</p>
                  </div>
                </div>
              </div>
              
              <div className="pt-6 border-t">
                <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">Driver Info</h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold">{status?.driver_name || "Ramesh Kumar"}</p>
                    <p className="text-sm text-muted-foreground">Paramedic Certified</p>
                  </div>
                  <Button size="icon" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                    <Phone className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}