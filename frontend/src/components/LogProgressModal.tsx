"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function LogProgressModal({ 
  isOpen, 
  onClose, 
  goalId, 
  unit,
  onProgressLogged 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  goalId: string, 
  unit: string,
  onProgressLogged: () => void 
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    value_added: "",
    note: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalId) return;
    
    setIsLoading(true);

    try {
      const res = await fetch(`/api/goals/${goalId}/log-progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          value_added: parseFloat(formData.value_added),
          note: formData.note
        }),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        toast.success("Progress logged successfully!");
        onProgressLogged();
        onClose();
        setFormData({
          value_added: "",
          note: "",
        });
      } else {
        toast.error(data.error || data.message || "Failed to log progress");
      }
    } catch (error) {
      toast.error("An error occurred while logging progress");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px] bg-background/95 backdrop-blur-2xl border-border/70 rounded-[1.4rem] shadow-2xl shadow-slate-900/10">
        <DialogHeader>
          <DialogTitle>Log Progress</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Value Added ({unit})</Label>
            <Input 
              type="number"
              step="any"
              required
              value={formData.value_added}
              onChange={(e) => setFormData({ ...formData, value_added: e.target.value })}
              placeholder={`E.g., 5`}
              className="bg-background/60 h-12 rounded-xl"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Note (Optional)</Label>
            <Input 
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              placeholder="How did it go?"
              className="bg-background/60 h-12 rounded-xl"
            />
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="ghost" onClick={onClose} className="rounded-full">Cancel</Button>
            <Button type="submit" disabled={isLoading} className="bg-primary text-primary-foreground rounded-full shadow-lg shadow-primary/15">
              {isLoading ? "Saving..." : "Save Progress"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
