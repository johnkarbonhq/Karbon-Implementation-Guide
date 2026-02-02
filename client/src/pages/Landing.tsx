import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2, ArrowRight, Database, Users, Settings } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";

export default function Landing() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (user) return <Redirect to="/" />;

  const features = [
    {
      icon: Settings,
      title: "Smart Configuration",
      desc: "Step-by-step guidance to configure your workflow statuses, task types, and automators.",
    },
    {
      icon: Database,
      title: "Data Migration",
      desc: "Seamlessly import contacts and work items with validation and error reporting.",
    },
    {
      icon: Users,
      title: "Team Onboarding",
      desc: "Resources and checklists to get your entire firm up to speed quickly.",
    },
  ];

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-primary/20">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-sm border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-bold text-xl text-slate-900">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">K</div>
            Karbon Assistant
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="default" 
              className="bg-primary hover:bg-primary/90 text-white font-medium px-6 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300"
              onClick={() => window.location.href = "/api/login"}
            >
              Log In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-enter">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-medium border border-blue-100">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Now with AI-powered assistance
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-display font-bold text-slate-900 leading-[1.1] tracking-tight">
              Master your <br/>
              <span className="text-primary">Karbon setup</span>
            </h1>
            
            <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
              The ultimate guide to configuring your instance and migrating your data. 
              Interactive, intelligent, and designed for success.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                size="lg" 
                className="text-lg px-8 py-6 rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-xl shadow-slate-900/10 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                onClick={() => window.location.href = "/api/login"}
              >
                Start Implementation
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
            
            <div className="flex items-center gap-6 pt-4 text-sm font-medium text-slate-500">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Step-by-step guide</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Validation tools</span>
              </div>
            </div>
          </div>

          <div className="relative lg:h-[600px] w-full hidden lg:block">
             {/* Abstract UI Representation */}
             <div className="absolute inset-0 bg-gradient-to-tr from-blue-100 to-slate-50 rounded-3xl -rotate-6 scale-95 opacity-50 blur-3xl" />
             <div className="relative h-full w-full bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 flex flex-col gap-6 overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="h-2 w-24 bg-slate-100 rounded-full" />
                </div>
                
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-slate-50 bg-slate-50/50">
                      <div className="w-10 h-10 rounded-lg bg-white border border-slate-100 shadow-sm flex items-center justify-center">
                        <div className="w-5 h-5 bg-blue-100 rounded-md" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="h-2 w-32 bg-slate-200 rounded-full" />
                        <div className="h-2 w-20 bg-slate-100 rounded-full" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                         <CheckCircle2 className="w-4 h-4 text-green-600" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-auto bg-slate-900 rounded-xl p-6 text-white relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-8 opacity-10">
                     <Settings className="w-24 h-24" />
                   </div>
                   <p className="font-mono text-sm opacity-70 mb-2">AI Assistant</p>
                   <p className="text-lg font-medium">"I can help you map your contact CSV columns to Karbon fields..."</p>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="py-24 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <Card key={i} className="p-8 border-none shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white/50 backdrop-blur-sm">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-6 text-primary">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
