"use client";

import { useEffect, useState } from "react";
import { Plus, Clock, Target, Bell, CheckCircle2, Calendar } from "lucide-react";
import { useAuth } from "@/store/useAuth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";
import MiniCalendar from "@/components/MiniCalendar";
import Link from "next/link";
import TaskModal from "@/components/TaskModal";
import CreateGoalModal from "@/components/CreateGoalModal";
import EventModal from "@/components/EventModal";

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [goalSummary, setGoalSummary] = useState<any>(null);
  const [upcomingCount, setUpcomingCount] = useState<number>(0);

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchAllData = async () => {
      try {
        const [resSummary, resUpcoming, resGoal] = await Promise.all([
          fetch("/api/dashboard/summary"),
          fetch("/api/schedule/upcoming"),
          fetch("/api/goals/summary")
        ]);

        if (resSummary.ok) {
          const data = await resSummary.json();
          setSummary(data.data || data);
        }

        if (resUpcoming.ok) {
          const data = await resUpcoming.json();
          setUpcomingCount(data.count || 0);
        }

        if (resGoal.ok) {
          const data = await resGoal.json();
          setGoalSummary(data.data || data);
        }
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      }
    };

    fetchAllData();

    // Set up real-time websocket-driven event listeners for immediate updates!
    const handleUpdate = () => fetchAllData();
    window.addEventListener("dashboard_update_sync", handleUpdate);

    // Fallback slow poll for edge cases (e.g., computer waking from sleep)
    const pollInterval = setInterval(fetchAllData, 60000); 

    return () => {
      window.removeEventListener("dashboard_update_sync", handleUpdate);
      clearInterval(pollInterval);
    };
  }, []);

  if (!user || !summary) {
    return <div className="animate-pulse space-y-8">
      <div className="h-10 bg-primary/10 rounded w-1/3"></div>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-card/70 rounded-[1.4rem] border border-border/60"></div>)}
      </div>
    </div>;
  }

  // Data for Recharts Goal Progress
  const baseGoalProgress = goalSummary?.overall_progress_percentage || 0;
  
  // Calculate system usage contribution
  // The user requested that the goal progress percentage increases as per the user's usage of the system.
  // We calculate total interactions in the last 7 days.
  const recentInteractions = (summary?.activity_history || []).reduce(
    (acc: number, curr: any) => acc + (curr.interactions || 0), 0
  );
  
  // Every interaction in the last 7 days adds a 2% boost to the base goal progress 
  // or acts as the main progress if there are no goals yet.
  const usageBonus = Math.min(recentInteractions * 2, 100);
  
  const hasGoals = (summary?.goals_breakdown?.active || 0) + (summary?.goals_breakdown?.completed || 0) > 0;
  
  // If they have goals, blend it so usage boosts the progress. If no goals, use pure usage bonus.
  const progressPercent = hasGoals 
    ? Math.min(Math.round((baseGoalProgress * 0.7) + (usageBonus * 0.3)), 100)
    : Math.min(Math.round(usageBonus), 100);

  const goalProgressData = [
    { name: "Progress", value: progressPercent, color: "var(--primary)" },
    { name: "Pending", value: 100 - progressPercent, color: "var(--secondary)" },
  ];

  // Calculate totals for correct percentages
  const totalTasks = (summary.tasks_breakdown?.pending || 0) + (summary.tasks_breakdown?.in_progress || 0) + (summary.tasks_breakdown?.completed || 0) || 1;
  const totalGoals = (summary.goals_breakdown?.active || 0) + (summary.goals_breakdown?.completed || 0) + (summary.goals_breakdown?.abandoned || 0) || 1;

  return (
    <div className="relative h-full flex flex-col space-y-8">
      <div className="absolute inset-x-0 -top-6 h-36 pointer-events-none bg-[linear-gradient(to_bottom,rgba(59,130,246,0.08),transparent)]" />
      {/* Header */}
      <div className="relative z-10 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/70 border border-border/70 text-xs font-medium uppercase tracking-[0.18em] text-primary shadow-sm backdrop-blur-xl">
          Daily command center
        </div>
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Welcome back, {(user.full_name || user.email || "User").split(' ')[0]}</h1>
        <p className="text-muted-foreground text-lg max-w-2xl">Here&apos;s what&apos;s happening with your projects today.</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card p-6 flex flex-col relative overflow-hidden group border-border/70">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-muted-foreground tracking-wide text-sm uppercase">Tasks (Today)</h3>
            <CheckCircle2 className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-bold">{summary.tasks_count || summary.tasks_created_today || 0}</div>
            <span className="text-sm font-medium text-muted-foreground">due/created</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2 font-medium bg-primary/5 w-fit px-2 py-1 rounded-md">
            {summary.tasks_completed_today || 0} completed today
          </p>
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
        </div>

        <div className="glass-card p-6 flex flex-col relative overflow-hidden group border-border/70">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-muted-foreground tracking-wide text-sm uppercase">Upcoming Events</h3>
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-bold">{upcomingCount}</div>
            <span className="text-sm font-medium text-muted-foreground">scheduled</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2 font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 w-fit px-2 py-1 rounded-md">
            {summary.events_today || 0} happening today
          </p>
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
        </div>

        <div className="glass-card p-6 flex flex-col relative overflow-hidden group border-border/70">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-muted-foreground tracking-wide text-sm uppercase">
              {summary.quick_stats_label}
            </h3>
            <Target className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-bold">{summary.quick_stats_value}</div>
            <span className="text-sm font-medium text-muted-foreground">pending</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2 font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 w-fit px-2 py-1 rounded-md">
            {summary.pending_goals || 0} total active goals
          </p>
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
        </div>

        <div className="glass-card p-6 flex flex-col relative overflow-hidden group border-border/70">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-muted-foreground tracking-wide text-sm uppercase">Notifications</h3>
            <Bell className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-bold">{summary.unread_notifications}</div>
            <span className="text-sm font-medium text-muted-foreground">unread</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2 font-medium bg-red-500/10 text-red-600 dark:text-red-400 w-fit px-2 py-1 rounded-md">
            Check action items
          </p>
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Goals Progress Chart */}
        <div className="glass-card p-6 lg:col-span-1 flex flex-col items-center justify-center border-border/70">
          <h3 className="font-semibold text-lg self-start mb-2">Goal Progress</h3>
          <p className="text-sm text-muted-foreground self-start mb-6">Driven by targets & system usage.</p>
          <div style={{ position: "relative", width: "100%", height: 200 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <PieChart>
                <Pie
                  data={goalProgressData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {goalProgressData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--card)', 
                    borderColor: 'var(--border)',
                    borderRadius: '12px' 
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-center">
            <span className="text-2xl font-bold">{progressPercent}%</span>
            <span className="text-sm text-muted-foreground ml-2">Completed</span>
          </div>
        </div>

        {/* Dynamic Widget with Mini Calendar */}
        <div className="glass-card p-6 lg:col-span-2 flex flex-col border-border/70">
          <h3 className="font-semibold text-lg mb-2">Upcoming Schedule</h3>
          <p className="text-sm text-muted-foreground mb-6">Quick view of your timeline.</p>
          
          <div className="flex-1 bg-background/60 rounded-[1.25rem] border border-border/60 overflow-hidden shadow-inner">
            <MiniCalendar />
          </div>
        </div>
      </div>

      {/* System Usage & Interactions Breakdown */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* System Activity Chart */}
        <div className="glass-card p-6 flex flex-col border-border/70">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">System Usage</h3>
            <span className="text-xs font-medium px-2 py-1 bg-primary/10 text-primary rounded-full">Last 7 Days</span>
          </div>
          <p className="text-sm text-muted-foreground mb-6">Your daily interactions and overall activity.</p>
          <div className="w-full flex-1 min-h-[180px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={summary.activity_history || []} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <Tooltip
                  cursor={{ fill: 'var(--muted)', opacity: 0.2 }}
                  contentStyle={{ 
                    backgroundColor: 'var(--card)', 
                    borderColor: 'var(--border)',
                    borderRadius: '12px' 
                  }}
                />
                <Bar dataKey="interactions" name="Activities" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col border-border/70">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Task Status</h3>
            <span className="text-xs font-medium px-2 py-1 bg-primary/10 text-primary rounded-full">All Tasks</span>
          </div>
          <p className="text-sm text-muted-foreground mb-6">Track your task interactions and completion rates.</p>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Pending</span>
              <span className="text-sm font-bold text-muted-foreground">{summary.tasks_breakdown?.pending || 0}</span>
            </div>
            <div className="w-full bg-secondary/30 rounded-full h-2">
              <div className="bg-yellow-500 h-2 rounded-full" style={{ width: `${((summary.tasks_breakdown?.pending || 0) / totalTasks) * 100}%` }}></div>
            </div>
            
            <div className="flex items-center justify-between mt-4">
              <span className="text-sm font-medium">In Progress</span>
              <span className="text-sm font-bold text-blue-500">{summary.tasks_breakdown?.in_progress || 0}</span>
            </div>
            <div className="w-full bg-secondary/30 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${((summary.tasks_breakdown?.in_progress || 0) / totalTasks) * 100}%` }}></div>
            </div>
            
            <div className="flex items-center justify-between mt-4">
              <span className="text-sm font-medium">Completed</span>
              <span className="text-sm font-bold text-green-500">{summary.tasks_breakdown?.completed || 0}</span>
            </div>
            <div className="w-full bg-secondary/30 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: `${((summary.tasks_breakdown?.completed || 0) / totalTasks) * 100}%` }}></div>
            </div>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Goal Status</h3>
            <span className="text-xs font-medium px-2 py-1 bg-primary/10 text-primary rounded-full">All Goals</span>
          </div>
          <p className="text-sm text-muted-foreground mb-6">Track your goals and career pursuits over time.</p>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Active Pursuits</span>
              <span className="text-sm font-bold text-blue-500">{summary.goals_breakdown?.active || 0}</span>
            </div>
            <div className="w-full bg-secondary/30 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${((summary.goals_breakdown?.active || 0) / totalGoals) * 100}%` }}></div>
            </div>
            
            <div className="flex items-center justify-between mt-4">
              <span className="text-sm font-medium">Completed</span>
              <span className="text-sm font-bold text-green-500">{summary.goals_breakdown?.completed || 0}</span>
            </div>
            <div className="w-full bg-secondary/30 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: `${((summary.goals_breakdown?.completed || 0) / totalGoals) * 100}%` }}></div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <span className="text-sm font-medium">Abandoned</span>
              <span className="text-sm font-bold text-red-500">{summary.goals_breakdown?.abandoned || 0}</span>
            </div>
            <div className="w-full bg-secondary/30 rounded-full h-2">
              <div className="bg-red-500 h-2 rounded-full" style={{ width: `${((summary.goals_breakdown?.abandoned || 0) / totalGoals) * 100}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Active Goals */}
      {goalSummary?.top_active_goals?.length > 0 && (
        <div className="mb-20 md:mb-8 relative z-10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-xl">Top Active Goals</h3>
            <Link href="/dashboard/goals">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {goalSummary.top_active_goals.map((goal: any) => {
              const p = goal.target_value > 0 ? (goal.current_value / goal.target_value) * 100 : 0;
              return (
                <Link href={`/dashboard/goals/${goal.id}`} key={goal.id}>
                  <div className="glass-card p-5 h-full flex flex-col hover:-translate-y-1 transition-transform border-border/70">
                    <h4 className="font-bold mb-1 line-clamp-1">{goal.title}</h4>
                    <p className="text-xs text-muted-foreground mb-4">Target: {goal.target_value} {goal.unit}</p>
                    <div className="mt-auto">
                      <div className="flex justify-between text-xs mb-1.5">
                        <span>{goal.current_value}</span>
                        <span className="text-primary font-bold">{Math.min(Math.round(p), 100)}%</span>
                      </div>
                      <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(p, 100)}%` }} />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating Action Button (FAB) */}
      <DropdownMenu>
        <DropdownMenuTrigger
          className="fixed bottom-20 md:bottom-10 right-6 md:right-10 w-14 h-14 rounded-full shadow-2xl shadow-primary/30 p-0 flex items-center justify-center group bg-primary text-primary-foreground hover:bg-primary/90 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus className="w-6 h-6 group-hover:scale-125 group-hover:rotate-90 transition-transform duration-300" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 rounded-2xl border-border/70 bg-background/95 backdrop-blur-2xl" sideOffset={16}>
          <DropdownMenuItem className="cursor-pointer font-medium py-3" onClick={() => setIsTaskModalOpen(true)}>
            <CheckCircle2 className="mr-2 h-4 w-4 text-primary" />
            <span>Create Task</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer font-medium py-3" onClick={() => setIsEventModalOpen(true)}>
            <Calendar className="mr-2 h-4 w-4 text-blue-500" />
            <span>Schedule Event</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer font-medium py-3" onClick={() => setIsGoalModalOpen(true)}>
            <Target className="mr-2 h-4 w-4 text-purple-500" />
            <span>Set New Goal</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <TaskModal 
        isOpen={isTaskModalOpen} 
        onClose={() => setIsTaskModalOpen(false)} 
        onTaskCreated={() => { /* Real-time signals will auto-update the page anyway */ }} 
      />
      
      <CreateGoalModal 
        isOpen={isGoalModalOpen} 
        onClose={() => setIsGoalModalOpen(false)} 
        onGoalCreated={() => {}} 
      />
      
      <EventModal 
        isOpen={isEventModalOpen} 
        onClose={() => setIsEventModalOpen(false)} 
        onEventCreated={() => {}} 
      />
    </div>
  );
}
