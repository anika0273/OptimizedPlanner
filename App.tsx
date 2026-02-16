
import React, { useState, useEffect, useMemo } from 'react';
import { INITIAL_SCHEDULE } from './constants';
import { ScheduleItem, UserGoals, DayRegistry } from './types';
import ScheduleItemCard from './components/ScheduleItemCard';
import Dashboard from './components/Dashboard';
import { generateSchedule } from './services/geminiService';

const App: React.FC = () => {
  const [registry, setRegistry] = useState<DayRegistry>({});
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showSyncMenu, setShowSyncMenu] = useState(false);
  
  const [goals, setGoals] = useState<UserGoals>({
    targetCompany: 'Google',
    targetRole: 'ML Engineer',
    focusArea: 'Large Language Models & Distributed Training',
    experienceLevel: 'Entry',
    isFullTimeWork: false
  });

  // Persistence
  useEffect(() => {
    const savedRegistry = localStorage.getItem('quantum-registry-v3');
    const savedGoals = localStorage.getItem('quantum-goals-v3');
    if (savedRegistry) {
      try {
        setRegistry(JSON.parse(savedRegistry));
      } catch (e) {
        console.error("Failed to load registry");
      }
    } else {
        // Init today with defaults if empty
        setRegistry({ [selectedDate]: INITIAL_SCHEDULE });
    }
    if (savedGoals) {
      try {
        setGoals(JSON.parse(savedGoals));
      } catch (e) {
        console.error("Failed to load goals");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('quantum-registry-v3', JSON.stringify(registry));
    localStorage.setItem('quantum-goals-v3', JSON.stringify(goals));
  }, [registry, goals]);

  const currentSchedule = useMemo(() => registry[selectedDate] || [], [registry, selectedDate]);

  const handleUpdate = (id: string, updates: Partial<ScheduleItem>) => {
    setRegistry(prev => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).map(item => 
        item.id === id ? { ...item, ...updates } : item
      )
    }));
  };

  const handleDelete = (id: string) => {
    setRegistry(prev => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).filter(item => item.id !== id)
    }));
  };

  const handleToggleComplete = (id: string) => {
    setRegistry(prev => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).map(item => 
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    }));
  };

  const handleAddNew = () => {
    const newItem: ScheduleItem = {
      id: Math.random().toString(36).substr(2, 9),
      startTime: '09:00',
      endTime: '10:00',
      task: 'New Strategy Block',
      description: 'Defined by protocol needs.',
      category: 'Project',
      completed: false
    };
    setRegistry(prev => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), newItem]
    }));
  };

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    try {
      const newItems = await generateSchedule(goals);
      setRegistry(prev => ({ ...prev, [selectedDate]: newItems }));
      setShowAIModal(false);
    } catch (err) {
      alert("AI Protocol error. Check connectivity.");
    } finally {
      setIsGenerating(false);
    }
  };

  const navigateDate = (offset: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + offset);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  // Synchronization Functions
  const syncProtocol = (type: 'week' | 'weekend' | 'month') => {
    const sourceItems = [...currentSchedule].map(i => ({ ...i, id: Math.random().toString(36).substr(2, 9), completed: false }));
    const newRegistry = { ...registry };
    const baseDate = new Date(selectedDate);
    
    let daysToUpdate: Date[] = [];

    if (type === 'week') {
        // Next 5 work days (Mon-Fri)
        for(let i=1; i<=30; i++) {
            const d = new Date(baseDate);
            d.setDate(d.getDate() + i);
            const day = d.getDay();
            if (day >= 1 && day <= 5) daysToUpdate.push(d);
        }
    } else if (type === 'weekend') {
        for(let i=1; i<=30; i++) {
            const d = new Date(baseDate);
            d.setDate(d.getDate() + i);
            const day = d.getDay();
            if (day === 0 || day === 6) daysToUpdate.push(d);
        }
    } else if (type === 'month') {
        for(let i=1; i<=30; i++) {
            const d = new Date(baseDate);
            d.setDate(d.getDate() + i);
            daysToUpdate.push(d);
        }
    }

    daysToUpdate.forEach(d => {
        const dateStr = d.toISOString().split('T')[0];
        newRegistry[dateStr] = sourceItems.map(si => ({ ...si, id: Math.random().toString(36).substr(2, 9) }));
    });

    setRegistry(newRegistry);
    setShowSyncMenu(false);
    alert(`Protocol synced across ${daysToUpdate.length} future dates.`);
  };

  const formattedDate = useMemo(() => {
    return new Date(selectedDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }, [selectedDate]);

  return (
    <div className="min-h-screen bg-slate-50 pb-32">
      {/* Precision Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-slate-900 rounded-2xl flex items-center justify-center shadow-2xl shadow-slate-200 cursor-pointer" onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}>
              <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none uppercase">Quantum<span className="text-blue-600">Protocol</span></h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1.5">Elite Performance Lab</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
                <button onClick={() => navigateDate(-1)} className="p-2 hover:bg-white hover:shadow-sm rounded-xl transition text-slate-500"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button>
                <button onClick={() => setShowCalendar(true)} className="px-4 text-xs font-black text-slate-700 uppercase tracking-widest hover:text-blue-600 transition">
                    {selectedDate === new Date().toISOString().split('T')[0] ? 'TODAY' : selectedDate}
                </button>
                <button onClick={() => navigateDate(1)} className="p-2 hover:bg-white hover:shadow-sm rounded-xl transition text-slate-500"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg></button>
            </div>
            
            <button 
              onClick={() => setShowAIModal(true)}
              className="hidden md:flex px-6 py-2.5 bg-blue-600 text-white rounded-2xl text-sm font-black hover:bg-blue-700 transition items-center gap-2 shadow-xl shadow-blue-100"
            >
              Optimize
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <Dashboard schedule={currentSchedule} registry={registry} />

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4 border-b border-slate-200 pb-6">
          <div className="animate-in fade-in slide-in-from-left-2 duration-500">
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">{formattedDate}</h2>
            <div className="flex items-center gap-2 mt-3">
                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Protocol Active • {currentSchedule.length} Sequences</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 relative">
            <button 
                onClick={() => setShowSyncMenu(!showSyncMenu)}
                className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition shadow-sm flex items-center gap-2"
            >
                Sync Protocol
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            
            {showSyncMenu && (
                <div className="absolute top-12 right-0 w-64 bg-white rounded-3xl shadow-2xl border border-slate-100 p-3 z-40 animate-in fade-in zoom-in-95 duration-200">
                    <p className="px-4 py-2 text-[10px] font-black text-slate-400 uppercase">Apply to future dates:</p>
                    <button onClick={() => syncProtocol('week')} className="w-full text-left px-4 py-3 hover:bg-slate-50 rounded-2xl text-xs font-bold text-slate-700">Work Week (Mon-Fri)</button>
                    <button onClick={() => syncProtocol('weekend')} className="w-full text-left px-4 py-3 hover:bg-slate-50 rounded-2xl text-xs font-bold text-slate-700">Weekends (Sat-Sun)</button>
                    <button onClick={() => syncProtocol('month')} className="w-full text-left px-4 py-3 hover:bg-slate-50 rounded-2xl text-xs font-bold text-slate-700 border-t border-slate-50 mt-1 pt-3">Full Future Month</button>
                </div>
            )}

            <button 
                onClick={handleAddNew}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition shadow-xl shadow-slate-200"
            >
                New Sequence
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {currentSchedule.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-[48px] border-4 border-dashed border-slate-50">
              <div className="w-20 h-20 bg-slate-50 rounded-full mx-auto mb-6 flex items-center justify-center">
                <svg className="w-10 h-10 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-xs">No Sequence Initialized</p>
              <button onClick={() => setShowAIModal(true)} className="mt-4 text-blue-600 font-black text-[10px] uppercase tracking-widest hover:underline">Deploy AI Engine</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {[...currentSchedule].sort((a,b) => a.startTime.localeCompare(b.startTime)).map(item => (
                <ScheduleItemCard 
                  key={item.id} 
                  item={item} 
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Full Calendar Modal */}
      {showCalendar && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-6">
            <div className="bg-white w-full max-w-2xl rounded-[48px] shadow-2xl overflow-hidden p-10 animate-in fade-in zoom-in-95">
                <div className="flex justify-between items-center mb-10">
                    <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Timeline Browser</h3>
                    <button onClick={() => setShowCalendar(false)} className="p-3 bg-slate-50 rounded-2xl hover:bg-slate-100 transition"><svg className="w-6 h-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                </div>
                
                <div className="grid grid-cols-7 gap-4 mb-8">
                    {['S','M','T','W','T','F','S'].map(d => <div key={d} className="text-center text-[10px] font-black text-slate-300 uppercase">{d}</div>)}
                    {Array.from({length: 31}).map((_, i) => {
                        const date = new Date();
                        date.setDate(i + 1);
                        const dateStr = date.toISOString().split('T')[0];
                        const hasData = registry[dateStr] && registry[dateStr].length > 0;
                        const isDone = hasData && registry[dateStr].every(i => i.completed);
                        const isToday = dateStr === new Date().toISOString().split('T')[0];

                        return (
                            <button 
                                key={i}
                                onClick={() => { setSelectedDate(dateStr); setShowCalendar(false); }}
                                className={`h-16 rounded-2xl flex flex-col items-center justify-center transition-all ${
                                    isToday ? 'border-2 border-blue-600 shadow-lg shadow-blue-50' : 'border border-slate-100'
                                } ${isDone ? 'bg-emerald-500 text-white' : hasData ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-400'}`}
                            >
                                <span className="text-xs font-black">{i + 1}</span>
                                {hasData && <div className={`w-1 h-1 rounded-full mt-1 ${isDone ? 'bg-white' : 'bg-blue-600'}`} />}
                            </button>
                        );
                    })}
                </div>
                <div className="flex gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-500 rounded" /> Completed</div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 bg-blue-500 rounded" /> Scheduled</div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 bg-slate-200 rounded" /> Untracked</div>
                </div>
            </div>
        </div>
      )}

      {/* AI Config Modal */}
      {showAIModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-xl rounded-[48px] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">
            <div className="bg-slate-900 p-12 text-white relative">
                <button 
                    onClick={() => setShowAIModal(false)}
                    className="absolute top-10 right-10 text-white/40 hover:text-white transition"
                >
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <div className="w-14 h-14 bg-blue-600 rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-blue-900/20">
                   <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <h3 className="text-4xl font-black mb-2 tracking-tighter">Protocol Engine</h3>
                <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-xs uppercase tracking-widest text-[10px]">
                    Synthesizing Big Tech interview vectors for {selectedDate}.
                </p>
            </div>
            
            <div className="p-12 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Target Ecosystem</label>
                        <input 
                            className="w-full bg-slate-50 border-2 border-transparent p-4 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition font-bold"
                            placeholder="e.g. DeepMind, Anthropic"
                            value={goals.targetCompany}
                            onChange={e => setGoals({...goals, targetCompany: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Work Status</label>
                        <button 
                          onClick={() => setGoals({...goals, isFullTimeWork: !goals.isFullTimeWork})}
                          className={`w-full p-4 rounded-2xl border-2 transition-all font-bold text-left flex justify-between items-center ${
                            goals.isFullTimeWork 
                              ? 'bg-blue-50 border-blue-500 text-blue-700' 
                              : 'bg-slate-50 border-transparent text-slate-500'
                          }`}
                        >
                          {goals.isFullTimeWork ? 'Hybrid/9-5' : 'Open Phase'}
                          <div className={`w-2 h-2 rounded-full ${goals.isFullTimeWork ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-slate-300'}`} />
                        </button>
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-8">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Primary Role</label>
                        <select 
                            className="w-full bg-slate-50 border-2 border-transparent p-4 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition font-bold appearance-none cursor-pointer"
                            value={goals.targetRole}
                            onChange={e => setGoals({...goals, targetRole: e.target.value as any})}
                        >
                            <option>Data Scientist</option>
                            <option>ML Engineer</option>
                            <option>AI Researcher</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Trajectory</label>
                        <select 
                            className="w-full bg-slate-50 border-2 border-transparent p-4 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition font-bold appearance-none cursor-pointer"
                            value={goals.experienceLevel}
                            onChange={e => setGoals({...goals, experienceLevel: e.target.value as any})}
                        >
                            <option>Entry</option>
                            <option>Mid</option>
                            <option>Senior</option>
                        </select>
                    </div>
                </div>

                <button 
                    disabled={isGenerating}
                    onClick={handleGenerateAI}
                    className="w-full py-6 bg-slate-900 text-white rounded-3xl font-black text-lg shadow-2xl shadow-slate-200 hover:scale-[1.01] active:scale-[0.99] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                    {isGenerating ? (
                        <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Synthesizing...
                        </>
                    ) : 'Generate Daily Protocol'}
                </button>
            </div>
          </div>
        </div>
      )}

      {/* Persistent FAB */}
      <div className="fixed bottom-10 right-10 z-40">
        <button 
          onClick={handleAddNew}
          className="w-20 h-20 bg-blue-600 text-white rounded-[32px] shadow-2xl shadow-blue-200 flex items-center justify-center text-4xl font-light hover:rotate-90 transition-all duration-300"
        >
          +
        </button>
      </div>
    </div>
  );
};

export default App;
