"use client";

import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, User, Moon, Sun, Bell, Shield, LogOut, Award, Check, Edit2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/firebase/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { user, logout, userData, updateUsername, updateProfile } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  const [dob, setDob] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      const snap = await getDoc(doc(db, 'profiles', user.uid));
      if (snap.exists()) {
        setProfile(snap.data());
      }
    };
    fetchProfile();
    
    if (typeof window !== 'undefined') {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    }
  }, [user]);

  // Sync local states with userData from context
  useEffect(() => {
    if (userData) {
      setNewUsername(userData.username || '');
      setDob((userData as any).date_of_birth || '');
      setHeight((userData as any).height?.toString() || '');
      setWeight((userData as any).weight?.toString() || '');
    }
  }, [userData]);

  const handleUpdateUsername = async () => {
    if (!newUsername.trim()) return;
    setIsSaving(true);
    try {
      await updateUsername(newUsername);
      setIsEditingUsername(false);
      toast.success('Username updated successfully');
    } catch (error) {
      toast.error('Failed to update username');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateProfile = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        date_of_birth: dob || undefined,
        height: height ? parseFloat(height) : undefined,
        weight: weight ? parseFloat(weight) : undefined,
      });
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const badges = [
    { name: 'Day 1', icon: '🌱', level: 1 },
    { name: 'Consistency King', icon: '👑', level: 5 },
    { name: 'Early Bird', icon: '🌅', level: 10 },
    { name: 'Habit Master', icon: '🏆', level: 20 },
  ];

  return (
    <div className="max-w-5xl mx-auto px-6 pt-12 pb-32 min-h-screen">
      <header className="mb-12">
        <h1 className="text-4xl font-serif font-medium mb-2">Settings</h1>
        <p className="text-muted-foreground font-light">Manage your account and preferences.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <section className="bg-card border border-border/50 rounded-3xl p-8">
              <h2 className="text-xl font-serif font-medium mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Profile
              </h2>
              <div className="flex items-center gap-6 mb-8">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl font-serif text-primary">
                  {userData?.username?.[0] || user?.email?.[0] || 'H'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {isEditingUsername ? (
                      <div className="flex items-center gap-2">
                        <Input 
                          value={newUsername} 
                          onChange={(e) => setNewUsername(e.target.value)}
                          className="h-8 py-0 px-2 text-lg font-medium bg-muted/50 w-48"
                          autoFocus
                        />
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                          onClick={handleUpdateUsername}
                          disabled={isSaving}
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 group">
                        <h3 className="text-xl font-medium">{userData?.username || 'Hero'}</h3>
                        <button 
                          onClick={() => setIsEditingUsername(true)}
                          className="p-1 hover:bg-muted rounded transition-colors"
                        >
                          <Edit2 className="w-3 h-3 text-muted-foreground" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      Level {profile?.level || 1}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                      {profile?.xp || 0} XP
                    </span>
                  </div>
                </div>
              </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 pt-4 border-t border-border/50">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Date of Birth</label>
                <Input 
                  type="date" 
                  value={dob} 
                  onChange={(e) => setDob(e.target.value)}
                  className="h-12 bg-muted/30 border-none rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Height (cm)</label>
                <Input 
                  type="number" 
                  placeholder="175"
                  value={height} 
                  onChange={(e) => setHeight(e.target.value)}
                  className="h-12 bg-muted/30 border-none rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Weight (kg)</label>
                <Input 
                  type="number" 
                  placeholder="70"
                  value={weight} 
                  onChange={(e) => setWeight(e.target.value)}
                  className="h-12 bg-muted/30 border-none rounded-xl"
                />
              </div>
            </div>

            <Button 
              onClick={handleUpdateProfile} 
              disabled={isSaving}
              className="w-full md:w-auto px-8 h-12 rounded-xl shadow-lg shadow-primary/10"
            >
              {isSaving ? 'Saving...' : 'Save Profile Details'}
            </Button>
          </section>

          <section className="bg-card border border-border/50 rounded-3xl p-8">
            <h2 className="text-xl font-serif font-medium mb-6 flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-primary" />
              Preferences
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-background flex items-center justify-center">
                    {isDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  </div>
                  <span className="font-medium">Dark Mode</span>
                </div>
                <button 
                  onClick={toggleDarkMode}
                  className={`w-12 h-6 rounded-full transition-colors relative ${isDarkMode ? 'bg-primary' : 'bg-muted'}`}
                >
                  <motion.div 
                    animate={{ x: isDarkMode ? 24 : 2 }}
                    className="w-5 h-5 bg-white rounded-full absolute top-0.5"
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-background flex items-center justify-center">
                    <Bell className="w-4 h-4" />
                  </div>
                  <span className="font-medium">Notifications</span>
                </div>
                <span className="text-xs text-muted-foreground">Enabled</span>
              </div>
            </div>
          </section>

          <section className="bg-card border border-border/50 rounded-3xl p-8">
            <h2 className="text-xl font-serif font-medium mb-6 flex items-center gap-2 text-destructive">
              <Shield className="w-5 h-5" />
              Security
            </h2>
            <Button variant="outline" onClick={logout} className="w-full h-14 rounded-2xl border-destructive/20 text-destructive hover:bg-destructive/5 transition-all active:scale-[0.98]">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </section>
        </div>

        <div className="space-y-8">
          <section className="bg-card border border-border/50 rounded-3xl p-8">
            <h2 className="text-xl font-serif font-medium mb-6 flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Achievements
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {badges.map((badge, i) => {
                const isLocked = (profile?.level || 1) < badge.level;
                return (
                  <div 
                    key={i} 
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border border-border/50 transition-all ${isLocked ? 'grayscale opacity-40 bg-muted/20' : 'bg-primary/5 border-primary/20 scale-105 shadow-sm'}`}
                  >
                    <span className="text-3xl mb-2">{badge.icon}</span>
                    <span className="text-[10px] font-bold uppercase tracking-tight text-center leading-tight">{badge.name}</span>
                    <span className="text-[8px] text-muted-foreground mt-1">Lvl {badge.level}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
