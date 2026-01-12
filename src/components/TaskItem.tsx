"use client";

import { CheckCircle2, Circle, Clock, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

export interface Task {
  id: string;
  title: string;
  description?: string;
  due_date?: string;
  completed_at?: string;
  is_completed: boolean;
  category?: string;
  priority: 'low' | 'medium' | 'high';
}

interface TaskItemProps {
  task: Task;
  onToggle: (taskId: string, isCompleted: boolean) => void;
  onDelete: (taskId: string) => void;
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && !task.is_completed;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`group bg-card border border-border/50 rounded-2xl p-4 flex items-center justify-between transition-all hover:border-primary/30 ${task.is_completed ? 'opacity-60' : ''}`}
    >
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={() => onToggle(task.id, !task.is_completed)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
            task.is_completed 
              ? 'bg-primary text-primary-foreground' 
              : 'bg-muted/30 border-2 border-border/50 hover:border-primary'
          }`}
        >
          {task.is_completed ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <Circle className="w-5 h-5 text-muted-foreground/30 group-hover:text-primary/40" />
          )}
        </button>

        <div className="flex flex-col">
          <h4 className={`font-medium ${task.is_completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
            {task.title}
          </h4>
          <div className="flex items-center gap-3 mt-1">
            {task.due_date && (
              <span className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${isOverdue ? 'text-destructive' : 'text-muted-foreground/60'}`}>
                <Clock className="w-3 h-3" />
                {new Date(task.due_date).toLocaleDateString()}
              </span>
            )}
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              task.priority === 'high' ? 'bg-destructive/10 text-destructive' : 
              task.priority === 'medium' ? 'bg-orange-500/10 text-orange-500' : 
              'bg-blue-500/10 text-blue-500'
            }`}>
              {task.priority}
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={() => onDelete(task.id)}
        className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
