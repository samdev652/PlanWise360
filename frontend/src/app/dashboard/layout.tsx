"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/store/useAuth";
import { useTheme } from "next-themes";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Target,
  BarChart3,
  Users,
  Settings,
  LogOut,
  Moon,
  Sun,
  Loader2,
  CircleUserRound,
  Clock,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Bell } from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/tasks", label: "Tasks", icon: CheckSquare, badgeKey: "overdueTasks" },
  { href: "/dashboard/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/dashboard/goals", label: "Goals", icon: Target },
  { href: "/dashboard/reports", label: "Reports", icon: BarChart3 },
  { href: "/dashboard/collab", label: "Collaboration", icon: Users },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

type DashboardNotification = {
  id: string | number;
  is_read?: boolean;
  notification_type?: string;
  action_url?: string;
  title?: string;
  body?: string;
  created_at?: string;
};

function NotificationsPopover({
  notifications,
  unreadNotifications,
}: {
  notifications: DashboardNotification[];
  unreadNotifications: number;
}) {
  return (
    <Popover>
      <PopoverTrigger className="relative p-2 rounded-full hover:bg-accent hover:text-accent-foreground transition-colors">
        <Bell className="w-5 h-5" />
        {unreadNotifications > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
            {unreadNotifications > 99 ? "99+" : unreadNotifications}
          </span>
        )}
        {notifications.some((notification) => !notification.is_read) && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 bg-background/95 backdrop-blur-xl">
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-semibold">Notifications</h4>
            <Link href="/notifications" className="text-xs font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">No notifications yet</div>
          ) : (
            notifications.map((notification) => (
              <Link
                key={notification.id}
                href={notification.action_url || "/notifications"}
                className={`block p-4 border-b border-border/10 hover:bg-primary/5 transition-colors ${notification.is_read ? "opacity-70" : ""}`}
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span className="text-xs font-medium text-primary uppercase">
                    {notification.notification_type || "Notification"}
                  </span>
                  {!notification.is_read && <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />}
                </div>
                <h5 className="font-medium text-sm">{notification.title}</h5>
                {notification.body && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{notification.body}</p>}
                <div className="flex items-center gap-1 mt-2 text-[10px] text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {notification.created_at ? new Date(notification.created_at).toLocaleString() : "Just now"}
                </div>
              </Link>
            ))
          )}
        </div>
        <div className="border-t border-border/50">
          <Link href="/notifications" className="block p-3 text-center text-primary text-sm font-medium hover:bg-primary/5">
            View all notifications
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isAuthenticated, checkAuth, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [overdueCount, setOverdueCount] = useState(0);
  const [notifications, setNotifications] = useState<DashboardNotification[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    } else if (isAuthenticated) {
      fetch("/api/tasks/overdue")
        .then(res => res.json())
        .then(data => {
          if (data.status === "success") {
            setOverdueCount(data.count || 0);
          }
        })
        .catch(console.error);

      fetch("/api/notifications?limit=10")
        .then(res => res.json())
        .then(data => {
          setNotifications(Array.isArray(data) ? data : (data.results || data.data || []));
        })
        .catch(console.error);

      fetch("/api/notifications/unread-count")
        .then(res => res.json())
        .then(data => {
          if (data.status === "success") {
            setUnreadNotifications(data.data?.unread_count || 0);
          }
        })
        .catch(console.error);
    }
  }, [isLoading, isAuthenticated, router, pathname]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const displayName = user.full_name?.trim() || user.email || "User";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase() || "U";

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col md:flex-row bg-[#08111f] text-slate-100">
      <div className="absolute inset-0 pointer-events-none opacity-70 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:72px_72px]" />
      <div className="absolute top-0 left-0 h-[28rem] w-[28rem] rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-8rem] right-[-4rem] h-[24rem] w-[24rem] rounded-full bg-white/5 blur-3xl pointer-events-none" />
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col border-r border-white/10 bg-white/5 backdrop-blur-2xl z-20 relative">
        <div className="p-6 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
              <CircleUserRound className="w-5 h-5 text-sky-300" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-[0.18em] uppercase text-slate-100">PlanWise 360</div>
              <div className="text-[11px] text-slate-400">Dashboard</div>
            </div>
          </div>
          <NotificationsPopover notifications={notifications} unreadNotifications={unreadNotifications} />
        </div>

        {/* User Profile Card */}
        <div className="px-6 pb-6">
          <div className="p-4 rounded-[1.35rem] bg-white/5 border border-white/10 flex flex-col items-center text-center shadow-sm backdrop-blur-xl">
            <Avatar className="h-16 w-16 border-2 border-sky-300/20 mb-3 shadow-md">
              <AvatarImage src={user.profile_picture || ""} alt={displayName} />
              <AvatarFallback className="bg-sky-300/10 text-sky-100 text-lg">{initials}</AvatarFallback>
            </Avatar>
            <h3 className="font-semibold leading-tight text-white">{displayName}</h3>
            <span className="mt-2 px-2.5 py-0.5 rounded-full bg-white/10 text-sky-200 text-[11px] font-medium tracking-[0.18em] uppercase">
              {user.profession_display}
            </span>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3 py-3 rounded-2xl transition-all duration-200 ${
                  isActive
                    ? "bg-white text-slate-950 font-medium shadow-lg shadow-black/10"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`w-5 h-5 ${isActive ? "" : "text-slate-400"}`} />
                  {item.label}
                </div>
                {item.badgeKey === "overdueTasks" && overdueCount > 0 && (
                  <Badge variant="destructive" className="h-5 px-1.5 min-w-5 flex items-center justify-center">
                    {overdueCount}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto border-t border-border/60 space-y-2">
          <Button
            variant="ghost"
            className="w-full justify-start text-slate-300 hover:text-white hover:bg-white/10 rounded-2xl"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-5 h-5 mr-3" />
                Light Mode
              </>
            ) : (
              <>
                <Moon className="w-5 h-5 mr-3" />
                Dark Mode
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-red-300 hover:bg-red-500/10 hover:text-red-200 rounded-2xl"
            onClick={logout}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Log out
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0 h-screen overflow-y-auto relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
        
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#08111f]/90 px-4 backdrop-blur-2xl">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5">
              <CircleUserRound className="w-4 h-4 text-sky-300" />
            </div>
            <span className="font-semibold tracking-[0.18em] uppercase text-xs text-slate-100">PlanWise 360</span>
          </div>
          <div className="flex items-center gap-2">
            <NotificationsPopover notifications={notifications} unreadNotifications={unreadNotifications} />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-full text-slate-100 hover:bg-white/10"
            >
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <Avatar className="h-8 w-8 border border-primary/20">
              <AvatarImage src={user.profile_picture || ""} alt={displayName} />
              <AvatarFallback className="bg-primary/10 text-primary text-xs">{initials}</AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full relative z-10">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/90 backdrop-blur-xl border-t border-border/60 flex justify-around items-center h-16 px-2">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 relative ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? "fill-primary/20" : ""}`} />
              <span className="text-[10px] font-medium">{item.label}</span>
              {item.badgeKey === "overdueTasks" && overdueCount > 0 && (
                <div className="absolute top-1 right-2 w-3 h-3 bg-destructive rounded-full border-2 border-background" />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

