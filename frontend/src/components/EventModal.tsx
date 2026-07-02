"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { format } from "date-fns";

export default function EventModal({ 
  isOpen, 
  onClose, 
  onEventCreated,
  initialDate
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  onEventCreated: () => void,
  initialDate?: Date | null
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [tasks, setTasks] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    event_type: "APPOINTMENT",
    start_datetime: "",
    end_datetime: "",
    location: "",
    is_all_day: false,
    color_code: "#4f46e5",
    linked_task: "none"
  });

  useEffect(() => {
    if (isOpen) {
      // Pre-fill dates if provided
      if (initialDate) {
        // Format to local ISO string slice for datetime-local input
        const tzOffset = initialDate.getTimezoneOffset() * 60000;
        const localISOTime = (new Date(initialDate.getTime() - tzOffset)).toISOString().slice(0, 16);
        
        const end = new Date(initialDate.getTime() - tzOffset + 60 * 60 * 1000); // +1 hour
        const localISOEnd = end.toISOString().slice(0, 16);
        
        setFormData(prev => ({
          ...prev,
          start_datetime: localISOTime,
          end_datetime: localISOEnd,
        }));
      }

      // Fetch tasks for the linking dropdown
      fetch("/api/tasks")
        .then(res => res.json())
        .then(data => {
          if (data.status === "success") {
            setTasks(data.data.results || data.data);
          }
        })
        .catch(console.error);
    }
  }, [isOpen, initialDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Formatting payload
    const payload: any = { ...formData };
    if (payload.linked_task === "none") {
      payload.linked_task = null;
    }
    
    // Ensure start is before end
    if (new Date(payload.start_datetime) > new Date(payload.end_datetime)) {
      toast.error("End time cannot be before start time");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        toast.success("Event created successfully");
        onEventCreated();
        onClose();
        setFormData({
          title: "", description: "", event_type: "APPOINTMENT",
          start_datetime: "", end_datetime: "", location: "",
          is_all_day: false, color_code: "#4f46e5", linked_task: "none"
        });
      } else {
        toast.error(data.message || "Failed to create event");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const colors = [
    { label: "Indigo", value: "#4f46e5" },
    { label: "Rose", value: "#e11d48" },
    { label: "Amber", value: "#d97706" },
    { label: "Emerald", value: "#059669" },
    { label: "Cyan", value: "#0891b2" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-background/95 backdrop-blur-2xl border-border/70 rounded-[1.4rem] shadow-2xl shadow-slate-900/10">
        <DialogHeader>
          <DialogTitle>Schedule Event</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input 
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Event title"
              className="bg-background/60 h-12 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={formData.event_type} onValueChange={(v) => setFormData({ ...formData, event_type: v || "" })}>
                <SelectTrigger className="bg-background/60 h-12 rounded-xl w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="APPOINTMENT">Appointment</SelectItem>
                  <SelectItem value="MEETING">Meeting</SelectItem>
                  <SelectItem value="TRAINING">Training</SelectItem>
                  <SelectItem value="DEADLINE">Deadline</SelectItem>
                  <SelectItem value="PERSONAL">Personal</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex items-center gap-2 mt-1">
                {colors.map(c => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, color_code: c.value })}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${formData.color_code === c.value ? "border-foreground scale-110" : "border-transparent opacity-70 hover:opacity-100"}`}
                    style={{ backgroundColor: c.value }}
                    title={c.label}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start</Label>
              <Input 
                required
                type="datetime-local"
                value={formData.start_datetime}
                onChange={(e) => setFormData({ ...formData, start_datetime: e.target.value })}
                className="bg-background/60 h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>End</Label>
              <Input 
                required
                type="datetime-local"
                value={formData.end_datetime}
                onChange={(e) => setFormData({ ...formData, end_datetime: e.target.value })}
                className="bg-background/60 h-12 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Location (Optional)</Label>
            <Input 
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g., Zoom Link or Office Address"
                className="bg-background/60 h-12 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label>Link to Task (Optional)</Label>
            <Select value={formData.linked_task} onValueChange={(v) => setFormData({ ...formData, linked_task: v || "" })}>
              <SelectTrigger className="bg-background/60 h-12 rounded-xl w-full">
                <SelectValue placeholder="Select a task" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {tasks.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                  if (!formData.start_datetime) {
                    toast.error("Please set a Start Date first");
                    return;
                  }
                  setIsSuggesting(true);
                  try {
                    const res = await fetch("/api/reminders/ai-suggest", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        title: formData.title,
                        due_datetime: formData.start_datetime,
                        priority: "HIGH", // events are generally high priority context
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
                    className="p-2.5 rounded-xl border border-border/60 bg-background hover:border-primary/50 cursor-pointer transition-colors text-sm"
                    onClick={() => {
                      toast.success(`Reminder set for: ${s.label}`);
                    }}
                  >
                    <div className="font-semibold text-foreground">{s.label}</div>
                    <div className="text-muted-foreground text-xs">{s.reason}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="ghost" onClick={onClose} className="rounded-full">Cancel</Button>
            <Button type="submit" disabled={isLoading} className="bg-primary text-primary-foreground rounded-full shadow-lg shadow-primary/15">
              {isLoading ? "Saving..." : "Schedule Event"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
