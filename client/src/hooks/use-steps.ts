import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type ImplementationStep, type UserProgress, type InsertUserProgress } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useSteps() {
  return useQuery({
    queryKey: [api.steps.list.path],
    queryFn: async () => {
      const res = await fetch(api.steps.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch implementation steps");
      return api.steps.list.responses[200].parse(await res.json());
    },
  });
}

export function useProgress() {
  return useQuery({
    queryKey: [api.progress.list.path],
    queryFn: async () => {
      const res = await fetch(api.progress.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch user progress");
      return api.progress.list.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateProgress() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { stepId: number; status: "pending" | "in_progress" | "completed" | "skipped"; notes?: string }) => {
      const res = await fetch(api.progress.update.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.progress.update.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to update progress");
      }
      return api.progress.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.progress.list.path] });
      // We also invalidate steps list if steps data ever included dynamic progress (optional but safe)
      queryClient.invalidateQueries({ queryKey: [api.steps.list.path] }); 
      
      toast({
        title: "Progress Updated",
        description: `Step status changed to ${data.status.replace("_", " ")}.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
