
export interface ScheduleItem {
  id: string;
  startTime: string; // e.g., "07:00"
  endTime: string;   // e.g., "08:30"
  task: string;
  description: string;
  category: 'Coding' | 'ML Theory' | 'Systems' | 'Project' | 'Break' | 'Life' | 'Work';
  completed: boolean;
}

export type DayRegistry = Record<string, ScheduleItem[]>; // YYYY-MM-DD -> Items

export interface UserGoals {
  targetCompany: string;
  targetRole: 'Data Scientist' | 'ML Engineer' | 'AI Researcher';
  focusArea: string;
  experienceLevel: 'Entry' | 'Mid' | 'Senior';
  isFullTimeWork: boolean;
}

export type CategoryColorMap = {
  [key in ScheduleItem['category']]: string;
};
