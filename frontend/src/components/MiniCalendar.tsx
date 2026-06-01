"use client";

import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

export default function MiniCalendar() {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/schedule")
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") {
          const formatted = (data.data.results || data.data).map((e: any) => ({
            id: e.id,
            title: e.title,
            start: e.start_datetime,
            end: e.end_datetime,
            allDay: e.is_all_day,
            backgroundColor: e.color_code || "#4f46e5",
            borderColor: "transparent",
          }));
          setEvents(formatted);
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="h-[400px] w-full fc-mini">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: "title",
          right: "prev,next"
        }}
        events={events}
        height="100%"
        buttonText={{
          today: 'Today',
        }}
      />
    </div>
  );
}
