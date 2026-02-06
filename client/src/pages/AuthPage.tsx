import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

export default function AuthPage() {
  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex w-1/2 bg-slate-950 relative overflow-hidden flex-col p-12 text-white justify-between">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full translate-x-1/3 -translate-y-1/3" />
        
        <div className="relative z-10">
          <h1 className="font-display text-4xl font-bold">LifeOS</h1>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <h2 className="font-display text-5xl font-bold leading-tight">
            Design your life, <br />
            <span className="text-indigo-400">one day at a time.</span>
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            A unified workspace for your tasks, goals, notes, and learning journey. 
            Calm, focused, and minimal.
          </p>

          <div className="space-y-4 mt-8">
            {[
              "Track daily tasks & long-term goals",
              "Organize your thoughts & files",
              "Build your personal knowledge base",
              "Stay focused with a minimal interface"
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-indigo-400" />
                <span className="font-medium text-slate-200">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-slate-500 text-sm">
          © {new Date().getFullYear()} LifeOS Personal Dashboard
        </div>
      </div>

      {/* Right Panel - Login */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white dark:bg-slate-900">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-2 lg:hidden">
            <h1 className="font-display text-4xl font-bold text-primary">LifeOS</h1>
            <p className="text-muted-foreground">Your personal operating system</p>
          </div>

          <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none">
            <CardContent className="pt-8 pb-8 px-8 flex flex-col items-center text-center space-y-6">
              <div className="space-y-2">
                <h3 className="text-2xl font-bold font-display">Welcome Back</h3>
                <p className="text-muted-foreground">Sign in to access your dashboard</p>
              </div>

              <Button 
                size="lg" 
                className="w-full h-12 text-lg font-medium shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5"
                onClick={() => window.location.href = "/api/login"}
              >
                Log in with Replit
              </Button>

              <div className="text-xs text-muted-foreground">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
