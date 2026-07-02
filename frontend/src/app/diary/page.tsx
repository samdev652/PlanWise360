"use client";

import { useEffect, useState } from "react";
import { format, subDays, startOfWeek, addDays, getMonth, getYear } from "date-fns";
import { useAuth } from "@/store/useAuth";
import { Book, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function DiaryPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [entries, setEntries] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchEntries = async () => {
      try {
        const res = await fetch("/api/diary/");
        if (res.ok) {
          const data = await res.json();
          setEntries(Array.isArray(data) ? data : (data.results || data.data || []));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchEntries();
  }, [user]);

  // Generate 365 days of data for heatmap
  const today = new Date();
  const calendarData = Array.from({ length: 364 }).map((_, i) => {
    const date = subDays(today, 363 - i);
    const dateStr = format(date, "yyyy-MM-dd");
    const entry = entries.find(e => e.date === dateStr);
    return { date, dateStr, hasEntry: !!entry, mood: entry?.mood };
  });

  // Group by weeks for GitHub-style heatmap (7 rows, 52 cols)
  const weeks = [];
  let currentWeek = [];
  for (const day of calendarData) {
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push(day);
  }
  if (currentWeek.length > 0) {
    // Pad remaining days if needed
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  const getHeatmapColor = (day: any) => {
    if (!day) return "bg-transparent";
    if (!day.hasEntry) return "bg-secondary hover:bg-secondary/80";
    if (day.mood === 5) return "bg-[#39d353]"; // High
    if (day.mood === 4) return "bg-[#26a641]";
    if (day.mood === 3) return "bg-[#006d32]";
    if (day.mood <= 2) return "bg-[#0e4429]"; // Low
    return "bg-[#26a641]"; // Default entry
  };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8 relative">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.06),_transparent_24%)]" />
      <div className="flex items-center justify-between relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/70 border border-border/70 text-xs font-medium uppercase tracking-[0.18em] text-primary shadow-sm backdrop-blur-xl mb-3">
            Reflection log
          </div>
          <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-3">
             <Book className="w-8 h-8 text-primary" />
             Daily Reflections
          </h1>
          <p className="text-muted-foreground mt-1">Track your progress and reflect on your days.</p>
        </div>
        <Button onClick={() => router.push(`/diary/${format(new Date(), "yyyy-MM-dd")}`)} className="gap-2 rounded-full shadow-lg shadow-primary/15 relative z-10">
            <Plus className="w-4 h-4" /> Today's Entry
        </Button>
      </div>

      <div className="glass-card p-6 rounded-[1.4rem] overflow-x-auto border-border/70 relative z-10">
        <h2 className="text-lg font-semibold mb-4">Your Journaling Streak</h2>
        <div className="flex gap-1 max-w-full overflow-x-auto pb-2 min-w-max">
            {weeks.map((week, wIndex) => (
                <div key={wIndex} className="flex flex-col gap-1">
                    {week.map((day, dIndex) => (
                        <div 
                            key={dIndex}
                            onClick={() => day ? router.push(`/diary/${day.dateStr}`) : undefined}
                            className={`w-4 h-4 rounded-sm cursor-pointer transition-colors ${getHeatmapColor(day)}`}
                            title={day ? `${day.dateStr} ${day.hasEntry ? '(Entry saved)' : '(No entry)'}` : ""}
                        />
                    ))}
                </div>
            ))}
        </div>
        <div className="flex items-center justify-end mt-4 gap-2 text-sm text-muted-foreground">
            <span>Less</span>
            <div className="w-4 h-4 rounded-sm bg-secondary"></div>
            <div className="w-4 h-4 rounded-sm bg-[#0e4429]"></div>
            <div className="w-4 h-4 rounded-sm bg-[#006d32]"></div>
            <div className="w-4 h-4 rounded-sm bg-[#26a641]"></div>
            <div className="w-4 h-4 rounded-sm bg-[#39d353]"></div>
            <span>More</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
        <div className="glass-card p-6 rounded-[1.4rem] border-border/70">
            <h3 className="font-semibold mb-2">Recent Entries</h3>
            {entries.length === 0 ? (
                <p className="text-muted-foreground text-sm">No entries yet. Start writing today!</p>
            ) : (
                <div className="space-y-3">
                    {entries.slice(0, 5).map(entry => (
                        <div 
                            key={entry.id} 
                            onClick={() => router.push(`/diary/${entry.date}`)}
                            className="bg-accent/40 hover:bg-accent/60 cursor-pointer p-3 rounded-2xl flex justify-between items-center transition-colors"
                        >
                            <span>{new Date(entry.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric'})}</span>
                            <div className="flex items-center gap-3">
                                {entry.mood && <span className="text-lg">{["😞","😐","🙂","😊","🤩"][entry.mood-1]}</span>}
                                <span className="text-xs text-muted-foreground">{entry.word_count} words</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
