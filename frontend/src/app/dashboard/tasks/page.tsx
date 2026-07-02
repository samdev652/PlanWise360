"use client";

import { useEffect, useState } from "react";
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors 
} from "@dnd-kit/core";
import { 
  SortableContext, 
  arrayMove, 
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus, LayoutList, KanbanSquare, CheckCircle2, Trash2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import TaskModal from "@/components/TaskModal";
import TaskDetailSheet from "@/components/TaskDetailSheet";
import { toast } from "sonner";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

// -- Kanban Sortable Item Component --
function SortableTaskCard({ task, onClick, onUpdateStatus, onDelete }: { task: any, onClick: (t: any) => void, onUpdateStatus: (id: string, status: string) => void, onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id, data: { type: "Task", task } });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const priorityColors: Record<string, string> = {
    LOW: "bg-blue-500/10 text-blue-500",
    MEDIUM: "bg-yellow-500/10 text-yellow-500",
    HIGH: "bg-orange-500/10 text-orange-500",
    URGENT: "bg-red-500/10 text-red-500",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick(task)}
      className="glass-card p-4 cursor-grab active:cursor-grabbing hover:border-primary/50 transition-all duration-200 relative group border-border/70"
    >
      <div className="flex justify-between items-start mb-2 gap-2">
        <Badge variant="outline" className={priorityColors[task.priority] || "bg-primary/10 text-primary"}>
          {task.priority}
        </Badge>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-[10px]">{task.category}</Badge>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            aria-label="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          {task.status !== "COMPLETED" ? (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-8 w-8 rounded-full text-muted-foreground hover:text-green-600 hover:bg-green-500/10"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStatus(task.id, "COMPLETED");
              }}
              aria-label="Mark task complete"
            >
              <CheckCircle2 className="h-4 w-4" />
            </Button>
          ) : (
            <CheckCircle2 className="h-5 w-5 text-green-500" />
          )}
        </div>
      </div>
      <h4 className="font-semibold text-sm mb-2 leading-tight">{task.title}</h4>
      {task.due_date && (
        <div className="text-xs text-muted-foreground mt-3">
          Due: {format(new Date(task.due_date), "MMM d")}
        </div>
      )}
      
      <div className="flex gap-2 mt-3 w-full">
        {task.status === "PENDING" && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="flex-1 justify-center text-blue-600 hover:text-blue-700 hover:bg-blue-500/10"
            onClick={(e) => {
              e.stopPropagation();
              onUpdateStatus(task.id, "IN_PROGRESS");
            }}
          >
            <Play className="w-4 h-4 mr-2" />
            Start
          </Button>
        )}
        {task.status !== "COMPLETED" && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className={`flex-1 justify-center text-green-600 hover:text-green-700 hover:bg-green-500/10 ${task.status === 'PENDING' ? 'hidden sm:flex' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onUpdateStatus(task.id, "COMPLETED");
            }}
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Complete
          </Button>
        )}
      </div>
    </div>
  );
}

// -- Kanban Column Component --
function KanbanColumn({ id, title, tasks, onTaskClick, onUpdateStatus, onDelete }: { id: string, title: string, tasks: any[], onTaskClick: (t: any) => void, onUpdateStatus: (id: string, status: string) => void, onDelete: (id: string) => void }) {
  const { setNodeRef } = useSortable({ id, data: { type: "Column", id } });

  return (
    <div className="flex flex-col bg-background/60 rounded-[1.4rem] p-4 border border-border/70 h-full min-h-[500px] backdrop-blur-xl shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">{title}</h3>
        <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded-full">
          {tasks.length}
        </span>
      </div>
      <div ref={setNodeRef} className="flex-1 flex flex-col gap-3">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <SortableTaskCard key={task.id} task={task} onClick={onTaskClick} onUpdateStatus={onUpdateStatus} onDelete={onDelete} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}

// -- Main Page Component --
export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  
  // Drag and Drop state
  const [activeTask, setActiveTask] = useState<any>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchTasks = async () => {
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      if (res.ok) setTasks(Array.isArray(data) ? data : (data.results || data.data?.results || data.data || []));
    } catch (error) {
      toast.error("Failed to fetch tasks");
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete task");
      setTasks(prev => prev.filter(t => t.id !== taskId));
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    const previousTask = tasks.find(task => task.id === taskId);
    if (!previousTask || previousTask.status === newStatus) return;

    setTasks(prev => prev.map(task => task.id === taskId ? { ...task, status: newStatus } : task));

    try {
      const res = await fetch(`/api/tasks/${taskId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        throw new Error("Failed to update task status");
      }

      if (selectedTask?.id === taskId) {
        setSelectedTask((prev: any) => prev ? { ...prev, status: newStatus } : prev);
      }
      toast.success(newStatus === "COMPLETED" ? "Task marked complete" : "Task updated");
    } catch {
      setTasks(prev => prev.map(task => task.id === taskId ? previousTask : task));
      if (selectedTask?.id === taskId) {
        setSelectedTask(previousTask);
      }
      toast.error("Failed to update task status");
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleDragStart = (event: any) => {
    if (event.active.data.current?.type === "Task") {
      setActiveTask(event.active.data.current.task);
    }
  };

  const handleDragEnd = async (event: any) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeTask = tasks.find(t => t.id === activeId);
    let newStatus = activeTask.status;

    // Check if dropped over a column directly or over a task in another column
    const overData = over.data.current;
    if (overData?.type === "Column") {
      newStatus = overData.id;
    } else if (overData?.type === "Task") {
      newStatus = overData.task.status;
    }

    if (activeTask.status !== newStatus) {
      // Optimistic UI update
      setTasks(prev => prev.map(t => t.id === activeId ? { ...t, status: newStatus } : t));
      
      // API call
      try {
        await fetch(`/api/tasks/${activeId}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        });
      } catch {
        toast.error("Failed to update status");
        fetchTasks(); // revert on failure
      }
    }
  };

  const columns = [
    { id: "PENDING", title: "Pending" },
    { id: "IN_PROGRESS", title: "In Progress" },
    { id: "COMPLETED", title: "Completed" },
  ];

  return (
    <div className="flex flex-col h-full relative">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.06),_transparent_24%)]" />
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/70 border border-border/70 text-xs font-medium uppercase tracking-[0.18em] text-primary shadow-sm backdrop-blur-xl mb-3">
            Priority board
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Task Management</h1>
          <p className="text-muted-foreground mt-1 text-sm">Organize, track, and conquer your goals.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center bg-background/70 border border-border/70 rounded-full p-1 backdrop-blur-xl">
            <Button 
              variant={viewMode === "kanban" ? "secondary" : "ghost"} 
              size="sm" 
              onClick={() => setViewMode("kanban")}
            >
              <KanbanSquare className="w-4 h-4 mr-2" />
              Board
            </Button>
            <Button 
              variant={viewMode === "list" ? "secondary" : "ghost"} 
              size="sm" 
              onClick={() => setViewMode("list")}
            >
              <LayoutList className="w-4 h-4 mr-2" />
              List
            </Button>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="rounded-full shrink-0 shadow-lg shadow-primary/15">
            <Plus className="w-5 h-5 mr-1" />
            New Task
          </Button>
        </div>
      </div>

      {/* Content Area */}
      {viewMode === "kanban" ? (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="grid md:grid-cols-3 gap-6 h-full min-h-[600px] relative z-10">
            {columns.map(col => (
              <KanbanColumn 
                key={col.id} 
                id={col.id} 
                title={col.title} 
                tasks={tasks.filter(t => t.status === col.id)} 
                onTaskClick={(t) => setSelectedTask(t)}
                onUpdateStatus={updateTaskStatus}
                onDelete={deleteTask}
              />
            ))}
          </div>
          <DragOverlay>
            {activeTask ? (
              <div className="glass-card p-4 shadow-2xl scale-105 rotate-2 border-border/70">
                <h4 className="font-semibold text-sm mb-2">{activeTask.title}</h4>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="glass-card p-6 border-border/70 relative z-10">
          <div className="space-y-4">
            {tasks.map(task => (
              <div 
                key={task.id} 
                onClick={() => setSelectedTask(task)}
                className="flex items-center justify-between p-4 rounded-2xl border border-border/70 hover:border-primary/50 cursor-pointer transition-colors bg-background/60"
              >
                <div className="flex items-center gap-4">
                  <Badge variant="outline" className={task.status === 'COMPLETED' ? 'bg-green-500/10 text-green-500' : ''}>
                    {task.status.replace("_", " ")}
                  </Badge>
                  <h4 className="font-medium">{task.title}</h4>
                </div>
                <div className="flex items-center gap-4">
                  {task.status === "PENDING" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-500/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTaskStatus(task.id, "IN_PROGRESS");
                      }}
                    >
                      <Play className="w-4 h-4 mr-1" />
                      Start
                    </Button>
                  )}
                  {task.status !== "COMPLETED" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-green-600 hover:text-green-700 hover:bg-green-500/10 hidden sm:flex"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTaskStatus(task.id, "COMPLETED");
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      Complete
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteTask(task.id);
                    }}
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <Badge variant="secondary">{task.category}</Badge>
                  <span className="text-sm text-muted-foreground">{task.due_date ? format(new Date(task.due_date), "MMM d") : "No date"}</span>
                </div>
              </div>
            ))}
            {tasks.length === 0 && <p className="text-center text-muted-foreground py-8">No tasks available.</p>}
          </div>
        </div>
      )}

      {/* Modals & Sheets */}
      <TaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onTaskCreated={fetchTasks} />
      <TaskDetailSheet
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onMarkComplete={(taskId) => updateTaskStatus(taskId, "COMPLETED")}
      />
    </div>
  );
}
