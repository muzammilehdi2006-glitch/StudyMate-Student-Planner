export type Priority = 'High' | 'Medium' | 'Low';

export type SubjectAccent = 'blue' | 'purple' | 'sky' | 'indigo' | 'violet';

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export type NavSection =
  | 'dashboard'
  | 'tasks'
  | 'subjects'
  | 'timetable'
  | 'progress';

export interface Subject {
  id: string;
  name: string;
  code: string;
  instructor: string;
  targetHoursPerWeek: number;
  accent: SubjectAccent;
}

export interface StudyTask {
  id: string;
  title: string;
  subjectId: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  completed: boolean;
  notes?: string;
  createdAt: string;
}

export interface TimetableSession {
  id: string;
  day: DayOfWeek;
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  subjectId: string;
  topic: string;
  location: string;
}
