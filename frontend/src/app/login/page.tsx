"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleUserRound, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/store/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok && data.status === "success") {
        setUser(data.data);
        toast.success("Welcome back!");
        router.replace("/dashboard");
      } else {
        toast.error(data.message || "Invalid credentials");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col md:flex-row overflow-hidden bg-[#08111f] text-slate-100">
      <div className="absolute inset-0 pointer-events-none opacity-70 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:72px_72px]" />
      <div className="absolute top-0 left-0 h-[24rem] w-[24rem] rounded-full bg-blue-500/12 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-8rem] right-[-6rem] h-[22rem] w-[22rem] rounded-full bg-slate-300/6 blur-3xl pointer-events-none" />

      <div className="hidden md:flex flex-1 flex-col justify-between p-10 lg:p-12 relative overflow-hidden border-r border-white/10 bg-white/5 backdrop-blur-2xl">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-500/12 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] bg-white/5 blur-[120px] rounded-full pointer-events-none" />

        <Link href="/" className="relative z-10 flex items-center gap-2 w-fit">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
            <CircleUserRound className="w-5 h-5 text-sky-300" />
          </div>
          <span className="font-semibold tracking-[0.18em] uppercase text-sm text-slate-100">PlanWise 360</span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sky-200 shadow-sm backdrop-blur-xl mb-8">
            <span className="w-2 h-2 rounded-full bg-sky-300" />
            <span className="text-xs font-medium uppercase tracking-[0.18em]">Sign in</span>
          </div>
          <h2 className="text-4xl lg:text-5xl font-semibold tracking-tight mb-4 text-balance text-white">
            A calmer place to plan your day.
          </h2>
          <p className="text-lg text-slate-300 leading-relaxed max-w-md">
            Resume your schedule, review priorities, and move faster without the cluttered SaaS look.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4 max-w-lg">
          <div className="rounded-[1.35rem] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2">Focus</p>
            <p className="text-lg font-semibold text-white">Clear daily structure</p>
          </div>
          <div className="rounded-[1.35rem] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2">Flow</p>
            <p className="text-lg font-semibold text-white">Tasks and goals together</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center p-6 sm:p-10 lg:p-16 relative">
        <Link href="/" className="md:hidden flex items-center gap-2 group absolute top-6 left-6 z-10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
            <CircleUserRound className="w-5 h-5 text-sky-300" />
          </div>
          <span className="font-semibold tracking-[0.18em] uppercase text-sm text-slate-100">PlanWise 360</span>
        </Link>

        <div className="w-full max-w-md mx-auto rounded-[1.6rem] border border-white/10 bg-white/6 p-6 sm:p-8 lg:p-10 relative z-10 shadow-2xl shadow-black/20 backdrop-blur-2xl">
          <div className="mb-10">
            <h1 className="text-3xl font-semibold tracking-tight mb-2 text-white">Log in</h1>
            <p className="text-slate-300">Enter your credentials to access your dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-200">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="john@example.com"
                required
                value={formData.email}
                onChange={handleChange}
                className="bg-white/5 h-12 rounded-xl border-white/10 text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-slate-200">Password</Label>
                <Link href="#" className="text-sm font-medium text-sky-300 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                value={formData.password}
                onChange={handleChange}
                className="bg-white/5 h-12 rounded-xl border-white/10 text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <Button type="submit" className="w-full h-12 rounded-full text-md mt-4 group bg-white text-slate-950 hover:bg-slate-100 shadow-lg shadow-black/20" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-10 text-center text-sm text-slate-300">
            <span>Don't have an account? </span>
            <Link href="/register" className="font-medium text-sky-300 hover:underline">
              Sign up free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
