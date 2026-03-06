import { Button } from "@/components/ui/button";
import { Container, ArrowRight, ShieldCheck, Zap, Globe } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Left Panel - Branding */}
      <div className="relative w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-between border-r border-border overflow-hidden bg-card/30">
        <div className="absolute inset-0 z-0">
          {/* landing page abstract logistics network lines */}
          <img 
            src="https://pixabay.com/get/ge1bf57056c58bdd488b4b771228be41e265959710d64e9016cf80119528c619246e5dcfb0603a3d33c5aff8776e1356ca3a7340912ae06b7d8cfb8236eaf24f9_1280.jpg" 
            alt="Logistics background" 
            className="w-full h-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/20" />
        </div>

        <div className="relative z-10 flex items-center gap-3 text-primary">
          <Container className="h-8 w-8" />
          <span className="font-display font-bold text-2xl tracking-tight text-foreground">LogisSync</span>
        </div>

        <div className="relative z-10 mt-20 mb-auto">
          <h1 className="font-display text-5xl md:text-6xl font-bold leading-tight text-balance text-foreground mb-6">
            The intelligent operating system for modern fleets.
          </h1>
          <p className="text-lg text-muted-foreground max-w-md text-balance leading-relaxed">
            Coordinate vehicles, manage drivers, and track orders in real-time. Gain complete visibility over your logistics operations from a single dashboard.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-12">
            <div className="flex items-start gap-3">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Real-time Dispatch</h3>
                <p className="text-sm text-muted-foreground mt-1">Assign orders instantly to available drivers.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Fleet Health</h3>
                <p className="text-sm text-muted-foreground mt-1">Monitor vehicle status and capacity.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-muted-foreground">
          © {new Date().getFullYear()} LogisSync Inc. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Auth */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">Welcome back</h2>
            <p className="text-muted-foreground mt-2">Sign in to manage your logistics operations</p>
          </div>

          <div className="bg-card border border-border/50 p-8 rounded-2xl shadow-xl shadow-black/20 text-center">
            <Container className="h-12 w-12 mx-auto text-primary mb-6 opacity-80" />
            <p className="text-sm text-muted-foreground mb-6">
              LogisSync uses secure enterprise authentication to keep your fleet data safe.
            </p>
            
            <Button 
              size="lg" 
              className="w-full h-12 text-base font-medium shadow-lg hover:shadow-primary/20 transition-all group"
              onClick={() => window.location.href = "/api/login"}
            >
              Log in with Replit
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
