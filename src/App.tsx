/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { AddTaskModal } from './components/AddTaskModal';
import { DashboardView } from './components/DashboardView';
import { ProgressView } from './components/ProgressView';
import { Sidebar } from './components/Sidebar';
import { SubjectsView } from './components/SubjectsView';
import { TasksView } from './components/TasksView';
import { TimetableView } from './components/TimetableView';
import { usePlannerStore } from './hooks/usePlannerStore';
import { NavSection, Priority, StudyTask } from './types/planner';
import { formatTodayFull } from './utils/formatting';

const SECTION_LABELS: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  tasks: 'Tasks',
  subjects: 'Subjects',
  timetable: 'Weekly Timetable',
  progress: 'Progress',
};

export default function App() {
  const {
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
  } = usePlannerStore();

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [taskSubjectFilter, setTaskSubjectFilter] = useState<string>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [modalDefaultSubjectId, setModalDefaultSubjectId] = useState<
    string | undefined
  >(undefined);

  const totalTasks = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalTasks - completedCount;
  const completionRate =
    totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const openAddTaskModal = (subjectId?: string) => {
    setEditingTask(null);
    setModalDefaultSubjectId(subjectId);
    setTaskModalOpen(true);
  };

  const openEditTaskModal = (task: StudyTask) => {
    setEditingTask(task);
    setModalDefaultSubjectId(task.subjectId);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (input: {
    id?: string;
    title: string;
    subjectId: string;
    dueDate: string;
    priority: Priority;
    notes?: string;
  }) => {
    if (input.id) {
      updateTask(input.id, {
        title: input.title,
        subjectId: input.subjectId,
        dueDate: input.dueDate,
        priority: input.priority,
        notes: input.notes,
      });
    } else {
      addTask({
        title: input.title,
        subjectId: input.subjectId,
        dueDate: input.dueDate,
        priority: input.priority,
        notes: input.notes,
      });
    }
  };

  const handleSelectSection = (section: NavSection) => {
    if (section !== 'tasks') {
      setTaskSubjectFilter('all');
    }
    setActiveSection(section);
  };

  const handleFilterTasksBySubject = (subjectId: string) => {
    setTaskSubjectFilter(subjectId);
    setActiveSection('tasks');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        pendingCount={pendingCount}
        completionRate={completionRate}
        onResetSampleData={resetSampleData}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm px-4 sm:px-8 h-16">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleSelectSection('dashboard')}
                className="font-semibold text-slate-900 hover:text-blue-600 transition-colors whitespace-nowrap"
              >
                StudyMate
              </button>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-purple-700 truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
              {formatTodayFull()}
            </span>
            <button
              type="button"
              onClick={() => openAddTaskModal()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-purple-700 transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          {activeSection === 'dashboard' && (
            <DashboardView
              tasks={tasks}
              subjects={subjects}
              timetable={timetable}
              onToggleTask={toggleTask}
              onEditTask={openEditTaskModal}
              onDeleteTask={deleteTask}
              onNavigate={handleSelectSection}
              onFilterBySubject={handleFilterTasksBySubject}
              onOpenAddTask={() => openAddTaskModal()}
            />
          )}

          {activeSection === 'tasks' && (
            <TasksView
              tasks={tasks}
              subjects={subjects}
              initialSubjectFilter={taskSubjectFilter}
              onToggleTask={toggleTask}
              onEditTask={openEditTaskModal}
              onDeleteTask={deleteTask}
              onOpenAddTask={() => openAddTaskModal()}
            />
          )}

          {activeSection === 'subjects' && (
            <SubjectsView
              subjects={subjects}
              tasks={tasks}
              timetable={timetable}
              onAddSubject={addSubject}
              onDeleteSubject={deleteSubject}
              onAddTaskForSubject={(subjectId) => openAddTaskModal(subjectId)}
              onViewSubjectTasks={handleFilterTasksBySubject}
            />
          )}

          {activeSection === 'timetable' && (
            <TimetableView
              timetable={timetable}
              subjects={subjects}
              onAddSession={addSession}
              onDeleteSession={deleteSession}
            />
          )}

          {activeSection === 'progress' && (
            <ProgressView
              tasks={tasks}
              subjects={subjects}
              timetable={timetable}
              onToggleTask={toggleTask}
              onEditTask={openEditTaskModal}
              onDeleteTask={deleteTask}
            />
          )}
        </main>
      </div>

      <AddTaskModal
        isOpen={taskModalOpen}
        subjects={subjects}
        defaultSubjectId={modalDefaultSubjectId}
        editingTask={editingTask}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSaveTask={handleSaveTask}
      />
    </div>
  );
}
