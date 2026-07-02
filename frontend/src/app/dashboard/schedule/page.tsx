"use client";

import { useEffect, useState, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import EventModal from "@/components/EventModal";
import EventDetailSheet from "@/components/EventDetailSheet";
import { toast } from "sonner";

export default function SchedulePage() {
  const [events, setEvents] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const calendarRef = useRef<FullCalendar>(null);

  const fetchSchedule = async () => {
    try {
      // Fetch both events and tasks to combine them on the calendar
      const [eventsRes, tasksRes] = await Promise.all([
        fetch("/api/schedule"),
        fetch("/api/tasks")
      ]);
      
      const eventsData = await eventsRes.json();
      const tasksData = await tasksRes.json();
      
      if (eventsRes.ok) setEvents(eventsData.data.results || eventsData.data);
      if (tasksRes.ok) setTasks(tasksData.data.results || tasksData.data);
    } catch (error) {
      toast.error("Failed to load schedule");
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  // Format events for FullCalendar
  const calendarEvents = [
    ...events.map(e => ({
      id: e.id,
      title: e.title,
      start: e.start_datetime,
      end: e.end_datetime,
      allDay: e.is_all_day,
      backgroundColor: e.color_code,
      borderColor: "transparent",
      extendedProps: { ...e, is_task_proxy: false }
    })),
    // Tasks with due dates mapped to all-day events
    ...tasks.filter(t => t.due_date).map(t => {
      // If task has a due time, set exact time, else all day
      const start = t.due_time ? `${t.due_date}T${t.due_time}` : t.due_date;
      return {
        id: `task-${t.id}`,
        title: `[Task] ${t.title}`,
        start: start,
        allDay: !t.due_time,
        backgroundColor: "oklch(0.3 0 0 / 20%)", // muted color for tasks
        borderColor: "var(--primary)",
        textColor: "var(--foreground)",
        extendedProps: { ...t, is_task_proxy: true, start_datetime: start }
      };
    })
  ];

  const handleDateClick = (arg: any) => {
    setSelectedDate(arg.date);
    setIsModalOpen(true);
  };

  const handleEventClick = (arg: any) => {
    setSelectedEvent(arg.event.extendedProps);
  };

  return (
    <div className="flex flex-col h-full relative">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.06),_transparent_24%)]" />
      <style>{`
        /* Customizing FullCalendar to match PlanWise dark theme */
        .fc { --fc-border-color: var(--border); --fc-button-bg-color: var(--primary); --fc-button-border-color: var(--primary); --fc-button-hover-bg-color: var(--primary); --fc-button-hover-border-color: var(--primary); --fc-button-active-bg-color: var(--primary); --fc-button-active-border-color: var(--primary); --fc-today-bg-color: hsl(var(--primary) / 0.1); }
        .fc .fc-button-primary:not(:disabled).fc-button-active, .fc .fc-button-primary:not(:disabled):active { background-color: var(--primary); opacity: 0.8; }
        .fc-theme-standard th, .fc-theme-standard td, .fc-theme-standard .fc-scrollgrid { border-color: var(--border) !important; }
        .fc-toolbar-title { font-size: 1.5rem !important; font-weight: 700 !important; tracking: tight; }
        .fc-event { border-radius: 12px; padding: 2px 4px; font-size: 0.75rem; cursor: pointer; transition: opacity 0.2s; }
        .fc-event:hover { opacity: 0.8; }
        .fc-daygrid-day-number { color: var(--foreground); padding: 8px !important; }
        .fc .fc-toolbar { margin-bottom: 1rem; }
        .fc .fc-toolbar-title { color: var(--foreground); }
      `}</style>

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/70 border border-border/70 text-xs font-medium uppercase tracking-[0.18em] text-primary shadow-sm backdrop-blur-xl mb-3">
            Time grid
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Schedule</h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage your time effectively.</p>
        </div>
        <Button onClick={() => { setSelectedDate(null); setIsModalOpen(true); }} className="rounded-full shadow-lg shadow-primary/15">
          <Plus className="w-5 h-5 mr-1" />
          Add Event
        </Button>
      </div>

      {/* Calendar Area */}
      <div className="glass-card p-6 border-border/70 flex-1 min-h-[700px] relative z-10">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay"
          }}
          events={calendarEvents}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          height="100%"
          editable={false}
          selectable={true}
          dayMaxEvents={true}
        />
      </div>

      <EventModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onEventCreated={fetchSchedule}
        initialDate={selectedDate}
      />
      
      <EventDetailSheet 
        event={selectedEvent} 
        isOpen={!!selectedEvent} 
        onClose={() => setSelectedEvent(null)}
        onDeleted={fetchSchedule}
      />
    </div>
  );
}
