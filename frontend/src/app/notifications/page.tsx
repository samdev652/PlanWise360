"use client";

import { useEffect, useState } from "react";
import { Bell, Clock, CheckCircle2, ChevronRight } from "lucide-react";
import { useAuth } from "@/store/useAuth";

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchNotifs = async () => {
      try {
        const res = await fetch("/api/notifications");
        if (res.ok) {
          const data = await res.json();
          setNotifications(Array.isArray(data) ? data : (data.results || data.data || []));
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchNotifs();
  }, [user]);

  const markAllRead = async () => {
    try {
      const res = await fetch(`/api/notifications/read-all`, { method: "PATCH" });
      if (res.ok) {
        setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      }
    } catch {}
  };

  const markOneRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, { method: "PATCH" });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      }
    } catch {}
  };

  return (
    <div className="relative h-full flex flex-col space-y-6 max-w-4xl mx-auto w-full">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.06),_transparent_24%)]" />
      <div className="flex items-center justify-between relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/70 border border-border/70 text-xs font-medium uppercase tracking-[0.18em] text-primary shadow-sm backdrop-blur-xl mb-3">
            Inbox
          </div>
          <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-3">
            <Bell className="w-8 h-8 text-primary" />
            Notifications
          </h1>
          <p className="text-muted-foreground mt-1">Stay updated with your tasks, goals, and team.</p>
        </div>
        <button onClick={markAllRead} className="text-sm font-medium text-primary hover:underline relative z-10">
          Mark all as read
        </button>
      </div>

      <div className="flex flex-col gap-3 relative z-10">
        {notifications.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground glass-card rounded-[1.4rem] border-border/70">
            No notifications available
          </div>
        ) : (
          notifications.map(n => (
            <button
              key={n.id}
              type="button"
              onClick={() => markOneRead(n.id)}
              className={`text-left w-full glass-card p-4 rounded-[1.3rem] flex gap-4 transition-all hover:bg-accent/50 group border-border/70 ${n.is_read ? 'opacity-70' : 'border-l-4 border-l-primary'}`}
            >
              <div className="bg-primary/10 p-3 rounded-2xl h-fit flex-shrink-0 border border-primary/10">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h4 className="font-semibold text-foreground">{n.title}</h4>
                  <span className="text-xs text-muted-foreground flex items-center whitespace-nowrap ml-4">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(n.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm mt-1">{n.body}</p>
                <div className="mt-3 flex gap-2">
                  <span className="text-xs px-2 py-0.5 rounded bg-secondary/50 text-secondary-foreground font-medium">
                    {n.notification_type}
                  </span>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
