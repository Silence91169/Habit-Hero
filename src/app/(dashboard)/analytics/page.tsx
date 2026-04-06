"use client";

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/firebase/firebaseConfig';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { HabitData, getWeeklyCompletions } from '@/utils/streakUtils';
import { motion } from 'framer-motion';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { TrendingUp, Target, Award, CheckCircle2 } from 'lucide-react';
import { Heatmap } from '@/components/Heatmap';

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<HabitData[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!user) return;
      
      const [habitsSnap, tasksSnap] = await Promise.all([
        getDocs(query(collection(db, 'habits'), where('user_id', '==', user.uid))),
        getDocs(query(collection(db, 'tasks'), where('user_id', '==', user.uid))),
      ]);

      setHabits(habitsSnap.docs.map(d => {
        const h = d.data();
        return {
          id: d.id,
          name: h.name,
          icon: h.icon,
          category: h.category,
          goal: h.goal,
          frequency: h.frequency,
          frequencyDays: h.frequency_days || [],
          startDate: h.start_date,
          color: h.color,
          order: h.order,
          currentStreak: h.current_streak || 0,
          bestStreak: h.best_streak || 0,
          lastCompletedDate: h.last_completed_date,
          completionDates: h.completion_dates || [],
          createdAt: h.created_at,
        } as HabitData;
      }));

      setTasks(tasksSnap.docs.map(d => d.data()));
      
      setLoading(false);
    }

    fetchData();
  }, [user]);

  const allCompletionDates = useMemo(() => {
    const habitDates = habits.flatMap(h => h.completionDates || []);
    const taskDates = tasks
      .filter(t => t.is_completed && t.completed_at)
      .map(t => t.completed_at as string);
    return Array.from(new Set([...habitDates, ...taskDates]));
  }, [habits, tasks]);

  const weeklyData = getWeeklyCompletions(habits);
  
  const totalHabits = habits.length;
  const avgStreak = habits.length > 0 
    ? Math.round(habits.reduce((acc, h) => acc + h.currentStreak, 0) / habits.length) 
    : 0;
  const bestStreak = habits.length > 0 
    ? Math.max(...habits.map(h => h.bestStreak)) 
    : 0;
  
  const totalCompletions = habits.reduce((acc, h) => acc + h.completionDates.length, 0);

  const categoryData = habits.reduce((acc: any[], habit) => {
    const existing = acc.find(item => item.name === habit.category);
    if (existing) {
      existing.value++;
    } else {
      acc.push({ name: habit.category, value: 1, color: habit.color });
    }
    return acc;
  }, []);

  const stats = [
    { label: 'Total Rituals', value: totalHabits, icon: Target, color: 'text-blue-500' },
    { label: 'Average Streak', value: `${avgStreak} days`, icon: TrendingUp, color: 'text-emerald-500' },
    { label: 'Best Streak', value: `${bestStreak} days`, icon: Award, color: 'text-amber-500' },
    { label: 'Total Completions', value: totalCompletions, icon: CheckCircle2, color: 'text-purple-500' },
  ];

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 pt-12 animate-pulse">
        <div className="h-12 w-48 bg-muted rounded-lg mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-card border border-border/50 rounded-3xl" />
          ))}
        </div>
        <div className="h-96 bg-card border border-border/50 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 pt-12 pb-24">
      <header className="mb-12">
        <h1 className="text-5xl font-serif font-medium mb-4">Analytics</h1>
        <p className="text-muted-foreground font-light text-lg">Visualize your progress and consistency across all rituals.</p>
      </header>

      {habits.length === 0 ? (
        <div className="bg-card border border-border/50 rounded-3xl p-12 text-center">
          <h3 className="text-2xl font-serif font-medium mb-2">No data yet</h3>
          <p className="text-muted-foreground">Start tracking your rituals to see your analytics here.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm"
              >
                <div className={`w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-4`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <p className="text-sm text-muted-foreground font-medium mb-1">{stat.label}</p>
                <p className="text-3xl font-serif font-medium">{stat.value}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="lg:col-span-2 bg-card border border-border/50 rounded-3xl p-8"
            >
              <h3 className="text-xl font-serif font-medium mb-8">Weekly Activity</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="day" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#64748B', fontSize: 12 }}
                    />
                    <Tooltip 
                      cursor={{ fill: '#F1F5F9' }}
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                      }}
                    />
                    <Bar 
                      dataKey="completed" 
                      fill="var(--primary)" 
                      radius={[6, 6, 0, 0]} 
                      barSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-card border border-border/50 rounded-3xl p-8"
            >
              <h3 className="text-xl font-serif font-medium mb-8">Categories</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.color || '#94A3B8'} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2">
                {categoryData.map((cat: any) => (
                  <div key={cat.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span className="text-muted-foreground">{cat.name}</span>
                    </div>
                    <span className="font-medium">{cat.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8"
          >
            <Heatmap data={allCompletionDates} />
          </motion.div>
        </>
      )}
    </div>
  );
}
