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
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "AI Assistant", icon: MessageSquare },
  { href: "/history", label: "Health History", icon: History },
  { href: "/schemes", label: "Govt Schemes", icon: FileText },
  { href: "/ambulance", label: "Ambulance Tracker", icon: Ambulance },
  { href: "/insights", label: "AI Insights", icon: Lightbulb },
  { href: "/report", label: "Health Report", icon: Download },
];

export function Sidebar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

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
              <span className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                +
              </span>
              Sanjeevani
            </span>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {NAV_ITEMS.map((item) => {
                const isActive = location === item.href;
                return (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => setIsOpen(false)}>
                      <div className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors cursor-pointer
                        ${isActive 
                          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
                          : "text-sidebar-foreground hover:bg-sidebar-accent/50"}
                      `}>
                        <item.icon className={`h-5 w-5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                        {item.label}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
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