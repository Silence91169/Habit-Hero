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
import { formatDate } from '@/utils/dateUtils';

interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (habit: { 
    name: string; 
    icon: string; 
    category: string; 
    goal: string;
    frequency: 'daily' | 'custom';
    frequencyDays: string[];
    startDate: string;
    color: string;
  }) => void;
}

const icons = ['💪', '📚', '🏃', '💧', '🧘', '✨', '🎯', '⭐', '🍎', '😴', '💊', '🎨', '💻', '🎵', '📝', '🌱'];
const categories = ['Health', 'Study', 'Fitness', 'Work', 'Personal', 'Custom'];
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function AddHabitModal({ isOpen, onClose, onAdd }: AddHabitModalProps) {
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('💪');
  const [category, setCategory] = useState('Health');
  const [frequency, setFrequency] = useState<'daily' | 'custom'>('daily');
  const [frequencyDays, setFrequencyDays] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(formatDate(new Date()));
  const [selectedColor, setSelectedColor] = useState(colors[0]);

  const toggleDay = (day: string) => {
    setFrequencyDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
      icon: selectedIcon,
      category,
      goal: 'daily',
      frequency,
      frequencyDays: frequency === 'daily' ? [] : frequencyDays,
      startDate,
      color: selectedColor,
    });

    resetForm();
    onClose();
  };

  const resetForm = () => {
    setName('');
    setSelectedIcon('💪');
    setCategory('Health');
    setFrequency('daily');
    setFrequencyDays([]);
    setStartDate(formatDate(new Date()));
    setSelectedColor(colors[0]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border/50 sm:max-w-md rounded-[2.5rem] p-8 max-h-[90vh] overflow-y-auto scrollbar-hide">
        <DialogHeader>
          <DialogTitle className="text-3xl font-serif font-medium mb-2">New Ritual</DialogTitle>
          <p className="text-muted-foreground font-light text-sm">Design your future self.</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-8 mt-6">
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-2">Habit Name</label>
              <Input
                type="text"
                placeholder="e.g., Deep Work"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-14 bg-muted/30 border-none rounded-2xl px-6 focus-visible:ring-1 focus-visible:ring-primary/20"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-2">Category</label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-14 bg-muted/30 border-none rounded-2xl px-6 focus:ring-1 focus:ring-primary/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-border/50">
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat} className="rounded-xl">{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-2">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-14 bg-muted/30 border-none rounded-2xl px-6 focus-visible:ring-1 focus-visible:ring-primary/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-3">Color & Icon</label>
              <div className="flex flex-wrap gap-2 mb-4">
                {colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full transition-transform ${selectedColor === color ? 'scale-125 ring-2 ring-primary ring-offset-2' : 'hover:scale-110'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {icons.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setSelectedIcon(icon)}
                    className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                      selectedIcon === icon ? 'bg-primary/10 scale-110 shadow-sm' : 'hover:bg-muted'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-3">Frequency</label>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <button
                  type="button"
                  onClick={() => setFrequency('daily')}
                  className={`p-4 rounded-2xl border-2 transition-all text-left ${
                    frequency === 'daily' ? 'border-primary bg-primary/5' : 'border-muted/50 bg-muted/20'
                  }`}
                >
                  <div className="font-serif font-medium">Every Day</div>
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency('custom')}
                  className={`p-4 rounded-2xl border-2 transition-all text-left ${
                    frequency === 'custom' ? 'border-primary bg-primary/5' : 'border-muted/50 bg-muted/20'
                  }`}
                >
                  <div className="font-serif font-medium">Custom Days</div>
                </button>
              </div>

              {frequency === 'custom' && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {days.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                        frequencyDays.includes(day)
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {day.substring(0, 3)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              className="flex-1 h-14 rounded-full text-lg shadow-xl shadow-primary/10 hover:shadow-2xl hover:shadow-primary/20 transition-all hover:translate-y-[-2px]"
            >
              Start Ritual
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
