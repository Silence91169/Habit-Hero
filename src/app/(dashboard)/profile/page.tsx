"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase/firebaseConfig";
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, User, Mail, Calendar, Ruler, Weight, Award, LogOut } from "lucide-react";
import { Heatmap } from "@/components/Heatmap";

export default function ProfilePage() {
  const { user, userData, loading, updateProfile, logout } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [habits, setHabits] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    username: "",
    date_of_birth: "",
    height: "",
    weight: "",
  });

  useEffect(() => {
    if (userData) {
      setFormData({
        username: userData.username || "",
        date_of_birth: (userData as any).date_of_birth || "",
        height: (userData as any).height?.toString() || "",
        weight: (userData as any).weight?.toString() || "",
      });
    }
  }, [userData]);

  useEffect(() => {
    async function fetchData() {
      if (!user) return;
      const [habitsSnap, tasksSnap] = await Promise.all([
        getDocs(query(collection(db, 'habits'), where('user_id', '==', user.uid))),
        getDocs(query(collection(db, 'tasks'), where('user_id', '==', user.uid))),
      ]);

      setHabits(habitsSnap.docs.map(d => d.data()));
      setTasks(tasksSnap.docs.map(d => d.data()));
    }
    fetchData();
  }, [user]);

  const allCompletionDates = useMemo(() => {
    const habitDates = habits.flatMap(h => h.completion_dates || []);
    const taskDates = tasks
      .filter(t => t.is_completed && t.completed_at)
      .map(t => t.completed_at as string);
    return Array.from(new Set([...habitDates, ...taskDates]));
  }, [habits, tasks]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await updateProfile({
        username: formData.username,
        date_of_birth: formData.date_of_birth || null,
        height: formData.height ? parseFloat(formData.height) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
      });
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <p className="text-muted-foreground">User data not found.</p>
        <Button onClick={() => window.location.href = '/login'}>Go to Login</Button>
      </div>
    );
  }

  const initials = userData.username
    ? userData.username.substring(0, 2).toUpperCase()
    : userData.email?.substring(0, 2).toUpperCase() || "??";

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 space-y-8">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
        <div className="relative">
          <Avatar className="h-32 w-32 border-4 border-background shadow-xl">
            <AvatarImage src={userData.avatar_url || ""} />
            <AvatarFallback className="text-3xl font-serif bg-primary/10 text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-2 -right-2">
            <Badge variant="default" className="px-3 py-1 flex items-center gap-1">
              <Award className="h-3 w-3" />
              Level {(userData as any).level || 1}
            </Badge>
          </div>
        </div>

        <div className="flex-1 text-center md:text-left space-y-2">
          <h1 className="text-4xl font-serif font-medium">{userData.username}</h1>
          <p className="text-muted-foreground flex items-center justify-center md:justify-start gap-2">
            <Mail className="h-4 w-4" />
            {userData.email}
          </p>
          <div className="flex items-center justify-center md:justify-start gap-4 mt-4">
            <div className="text-center md:text-left">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Total XP</p>
              <p className="text-xl font-medium">{(userData as any).xp || 0}</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center md:text-left">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Member Since</p>
              <p className="text-xl font-medium">
                {new Date(userData.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
        
        <Button variant="outline" onClick={logout} className="hidden md:flex gap-2 text-destructive hover:text-destructive">
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your public profile and physical stats.</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Username
                  </Label>
                  <Input
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    placeholder="Enter username"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date_of_birth" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Date of Birth
                  </Label>
                  <Input
                    id="date_of_birth"
                    name="date_of_birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="height" className="flex items-center gap-2">
                    <Ruler className="h-4 w-4" />
                    Height (cm)
                  </Label>
                  <Input
                    id="height"
                    name="height"
                    type="number"
                    step="0.1"
                    value={formData.height}
                    onChange={handleInputChange}
                    placeholder="e.g. 175"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight" className="flex items-center gap-2">
                    <Weight className="h-4 w-4" />
                    Weight (kg)
                  </Label>
                  <Input
                    id="weight"
                    name="weight"
                    type="number"
                    step="0.1"
                    value={formData.weight}
                    onChange={handleInputChange}
                    placeholder="e.g. 70"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4 flex justify-end">
              <Button type="submit" disabled={isUpdating}>
                {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account Status</CardTitle>
            <CardDescription>Your current progress in Habit Hero.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">XP Progress</span>
                <span className="font-medium">{(userData as any).xp || 0} / {((userData as any).level || 1) * 1000}</span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary" 
                  style={{ width: `${(((userData as any).xp || 0) % 1000) / 10}%` }}
                />
              </div>
            </div>

            <div className="pt-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">Early Adopter</p>
                  <p className="text-xs text-muted-foreground">Joined during beta</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">Consistency King</p>
                  <p className="text-xs text-muted-foreground">Locked by completing habits</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity Overview</CardTitle>
          <CardDescription>Your consistency across all rituals and tasks.</CardDescription>
        </CardHeader>
        <CardContent>
          <Heatmap data={allCompletionDates} />
        </CardContent>
      </Card>

      <div className="md:hidden pt-8">
        <Button variant="outline" onClick={logout} className="w-full gap-2 text-destructive hover:text-destructive">
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}
