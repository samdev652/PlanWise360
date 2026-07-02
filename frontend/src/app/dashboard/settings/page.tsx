"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/store/useAuth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Settings, User, Bell, Palette, Shield, Loader2 } from "lucide-react";

const PROFESSION_OPTIONS = [
  { value: "ATHLETE", label: "Athlete" },
  { value: "FARMER", label: "Farmer" },
  { value: "TUTOR", label: "Tutor" },
  { value: "STUDENT", label: "Student" },
  { value: "BUSINESS_OWNER", label: "Business Owner" },
  { value: "HEALTHCARE_WORKER", label: "Healthcare Worker" },
  { value: "ENGINEER", label: "Engineer" },
  { value: "EVENT_PLANNER", label: "Event Planner" },
  { value: "FREELANCER", label: "Freelancer" },
  { value: "ACADEMIC_RESEARCHER", label: "Academic Researcher" },
];

export default function SettingsPage() {
  const { user, checkAuth } = useAuth();
  
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isSavingPrefs, setIsSavingPrefs] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [profile, setProfile] = useState({ name: "", email: "", profession: "STUDENT" });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(null);
  const [prefs, setPrefs] = useState({
    theme: "SYSTEM",
    timezone: "UTC",
    date_format: "YYYY-MM-DD",
    time_format: "12h",
    language: "en",
    email_notifications: true,
    weekly_report_enabled: true,
  });
  const [passwords, setPasswords] = useState({ old_password: "", new_password: "", new_password2: "" });

  useEffect(() => {
    if (user) {
      setProfile({ name: user.full_name || "", email: user.email || "", profession: user.profession || "STUDENT" });

      fetch("/api/settings/preferences/")
        .then(r => r.json())
        .then(res => {
          if (res.status === "success" && res.data) {
            setPrefs(prev => ({ ...prev, ...res.data }));
          }
        })
        .catch(() => {
          toast.error("Failed to load preferences");
        });
    }
  }, [user]);

  const handleUpdateProfile = async (e: any) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const hasAvatar = !!selectedAvatarFile;
      const res = await fetch("/api/settings/profile/", {
        method: "PUT",
        body: hasAvatar
          ? (() => {
              const formData = new FormData();
              formData.append("full_name", profile.name);
              formData.append("profession", profile.profession);
              formData.append("profile_picture", selectedAvatarFile as File);
              return formData;
            })()
          : JSON.stringify({
              full_name: profile.name,
              profession: profile.profession,
            }),
        headers: hasAvatar ? undefined : { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok || data.status === "error") {
        throw new Error(data.message || "Failed to update profile");
      }
      setAvatarPreview(data.data?.profile_picture || null);
      setSelectedAvatarFile(null);
      await checkAuth();
      toast.success("Profile updated");
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleUploadAvatar = async () => {
    if (!selectedAvatarFile) {
      toast.error("Choose an image first");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("profile_picture", selectedAvatarFile);

      const res = await fetch("/api/settings/upload-avatar/", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || data.status === "error") {
        throw new Error(data.message || "Failed to upload avatar");
      }

      setAvatarPreview(data.data?.profile_picture || null);
      setSelectedAvatarFile(null);
      await checkAuth();
      toast.success("Profile picture updated");
    } catch (error: any) {
      toast.error(error.message || "Failed to upload avatar");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleUpdatePrefs = async () => {
    setIsSavingPrefs(true);
    try {
      const res = await fetch("/api/settings/preferences/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
      });
      const data = await res.json();
      if (!res.ok || data.status === "error") {
        throw new Error(data.message || "Failed to update preferences");
      }
      setPrefs((prev) => ({ ...prev, ...(data.data || {}) }));
      toast.success("Preferences updated");
    } catch (error: any) {
      toast.error(error.message || "Failed to update preferences");
    } finally {
      setIsSavingPrefs(false);
    }
  };

  const handleChangePassword = async (e: any) => {
    e.preventDefault();
    setIsSavingPassword(true);
    try {
      const res = await fetch("/api/settings/change-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passwords),
      });
      const data = await res.json();
      if (!res.ok || data.status === "error") {
        throw new Error(data.message || "Failed to change password");
      }
        toast.success("Password changed");
        setPasswords({ old_password: "", new_password: "", new_password2: "" });
    } catch (error: any) {
        toast.error(error.message || "Failed to change password");
    } finally {
        setIsSavingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8 relative">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/70 border border-border/70 text-xs font-medium uppercase tracking-[0.18em] text-primary shadow-sm backdrop-blur-xl">
        Preferences & account
      </div>
      <div className="flex items-center gap-3">
        <Settings className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4 glass-card p-1 border-border/70 bg-background/70">
          <TabsTrigger value="profile"><User className="w-4 h-4 mr-2" />Profile</TabsTrigger>
          <TabsTrigger value="preferences"><Palette className="w-4 h-4 mr-2" />Preferences</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="w-4 h-4 mr-2" />Notifications</TabsTrigger>
          <TabsTrigger value="account"><Shield className="w-4 h-4 mr-2" />Account</TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile" className="mt-6 glass-card p-6 rounded-[1.4rem] space-y-4 border-border/70">
          <h2 className="text-xl font-semibold">Profile Settings</h2>
          <div className="flex flex-col md:flex-row md:items-center gap-4 rounded-[1.25rem] border border-border/60 p-4 bg-background/60">
            <div className="h-16 w-16 overflow-hidden rounded-full border border-primary/20 bg-primary/10 flex items-center justify-center">
              {avatarPreview || user.profile_picture ? (
                <img
                  src={avatarPreview || user.profile_picture || ""}
                  alt={profile.name || "Profile picture"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-8 w-8 text-primary" />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <Label>Profile Picture</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setSelectedAvatarFile(file);
                  if (file) {
                    setAvatarPreview(URL.createObjectURL(file));
                  }
                }}
              />
              <p className="text-xs text-muted-foreground">Upload a JPG, PNG, or WebP image.</p>
            </div>
            <Button type="button" variant="outline" onClick={handleUploadAvatar} disabled={isUploadingAvatar || !selectedAvatarFile}>
              {isUploadingAvatar ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Upload
            </Button>
          </div>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid gap-2">
              <Label>Full Name</Label>
              <Input value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className="bg-background/60 h-12 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label>Profession</Label>
              <Select value={profile.profession} onValueChange={(val) => setProfile({ ...profile, profession: val as string })}>
                <SelectTrigger className="w-full h-12 rounded-xl bg-background/60">
                  <SelectValue placeholder="Select profession" />
                </SelectTrigger>
                <SelectContent>
                  {PROFESSION_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Email</Label>
              <Input disabled value={profile.email} className="bg-background/40 h-12 rounded-xl" />
            </div>
            <Button type="submit" disabled={isSavingProfile} className="shadow-lg shadow-primary/15">
              {isSavingProfile ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Save Profile
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="preferences" className="mt-6 glass-card p-6 rounded-[1.4rem] space-y-4 border-border/70">
          <h2 className="text-xl font-semibold">Preferences</h2>
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label>Theme</Label>
              <Select value={prefs.theme || "SYSTEM"} onValueChange={(val) => setPrefs({...prefs, theme: val || "SYSTEM"})}>
                <SelectTrigger className="w-full h-12 rounded-xl bg-background/60"><SelectValue placeholder="Theme" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="LIGHT">Light</SelectItem>
                  <SelectItem value="DARK">Dark</SelectItem>
                  <SelectItem value="SYSTEM">System Settings</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Timezone</Label>
              <Input value={prefs.timezone} onChange={(e) => setPrefs({ ...prefs, timezone: e.target.value })} className="bg-background/60 h-12 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label>Language</Label>
              <Input value={prefs.language} onChange={(e) => setPrefs({ ...prefs, language: e.target.value })} className="bg-background/60 h-12 rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Date Format</Label>
                <Input value={prefs.date_format} onChange={(e) => setPrefs({ ...prefs, date_format: e.target.value })} className="bg-background/60 h-12 rounded-xl" />
              </div>
              <div className="grid gap-2">
                <Label>Time Format</Label>
                <Input value={prefs.time_format} onChange={(e) => setPrefs({ ...prefs, time_format: e.target.value })} className="bg-background/60 h-12 rounded-xl" />
              </div>
            </div>
            <Button onClick={handleUpdatePrefs} disabled={isSavingPrefs} className="shadow-lg shadow-primary/15">
              {isSavingPrefs ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Save Preferences
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6 glass-card p-6 rounded-[1.4rem] space-y-4 border-border/70">
            <h2 className="text-xl font-semibold">Notification Settings</h2>
            <div className="flex items-center justify-between p-4 border border-border/60 rounded-[1.2rem] bg-background/60">
                <div>
                    <h3 className="font-medium">Email Notifications</h3>
                    <p className="text-sm text-muted-foreground">Receive daily digests and important alerts via email.</p>
                </div>
                <input 
                    type="checkbox" 
                    className="w-5 h-5"
                    checked={prefs.email_notifications} 
                    onChange={e => setPrefs({...prefs, email_notifications: e.target.checked})} 
                />
            </div>
                <div className="flex items-center justify-between p-4 border border-border/60 rounded-[1.2rem] bg-background/60">
                  <div>
                    <h3 className="font-medium">Weekly Reports</h3>
                    <p className="text-sm text-muted-foreground">Get a weekly productivity summary in your inbox.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    className="w-5 h-5"
                    checked={prefs.weekly_report_enabled} 
                    onChange={e => setPrefs({...prefs, weekly_report_enabled: e.target.checked})} 
                  />
                </div>
                <Button onClick={handleUpdatePrefs} disabled={isSavingPrefs} className="shadow-lg shadow-primary/15">
                  {isSavingPrefs ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Save Notifications
                </Button>
        </TabsContent>

        <TabsContent value="account" className="mt-6 glass-card p-6 rounded-[1.4rem] space-y-6 border-border/70">
          <h2 className="text-xl font-semibold">Account Security</h2>
          <form onSubmit={handleChangePassword} className="space-y-4 border-b pb-6">
            <div className="grid gap-2">
              <Label>Current Password</Label>
              <Input type="password" value={passwords.old_password} onChange={e => setPasswords({...passwords, old_password: e.target.value})} className="bg-background/60 h-12 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label>New Password</Label>
              <Input type="password" value={passwords.new_password} onChange={e => setPasswords({...passwords, new_password: e.target.value})} className="bg-background/60 h-12 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label>Confirm New Password</Label>
              <Input type="password" value={passwords.new_password2} onChange={e => setPasswords({...passwords, new_password2: e.target.value})} className="bg-background/60 h-12 rounded-xl" />
            </div>
            <Button type="submit" disabled={isSavingPassword} className="shadow-lg shadow-primary/15">
              {isSavingPassword ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Update Password
            </Button>
          </form>

          <div className="pt-2">
            <h3 className="text-destructive font-semibold">Danger Zone</h3>
            <p className="text-sm text-muted-foreground mb-4">Once you delete your account, there is no going back. Please be certain.</p>
            <Button variant="destructive" disabled={isDeletingAccount} className="shadow-lg shadow-destructive/10" onClick={async () => {
                if (confirm("Are you sure you want to delete your account?")) {
                    setIsDeletingAccount(true);
                    try {
                      const res = await fetch("/api/settings/delete-account/", { method: "DELETE" });
                      const data = await res.json();
                      if (!res.ok || data.status === "error") {
                        throw new Error(data.message || "Failed to delete account");
                      }
                      window.location.href = "/login";
                    } catch (error: any) {
                      toast.error(error.message || "Failed to delete account");
                    } finally {
                      setIsDeletingAccount(false);
                    }
                }
            }}>Delete Account</Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
