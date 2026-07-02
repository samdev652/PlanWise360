"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleUserRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const PROFESSIONS = [
  { value: "STUDENT", label: "Student" },
  { value: "FARMER", label: "Farmer" },
  { value: "ENGINEER", label: "Engineer" },
  { value: "BUSINESS_OWNER", label: "Business Owner" },
  { value: "HEALTHCARE_WORKER", label: "Healthcare Worker" },
  { value: "TUTOR", label: "Tutor" },
  { value: "ATHLETE", label: "Athlete" },
  { value: "EVENT_PLANNER", label: "Event Planner" },
  { value: "FREELANCER", label: "Freelancer" },
  { value: "ACADEMIC_RESEARCHER", label: "Academic Researcher" },
];

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    profession: "STUDENT",
    password: "",
    password2: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.password2) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok && data.status === "success") {
        toast.success("Account created! Please log in.");
        router.push("/login");
      } else {
        // Handle validation errors from backend
        if (data.data && typeof data.data === 'object') {
          const firstError = Object.values(data.data)[0];
          const errorMsg = Array.isArray(firstError) ? firstError[0] : firstError;
          toast.error(errorMsg as string || data.message || "Registration failed");
        } else {
          toast.error(data.message || "Registration failed");
        }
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
        <div className="absolute bottom-[-18%] right-[-10%] w-[48%] h-[48%] bg-white/5 blur-[120px] rounded-full pointer-events-none" />

        <Link href="/" className="relative z-10 flex items-center gap-2 w-fit">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
            <CircleUserRound className="w-5 h-5 text-sky-300" />
          </div>
          <span className="font-semibold tracking-[0.18em] uppercase text-sm text-slate-100">PlanWise 360</span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sky-200 shadow-sm backdrop-blur-xl mb-8">
            <span className="w-2 h-2 rounded-full bg-sky-300" />
            <span className="text-xs font-medium uppercase tracking-[0.18em]">Create account</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-semibold tracking-tight mb-4 text-balance text-white">
            Start with a cleaner planning system.
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed max-w-md">
            Set up your profile once and get a workspace that feels calmer, sharper, and more personal.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4 max-w-lg">
          <div className="rounded-[1.35rem] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2">Onboarding</p>
            <p className="text-lg font-semibold text-white">Fast setup</p>
          </div>
          <div className="rounded-[1.35rem] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2">Personalization</p>
            <p className="text-lg font-semibold text-white">Profession-aware planning</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 lg:p-16 relative">
      
        <Link href="/" className="md:hidden flex items-center gap-2 group absolute top-6 left-6 z-10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
            <CircleUserRound className="w-5 h-5 text-sky-300 group-hover:animate-pulse" />
          </div>
          <span className="font-semibold tracking-[0.18em] uppercase text-sm text-slate-100">PlanWise 360</span>
        </Link>

      <div className="w-full max-w-md rounded-[1.6rem] border border-white/10 bg-white/6 p-8 sm:p-10 relative z-10 shadow-2xl shadow-black/20 backdrop-blur-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold tracking-tight mb-2 text-white">Create Account</h1>
          <p className="text-slate-300">Join PlanWise 360 to start organizing your life intelligently.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="full_name" className="text-slate-200">Full Name</Label>
            <Input 
              id="full_name" 
              name="full_name"
              placeholder="John Doe" 
              required 
              value={formData.full_name}
              onChange={handleChange}
              className="bg-white/5 h-12 rounded-xl border-white/10 text-slate-100 placeholder:text-slate-500"
            />
          </div>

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
            <Label htmlFor="profession" className="text-slate-200">Profession</Label>
            <Select 
              value={formData.profession} 
              onValueChange={(value) => setFormData({ ...formData, profession: value || "" })}
            >
              <SelectTrigger className="bg-white/5 h-12 rounded-xl w-full border-white/10 text-slate-100">
                <SelectValue placeholder="Select your profession" />
              </SelectTrigger>
              <SelectContent>
                {PROFESSIONS.map((prof) => (
                  <SelectItem key={prof.value} value={prof.value}>
                    {prof.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-slate-400 mt-1">We tailor your dashboard based on your profession.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-200">Password</Label>
              <Input 
                id="password" 
                name="password"
                type="password" 
                required 
                value={formData.password}
                onChange={handleChange}
                className="bg-white/5 h-12 rounded-xl border-white/10 text-slate-100 placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password2" className="text-slate-200">Confirm</Label>
              <Input 
                id="password2" 
                name="password2"
                type="password" 
                required 
                value={formData.password2}
                onChange={handleChange}
                className="bg-white/5 h-12 rounded-xl border-white/10 text-slate-100 placeholder:text-slate-500"
              />
            </div>
          </div>

            <Button type="submit" className="w-full h-11 rounded-full text-md mt-6 bg-white text-slate-950 hover:bg-slate-100 shadow-lg shadow-black/20" disabled={isLoading}>
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign Up"}
          </Button>
        </form>

          <div className="mt-8 text-center text-sm text-slate-300">
          <span>Already have an account? </span>
          <Link href="/login" className="font-medium text-sky-300 hover:underline">
            Log in
          </Link>
        </div>
      </div>
        </div>
    </div>
  );
}
