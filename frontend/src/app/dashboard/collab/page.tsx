"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/useAuth";
import { Users, Plus, Target, CheckCircle2, MessageSquare, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { format } from "date-fns";

export default function CollaborationPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newTitle, setNewTitle] = useState("");
  const [newProfession, setNewProfession] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchWorkspaces = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/collab");
      const data = await res.json();
      if (res.ok) {
        const rawWorkspaces = Array.isArray(data) ? data : (data.results || data.data || []);
        const dedupedWorkspaces = Array.from(new Map(
          rawWorkspaces.map((workspace: any) => [workspace.id, workspace])
        ).values());
        setWorkspaces(dedupedWorkspaces);
      }
    } catch (error) {
      toast.error("Failed to load workspaces");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const handleCreate = async () => {
    if (!newTitle.trim()) return toast.error("Workspace title is required.");
    try {
      const res = await fetch("/api/collab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, profession_type: newProfession || "General" })
      });
      if (res.ok) {
        toast.success("Workspace created!");
        setNewTitle("");
        setNewProfession("");
        setIsModalOpen(false);
        fetchWorkspaces();
      } else {
        toast.error("Failed to create workspace.");
      }
    } catch {
      toast.error("An error occurred.");
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.06),_transparent_24%)]" />
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/70 border border-border/70 text-xs font-medium uppercase tracking-[0.18em] text-primary shadow-sm backdrop-blur-xl mb-3">
            Shared spaces
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Collaboration Hub</h1>
          <p className="text-muted-foreground mt-1">Manage shared workspaces and collaborate with your team.</p>
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger render={<Button className="gap-2 rounded-full shadow-lg shadow-primary/15" />}>
              <Plus className="w-4 h-4" /> Create Workspace
          </DialogTrigger>
            <DialogContent className="rounded-[1.4rem] border-border/70 bg-background/95 backdrop-blur-2xl">
            <DialogHeader>
              <DialogTitle>Create New Workspace</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Workspace Title</label>
                <Input placeholder="e.g. Marketing Q3 Campaign" value={newTitle} onChange={e => setNewTitle(e.target.value)} className="bg-background/60 h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Profession / Category (Optional)</label>
                <Input placeholder="e.g. Design, Engineering" value={newProfession} onChange={e => setNewProfession(e.target.value)} className="bg-background/60 h-12 rounded-xl" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-full">Cancel</Button>
              <Button onClick={handleCreate} className="rounded-full shadow-lg shadow-primary/15">Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse relative z-10">
           {[1, 2, 3].map(i => <div key={i} className="h-40 bg-card/70 rounded-[1.4rem] border border-border/70" />)}
        </div>
      ) : workspaces.length === 0 ? (
        <div className="text-center py-20 bg-card/60 rounded-[1.4rem] border border-border/70 border-dashed relative z-10">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary/10">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No Workspaces Yet</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            Create a workspace to start collaborating with others, assigning tasks, and sharing progress.
          </p>
          <Button onClick={() => setIsModalOpen(true)} className="rounded-full shadow-lg shadow-primary/15">Create First Workspace</Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
          {workspaces.map((ws) => (
            <Card key={ws.id} className="hover:shadow-lg transition-all duration-300 border-border/70 rounded-[1.4rem] bg-card/90">
              <CardHeader className="pb-4">
                <CardTitle className="flex justify-between items-start">
                  <span className="truncate pr-2">{ws.title}</span>
                  <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full uppercase tracking-[0.18em]">
                    {ws.profession_type}
                  </span>
                </CardTitle>
                <CardDescription>
                  Owner: {ws.owner?.username || "Unknown"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 text-sm text-muted-foreground mt-2">
                   <div className="flex items-center gap-1">
                     <Users className="w-4 h-4" /> {ws.members?.length || 0} Members
                   </div>
                   <div className="flex items-center gap-1">
                     <Briefcase className="w-4 h-4" /> Shared Tasks
                   </div>
                </div>
                 <Button variant="secondary" className="w-full mt-6 gap-2 rounded-full" onClick={() => router.push(`/dashboard/collab/${ws.id}`)}>
                   Enter Workspace
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
