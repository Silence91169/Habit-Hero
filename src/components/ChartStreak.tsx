"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ChartStreakProps {
  data: { name: string; streak: number }[];
}

export function ChartStreak({ data }: ChartStreakProps) {
  if (data.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-4">Habit Streaks</h3>
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          No habits yet
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="text-lg font-semibold mb-4">Habit Streaks</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="name" 
              stroke="currentColor" 
              strokeOpacity={0.5}
              tick={{ fill: 'currentColor', fillOpacity: 0.7, fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={60}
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
            />
            <Line 
              type="monotone" 
              dataKey="streak" 
              stroke="url(#lineGradient)" 
              strokeWidth={3}
              dot={{ fill: '#6c5ce7', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: '#00ff9c' }}
            />
            <defs>
              <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6c5ce7" />
                <stop offset="100%" stopColor="#00ff9c" />
              </linearGradient>
            </defs>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
