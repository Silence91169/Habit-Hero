"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ChartWeeklyProps {
  data: { day: string; completed: number }[];
}

export function ChartWeekly({ data }: ChartWeeklyProps) {
  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="text-lg font-semibold mb-4">Weekly Completion</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="day" 
              stroke="currentColor" 
              strokeOpacity={0.5}
              tick={{ fill: 'currentColor', fillOpacity: 0.7, fontSize: 12 }}
            />
            <YAxis 
              stroke="currentColor" 
              strokeOpacity={0.5}
              tick={{ fill: 'currentColor', fillOpacity: 0.7, fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(13, 13, 13, 0.9)',
                border: '1px solid rgba(0, 255, 156, 0.2)',
                borderRadius: '12px',
                color: '#f0f0f0',
              }}
              cursor={{ fill: 'rgba(108, 92, 231, 0.1)' }}
            />
            <Bar 
              dataKey="completed" 
              fill="url(#barGradient)" 
              radius={[8, 8, 0, 0]}
            />
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6c5ce7" />
                <stop offset="100%" stopColor="#00cec9" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
