import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface HeatmapProps {
  data: string[]; // Array of YYYY-MM-DD strings
  color?: string;
}

export function Heatmap({ data, color = '#22c55e' }: HeatmapProps) {
  const days = 14 * 7; // 14 weeks
  const today = new Date();
  
  const dates = useMemo(() => {
    return Array.from({ length: days }).map((_, i) => {
      const d = new Date();
      d.setDate(today.getDate() - (days - 1 - i));
      return d.toISOString().split('T')[0];
    });
  }, [days]);

  const getIntensity = (date: string) => {
    return data.includes(date) ? 1 : 0;
  };

  return (
    <div className="bg-card border border-border/50 rounded-[2rem] p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-serif font-medium">Activity Heatmap</h3>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-sm bg-muted/20" />
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: `${color}40` }} />
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: `${color}80` }} />
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
          </div>
          <span>More</span>
        </div>
      </div>

      <div className="grid grid-flow-col grid-rows-7 gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <TooltipProvider>
          {dates.map((date, i) => {
            const intensity = getIntensity(date);
            const isToday = date === today.toISOString().split('T')[0];
            
            return (
              <Tooltip key={date}>
                <TooltipTrigger asChild>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.002 }}
                    className={`w-3 h-3 rounded-sm transition-colors ${
                      isToday ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''
                    }`}
                    style={{
                      backgroundColor: intensity === 0 
                        ? 'hsl(var(--muted) / 0.1)' 
                        : color,
                      opacity: intensity === 0 ? 1 : 0.3 + (intensity * 0.7)
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">{date}: {intensity > 0 ? 'Completed' : 'No activity'}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </TooltipProvider>
      </div>
      
      <div className="flex justify-between mt-4 text-[10px] text-muted-foreground uppercase tracking-widest font-bold px-1">
        <span>3 Months Ago</span>
        <span>Today</span>
      </div>
    </div>
  );
}
