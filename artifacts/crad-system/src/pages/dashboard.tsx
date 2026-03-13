import { useGetReportSummary } from "@workspace/api-client-react";
import { Link } from "wouter";
import { 
  FileText, CreditCard, UserCheck, ClipboardCheck, 
  Calendar, Users, Bell, BarChart3, Activity, Settings,
  ArrowRight
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const MODULES = [
  { id: 'clearance', name: 'Research Clearance', desc: 'Submit and manage research clearance requests', icon: FileText, path: '/clearance', color: 'bg-blue-500' },
  { id: 'payments', name: 'Payment Management', desc: 'Process and verify clearance request payments', icon: CreditCard, path: '/payments', color: 'bg-emerald-500' },
  { id: 'advisers', name: 'Adviser Assignment', desc: 'Assign advisers to research projects', icon: UserCheck, path: '/advisers', color: 'bg-violet-500' },
  { id: 'reviews', name: 'Review & Approval', desc: 'Review and approve clearance requests', icon: ClipboardCheck, path: '/reviews', color: 'bg-amber-500' },
  { id: 'events', name: 'Events & Scheduling', desc: 'Schedule and manage research events', icon: Calendar, path: '/events', color: 'bg-rose-500' },
  { id: 'users', name: 'User Management', desc: 'Manage user accounts and permissions', icon: Users, path: '/users', color: 'bg-indigo-500' },
  { id: 'notifications', name: 'Notifications', desc: 'View and manage system notifications', icon: Bell, path: '/notifications', color: 'bg-cyan-500' },
  { id: 'reports', name: 'Reports & Analytics', desc: 'Generate and view system reports', icon: BarChart3, path: '/reports', color: 'bg-fuchsia-500' },
  { id: 'audit', name: 'Audit Log', desc: 'Track all system activities and changes', icon: Activity, path: '/audit', color: 'bg-slate-700' },
];

export default function Dashboard() {
  const { data: stats, isLoading } = useGetReportSummary();

  const statCards = [
    { title: "Total Requests", value: stats?.totalRequests, icon: FileText, color: "text-blue-600", bg: "bg-blue-100" },
    { title: "Pending Payment", value: stats?.pendingPayment, icon: CreditCard, color: "text-yellow-600", bg: "bg-yellow-100" },
    { title: "Under Review", value: stats?.underReview, icon: ClipboardCheck, color: "text-orange-600", bg: "bg-orange-100" },
    { title: "Approved", value: stats?.approved, icon: UserCheck, color: "text-green-600", bg: "bg-green-100" },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-8 shadow-sm border border-border/50 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-display font-bold text-foreground">CRAD Management System</h1>
          <p className="text-muted-foreground mt-2 text-lg">Welcome back, Administrator. Here's what's happening today.</p>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="hover:shadow-lg transition-all duration-300 border-none shadow-md overflow-hidden group">
              <CardContent className="p-6 relative">
                <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full opacity-20 transition-transform group-hover:scale-110 ${stat.bg}`}></div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{stat.title}</p>
                    {isLoading ? (
                      <Skeleton className="h-10 w-20 mt-2" />
                    ) : (
                      <h3 className="text-4xl font-bold font-display mt-2">{stat.value || 0}</h3>
                    )}
                  </div>
                  <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} shadow-inner`}>
                    <stat.icon className="w-8 h-8" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Modules Grid */}
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold font-display">System Modules</h2>
          <p className="text-muted-foreground">Select a module to get started</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {MODULES.map((module, i) => (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + (i * 0.05) }}
            >
              <Link href={module.path}>
                <Card className="h-full hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border-border/50 group overflow-hidden">
                  <CardContent className="p-6 flex flex-col h-full relative">
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`p-3 rounded-xl text-white shadow-lg ${module.color} group-hover:scale-110 transition-transform duration-300`}>
                        <module.icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold font-display text-lg group-hover:text-primary transition-colors">{module.name}</h3>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm flex-1">{module.desc}</p>
                    
                    <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse"></span>
                        Active
                      </span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Banner */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-6 text-white shadow-lg flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-full backdrop-blur-md">
            <Settings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h4 className="font-bold text-lg">System Configuration Pending</h4>
            <p className="text-white/80 text-sm">Review your settings to ensure optimal system performance.</p>
          </div>
        </div>
        <Link href="/settings">
          <Button variant="secondary" className="bg-white text-primary hover:bg-white/90 font-bold shadow-lg">
            Review Settings
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
