
import React from 'react';
import { ScheduleItem, CategoryColorMap } from './types';

export const CATEGORY_COLORS: CategoryColorMap = {
  Coding: 'bg-blue-50 text-blue-700 border-blue-200',
  'ML Theory': 'bg-purple-50 text-purple-700 border-purple-200',
  Systems: 'bg-amber-50 text-amber-700 border-amber-200',
  Project: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Break: 'bg-slate-50 text-slate-500 border-slate-200',
  Life: 'bg-rose-50 text-rose-700 border-rose-200',
  Work: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export const INITIAL_SCHEDULE: ScheduleItem[] = [
  {
    id: '1',
    startTime: '06:00',
    endTime: '06:30',
    task: 'Wake Up & Core Routine',
    description: 'High protein breakfast, hydration, and 10 min stretching.',
    category: 'Life',
    completed: false
  },
  {
    id: '2',
    startTime: '06:30',
    endTime: '08:30',
    task: 'DSA Deep Dive',
    description: 'Focus on Graphs and Dynamic Programming. Solve 2 Hard LeetCode problems.',
    category: 'Coding',
    completed: false
  },
  {
    id: '3',
    startTime: '08:30',
    endTime: '09:00',
    task: 'Mental Transition',
    description: 'Review system design concepts on flashcards while prepping for the day.',
    category: 'Break',
    completed: false
  }
];
