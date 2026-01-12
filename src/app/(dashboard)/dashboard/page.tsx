"use client";

import { useState, useEffect, useMemo } from 'react';
import { Plus, ListTodo, Quote as QuoteIcon, Sparkles, Flame, Target, Zap, TrendingUp, Calendar } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { HabitCard } from '@/components/HabitCard';
import { AddHabitModal } from '@/components/AddHabitModal';
import { AddTaskModal } from '@/components/AddTaskModal';
import { TaskItem, Task } from '@/components/TaskItem';
import { HabitData, isCompletedOnDate, isHabitScheduledForDate, calculateStreak } from '@/utils/streakUtils';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '@/utils/dateUtils';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';
import { StatCard } from '@/components/StatCard';
import { Heatmap } from '@/components/Heatmap';
import { EmptyState } from '@/components/EmptyState';

interface Quote {
  content: string;
  author: string;
}

interface Profile {
  xp: number;
  level: number;
}

export default function DashboardPage() {
  const { user, userData } = useAuth();
  const [habits, setHabits] = useState<HabitData[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profile, setProfile] = useState<Profile>({ xp: 0, level: 1 });
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [quote, setQuote] = useState<Quote | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'habits' | 'tasks'>('all');

  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();
    if (hour < 5) setGreeting('Go to sleep');
    else if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    const fetchQuote = async () => {
      const { data } = await supabase.from('quotes').select('*').limit(1).maybeSingle();
      if (data) setQuote(data);
    };
    fetchQuote();
  }, []);

  useEffect(() => {
    const savedHabits = localStorage.getItem('hero_habits');
    const savedTasks = localStorage.getItem('hero_tasks');
    const savedProfile = localStorage.getItem('hero_profile');

    if (savedHabits) setHabits(JSON.parse(savedHabits));
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedProfile) setProfile(JSON.parse(savedProfile));
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('hero_habits', JSON.stringify(habits));
      localStorage.setItem('hero_tasks', JSON.stringify(tasks));
      localStorage.setItem('hero_profile', JSON.stringify(profile));
    }
  }, [habits, tasks, profile, loading]);

  const fetchData = async () => {
    if (!user) return;
    
    const [habitsRes, tasksRes, profileRes] = await Promise.all([
      supabase.from('habits').select('*').eq('user_id', user.id).order('order', { ascending: true }),
      supabase.from('tasks').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('profiles').select('xp, level').eq('id', user.id).maybeSingle()
    ]);

    if (!habitsRes.error) {
      setHabits(habitsRes.data.map(habit => ({
        id: habit.id,
        name: habit.name,
        icon: habit.icon,
        category: habit.category,
        goal: habit.goal,
        frequency: habit.frequency,
        frequencyDays: habit.frequency_days || [],
        startDate: habit.start_date,
        color: habit.color,
        order: habit.order,
        currentStreak: habit.current_streak || 0,
        bestStreak: habit.best_streak || 0,
        lastCompletedDate: habit.last_completed_date,
        completionDates: habit.completion_dates || [],
        createdAt: habit.created_at,
      })));
    }

    if (!tasksRes.error) setTasks(tasksRes.data);
    if (profileRes.data) setProfile(profileRes.data);

    setLoading(false);
  };

  useEffect(() => {
    if (!user) return;
    fetchData();

    const habitsChannel = supabase
      .channel('habits_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'habits', filter: `user_id=eq.${user.id}` }, () => fetchData())
      .subscribe();

    const tasksChannel = supabase
      .channel('tasks_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${user.id}` }, () => fetchData())
      .subscribe();

    return () => {
      supabase.removeChannel(habitsChannel);
      supabase.removeChannel(tasksChannel);
    };
  }, [user]);

  const handleAddHabit = async (habit: any) => {
    if (!user) return;
    const { error } = await supabase.from('habits').insert({
      user_id: user.id,
      name: habit.name,
      icon: habit.icon,
      category: habit.category,
      goal: habit.goal,
      frequency: habit.frequency,
      frequency_days: habit.frequencyDays,
      start_date: habit.startDate,
      color: habit.color,
      order: habits.length,
    });
    
    if (error) toast.error('Failed to add ritual');
    else {
      toast.success('Ritual added');
      fetchData();
    }
  };

  const handleAddTask = async (task: any) => {
    if (!user) return;
    const { error } = await supabase.from('tasks').insert({
      user_id: user.id,
      ...task,
    });
    
    if (error) toast.error('Failed to add task');
    else {
      toast.success('Task added');
      fetchData();
    }
  };

  const updateXP = async (amount: number) => {
    if (!user) return;
    const newXP = profile.xp + amount;
    const newLevel = Math.floor(newXP / 100) + 1;
    await supabase.from('profiles').update({ xp: newXP, level: newLevel }).eq('id', user.id);
  };

  const handleCompleteHabit = async (habitId: string, isDone: boolean) => {
    if (!user) return;
    const dateStr = formatDate(selectedDate);
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    let newCompletionDates = [...habit.completionDates];
    if (isDone) {
      if (!newCompletionDates.includes(dateStr)) {
        newCompletionDates.push(dateStr);
        updateXP(10);
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }
    } else {
      newCompletionDates = newCompletionDates.filter(d => d !== dateStr);
      updateXP(-10);
    }

    const { currentStreak, bestStreak } = calculateStreak(habit, newCompletionDates);

    await supabase
      .from('habits')
      .update({
        completion_dates: newCompletionDates,
        current_streak: currentStreak,
        best_streak: bestStreak,
        last_completed_date: isDone ? dateStr : (newCompletionDates.sort().reverse()[0] || null)
      })
      .eq('id', habitId);
  };

  const handleToggleTask = async (taskId: string, isCompleted: boolean) => {
    if (!user) return;
    const dateStr = formatDate(new Date());
    await supabase.from('tasks').update({ 
      is_completed: isCompleted,
      completed_at: isCompleted ? dateStr : null
    }).eq('id', taskId);
    
    if (isCompleted) {
      updateXP(20);
      confetti({ particleCount: 50, spread: 40, origin: { y: 0.7 } });
    } else {
      updateXP(-20);
    }
    fetchData();
  };

  const scheduledHabits = useMemo(() => habits.filter(h => isHabitScheduledForDate(h, selectedDate)), [habits, selectedDate]);
  const completedCount = scheduledHabits.filter(h => isCompletedOnDate(h, selectedDate)).length;
  const progress = scheduledHabits.length > 0 ? (completedCount / scheduledHabits.length) * 100 : 0;
  
  const maxStreak = useMemo(() => Math.max(...habits.map(h => h.currentStreak), 0), [habits]);
  const nextRitual = useMemo(() => scheduledHabits.find(h => !isCompletedOnDate(h, selectedDate)), [scheduledHabits, selectedDate]);
  
  const allCompletionDates = useMemo(() => {
    const habitDates = habits.flatMap(h => h.completionDates);
    const taskDates = tasks
      .filter(t => t.is_completed && t.completed_at)
      .map(t => t.completed_at as string);
    return Array.from(new Set([...habitDates, ...taskDates]));
  }, [habits, tasks]);

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + i);
    return d;
  });

  const displayName = userData?.username || user?.user_metadata?.username || user?.email?.split('@')[0] || 'Hero';

  return (
    <div className="max-w-6xl mx-auto px-6 pt-12 pb-32 min-h-screen">
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="flex-1">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4 mb-6"
          >
            <div className="bg-primary/10 px-4 py-1.5 rounded-full flex items-center gap-2 border border-primary/20">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-xs font-bold uppercase tracking-widest text-primary">Level {profile.level}</span>
            </div>
            <div className="flex-1 max-w-[200px] h-1.5 bg-muted rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-primary" 
                initial={{ width: 0 }}
                animate={{ width: `${profile.xp % 100}%` }}
              />
            </div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
              {profile.xp % 100}/100 XP
            </span>
          </motion.div>
          
          <p className="text-muted-foreground font-medium mb-1">
            {selectedDate.toDateString() === new Date().toDateString() ? 'Today' : selectedDate.toLocaleDateString('en-US', { weekday: 'short' })} · {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
          <h1 className="text-5xl md:text-6xl font-serif font-medium mb-6">
            {greeting}, <br />
            <span className="text-foreground">{displayName}</span>.
          </h1>
          
          {quote && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3 items-start text-sm text-muted-foreground/60 italic max-w-lg bg-muted/20 p-4 rounded-2xl border border-border/40"
            >
              <QuoteIcon className="w-5 h-5 mt-1 flex-shrink-0 opacity-40 text-primary" />
              <p className="leading-relaxed">"{quote.content}" — <span className="not-italic font-bold text-muted-foreground/80">{quote.author}</span></p>
            </motion.div>
          )}
        </div>
        
        <div className="hidden md:flex flex-col items-center gap-2">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 -rotate-90">
              <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-muted/10" />
              <motion.circle 
                cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeLinecap="round" 
                strokeDasharray={2 * Math.PI * 58} 
                initial={{ strokeDashoffset: 2 * Math.PI * 58 }}
                animate={{ strokeDashoffset: (2 * Math.PI * 58) * (1 - progress / 100) }}
                transition={{ duration: 1.5, ease: "circOut" }}
                className="text-primary" 
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold font-serif">{Math.round(progress)}%</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Done</span>
            </div>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard 
          title="Daily Progress" 
          value={`${completedCount}/${scheduledHabits.length}`}
          icon={Target}
          description={progress === 100 ? "Perfect day!" : `${scheduledHabits.length - completedCount} rituals left`}
          color="hsl(var(--primary))"
          delay={0.1}
        />
        <StatCard 
          title="Current Streak" 
          value={maxStreak}
          icon={Flame}
          description="Your longest streak"
          color="#f97316"
          delay={0.2}
        />
        <StatCard 
          title="Next Ritual" 
          value={nextRitual?.name || "None"}
          icon={Zap}
          description={nextRitual ? `Category: ${nextRitual.category}` : "All done for now!"}
          color="#8b5cf6"
          delay={0.3}
        />
        <StatCard 
          title="XP Level" 
          value={profile.level}
          icon={TrendingUp}
          description={`${100 - (profile.xp % 100)} XP to next level`}
          color="#10b981"
          delay={0.4}
        />
      </section>

      <section className="mb-12 overflow-x-auto pb-6 scrollbar-hide">
        <div className="flex gap-4 min-w-max p-1">
          {weekDates.map((date, i) => {
            const isToday = date.toDateString() === new Date().toDateString();
            const isSelected = date.toDateString() === selectedDate.toDateString();
            return (
              <button
                key={i}
                onClick={() => setSelectedDate(date)}
                className={`flex flex-col items-center justify-center w-20 h-24 rounded-[1.5rem] transition-all duration-300 ${
                  isSelected 
                    ? 'bg-primary text-primary-foreground shadow-2xl shadow-primary/30 scale-105 -translate-y-1' 
                    : 'bg-card border border-border/50 text-muted-foreground hover:border-primary/40 hover:bg-muted/30'
                }`}
              >
                <span className="text-[10px] uppercase font-bold tracking-widest mb-3 opacity-60">
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
                <span className="text-2xl font-serif font-bold">
                  {date.getDate()}
                </span>
                {isToday && !isSelected && <div className="w-2 h-2 rounded-full bg-primary mt-2 animate-pulse" />}
              </button>
            );
          })}
          <div className="w-px bg-border/50 mx-4 h-24 self-center" />
          <button className="flex flex-col items-center justify-center w-20 h-24 rounded-[1.5rem] bg-muted/10 border border-dashed border-border/60 text-muted-foreground hover:bg-muted/20 transition-all">
            <Calendar className="w-6 h-6 mb-2 opacity-40" />
            <span className="text-[10px] uppercase font-bold tracking-widest">Full</span>
          </button>
        </div>
      </section>

      <section className="mb-12">
        <div className="flex items-center justify-between mb-10">
          <div className="flex bg-muted/30 p-1.5 rounded-full border border-border/50 backdrop-blur-sm">
            {['all', 'habits', 'tasks'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-8 py-2.5 rounded-full text-sm font-bold transition-all capitalize relative ${
                  activeTab === tab 
                    ? 'text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {activeTab === tab && (
                  <motion.div 
                    layoutId="active-tab"
                    className="absolute inset-0 bg-primary rounded-full shadow-lg shadow-primary/20"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            ))}
          </div>
          <Button 
            onClick={() => activeTab === 'tasks' ? setIsTaskModalOpen(true) : setIsHabitModalOpen(true)} 
            className="rounded-full w-14 h-14 p-0 shadow-2xl shadow-primary/20 transition-all hover:scale-110 hover:rotate-90"
          >
            <Plus className="w-7 h-7" />
          </Button>
        </div>

        <div className="space-y-12">
          {(activeTab === 'all' || activeTab === 'habits') && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-serif font-medium flex items-center gap-3">
                  <Target className="w-6 h-6 text-primary" />
                  Your Rituals
                </h3>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  {scheduledHabits.length} Scheduled
                </span>
              </div>
              
              {scheduledHabits.length === 0 ? (
                <EmptyState 
                  title="No Rituals Scheduled"
                  description="You don't have any rituals set for this day. Start your journey by adding a new one!"
                  icon={Target}
                  actionLabel="Create Ritual"
                  onAction={() => setIsHabitModalOpen(true)}
                />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <AnimatePresence mode="popLayout">
                    {scheduledHabits.map((habit, i) => (
                      <motion.div 
                        key={habit.id} 
                        layout 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <HabitCard
                          habit={habit}
                          selectedDate={selectedDate}
                          onComplete={(isDone) => handleCompleteHabit(habit.id, isDone)}
                          onDelete={() => handleDeleteHabit(habit.id)}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'tasks') && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-serif font-medium flex items-center gap-3">
                  <ListTodo className="w-6 h-6 text-primary" />
                  Today's Tasks
                </h3>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  {tasks.length} Pending
                </span>
              </div>
              
              {tasks.length === 0 ? (
                <EmptyState 
                  title="All Caught Up!"
                  description="Your task list is empty. Take a breath or add something new to conquer."
                  icon={ListTodo}
                  actionLabel="Add Task"
                  onAction={() => setIsTaskModalOpen(true)}
                />
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  <AnimatePresence mode="popLayout">
                    {tasks.map((task) => (
                      <TaskItem 
                        key={task.id} 
                        task={task} 
                        onToggle={handleToggleTask} 
                        onDelete={async (id) => {
                          await supabase.from('tasks').delete().eq('id', id);
                          fetchData();
                        }} 
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="mt-20">
        <Heatmap data={allCompletionDates} />
      </section>

      <AddHabitModal isOpen={isHabitModalOpen} onClose={() => setIsHabitModalOpen(false)} onAdd={handleAddHabit} />
      <AddTaskModal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} onAdd={handleAddTask} />
    </div>
  );
}
