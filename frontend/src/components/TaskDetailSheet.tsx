"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Tag, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

export default function TaskDetailSheet({ task, isOpen, onClose, onMarkComplete }: { task: any, isOpen: boolean, onClose: () => void, onMarkComplete?: (taskId: string) => void }) {
  if (!task) return null;

  const priorityColors: Record<string, string> = {
    LOW: "bg-blue-500/10 text-blue-500",
    MEDIUM: "bg-yellow-500/10 text-yellow-500",
    HIGH: "bg-orange-500/10 text-orange-500",
    URGENT: "bg-red-500/10 text-red-500",
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="bg-background/95 backdrop-blur-2xl border-border/70 sm:max-w-md rounded-l-[1.4rem] shadow-2xl shadow-slate-900/10">
        <SheetHeader className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className={priorityColors[task.priority] || "bg-primary/10 text-primary"}>
              {task.priority}
            </Badge>
            <Badge variant="secondary">{task.category}</Badge>
          </div>
          <SheetTitle className="text-2xl">{task.title}</SheetTitle>
          <SheetDescription>
            {task.description || "No description provided."}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>Due Date: {task.due_date ? format(new Date(task.due_date), "PPP") : "No date set"}</span>
            </div>
            {task.due_time && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Time: {task.due_time}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Tag className="w-4 h-4" />
              <span>Status: {task.status.replace("_", " ")}</span>
            </div>
          </div>

          {task.status !== "COMPLETED" && onMarkComplete && (
            <Button
              type="button"
              className="w-full bg-green-600 hover:bg-green-700 text-white rounded-full shadow-lg shadow-green-600/10"
              onClick={() => onMarkComplete(task.id)}
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Mark as Completed
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
