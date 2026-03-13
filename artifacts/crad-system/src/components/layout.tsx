import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { format } from "date-fns";
import { 
  LayoutDashboard, FileText, CreditCard, UserCheck, 
  ClipboardCheck, Calendar, Users, Bell, BarChart3, 
  Activity, Settings, Search, Maximize, Menu, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: FileText, label: "Research Clearance", path: "/clearance" },
  { icon: CreditCard, label: "Payment Management", path: "/payments" },
  { icon: UserCheck, label: "Adviser Assignment", path: "/advisers" },
  { icon: ClipboardCheck, label: "Review & Approval", path: "/reviews" },
  { icon: Calendar, label: "Events & Scheduling", path: "/events" },
  { icon: Users, label: "User Management", path: "/users" },
  { icon: Bell, label: "Notifications", path: "/notifications" },
  { icon: BarChart3, label: "Reports & Analytics", path: "/reports" },
  { icon: Activity, label: "Audit Log", path: "/audit" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const activeItem = NAV_ITEMS.find(item => 
    item.path === "/" ? location === "/" : location.startsWith(item.path)
  ) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row w-full font-sans">
      {/* Sidebar */}
      <aside className={`
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        fixed md:relative z-50 md:translate-x-0 transition-transform duration-300
        w-72 bg-sidebar text-sidebar-foreground flex flex-col h-screen
        border-r border-sidebar-border shadow-2xl md:shadow-none
      `}>
        <div className="p-6 flex flex-col items-center border-b border-sidebar-border/50">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg mb-4">
            <span className="text-sidebar font-display font-bold text-xl tracking-tighter">CRAD</span>
          </div>
          <h1 className="font-display font-bold text-xl tracking-tight text-white">CRAD System</h1>
          <p className="text-xs text-sidebar-foreground/70 font-medium tracking-widest mt-1">ACCOUNT MANAGEMENT</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = item.path === "/" ? location === "/" : location.startsWith(item.path);
            return (
              <Link key={item.path} href={item.path} className={`
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                ${isActive 
                  ? "bg-sidebar-accent text-white font-medium shadow-md shadow-black/10" 
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-white"
                }
              `}>
                <item.icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:scale-110"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-border flex items-center justify-between px-4 sm:px-8 z-10 sticky top-0 shadow-sm">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Menu className="w-5 h-5" />
            </Button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground font-medium">
              <span>Overview</span>
              <span>/</span>
              <span className="text-foreground font-semibold">{activeItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden lg:block text-sm font-medium text-muted-foreground mr-2">
              {format(currentTime, "MMMM d, yyyy • h:mm a")}
            </span>
            <Button variant="ghost" size="icon" className="text-muted-foreground rounded-full hover:bg-muted">
              <Search className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="hidden sm:inline-flex text-muted-foreground rounded-full hover:bg-muted">
              <Maximize className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-muted-foreground rounded-full hover:bg-muted relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-white"></span>
            </Button>
            
            <div className="h-8 w-px bg-border mx-2 hidden sm:block"></div>
            
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-bold text-foreground">Administrator</span>
                <span className="text-xs text-muted-foreground font-medium">Super Admin</span>
              </div>
              <Avatar className="w-10 h-10 border-2 border-primary/10">
                <AvatarFallback className="bg-primary text-primary-foreground font-bold">AD</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50 p-4 sm:p-8">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
