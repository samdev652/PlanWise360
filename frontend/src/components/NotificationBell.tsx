"use client";

import React, { useState, useEffect } from "react";
import { Bell, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useAuth } from "@/store/useAuth";

export default function NotificationBell() {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);

  useEffect(() => {
    if (!user) return;

    // Fetch initial count and last 10
    const fetchData = async () => {
      try {
        const countRes = await fetch("/api/notifications/unread-count");
        if (countRes.ok) {
          const countData = await countRes.json();
          setUnreadCount(countData.data.unread_count || 0);
        }

        const notifsRes = await fetch("/api/notifications?limit=10");
        if (notifsRes.ok) {
          const notifsData = await notifsRes.json();
          setNotifications(notifsData.data || []);
        }
      } catch (error) {
        console.error("Failed to load notifications", error);
      }
    };

    fetchData();

    // Setup WebSocket
    const socket = new WebSocket(`ws://localhost:8000/ws/api/v1/ws/notifications/${user.id}/`);
    setWs(socket);

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "notification") {
        if (data.data && data.data.type === "dashboard_update") {
          // It's a silent background sync ping! Emit global event.
          window.dispatchEvent(new Event("dashboard_update_sync"));
          return;
        }
        
        // Ensure standard DB notifications also prompt a sync to keep it completely tight
        window.dispatchEvent(new Event("dashboard_update_sync"));

        setUnreadCount((c) => c + 1);
        setNotifications((prev) => [data.data, ...prev].slice(0, 10));
        toast(data.data.title, {
          description: data.data.body,
        });
      }
    };

    return () => {
      socket.close();
    };
  }, [user]);

  const markAsRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, { method: "PATCH" });
      if (res.ok) {
        setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
        setUnreadCount(c => Math.max(0, c - 1));
      }
    } catch {
      // Ignore
    }
  };

  const markAllAsRead = async () => {
    try {
      const res = await fetch(`/api/notifications/read-all`, { method: "PATCH" });
      if (res.ok) {
        setNotifications(notifications.map(n => ({ ...n, is_read: true })));
        setUnreadCount(0);
      }
    } catch {
      // Ignore
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="relative" />}>
          <Bell className="w-5 h-5 text-muted-foreground hover:text-primary transition-col" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 shrink-0 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex justify-between items-center p-2">
          <DropdownMenuLabel className="font-semibold text-lg">Notifications</DropdownMenuLabel>
          <Button variant="ghost" size="sm" onClick={markAllAsRead} className="h-8 text-xs text-primary">
            Mark all read
          </Button>
        </div>
        <DropdownMenuSeparator />
        <div className="max-h-[300px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No notifications yet
            </div>
          ) : (
            notifications.map((n) => (
              <DropdownMenuItem 
                key={n.id} 
                className={`flex flex-col items-start p-3 gap-1 cursor-pointer ${n.is_read ? 'opacity-60' : 'bg-primary/5'}`}
                onClick={() => !n.is_read && markAsRead(n.id)}
              >
                <div className="flex justify-between w-full">
                  <span className="font-medium text-sm">{n.title}</span>
                  {!n.is_read && <span className="h-2 w-2 rounded-full bg-primary mt-1 flex-shrink-0" />}
                </div>
                <span className="text-xs text-muted-foreground line-clamp-2">{n.body}</span>
                <span className="text-[10px] text-muted-foreground flex items-center mt-1">
                  <Clock className="w-3 h-3 mr-1" />
                  {new Date(n.created_at).toLocaleDateString()}
                </span>
              </DropdownMenuItem>
            ))
          )}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="w-full text-center text-primary justify-center cursor-pointer font-medium p-2">
          View all notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
