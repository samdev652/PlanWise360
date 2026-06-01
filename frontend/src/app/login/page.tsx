"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";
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
    <div className="min-h-screen bg-background relative flex flex-col md:flex-row">
      {/* Left side - Visual/Brand */}
      <div className="hidden md:flex flex-1 bg-card border-r border-border/50 flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="max-w-md px-12 relative z-10 text-center">
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-8 border border-primary/20 shadow-xl">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-4xl font-bold tracking-tight mb-4">Welcome back to PlanWise</h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Your intelligent assistant is ready to help you plan your day, tailored exactly to your profession.
          </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex flex-col justify-center p-8 sm:p-16 xl:p-24 relative">
        {/* Mobile brand header */}
        <Link href="/" className="md:hidden flex items-center gap-2 group absolute top-8 left-8">
          <Sparkles className="w-5 h-5 text-primary group-hover:animate-pulse" />
          <span className="font-bold tracking-tight">PlanWise 360</span>
        </Link>

        <div className="w-full max-w-sm mx-auto">
          <div className="mb-10">
            <h1 className="text-3xl font-bold tracking-tight mb-2">Log in</h1>
            <p className="text-muted-foreground">Enter your credentials to access your dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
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
                className="bg-background/50 h-12 focus-visible:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="#" className="text-sm font-medium text-primary hover:underline">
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
                className="bg-background/50 h-12 focus-visible:ring-primary"
              />
            </div>

            <Button type="submit" className="w-full h-12 rounded-full text-md mt-4 group" disabled={isLoading}>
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

          <div className="mt-10 text-center text-sm">
            <span className="text-muted-foreground">Don't have an account? </span>
            <Link href="/register" className="text-primary font-medium hover:underline">
              Sign up free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
