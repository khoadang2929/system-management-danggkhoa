import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import AuthPage from "@/pages/auth-page";
import { Loader2 } from "lucide-react";

import Dashboard from "@/pages/dashboard";
import Orders from "@/pages/orders";
import Vehicles from "@/pages/vehicles";
import Drivers from "@/pages/drivers";
import Assignments from "@/pages/assignments";
import Users from "@/pages/users";

// Protected Route Component
function ProtectedRoute({ path, component: Component }: { path: string, component: any }) {
  return (
    <Route path={path}>
      {() => {
        const { user, isLoading } = useAuth();
        
        if (isLoading) {
          return (
            <div className="flex items-center justify-center min-h-screen">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          );
        }
        
        if (!user) {
          return <AuthPage />;
        }
        
        return <Component />;
      }}
    </Route>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/orders" component={Orders} />
      <ProtectedRoute path="/vehicles" component={Vehicles} />
      <ProtectedRoute path="/drivers" component={Drivers} />
      <ProtectedRoute path="/assignments" component={Assignments} />
      <ProtectedRoute path="/users" component={Users} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { user, isLoading, logoutMutation } = useAuth();
  
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between p-4 border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" className="hover:bg-primary/10 hover:text-primary transition-colors" />
            </div>
            <div className="flex items-center gap-4 pr-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold font-display">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block text-sm">
                  <p className="font-semibold text-foreground">{user.username}</p>
                  <p className="text-xs text-muted-foreground">{user.isAdmin ? 'Quản trị viên' : 'Nhân viên'}</p>
                </div>
              </div>
              <button 
                onClick={() => logoutMutation.mutate()} 
                className="text-sm text-red-500 hover:text-red-700 font-medium ml-2"
              >
                Đăng xuất
              </button>
            </div>
          </header>
          <main className="flex-1 overflow-auto bg-background/50">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
