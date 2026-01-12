"use client";

import { useState } from 'react';
import { Check, Circle, Flame, Calendar as CalendarIcon, MoreVertical, Trash2 } from 'lucide-react';
import { HabitData, isCompletedOnDate, isHabitScheduledForDate } from '@/utils/streakUtils';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface HabitCardProps {
  habit: HabitData;
  selectedDate: Date;
  onComplete: (isDone: boolean) => void;
  onDelete: (habitId: string) => void;
}

export function HabitCard({ habit, selectedDate, onComplete, onDelete }: HabitCardProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const completed = isCompletedOnDate(habit, selectedDate);
  const isScheduled = isHabitScheduledForDate(habit, selectedDate);
  
  const handleToggle = () => {
    if (!isScheduled) return;
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 500);
    onComplete(!completed);
  };

  return (
    <>
      <div
        className={`group relative bg-card border border-border/50 rounded-[2rem] p-6 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5 ${
          completed ? 'bg-primary/5' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3"
              style={{ backgroundColor: `${habit.color}15`, color: habit.color }}
            >
              {habit.icon || '✨'}
            </div>
            
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold">
                  {habit.category || 'Anytime'}
                </span>
                {habit.frequency === 'custom' && (
                  <div className="flex gap-0.5">
                    <span className="w-1 h-1 rounded-full bg-primary/40" />
                    <span className="w-1 h-1 rounded-full bg-primary/40" />
                  </div>
                )}
              </div>
              <h3 className="text-xl font-serif font-medium leading-tight mb-1 group-hover:text-primary transition-colors">
                {habit.name}
              </h3>
              <div className="flex items-center gap-3 text-xs text-muted-foreground/60 font-light">
                <span className="flex items-center gap-1">
                  <CalendarIcon className="w-3 h-3" />
                  {habit.frequency === 'daily' ? 'Daily' : 'Custom Days'}
                </span>
                  {habit.currentStreak > 0 && (
                    <span className="flex items-center gap-1 text-orange-500 font-medium">
                      🔥 {habit.currentStreak} day streak
                    </span>
                  )}

              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger className="p-2 opacity-0 group-hover:opacity-100 transition-opacity rounded-full hover:bg-muted">
                <MoreVertical className="w-4 h-4 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl border-border/50">
                <DropdownMenuItem 
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Ritual
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

                <button
                  onClick={handleToggle}
                  disabled={!isScheduled}
                  className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-500 ${
                    completed 
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 scale-95' 
                      : isScheduled 
                        ? 'bg-muted/30 border-2 border-border/50 hover:border-emerald-500 hover:scale-110'
                        : 'bg-muted/10 border-2 border-border/20 cursor-not-allowed grayscale'
                  }`}
                >

                <AnimatePresence mode="wait">
                    {completed ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 45 }}
                      >
                        <Check className="w-7 h-7 stroke-[3px]" />
                      </motion.div>
                    ) : (
                    <motion.div
                      key="circle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Circle className="w-7 h-7 text-muted-foreground/30 group-hover:text-emerald-500/40" />
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {isAnimating && (
                  <motion.div
                    layoutId={`ripple-${habit.id}`}
                    className="absolute inset-0 rounded-full bg-emerald-500/20"
                    initial={{ scale: 0.8, opacity: 0.5 }}
                    animate={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 0.5 }}
                  />
                )}
              </button>
          </div>
        </div>

        {/* Progress Bar (Visual only for now) */}
        <div className="mt-6 h-1 w-full bg-muted/30 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary/30"
            initial={{ width: 0 }}
            animate={{ width: `${(habit.currentStreak / 30) * 100}%` }}
          />
        </div>
      </div>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent className="rounded-3xl border-border/50">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-serif">Delete Ritual?</AlertDialogTitle>
              <AlertDialogDescription className="text-base">
                Are you sure you want to delete <span className="font-semibold text-foreground">"{habit.name}"</span>? 
                This will permanently remove all progress and history for this ritual. <span className="font-bold text-destructive/80">Note: You cannot undo this action.</span>
              </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel className="rounded-full border-border/50">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                onDelete(habit.id);
                setShowDeleteConfirm(false);
              }}
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Ritual
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
