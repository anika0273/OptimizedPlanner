
import React from 'react';
import { ScheduleItem, DayRegistry } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface Props {
  schedule: ScheduleItem[];
  registry: DayRegistry;
}

const Dashboard: React.FC<Props> = ({ schedule, registry }) => {
  const dataMap = schedule.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(dataMap).map(key => ({
    name: key,
    value: dataMap[key]
  }));

  const COLORS = ['#3b82f6', '#a855f7', '#f59e0b', '#10b981', '#64748b', '#f43f5e', '#6366f1'];

  const completedCount = schedule.filter(i => i.completed).length;
  const totalCount = schedule.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Calculate Streak (Simplified for this UI)
  const calculateStreak = () => {
    let streak = 0;
    const dates = Object.keys(registry).sort().reverse();
    for (const d of dates) {
      const items = registry[d];
      if (items.length > 0 && items.every(i => i.completed)) streak++;
      else break;
    }
    return streak;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
      <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex flex-col items-center justify-center relative overflow-hidden group">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-slate-100" />
                <circle 
                    cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="10" fill="transparent" 
                    strokeDasharray={364.4}
                    strokeDashoffset={364.4 - (364.4 * completionRate) / 100}
                    strokeLinecap="round"
                    className="text-emerald-500 transition-all duration-1000"
                />
            </svg>
            <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black text-slate-800 leading-none">{completionRate}%</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase mt-1">Focus</span>
            </div>
        </div>
        <p className="mt-4 font-black text-slate-400 uppercase text-[10px] tracking-widest">Protocol Integrity</p>
      </div>

      <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
        <div className="flex justify-between items-start mb-4">
            <h4 className="font-black text-slate-800 text-xs uppercase tracking-widest">Resource Allocation</h4>
            <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold text-blue-600 uppercase">Live Metrics</span>
            </div>
        </div>
        <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                >
                {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
                </Pie>
                <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
            </PieChart>
            </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-slate-900 p-6 rounded-[32px] shadow-2xl flex flex-col justify-between text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4">
            <svg className="w-12 h-12 text-white/5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
        </div>
        <div>
            <h4 className="font-black text-white/40 mb-1 text-[10px] uppercase tracking-widest">Consistency Streak</h4>
            <p className="text-4xl font-black tracking-tighter">{calculateStreak()}<span className="text-xl text-blue-400 ml-1">Days</span></p>
        </div>
        <div className="space-y-4 relative z-10">
            <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold text-white/60 uppercase">Monthly Progress</span>
                <span className="text-xs font-black">{Object.keys(registry).length} Scheduled</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-blue-500 transition-all duration-500" 
                    style={{ width: `${Math.min(100, (Object.keys(registry).length / 30) * 100)}%` }}
                />
            </div>
            <p className="text-[10px] text-white/40 italic font-medium">"Amateurs call it a routine. Professionals call it a protocol."</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
