"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, Link as LinkIcon, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function EventDetailSheet({ 
  event, 
  isOpen, 
  onClose,
  onDeleted
}: { 
  event: any, 
  isOpen: boolean, 
  onClose: () => void,
  onDeleted: () => void
}) {
  if (!event) return null;

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    
    try {
      const res = await fetch(`/api/schedule/${event.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Event deleted");
        onDeleted();
        onClose();
      } else {
        toast.error("Failed to delete event");
      }
    } catch {
      toast.error("An error occurred");
    }
  };

  const isTask = event.is_task_proxy;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="bg-background/95 backdrop-blur-2xl border-border/70 sm:max-w-md rounded-l-[1.4rem] flex flex-col shadow-2xl shadow-slate-900/10">
        <SheetHeader className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            {!isTask && (
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: event.color_code || "#4f46e5" }} />
            )}
            <Badge variant="outline" className="uppercase">
              {isTask ? "Task Due Date" : event.event_type}
            </Badge>
          </div>
          <SheetTitle className="text-2xl">{event.title}</SheetTitle>
          <SheetDescription>
            {event.description || (isTask ? "Automatically added from your Tasks." : "No description provided.")}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 flex-1">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>
                {format(new Date(event.start_datetime), "EEEE, MMMM d, yyyy")}
              </span>
            </div>
            
            {!event.is_all_day && !isTask && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>
                  {format(new Date(event.start_datetime), "h:mm a")} - {format(new Date(event.end_datetime), "h:mm a")}
                </span>
              </div>
            )}

            {event.location && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>{event.location}</span>
              </div>
            )}

            {event.linked_task && (
              <div className="flex items-center gap-3 text-sm text-primary">
                <LinkIcon className="w-4 h-4" />
                <span>Linked to a Task</span>
              </div>
            )}
          </div>
        </div>

        {!isTask && (
          <div className="pt-6 border-t border-border/60 mt-auto">
            <Button variant="destructive" className="w-full rounded-full shadow-lg shadow-destructive/10" onClick={handleDelete}>
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Event
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
