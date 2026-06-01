"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/useAuth";
import { 
  ArrowLeft, 
  Users, 
  Briefcase, 
  Clock, 
  Settings, 
  CheckCircle2, 
  Circle,
  Plus,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { format } from "date-fns";

export default function WorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [workspace, setWorkspace] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthLoading || !user) return;

    fetchWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedParams.id, isAuthLoading, user]);

  useEffect(() => {
    const pollInterval = window.setInterval(() => {
      fetchWorkspace();
    }, 15000);

    return () => {
      window.clearInterval(pollInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedParams.id]);

  const fetchWorkspace = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/collab/${resolvedParams.id}`);
      if (!res.ok) {
        toast.error("Workspace not found.");
        router.push("/dashboard/collab");
        return;
      }
      const data = await res.json();
      setWorkspace(data);
    } catch (error) {
      toast.error("Failed to load workspace details.");
    } finally {
      setIsLoading(false);
    }
  };

  const promptAndAddMember = async () => {
    const email = window.prompt("Enter the email address of the user to invite to this workspace:");
    if (!email?.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/collab/${resolvedParams.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "add_member", email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok || data.status === "error") {
        toast.error(data.message || "Failed to add member.");
        return;
      }
      toast.success(data.message || "Member invited.");
      fetchWorkspace();
    } catch {
      toast.error("Failed to invite member.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const promptAndAddTask = async () => {
    const taskIdentifier = window.prompt("Enter the task title to create or share (you can also paste an existing task UUID or exact title):");
    if (!taskIdentifier?.trim()) return;
    const category = window.prompt("Optional task category (e.g. General, Planning, Review):") || "General";
    const description = window.prompt("Optional task description:") || "";
    const dueDate = window.prompt("Optional due date (YYYY-MM-DD):") || "";
    const assignedToEmail = window.prompt("Enter the email of the workspace member who should receive it (leave blank for yourself):") || "";
    const note = window.prompt("Optional note for this shared task:") || "";

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/collab/${resolvedParams.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_task",
          task_id: taskIdentifier.trim(),
          task_title: taskIdentifier.trim(),
          category: category.trim(),
          description: description.trim(),
          due_date: dueDate.trim(),
          assigned_to_email: assignedToEmail.trim(),
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.status === "error") {
        toast.error(data.message || "Failed to add task.");
        return;
      }
      toast.success(data.message || "Task shared.");
      fetchWorkspace();
    } catch {
      toast.error("Failed to share task.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 bg-card rounded"></div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="h-40 bg-card rounded-xl"></div>
            <div className="h-64 bg-card rounded-xl"></div>
          </div>
          <div className="space-y-6">
            <div className="h-48 bg-card rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!workspace) return null;

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard/collab")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{workspace.title}</h1>
            <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full uppercase tracking-wider font-semibold">
              {workspace.profession_type}
            </span>
          </div>
          <p className="text-muted-foreground mt-1">
            Owned by {workspace.owner?.full_name || workspace.owner?.email || "Unknown"} • Created {format(new Date(workspace.created_at), "MMM d, yyyy")}
          </p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline"><Settings className="w-4 h-4 mr-2" /> Settings</Button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Main Workspace Area */}
          <Card className="h-full min-h-[400px]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-xl">Shared Tasks</CardTitle>
                <CardDescription>Tasks collaborating on within {workspace.title}</CardDescription>
              </div>
              <Button size="sm" onClick={promptAndAddTask} disabled={isSubmitting}>
                <Plus className="w-4 h-4 mr-2" /> Add Task
              </Button>
            </CardHeader>
            <CardContent>
              {workspace.shared_tasks?.length > 0 ? (
                <div className="space-y-3">
                  {workspace.shared_tasks.map((sharedTask: any) => (
                    <div key={sharedTask.id} className="rounded-xl border border-border/50 bg-background/50 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-sm flex items-center gap-2">
                            <CheckCircle2 className={`w-4 h-4 ${sharedTask.status === 'COMPLETED' ? 'text-green-500' : 'text-primary'}`} />
                            {sharedTask.title}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-1">
                            {sharedTask.category} • {sharedTask.priority}
                          </p>
                        </div>
                        <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                          {sharedTask.status}
                        </span>
                      </div>
                      {sharedTask.description && (
                        <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{sharedTask.description}</p>
                      )}
                      <div className="flex items-center justify-between gap-3 mt-4 text-xs text-muted-foreground">
                        <span>
                          Assigned to: {sharedTask.assigned_to?.full_name || sharedTask.assigned_to?.email || 'Unknown'}
                        </span>
                        <span>
                          Shared {format(new Date(sharedTask.assigned_at), 'MMM d, yyyy')}
                        </span>
                      </div>
                      {sharedTask.note && (
                        <p className="text-xs text-muted-foreground mt-2 italic">{sharedTask.note}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 text-muted-foreground">
                  <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No shared tasks yet.</p>
                  <p className="text-sm">Start collaborating by assigning tasks to members.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Members Area */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" /> 
                Members ({workspace.members?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {workspace.members && workspace.members.map((member: any) => (
                  <div key={member.email} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">
                      {(member.full_name || member.email || "?")[0].toUpperCase()}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-medium truncate">{member.full_name || "Unknown"}</p>
                      <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-4 border-dashed" onClick={promptAndAddMember} disabled={isSubmitting}>
                <UserPlus className="w-4 h-4 mr-2" /> Invite Member
              </Button>
            </CardContent>
          </Card>

          {/* Activity Feed Snippet */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" /> 
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-3 relative">
                  <div className="w-2 h-2 mt-2 rounded-full bg-primary" />
                  <div>
                    <p className="text-sm">Workspace created</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(workspace.created_at), "MMM d, yyyy")}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}