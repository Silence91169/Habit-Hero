"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (task: { 
    title: string; 
    due_date?: string; 
    priority: 'low' | 'medium' | 'high';
  }) => void;
}

export function AddTaskModal({ isOpen, onClose, onAdd }: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      title: title.trim(),
      due_date: dueDate || undefined,
      priority,
    });

    setTitle('');
    setDueDate('');
    setPriority('medium');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border/50 sm:max-w-md rounded-[2.5rem] p-8">
        <DialogHeader>
          <DialogTitle className="text-3xl font-serif font-medium mb-2">New Task</DialogTitle>
          <p className="text-muted-foreground font-light text-sm">A one-time commitment.</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-8 mt-6">
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-2">Title</label>
              <Input
                type="text"
                placeholder="e.g., Buy groceries"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-14 bg-muted/30 border-none rounded-2xl px-6 focus-visible:ring-1 focus-visible:ring-primary/20"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-2">Priority</label>
                <Select value={priority} onValueChange={(val: any) => setPriority(val)}>
                  <SelectTrigger className="h-14 bg-muted/30 border-none rounded-2xl px-6 focus:ring-1 focus:ring-primary/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-border/50">
                    <SelectItem value="low" className="rounded-xl">Low</SelectItem>
                    <SelectItem value="medium" className="rounded-xl">Medium</SelectItem>
                    <SelectItem value="high" className="rounded-xl">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-2">Due Date</label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-14 bg-muted/30 border-none rounded-2xl px-6 focus-visible:ring-1 focus-visible:ring-primary/20"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              className="flex-1 h-14 rounded-full text-lg shadow-xl shadow-primary/10 hover:shadow-2xl hover:shadow-primary/20 transition-all hover:translate-y-[-2px]"
            >
              Add Task
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
