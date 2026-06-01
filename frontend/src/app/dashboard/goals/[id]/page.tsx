"use client";

import { useEffect, useState, use } from "react";
import { useAuth } from "@/store/useAuth";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Target, Calendar, Plus, CheckCircle2, Circle, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import LogProgressModal from "@/components/LogProgressModal";
import {
  RadialBarChart,
  RadialBar,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from "recharts";
import { toast } from "sonner";

export default function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  
  const [goal, setGoal] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);

  const updateGoalStatus = async (newStatus: string) => {
    if (!goal || goal.status === newStatus) return;

    try {
      const res = await fetch(`/api/goals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok || data.status === "error") {
        throw new Error(data.message || "Failed to update goal status");
      }

      setGoal((prev: any) => prev ? { ...prev, status: newStatus } : prev);
      toast.success(newStatus === "COMPLETED" ? "Goal marked complete" : "Goal updated");
    } catch {
      toast.error("Failed to update goal status");
    }
  };

  const deleteGoal = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this goal?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/goals/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete goal");
      toast.success("Goal deleted");
      router.push("/dashboard/goals");
    } catch {
      toast.error("Failed to delete goal");
    }
  };

  const fetchGoalData = async () => {
    try {
      const [goalRes, historyRes] = await Promise.all([
        fetch(`/api/goals/${id}`),
        fetch(`/api/goals/${id}/history`)
      ]);
      
      if (goalRes.ok) {
        const goalData = await goalRes.json();
        setGoal(goalData.data);
      }
      
      if (historyRes.ok) {
        const historyData = await historyRes.json();
        setHistory(historyData.data || []);
      }
    } catch (error) {
      console.error("Failed to load goal data", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoalData();
  }, [id]);

  const toggleMilestone = async (index: number) => {
    if (!goal) return;
    
    const updatedMilestones = [...goal.milestones];
    updatedMilestones[index].achieved = !updatedMilestones[index].achieved;
    
    try {
      const res = await fetch(`/api/goals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ milestones: updatedMilestones }),
      });
      if (res.ok) {
        setGoal({ ...goal, milestones: updatedMilestones });
        toast.success("Milestone updated");
      }
    } catch (e) {
      toast.error("Failed to update milestone");
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-8 h-full">
        <div className="h-10 bg-primary/10 rounded w-1/4"></div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 h-96 bg-primary/5 rounded-2xl"></div>
          <div className="lg:col-span-2 h-96 bg-primary/5 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (!goal) {
    return <div>Goal not found</div>;
  }

  const isCompleted = goal.status === 'COMPLETED';
  const targetValue = Number(goal.target_value || 0);
  const currentValue = isCompleted ? targetValue : Math.min(Number(goal.current_value || 0), targetValue);
  const progressPercentage = targetValue > 0 ? (currentValue / targetValue) * 100 : 0;

  // Format data for RadialBarChart
  const radialData = [
    {
      name: "Total",
      value: 100,
      fill: "var(--border)",
    },
    {
      name: "Progress",
      value: Math.min(isCompleted ? 100 : progressPercentage, 100),
      fill: isCompleted ? "#22c55e" : "var(--primary)",
    }
  ];

  // Format data for LineChart
  // We want to accumulate progress over time
  let runningTotal = 0;
  const timelineData = history.map(log => {
    runningTotal += log.value_added;
    return {
      date: format(new Date(log.logged_at), "MMM d"),
      value: runningTotal,
      note: log.note
    };
  });

  // If there's no history, add an initial zero point
  if (timelineData.length === 0) {
    timelineData.push({
      date: format(new Date(goal.start_date), "MMM d"),
      value: 0,
      note: "Goal started"
    });
  }

  return (
    <div className="relative h-full flex flex-col pb-20">
      <div className="mb-6">
        <Link href="/dashboard/goals" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Goals
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold tracking-tight">{goal.title}</h1>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                isCompleted ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'
              }`}>
                {goal.status}
              </span>
            </div>
            <p className="text-muted-foreground text-lg">{goal.description}</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            {!isCompleted && (
              <>
                <Button onClick={() => setIsLogModalOpen(true)} className="shadow-lg shadow-primary/20">
                  <Plus className="w-4 h-4 mr-2" />
                  Log Progress
                </Button>
                <Button
                  variant="outline"
                  className="border-green-500/30 text-green-600 hover:bg-green-500/10 hover:text-green-700"
                  onClick={() => updateGoalStatus("COMPLETED")}
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Mark Complete
                </Button>
              </>
            )}
            <Button
              variant="outline"
              className="border-red-500/30 text-red-600 hover:bg-red-500/10 hover:text-red-700"
              onClick={deleteGoal}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Goal
            </Button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Progress Ring */}
        <div className="glass-card p-6 flex flex-col items-center justify-center lg:col-span-1 relative">
          <h3 className="font-semibold text-lg self-start mb-2 w-full">Current Progress</h3>
          
          <div style={{ position: "relative", width: "100%", height: 256 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <RadialBarChart 
                cx="50%" 
                cy="50%" 
                innerRadius="70%" 
                outerRadius="100%" 
                barSize={20} 
                data={radialData}
                startAngle={90}
                endAngle={-270}
              >
                <RadialBar
                  background
                  dataKey="value"
                  cornerRadius={10}
                />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-4xl font-bold">{Math.round(progressPercentage)}%</span>
              <span className="text-sm text-muted-foreground mt-1">Completed</span>
            </div>
          </div>
          
          <div className="mt-4 flex w-full justify-between px-4 py-3 bg-background/50 rounded-xl border border-border/50">
            <div className="flex flex-col items-center">
              <span className="text-xs text-muted-foreground">Current</span>
              <span className="font-bold text-lg">{currentValue} / {targetValue} {goal.unit}</span>
            </div>
            <div className="w-px bg-border/50"></div>
            <div className="flex flex-col items-center">
              <span className="text-xs text-muted-foreground">Target</span>
              <span className="font-bold text-lg">{goal.target_value} {goal.unit}</span>
            </div>
          </div>
        </div>

        {/* Timeline Chart */}
        <div className="glass-card p-6 flex flex-col lg:col-span-2">
          <h3 className="font-semibold text-lg mb-6">Progress Timeline</h3>
          <div style={{ position: "relative", width: "100%", height: 300 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <LineChart data={timelineData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="var(--muted-foreground)" 
                  fontSize={12} 
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="var(--muted-foreground)" 
                  fontSize={12} 
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}`}
                />
                <RechartsTooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--card)', 
                    borderColor: 'var(--border)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                  }}
                  itemStyle={{ color: 'var(--foreground)' }}
                  labelStyle={{ color: 'var(--muted-foreground)', marginBottom: '4px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="var(--primary)" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: "var(--background)", stroke: "var(--primary)", strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "var(--primary)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Details & Dates */}
        <div className="glass-card p-6">
          <h3 className="font-semibold text-lg mb-4">Goal Details</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50">
              <div className="flex items-center text-muted-foreground">
                <Calendar className="w-5 h-5 mr-3" />
                <span>Start Date</span>
              </div>
              <span className="font-medium">{format(new Date(goal.start_date), "MMM d, yyyy")}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50">
              <div className="flex items-center text-muted-foreground">
                <Target className="w-5 h-5 mr-3" />
                <span>Target Date</span>
              </div>
              <span className="font-medium text-primary">{format(new Date(goal.target_date), "MMM d, yyyy")}</span>
            </div>
            
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/10 mt-4">
              <h4 className="text-sm font-semibold text-primary mb-2">Category</h4>
              <p className="text-sm">{goal.profession_category}</p>
            </div>
          </div>
        </div>

        {/* Milestones */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Milestones</h3>
            <span className="text-sm text-muted-foreground bg-background/80 px-2 py-1 rounded-md border border-border/50">
              {goal.milestones?.filter((m: any) => m.achieved).length || 0} / {goal.milestones?.length || 0} Completed
            </span>
          </div>
          
          {goal.milestones && goal.milestones.length > 0 ? (
            <div className="space-y-2">
              {goal.milestones.map((milestone: any, index: number) => (
                <div 
                  key={index} 
                  onClick={() => toggleMilestone(index)}
                  className={`flex items-start p-3 rounded-xl border transition-all cursor-pointer ${
                    milestone.achieved 
                      ? 'bg-primary/5 border-primary/20 opacity-70' 
                      : 'bg-background/50 border-border/50 hover:border-primary/50'
                  }`}
                >
                  <button className="mt-0.5 mr-3 flex-shrink-0 text-primary transition-transform hover:scale-110">
                    {milestone.achieved ? (
                      <CheckCircle2 className="w-5 h-5 fill-primary text-primary-foreground" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>
                  <div>
                    <span className={`text-sm font-medium ${milestone.achieved ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {milestone.title}
                    </span>
                    {milestone.target && (
                      <p className="text-xs text-muted-foreground mt-0.5">Target: {milestone.target}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center bg-background/30 rounded-xl border border-dashed border-border/50">
              <Target className="w-8 h-8 text-muted-foreground mb-2 opacity-50" />
              <p className="text-sm text-muted-foreground">No milestones set for this goal.</p>
            </div>
          )}
        </div>
      </div>

      <LogProgressModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        goalId={id}
        unit={goal.unit}
        onProgressLogged={fetchGoalData}
      />
    </div>
  );
}
