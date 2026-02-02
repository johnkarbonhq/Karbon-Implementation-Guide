import { Layout } from "@/components/Layout";
import { useSteps, useProgress, useUpdateProgress } from "@/hooks/use-steps";
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, Circle, Clock, MessageSquare, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

export default function Checklist() {
  const { data: steps, isLoading: loadingSteps } = useSteps();
  const { data: progressList, isLoading: loadingProgress } = useProgress();
  const updateProgress = useUpdateProgress();

  const groupedSteps = useMemo(() => {
    if (!steps) return {};
    return steps.reduce((acc, step) => {
      if (!acc[step.category]) acc[step.category] = [];
      acc[step.category].push(step);
      return acc;
    }, {} as Record<string, typeof steps>);
  }, [steps]);

  if (loadingSteps || loadingProgress) {
    return (
      <Layout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const getStatus = (stepId: number) => {
    return progressList?.find(p => p.stepId === stepId)?.status || "pending";
  };

  const handleStatusChange = (stepId: number, newStatus: "pending" | "in_progress" | "completed") => {
    updateProgress.mutate({ stepId, status: newStatus });
  };

  const statusColors = {
    pending: "bg-slate-100 text-slate-600 border-slate-200",
    in_progress: "bg-blue-50 text-blue-700 border-blue-200",
    completed: "bg-green-50 text-green-700 border-green-200",
    skipped: "bg-yellow-50 text-yellow-700 border-yellow-200",
  };

  return (
    <Layout>
      <div className="space-y-8 pb-20">
        <div>
          <h2 className="text-3xl font-display font-bold text-slate-900">Implementation Checklist</h2>
          <p className="text-muted-foreground mt-2">Follow these steps to configure your Karbon instance.</p>
        </div>

        <div className="space-y-8">
          {Object.entries(groupedSteps).map(([category, categorySteps]) => (
            <div key={category} className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900 border-b pb-2">{category}</h3>
              
              <Accordion type="single" collapsible className="space-y-4">
                {categorySteps.sort((a,b) => a.order - b.order).map((step) => {
                  const status = getStatus(step.id);
                  const isCompleted = status === "completed";

                  return (
                    <AccordionItem 
                      key={step.id} 
                      value={step.id.toString()}
                      className="border rounded-xl bg-white shadow-sm overflow-hidden data-[state=open]:ring-2 data-[state=open]:ring-primary/20 transition-all"
                    >
                      <AccordionTrigger className="px-6 py-4 hover:bg-slate-50 hover:no-underline">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full text-left">
                          <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors",
                            isCompleted ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-400"
                          )}>
                            {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-sm font-bold">{step.order}</span>}
                          </div>
                          
                          <div className="flex-1">
                            <h4 className={cn("font-semibold text-lg", isCompleted && "text-muted-foreground line-through")}>
                              {step.title}
                            </h4>
                          </div>

                          <Badge variant="outline" className={cn("ml-auto shrink-0 uppercase text-[10px] tracking-wider font-bold h-6", statusColors[status as keyof typeof statusColors])}>
                            {status.replace("_", " ")}
                          </Badge>
                        </div>
                      </AccordionTrigger>
                      
                      <AccordionContent className="px-6 pb-6 pt-2 border-t bg-slate-50/50">
                        <div className="pl-0 sm:pl-12 space-y-6">
                          <p className="text-slate-600 leading-relaxed text-base">
                            {step.description}
                          </p>
                          
                          <div className="flex flex-wrap items-center gap-4">
                            {step.docUrl && (
                              <a 
                                href={step.docUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-sm font-medium text-primary hover:underline"
                              >
                                View Documentation <ExternalLink className="ml-1 w-3 h-3" />
                              </a>
                            )}
                            <span className="text-sm text-muted-foreground flex items-center">
                              <Clock className="w-3 h-3 mr-1" /> Est. {step.estimatedTime}
                            </span>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-3 pt-2">
                             {status !== "completed" ? (
                               <Button 
                                 onClick={() => handleStatusChange(step.id, "completed")}
                                 disabled={updateProgress.isPending}
                                 className="bg-primary hover:bg-primary/90"
                               >
                                 {updateProgress.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                                 Mark Complete
                               </Button>
                             ) : (
                               <Button 
                                 variant="outline"
                                 onClick={() => handleStatusChange(step.id, "in_progress")}
                                 disabled={updateProgress.isPending}
                               >
                                 <Circle className="w-4 h-4 mr-2" />
                                 Mark Incomplete
                               </Button>
                             )}

                             <Link href={`/assistant?context=${encodeURIComponent(step.title)}`}>
                               <Button variant="secondary" className="w-full sm:w-auto">
                                 <MessageSquare className="w-4 h-4 mr-2" />
                                 Ask AI Assistant
                               </Button>
                             </Link>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
