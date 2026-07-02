"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function TaskModal({ isOpen, onClose, onTaskCreated }: { isOpen: boolean, onClose: () => void, onTaskCreated: () => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    priority: "MEDIUM",
    status: "PENDING",
    due_date: "",
    due_time: "",
  });
  const [selectedReminder, setSelectedReminder] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      // Fetch user specific categories
      fetch("/api/tasks/categories")
        .then((res) => res.json())
        .then((data) => {
          if (data.status === "success") {
            setCategories(data.data);
            if (data.data.length > 0) {
              setFormData((prev) => ({ ...prev, category: data.data[0] }));
            }
          }
        });
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Clean up empty date/time strings
    const payload: any = { ...formData };
    if (!payload.due_date) delete payload.due_date;
    if (!payload.due_time) delete payload.due_time;

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        // If a reminder was selected, save it
        if (selectedReminder) {
          try {
            await fetch("/api/reminders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title: selectedReminder.label,
                message: selectedReminder.reason,
                remind_at: selectedReminder.remind_at,
                linked_task: data.data.id,
                is_ai_suggested: true,
                delivery_method: "IN_APP"
              })
            });
          } catch (e) {
            console.error("Failed to save reminder", e);
          }
        }

        toast.success("Task created successfully");
        onTaskCreated();
        onClose();
        // Reset form
        setFormData({
          title: "",
          description: "",
          category: categories[0] || "",
          priority: "MEDIUM",
          status: "PENDING",
          due_date: "",
          due_time: "",
        });
        setSelectedReminder(null);
        setSuggestions([]);
      } else {
        toast.error(data.message || "Failed to create task");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-background/95 backdrop-blur-2xl border-border/70 rounded-[1.4rem] shadow-2xl shadow-slate-900/10">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input 
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="E.g., Complete weekly report"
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
              <Label>Category</Label>
              <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v || "" })}>
                <SelectTrigger className="bg-background/60 h-12 rounded-xl w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v || "" })}>
                <SelectTrigger className="bg-background/60 h-12 rounded-xl w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="URGENT">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Due Date</Label>
              <Input 
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                className="bg-background/60 h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Due Time</Label>
              <Input 
                type="time"
                value={formData.due_time}
                onChange={(e) => setFormData({ ...formData, due_time: e.target.value })}
                className="bg-background/60 h-12 rounded-xl"
              />
            </div>
          </div>

          {/* AI Reminder Section */}
          <div className="p-4 border border-primary/15 rounded-[1.2rem] bg-primary/5 space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2 text-primary font-medium">
                <span className="text-base">✨</span> AI Smart Reminder
              </Label>
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                className="h-8 border-primary/20 text-xs hover:bg-primary/10 rounded-full"
                onClick={async () => {
                  if (!formData.due_date) {
                    toast.error("Please set a Due Date first");
                    return;
                  }
                  setIsSuggesting(true);
                  try {
                    const dueDatetime = formData.due_time 
                      ? `${formData.due_date}T${formData.due_time}:00` 
                      : `${formData.due_date}T00:00:00`;
                    
                    const res = await fetch("/api/reminders/ai-suggest", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        title: formData.title,
                        due_datetime: dueDatetime,
                        priority: formData.priority,
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.status === "success") {
                      setSuggestions(data.data);
                    } else {
                      toast.error(data.message || "Failed to get suggestions");
                    }
                  } catch (error) {
                    toast.error("AI service unavailable");
                  } finally {
                    setIsSuggesting(false);
                  }
                }}
                disabled={isSuggesting}
              >
                {isSuggesting ? "Generating..." : "Suggest Times"}
              </Button>
            </div>
            
            {suggestions.length > 0 && (
              <div className="grid gap-2">
                {suggestions.map((s: any, i) => (
                  <div 
                    key={i}
                    className="p-2.5 rounded-lg border border-border/50 bg-background hover:border-primary/50 cursor-pointer transition-colors text-sm"
                    className="p-2.5 rounded-xl border border-border/60 bg-background hover:border-primary/50 cursor-pointer transition-colors text-sm"
                    onClick={() => {
                      setSelectedReminder(s);
                      toast.success(`Reminder set for: ${s.label}`);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-foreground">{s.label}</div>
                      {selectedReminder?.label === s.label && <span className="text-primary text-xs font-bold">✓ Selected</span>}
                    </div>
                    <div className="text-muted-foreground text-xs">{s.reason}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="ghost" onClick={onClose} className="rounded-full">Cancel</Button>
            <Button type="submit" disabled={isLoading} className="bg-primary text-primary-foreground rounded-full shadow-lg shadow-primary/15">
              {isLoading ? "Saving..." : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
