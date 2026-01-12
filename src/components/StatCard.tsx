import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: string;
  delay?: number;
}

export function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  trend, 
  color = 'primary',
  delay = 0 
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-card border border-border/50 rounded-[2rem] p-6 hover:shadow-xl hover:shadow-primary/5 transition-all group"
    >
      <div className="flex items-start justify-between mb-4">
        <div 
          className="p-3 rounded-2xl transition-transform group-hover:scale-110 group-hover:rotate-3"
          style={{ 
            backgroundColor: color === 'primary' ? 'hsl(var(--primary) / 0.1)' : `${color}15`,
            color: color === 'primary' ? 'hsl(var(--primary))' : color 
          }}
        >
          <Icon className="w-6 h-6" />
        </div>
        {trend && (
          <div className={`text-xs font-bold px-2 py-1 rounded-full ${
            trend.isPositive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-destructive/10 text-destructive'
          }`}>
            {trend.isPositive ? '+' : '-'}{Math.abs(trend.value)}%
          </div>
        )}
      </div>
      
      <div>
        <h3 className="text-muted-foreground text-sm font-medium mb-1">{title}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-serif font-bold">{value}</span>
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-2 line-clamp-1">{description}</p>
        )}
      </div>
    </motion.div>
  );
}
