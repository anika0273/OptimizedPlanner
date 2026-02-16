
import React, { useState } from 'react';
import { ScheduleItem } from '../types';
import { CATEGORY_COLORS } from '../constants';

interface Props {
  item: ScheduleItem;
  onUpdate: (id: string, updates: Partial<ScheduleItem>) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
}

const ScheduleItemCard: React.FC<Props> = ({ item, onUpdate, onDelete, onToggleComplete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState(item);

  const handleSave = () => {
    onUpdate(item.id, editValues);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="bg-white p-6 rounded-2xl border-2 border-blue-400 shadow-xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
        <div className="flex flex-wrap gap-3">
          <div className="flex flex-col flex-1 min-w-[120px]">
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1">Start</label>
            <input 
              type="time" 
              className="border p-2 rounded-lg text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
              value={editValues.startTime}
              onChange={e => setEditValues({...editValues, startTime: e.target.value})}
            />
          </div>
          <div className="flex flex-col flex-1 min-w-[120px]">
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1">End</label>
            <input 
              type="time" 
              className="border p-2 rounded-lg text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
              value={editValues.endTime}
              onChange={e => setEditValues({...editValues, endTime: e.target.value})}
            />
          </div>
          <div className="flex flex-col flex-1 min-w-[120px]">
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1">Category</label>
            <select
              className="border p-2 rounded-lg text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
              value={editValues.category}
              onChange={e => setEditValues({...editValues, category: e.target.value as any})}
            >
              <option>Coding</option>
              <option>ML Theory</option>
              <option>Systems</option>
              <option>Project</option>
              <option>Break</option>
              <option>Life</option>
              <option>Work</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase mb-1">Task Title</label>
          <input 
            className="w-full border p-2 rounded-lg text-sm font-semibold bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
            value={editValues.task}
            onChange={e => setEditValues({...editValues, task: e.target.value})}
          />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase mb-1">Description</label>
          <textarea 
            className="w-full border p-2 rounded-lg text-sm h-24 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
            value={editValues.description}
            onChange={e => setEditValues({...editValues, description: e.target.value})}
          />
        </div>
        <div className="flex justify-between items-center pt-2">
          <button onClick={() => onDelete(item.id)} className="text-xs font-bold text-rose-500 hover:text-rose-700">Delete Permanently</button>
          <div className="flex gap-3">
            <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-slate-500 text-sm font-bold">Discard</button>
            <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-100">Update Slot</button>
          </div>
        </div>
      </div>
    );
  }

  const isCompleted = item.completed;

  return (
    <div 
      className={`group relative flex gap-6 items-start transition-all duration-300 ${isCompleted ? 'scale-[0.98]' : ''}`}
    >
      {/* Timeline Side */}
      <div className="flex flex-col items-center pt-1 w-12 shrink-0">
        <div className={`w-3 h-3 rounded-full border-2 bg-white transition-colors duration-500 ${isCompleted ? 'border-emerald-500 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'border-slate-300'}`} />
        <div className={`w-0.5 h-full min-h-[100px] transition-colors duration-500 ${isCompleted ? 'bg-emerald-100' : 'bg-slate-200'}`} />
      </div>

      {/* Card Content */}
      <div 
        className={`flex-1 bg-white p-5 rounded-3xl border-2 transition-all duration-300 shadow-sm hover:shadow-md relative overflow-hidden ${
          isCompleted 
            ? 'border-emerald-500/30 bg-emerald-50/20' 
            : 'border-slate-100'
        }`}
      >
        {/* Completion Accent */}
        <div className={`absolute top-0 left-0 bottom-0 w-1 transition-all duration-300 ${isCompleted ? 'bg-emerald-500 opacity-100' : 'bg-transparent opacity-0'}`} />

        <div className="flex justify-between items-start mb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-black uppercase tracking-widest ${isCompleted ? 'text-emerald-600' : 'text-slate-400'}`}>
                {item.startTime} — {item.endTime}
              </span>
              {isCompleted && (
                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                   <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                   Complete
                </span>
              )}
            </div>
            <h3 className={`text-lg font-black leading-tight transition-all duration-300 ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
              {item.task}
            </h3>
          </div>
          
          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border-2 tracking-wider ${CATEGORY_COLORS[item.category]}`}>
              {item.category}
            </span>
            <button 
              onClick={() => onToggleComplete(item.id)}
              className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all ${
                isCompleted 
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' 
                  : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </button>
          </div>
        </div>
        
        <p className={`text-sm leading-relaxed mb-4 font-medium transition-colors ${isCompleted ? 'text-slate-300' : 'text-slate-500'}`}>
          {item.description}
        </p>

        <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0">
          <button 
            onClick={() => setIsEditing(true)}
            className="text-xs font-bold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition"
          >
            Modify Block
          </button>
          <button 
            onClick={() => onDelete(item.id)}
            className="text-xs font-bold text-rose-500 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScheduleItemCard;
