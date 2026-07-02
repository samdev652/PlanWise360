"use client";

import { useEffect, useState } from "react";
import { Plus, Target, CheckCircle2, TrendingUp, Calendar, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/store/useAuth";
import CreateGoalModal from "@/components/CreateGoalModal";
import Link from "next/link";
import { format } from "date-fns";
import { toast } from "sonner";

export default function GoalsPage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<any[]>([]);
  const [filter, setFilter] = useState("ACTIVE");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchGoals = async () => {
    setIsLoading(true);
    try {
      let url = "/api/goals";
      if (filter !== "ALL") {
        url += `?status=${filter}`;
      }
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const parsedGoals = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : (Array.isArray(data.data) ? data.data : (data.data?.results ? data.data.results : [])));
        setGoals(parsedGoals);
      }
    } catch (error) {
      console.error("Failed to load goals", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [filter]);

  const updateGoalStatus = async (goalId: string, newStatus: string) => {
    const previousGoal = goals.find(goal => goal.id === goalId);
    if (!previousGoal || previousGoal.status === newStatus) return;

    setGoals(prev => prev.map(goal => goal.id === goalId ? { ...goal, status: newStatus } : goal));

    try {
      const res = await fetch(`/api/goals/${goalId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        throw new Error("Failed to update goal status");
      }

      if (filter !== "ALL" && newStatus !== filter) {
        setGoals(prev => prev.filter(goal => goal.id !== goalId));
      }
      toast.success(newStatus === "COMPLETED" ? "Goal marked complete" : "Goal updated");
    } catch {
      setGoals(prev => prev.map(goal => goal.id === goalId ? previousGoal : goal));
      toast.error("Failed to update goal status");
    }
  };

  const deleteGoal = async (goalId: string) => {
    try {
      const res = await fetch(`/api/goals/${goalId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete goal");
      setGoals(prev => prev.filter(goal => goal.id !== goalId));
      toast.success("Goal deleted");
    } catch {
      toast.error("Failed to delete goal");
    }
  };

  if (!user) return null;

  return (
    <div className="relative h-full flex flex-col space-y-8">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.06),_transparent_24%)]" />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/70 border border-border/70 text-xs font-medium uppercase tracking-[0.18em] text-primary shadow-sm backdrop-blur-xl mb-3">
            Goal tracker
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Your Goals</h1>
          <p className="text-muted-foreground mt-1 text-lg">Set targets and track your progress.</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} className="w-full md:w-auto shadow-lg shadow-primary/15 rounded-full">
          <Plus className="w-4 h-4 mr-2" />
          Create Goal
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 bg-background/70 p-1 rounded-full w-fit border border-border/70 backdrop-blur-xl relative z-10">
        {['ACTIVE', 'COMPLETED', 'ALL'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === status 
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/10' 
                : 'hover:bg-accent text-muted-foreground hover:text-foreground'
            }`}
          >
            {status.charAt(0) + status.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse relative z-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 bg-card/70 rounded-[1.4rem] border border-border/70"></div>
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center glass-card border-border/70 relative z-10">
          <Target className="w-16 h-16 text-muted-foreground mb-4 opacity-50" />
          <h3 className="text-xl font-semibold mb-2">No goals available</h3>
          <p className="text-muted-foreground max-w-sm mb-6">
            {filter === "ALL"
              ? "You haven't set any goals yet. Start by creating a target to track your progress."
              : `You don't have any ${filter.toLowerCase()} goals right now.`}
          </p>
          {filter !== "COMPLETED" && (
            <Button onClick={() => setIsCreateModalOpen(true)} variant="outline" className="rounded-full bg-background/70 backdrop-blur-xl">
              <Plus className="w-4 h-4 mr-2" />
              Create your first goal
            </Button>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
          {goals.map((goal) => {
            const displayTarget = Number(goal.target_value || 0);
            const displayCurrent = goal.status === 'COMPLETED' ? displayTarget : Math.min(Number(goal.current_value || 0), displayTarget);
            const progress = displayTarget > 0 ? (displayCurrent / displayTarget) * 100 : 0;
            const isCompleted = goal.status === 'COMPLETED';

            return (
              <Link href={`/dashboard/goals/${goal.id}`} key={goal.id}>
                <div className={`glass-card p-6 h-full flex flex-col group transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 border-border/70 ${isCompleted ? 'opacity-80' : ''}`}>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 rounded-xl bg-primary/10 text-primary">
                      {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <TrendingUp className="w-5 h-5" />}
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isCompleted ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'
                    }`}>
                      {goal.status}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors line-clamp-1">{goal.title}</h3>
                  <p className="text-sm text-muted-foreground mb-6 line-clamp-2 min-h-[40px]">{goal.description || "No description provided."}</p>
                  
                  <div className="mt-auto space-y-4">
                    <div className="flex justify-between items-end text-sm">
                      <div className="font-medium text-2xl">
                        {displayCurrent}
                        <span className="text-muted-foreground text-sm font-normal ml-1">/ {displayTarget} {goal.unit}</span>
                      </div>
                      <div className="font-bold text-primary">{Math.min(Math.round(isCompleted ? 100 : progress), 100)}%</div>
                    </div>
                    
                    <div className="h-2.5 w-full bg-secondary/50 rounded-full overflow-hidden border border-border/60">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${isCompleted ? 'bg-green-500' : 'bg-primary'}`} 
                        style={{ width: `${Math.min(isCompleted ? 100 : progress, 100)}%` }}
                      />
                    </div>
                    
                    <div className="flex items-center text-xs text-muted-foreground pt-2 border-t border-border/50">
                      <Calendar className="w-3.5 h-3.5 mr-1.5" />
                      Due {format(new Date(goal.target_date), 'MMM d, yyyy')}
                    </div>

                    <div className="flex gap-2 mt-2">
                      {!isCompleted && (
                        <Button
                          type="button"
                          variant="outline"
                          className="flex-1 border-green-500/30 text-green-600 hover:bg-green-500/10 hover:text-green-700"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            updateGoalStatus(goal.id, "COMPLETED");
                          }}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Complete
                        </Button>
                      )}
                      
                      <Button
                        type="button"
                        variant="outline"
                        className={`border-red-500/30 text-red-600 hover:bg-red-500/10 hover:text-red-700 ${isCompleted ? 'flex-1' : 'px-3'}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          deleteGoal(goal.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                        {isCompleted && <span className="ml-2">Delete</span>}
                      </Button>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <CreateGoalModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        onGoalCreated={fetchGoals} 
      />
    </div>
  );
}
