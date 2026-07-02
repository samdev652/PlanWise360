"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CircleUserRound,
  Briefcase,
  CalendarDays,
  Clock3,
  ShieldCheck,
  Target,
  ListTodo,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const proofPoints = [
  {
    label: "Profession aware",
    value: "Tailored for how you already plan",
  },
  {
    label: "Time clarity",
    value: "Tasks, events, and goals in one frame",
  },
  {
    label: "Low friction",
    value: "Fast capture, quick decisions, clean follow-through",
  },
];

const agenda = [
  {
    time: "08:30",
    title: "Review priorities",
    detail: "Scan the day before the first meeting.",
    tone: "bg-blue-400/15 text-blue-200 border-blue-300/20",
  },
  {
    time: "11:00",
    title: "Deep work block",
    detail: "Protect a quiet hour for the important task.",
    tone: "bg-emerald-400/15 text-emerald-200 border-emerald-300/20",
  },
  {
    time: "15:40",
    title: "Goal check-in",
    detail: "Update progress while momentum is still visible.",
    tone: "bg-amber-400/15 text-amber-200 border-amber-300/20",
  },
];

const features = [
  {
    icon: Briefcase,
    title: "Works the way real days do",
    description:
      "No generic dashboard clutter. The interface stays focused on the next useful decision.",
  },
  {
    icon: CalendarDays,
    title: "Moves tasks and time together",
    description:
      "Calendar, priorities, and progress live in one visual rhythm instead of separate silos.",
  },
  {
    icon: CircleUserRound,
    title: "Helpful automation, not noise",
    description:
      "Suggestions appear when they matter and stay out of the way when they don’t.",
  },
  {
    icon: ShieldCheck,
    title: "Built for trust",
    description:
      "Clear hierarchy, accessible contrast, and predictable actions keep the app easy to use.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col bg-[#08111f] text-slate-100">
      <div className="absolute inset-0 pointer-events-none opacity-70 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:72px_72px]" />
      <div className="absolute top-0 left-0 h-[36rem] w-[36rem] rounded-full bg-blue-500/12 blur-3xl pointer-events-none" />
      <div className="absolute top-28 right-[-8rem] h-[28rem] w-[28rem] rounded-full bg-slate-300/6 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-8rem] left-1/3 h-[22rem] w-[22rem] rounded-full bg-amber-300/10 blur-3xl pointer-events-none" />

      <nav className="relative z-10 flex items-center justify-between px-6 py-5 md:px-8 lg:px-12 max-w-7xl mx-auto w-full border border-white/10 bg-white/5 backdrop-blur-2xl rounded-[1.6rem] mt-5 shadow-2xl shadow-black/10">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
            <CircleUserRound className="w-5 h-5 text-sky-300" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-[0.22em] uppercase">PlanWise 360</div>
            <div className="text-[11px] text-slate-400">Planning for busy people</div>
          </div>
        </div>
        <div className="flex gap-3">
          <Link href="/login">
            <Button variant="ghost" className="rounded-full px-5 text-slate-200 hover:bg-white/10 hover:text-white">
              Log In
            </Button>
          </Link>
          <Link href="/register">
            <Button className="rounded-full px-5 bg-white text-slate-950 hover:bg-slate-100 shadow-lg shadow-black/20">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      <main className="relative z-10 mx-auto flex-1 w-full max-w-7xl px-6 pb-20 pt-12 md:px-8 lg:px-12 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <motion.section
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="lg:pt-10"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.24em] text-sky-200 backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-sky-300" />
              Planning layer for structured days
            </div>

            <h1 className="mt-8 max-w-3xl text-5xl font-semibold leading-[0.92] tracking-tight text-balance text-white md:text-7xl">
              A planning workspace that feels built,
              <span className="block text-slate-300">not generated.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 md:text-xl">
              PlanWise 360 gives students, professionals, and teams one calm place to handle tasks,
              events, goals, and diary notes without the noisy, generic SaaS look.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link href="/register" className="w-full sm:w-auto">
                <Button size="lg" className="h-14 w-full rounded-full bg-white px-8 text-base font-medium text-slate-950 shadow-2xl shadow-black/20 hover:bg-slate-100">
                  Start Planning Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/dashboard" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="ghost"
                  className="h-14 w-full rounded-full border border-white/10 bg-white/5 px-8 text-base font-medium text-slate-100 hover:bg-white/10 hover:text-white"
                >
                  See the workspace
                </Button>
              </Link>
            </div>

            <div className="mt-10 grid max-w-2xl gap-3 sm:grid-cols-3">
              {proofPoints.map((point) => (
                <div
                  key={point.label}
                  className="rounded-[1.3rem] border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
                >
                  <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
                    {point.label}
                  </div>
                  <div className="mt-2 text-sm leading-snug text-slate-200">
                    {point.value}
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.08 }}
            className="relative"
          >
            <div className="absolute -left-6 top-8 hidden h-28 w-28 rounded-full bg-sky-300/20 blur-3xl lg:block" />
            <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/6 shadow-[0_30px_120px_-40px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
              <div className="border-b border-white/10 px-6 py-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Today&apos;s board</div>
                    <div className="mt-1 text-xl font-semibold text-white">Monday, 8:30 AM</div>
                  </div>
                  <div className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs font-medium text-emerald-200">
                    Focus score 78%
                  </div>
                </div>
              </div>

              <div className="grid gap-4 px-6 py-6 md:grid-cols-3">
                <div className="rounded-[1.35rem] border border-white/10 bg-slate-950/40 p-4 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Agenda</div>
                      <div className="mt-1 text-sm text-slate-200">The next three anchors in your day</div>
                    </div>
                    <ListTodo className="h-5 w-5 text-sky-300" />
                  </div>

                  <div className="mt-4 space-y-3">
                    {agenda.map((item) => (
                      <div
                        key={item.time}
                        className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3"
                      >
                        <div className="mt-0.5 w-14 shrink-0 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-center text-xs font-medium text-slate-300">
                          {item.time}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <div className="font-medium text-white">{item.title}</div>
                            <span className={`rounded-full border px-2 py-1 text-[10px] uppercase tracking-[0.18em] ${item.tone}`}>
                              planned
                            </span>
                          </div>
                          <div className="mt-1 text-sm text-slate-400">{item.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-[1.35rem] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                    <div className="flex items-center justify-between text-sm text-slate-300">
                      <span>Tasks due</span>
                      <Clock3 className="h-4 w-4 text-sky-300" />
                    </div>
                    <div className="mt-3 text-3xl font-semibold text-white">6</div>
                    <div className="mt-1 text-sm text-slate-400">2 need attention today</div>
                  </div>

                  <div className="rounded-[1.35rem] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                    <div className="flex items-center justify-between text-sm text-slate-300">
                      <span>Goals in motion</span>
                      <Target className="h-4 w-4 text-amber-200" />
                    </div>
                    <div className="mt-3 text-3xl font-semibold text-white">14</div>
                    <div className="mt-1 text-sm text-slate-400">progress remains visible</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.16 + index * 0.08 }}
                className="rounded-[1.35rem] border border-white/10 bg-white/5 p-5 backdrop-blur-xl"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/30">
                  <Icon className="h-5 w-5 text-sky-300" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
