import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Layout & Components
import { Layout } from "@/components/layout";

// Pages
import Dashboard from "@/pages/dashboard";
import Clearance from "@/pages/clearance";
import Payments from "@/pages/payments";
import Advisers from "@/pages/advisers";
import Reviews from "@/pages/reviews";
import Events from "@/pages/events";
import UsersPage from "@/pages/users";
import Notifications from "@/pages/notifications";
import Reports from "@/pages/reports";
import AuditLog from "@/pages/audit";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/clearance" component={Clearance} />
        <Route path="/payments" component={Payments} />
        <Route path="/advisers" component={Advisers} />
        <Route path="/reviews" component={Reviews} />
        <Route path="/events" component={Events} />
        <Route path="/users" component={UsersPage} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/reports" component={Reports} />
        <Route path="/audit" component={AuditLog} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
