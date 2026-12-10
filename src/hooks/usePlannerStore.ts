import { useEffect, useState } from 'react';
import {
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
  INITIAL_TIMETABLE,
} from '../data/sampleData';
import {
  Priority,
  StudyTask,
  Subject,
  SubjectAccent,
  TimetableSession,
} from '../types/planner';

const STORAGE_KEYS = {
  tasks: 'studymate_tasks_v1',
  subjects: 'studymate_subjects_v1',
  timetable: 'studymate_timetable_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function usePlannerStore() {
  const [tasks, setTasks] = useState<StudyTask[]>(() =>
    readStorage<StudyTask[]>(STORAGE_KEYS.tasks, INITIAL_TASKS)
  );
  const [subjects, setSubjects] = useState<Subject[]>(() =>
    readStorage<Subject[]>(STORAGE_KEYS.subjects, INITIAL_SUBJECTS)
  );
  const [timetable, setTimetable] = useState<TimetableSession[]>(() =>
    readStorage<TimetableSession[]>(STORAGE_KEYS.timetable, INITIAL_TIMETABLE)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [tasks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.subjects, JSON.stringify(subjects));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [subjects]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.timetable,
        JSON.stringify(timetable)
      );
    } catch {
      // Ignore quota errors cleanly
    }
  }, [timetable]);

  const addTask = (input: {
    title: string;
    subjectId: string;
    dueDate: string;
    priority: Priority;
    notes?: string;
  }) => {
    const newTask: StudyTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: input.title.trim(),
      subjectId: input.subjectId,
      dueDate: input.dueDate,
      priority: input.priority,
      completed: false,
      notes: input.notes?.trim() || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const toggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const updateTask = (
    taskId: string,
    updates: {
      title: string;
      subjectId: string;
      dueDate: string;
      priority: Priority;
      notes?: string;
    }
  ) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              title: updates.title.trim(),
              subjectId: updates.subjectId,
              dueDate: updates.dueDate,
              priority: updates.priority,
              notes: updates.notes?.trim() || undefined,
            }
          : task
      )
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  const addSubject = (input: {
    name: string;
    code: string;
    instructor: string;
    targetHoursPerWeek: number;
    accent: SubjectAccent;
  }) => {
    const newSubject: Subject = {
      id: `subj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: input.name.trim(),
      code: input.code.trim().toUpperCase(),
      instructor: input.instructor.trim() || 'Faculty Instructor',
      targetHoursPerWeek: Math.max(1, Number(input.targetHoursPerWeek) || 4),
      accent: input.accent,
    };
    setSubjects((prev) => [...prev, newSubject]);
    return newSubject.id;
  };

  const deleteSubject = (subjectId: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
    setTasks((prev) => prev.filter((t) => t.subjectId !== subjectId));
    setTimetable((prev) => prev.filter((s) => s.subjectId !== subjectId));
  };

  const addSession = (input: Omit<TimetableSession, 'id'>) => {
    const newSession: TimetableSession = {
      ...input,
      id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      topic: input.topic.trim(),
      location: input.location.trim() || 'Study Desk',
    };
    setTimetable((prev) => [...prev, newSession]);
  };

  const deleteSession = (sessionId: string) => {
    setTimetable((prev) => prev.filter((s) => s.id !== sessionId));
  };

  const resetSampleData = () => {
    setSubjects(INITIAL_SUBJECTS);
    setTasks(INITIAL_TASKS);
    setTimetable(INITIAL_TIMETABLE);
  };

  return {
    tasks,
    subjects,
    timetable,
    addTask,
    toggleTask,
    updateTask,
    deleteTask,
    addSubject,
    deleteSubject,
    addSession,
    deleteSession,
    resetSampleData,
  };
}
