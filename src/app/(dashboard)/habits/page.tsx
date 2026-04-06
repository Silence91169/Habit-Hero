"use client";

import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Target } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/firebase/firebaseConfig';
import { collection, doc, addDoc, updateDoc, deleteDoc, query, where, orderBy, getDocs } from 'firebase/firestore';
import { HabitCard } from '@/components/HabitCard';
import { AddHabitModal } from '@/components/AddHabitModal';
import { HabitData, calculateStreak } from '@/utils/streakUtils';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { formatDate } from '@/utils/dateUtils';
import { toast } from 'sonner';

export default function HabitsPage() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<HabitData[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteHabitId, setDeleteHabitId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchHabits = async () => {
    if (!user) return;
    const q = query(
      collection(db, 'habits'),
      where('user_id', '==', user.uid),
      orderBy('created_at', 'desc')
    );
    const snapshot = await getDocs(q);
    setHabits(snapshot.docs.map(d => {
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
    setLoading(false);
  };

  useEffect(() => {
    fetchHabits();
  }, [user]);

  const handleAddHabit = async (habit: any) => {
    if (!user) {
      toast.error('You must be logged in');
      return;
    }
    
    try {
      await addDoc(collection(db, 'habits'), {
        user_id: user.uid,
        name: habit.name,
        icon: habit.icon,
        category: habit.category,
        goal: habit.goal,
        frequency: habit.frequency,
        frequency_days: habit.frequencyDays,
        start_date: habit.startDate,
        color: habit.color,
        order: habits.length,
        current_streak: 0,
        best_streak: 0,
        completion_dates: [],
        created_at: new Date().toISOString(),
      });
      toast.success('Ritual added successfully');
      fetchHabits();
    } catch (error) {
      toast.error('Failed to add ritual');
      console.error('Add habit error:', error);
    }
  };

  const handleCompleteHabit = async (habitId: string, isDone: boolean) => {
    if (!user) return;
    const dateStr = formatDate(new Date());
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    let newCompletionDates = [...habit.completionDates];
    if (isDone) {
      if (!newCompletionDates.includes(dateStr)) {
        newCompletionDates.push(dateStr);
      }
    } else {
      newCompletionDates = newCompletionDates.filter(d => d !== dateStr);
    }

    const { currentStreak, bestStreak } = calculateStreak(habit, newCompletionDates);

    await updateDoc(doc(db, 'habits', habitId), {
      completion_dates: newCompletionDates,
      current_streak: currentStreak,
      best_streak: bestStreak,
      last_completed_date: isDone ? dateStr : (newCompletionDates.sort().reverse()[0] || null),
    });
    fetchHabits();
  };

  const handleDeleteHabit = async (habitId: string) => {
    if (!user) return;
    await deleteDoc(doc(db, 'habits', habitId));
    fetchHabits();
    setDeleteHabitId(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 pt-12 pb-32 min-h-screen">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-serif font-medium mb-2">My Rituals</h1>
          <p className="text-muted-foreground font-light">Manage and track your long-term commitments.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="rounded-full px-6 shadow-lg shadow-primary/10 transition-transform hover:scale-105">
          <Plus className="w-5 h-5 mr-2" />
          New Ritual
        </Button>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 4].map(i => (
            <div key={i} className="bg-card border border-border/50 rounded-3xl p-6 h-48 animate-pulse" />
          ))}
        </div>
      ) : habits.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border/50 rounded-3xl p-12 text-center"
        >
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Target className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-serif font-medium mb-2">Start your journey</h3>
          <p className="text-muted-foreground mb-8 max-w-sm mx-auto">Rituals are the building blocks of a great life. Create your first one to begin tracking.</p>
          <Button onClick={() => setIsModalOpen(true)} className="rounded-full px-8">
            Create First Ritual
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {habits.map((habit) => (
              <motion.div 
                key={habit.id} 
                layout 
                initial={{ opacity: 0, scale: 0.9 }} 
                animate={{ opacity: 1, scale: 1 }} 
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative group"
              >
                <HabitCard
                  habit={habit}
                  selectedDate={new Date()}
                  onComplete={(isDone) => handleCompleteHabit(habit.id, isDone)}
                  onDelete={() => setDeleteHabitId(habit.id)}
                />
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setDeleteHabitId(habit.id)}
                    className="p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <AddHabitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddHabit}
      />

      <AlertDialog open={!!deleteHabitId} onOpenChange={() => setDeleteHabitId(null)}>
        <AlertDialogContent className="rounded-3xl border-border/50">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-serif">Delete Ritual</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this ritual and all its progress history. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteHabitId && handleDeleteHabit(deleteHabitId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-full"
            >
              Delete Ritual
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
