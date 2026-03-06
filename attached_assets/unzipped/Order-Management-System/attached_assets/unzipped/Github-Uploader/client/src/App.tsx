import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Vehicles from "@/pages/vehicles";
import Drivers from "@/pages/drivers";
import Orders from "@/pages/orders";
import Assignments from "@/pages/assignments";
import { AppShell } from "@/components/layout/shell";

// Protected Route Wrapper
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/" />;
  }

  return <Component />;
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Root route serves Landing if not logged in, or redirects to dashboard */}
      <Route path="/">
        {isAuthenticated ? <AppShell><Dashboard /></AppShell> : <Landing />}
      </Route>

      <Route path="/vehicles">
        <AppShell><ProtectedRoute component={Vehicles} /></AppShell>
      </Route>
      
      <Route path="/drivers">
        <AppShell><ProtectedRoute component={Drivers} /></AppShell>
      </Route>

      <Route path="/orders">
        <AppShell><ProtectedRoute component={Orders} /></AppShell>
      </Route>

      <Route path="/assignments">
        <AppShell><ProtectedRoute component={Assignments} /></AppShell>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
