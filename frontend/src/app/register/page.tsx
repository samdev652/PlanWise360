"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2 } from "lucide-react";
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
    <div className="min-h-screen bg-background relative flex flex-col items-center justify-center p-4">
      {/* Background elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
      
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 group">
        <Sparkles className="w-5 h-5 text-primary group-hover:animate-pulse" />
        <span className="font-bold tracking-tight">PlanWise 360</span>
      </Link>

      <div className="w-full max-w-md glass-card p-8 sm:p-10 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Create Account</h1>
          <p className="text-muted-foreground">Join PlanWise 360 to start organizing your life intelligently.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input 
              id="full_name" 
              name="full_name"
              placeholder="John Doe" 
              required 
              value={formData.full_name}
              onChange={handleChange}
              className="bg-background/50 focus-visible:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <Input 
              id="email" 
              name="email"
              type="email" 
              placeholder="john@example.com" 
              required 
              value={formData.email}
              onChange={handleChange}
              className="bg-background/50 focus-visible:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="profession">Profession</Label>
            <Select 
              value={formData.profession} 
              onValueChange={(value) => setFormData({ ...formData, profession: value || "" })}
            >
              <SelectTrigger className="bg-background/50 focus-visible:ring-primary">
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
            <p className="text-[11px] text-muted-foreground mt-1">We tailor your dashboard based on your profession.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                name="password"
                type="password" 
                required 
                value={formData.password}
                onChange={handleChange}
                className="bg-background/50 focus-visible:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password2">Confirm</Label>
              <Input 
                id="password2" 
                name="password2"
                type="password" 
                required 
                value={formData.password2}
                onChange={handleChange}
                className="bg-background/50 focus-visible:ring-primary"
              />
            </div>
          </div>

          <Button type="submit" className="w-full h-11 rounded-full text-md mt-6" disabled={isLoading}>
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign Up"}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm">
          <span className="text-muted-foreground">Already have an account? </span>
          <Link href="/login" className="text-primary font-medium hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
