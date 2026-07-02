"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";

export default function CreateGoalModal({ isOpen, onClose, onGoalCreated }: { isOpen: boolean, onClose: () => void, onGoalCreated: () => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    target_value: "",
    unit: "",
    start_date: "",
    target_date: "",
  });
  
  const [milestones, setMilestones] = useState<{title: string, target: number | null, achieved: boolean}[]>([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");

  const addMilestone = () => {
    if (newMilestoneTitle.trim() === "") return;
    setMilestones([...milestones, { title: newMilestoneTitle.trim(), target: null, achieved: false }]);
    setNewMilestoneTitle("");
  };

  const removeMilestone = (index: number) => {
    setMilestones(milestones.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          target_value: parseFloat(formData.target_value),
          milestones
        }),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        toast.success("Goal created successfully");
        onGoalCreated();
        onClose();
        setFormData({
          title: "",
          description: "",
          target_value: "",
          unit: "",
          start_date: "",
          target_date: "",
        });
        setMilestones([]);
      } else {
        toast.error(data.message || "Failed to create goal");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-background/95 backdrop-blur-2xl border-border/70 rounded-[1.4rem] max-h-[90vh] overflow-y-auto shadow-2xl shadow-slate-900/10">
        <DialogHeader>
          <DialogTitle>Create New Goal</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input 
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="E.g., Read 20 books"
              className="bg-background/60 h-12 rounded-xl"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Description</Label>
            <Input 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Additional details..."
              className="bg-background/60 h-12 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Target Value</Label>
              <Input 
                type="number"
                step="any"
                required
                value={formData.target_value}
                onChange={(e) => setFormData({ ...formData, target_value: e.target.value })}
                placeholder="20"
                className="bg-background/60 h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Unit</Label>
              <Input 
                required
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="books, kg, etc."
                className="bg-background/60 h-12 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input 
                type="date"
                required
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="bg-background/60 h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Target Date</Label>
              <Input 
                type="date"
                required
                value={formData.target_date}
                onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
                className="bg-background/60 h-12 rounded-xl"
              />
            </div>
          </div>

          {/* Milestones Builder */}
          <div className="space-y-2 pt-2 border-t border-border/60">
            <Label>Milestones (Optional)</Label>
            <div className="flex gap-2">
              <Input 
                value={newMilestoneTitle}
                onChange={(e) => setNewMilestoneTitle(e.target.value)}
                placeholder="E.g., Read first 5 books"
                className="bg-background/60 h-12 rounded-xl"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addMilestone();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={addMilestone}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {milestones.length > 0 && (
              <div className="space-y-2 mt-2">
                {milestones.map((m, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-primary/5 border border-primary/10">
                    <span className="text-sm">{m.title}</span>
                    <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => removeMilestone(idx)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="ghost" onClick={onClose} className="rounded-full">Cancel</Button>
            <Button type="submit" disabled={isLoading} className="bg-primary text-primary-foreground rounded-full shadow-lg shadow-primary/15">
              {isLoading ? "Saving..." : "Create Goal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
