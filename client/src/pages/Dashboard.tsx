import { Layout } from "@/components/Layout";
import { useSteps, useProgress } from "@/hooks/use-steps";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, CheckCircle, CircleDashed, PlayCircle, Loader2 } from "lucide-react";

export default function Dashboard() {
  const { data: steps, isLoading: loadingSteps } = useSteps();
  const { data: progressList, isLoading: loadingProgress } = useProgress();

  if (loadingSteps || loadingProgress) {
    return (
      <Layout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const totalSteps = steps?.length || 0;
  const completedSteps = progressList?.filter(p => p.status === "completed" || p.status === "skipped").length || 0;
  const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  // Find next actionable step
  const nextStep = steps?.find(step => {
    const prog = progressList?.find(p => p.stepId === step.id);
    return !prog || prog.status === "pending" || prog.status === "in_progress";
  });

  return (
    <Layout>
      <div className="space-y-8 pb-12">
        <div>
          <h2 className="text-3xl font-display font-bold text-slate-900">Dashboard</h2>
          <p className="text-muted-foreground mt-2">Track your implementation progress.</p>
        </div>

        {/* Progress Overview */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 border-none shadow-lg bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
            
            <CardHeader>
              <CardTitle className="text-white text-2xl">Overall Progress</CardTitle>
              <CardDescription className="text-slate-300">
                You're making great progress on your implementation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-end gap-4">
                <span className="text-6xl font-bold tracking-tighter">{progressPercent}%</span>
                <span className="text-slate-400 mb-2">completed</span>
              </div>
              <div className="space-y-2">
                <Progress value={progressPercent} className="h-3 bg-white/10" indicatorClassName="bg-primary" />
                <div className="flex justify-between text-xs text-slate-400 font-medium uppercase tracking-wider">
                  <span>Start</span>
                  <span>Finish</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-white">
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 text-green-700">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">Completed</span>
                </div>
                <span className="font-bold text-lg">{completedSteps}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 text-blue-700">
                <div className="flex items-center gap-3">
                  <PlayCircle className="w-5 h-5" />
                  <span className="font-medium">In Progress</span>
                </div>
                <span className="font-bold text-lg">
                  {progressList?.filter(p => p.status === "in_progress").length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 text-slate-700">
                <div className="flex items-center gap-3">
                  <CircleDashed className="w-5 h-5" />
                  <span className="font-medium">Remaining</span>
                </div>
                <span className="font-bold text-lg">{totalSteps - completedSteps}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Next Step */}
        {nextStep && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900">Recommended Next Step</h3>
            <Card className="border-l-4 border-l-primary shadow-md hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6 sm:p-8 flex flex-col md:flex-row gap-6 md:items-center justify-between">
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-primary">
                    {nextStep.category}
                  </div>
                  <h4 className="text-2xl font-bold text-slate-900">{nextStep.title}</h4>
                  <p className="text-muted-foreground max-w-2xl">
                    {nextStep.description}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <span className="bg-slate-100 px-2 py-1 rounded text-slate-700 font-medium">
                      Est. {nextStep.estimatedTime || "10 mins"}
                    </span>
                  </div>
                </div>
                <div className="shrink-0">
                  <Link href="/checklist">
                    <Button size="lg" className="w-full md:w-auto font-medium">
                      Go to Checklist <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}
