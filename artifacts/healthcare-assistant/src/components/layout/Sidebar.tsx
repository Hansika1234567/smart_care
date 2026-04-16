import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  MessageSquare, 
  History, 
  FileText, 
  Ambulance, 
  Lightbulb, 
  Download,
  Menu,
  X,
  Shield,
  Droplets,
  Accessibility,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAccessibility } from "@/context/AccessibilityContext";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "AI Assistant", icon: MessageSquare },
  { href: "/history", label: "Health History", icon: History },
  { href: "/schemes", label: "Govt Schemes", icon: FileText },
  { href: "/ambulance", label: "Ambulance Tracker", icon: Ambulance },
  { href: "/insights", label: "AI Insights", icon: Lightbulb },
  { href: "/report", label: "Health Report", icon: Download },
  { href: "/emergency", label: "Emergency", icon: Shield },
  { href: "/blood-donation", label: "Blood Donation", icon: Droplets },
];

export function Sidebar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { accessibilityMode, toggleAccessibilityMode } = useAccessibility();

  return (
    <>
      <div className="md:hidden flex items-center p-4 bg-primary text-primary-foreground">
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
          <Menu className="h-6 w-6" />
        </Button>
        <span className="ml-4 font-bold text-lg">HealthCare AI</span>
      </div>

      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border
        transform transition-transform duration-200 ease-in-out
        md:translate-x-0 md:static md:block
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div className="flex flex-col h-full">
          <div className="h-16 flex items-center justify-between px-6 border-b border-sidebar-border bg-sidebar">
            <span className="font-bold text-lg text-sidebar-foreground flex items-center gap-2">
              <span className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-black text-base">
                +
              </span>
              Sanjeevani
            </span>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className={`space-y-1 px-3 ${accessibilityMode ? "space-y-2" : ""}`}>
              {NAV_ITEMS.map((item) => {
                const isActive = location === item.href;
                return (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => setIsOpen(false)}>
                      <div className={`
                        flex items-center gap-3 rounded-md transition-colors cursor-pointer
                        ${accessibilityMode ? "px-4 py-4 text-base" : "px-3 py-2.5"}
                        ${isActive 
                          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
                          : "text-sidebar-foreground hover:bg-sidebar-accent/50"}
                        ${item.href === "/emergency" && !isActive ? "text-destructive/80" : ""}
                        ${item.href === "/blood-donation" && !isActive ? "text-red-500/80" : ""}
                      `}
                        data-testid={`nav-${item.href.replace("/", "") || "dashboard"}`}
                      >
                        <item.icon className={`shrink-0 ${accessibilityMode ? "h-7 w-7" : "h-5 w-5"} ${
                          isActive ? "text-primary" 
                          : item.href === "/emergency" ? "text-destructive/60"
                          : item.href === "/blood-donation" ? "text-red-400"
                          : "text-muted-foreground"
                        }`} />
                        <span className={accessibilityMode ? "font-semibold" : ""}>{item.label}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Accessibility Toggle */}
          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-sidebar-foreground">
                <Accessibility className={`${accessibilityMode ? "h-6 w-6" : "h-4 w-4"} text-muted-foreground`} />
                <span className={`${accessibilityMode ? "text-sm font-semibold" : "text-xs"} text-muted-foreground`}>
                  Accessibility Mode
                </span>
              </div>
              <Switch
                checked={accessibilityMode}
                onCheckedChange={toggleAccessibilityMode}
                data-testid="switch-accessibility-mode"
              />
            </div>
            {accessibilityMode && (
              <p className="text-xs text-muted-foreground mt-2 px-1">Large text & high contrast enabled</p>
            )}
          </div>
        </div>
      </div>
      
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
