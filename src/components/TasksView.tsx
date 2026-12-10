import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Priority, StudyTask, Subject } from '../types/planner';
import {
  SUBJECT_ACCENT_STYLES,
  formatReadableDate,
  isOverdue,
} from '../utils/formatting';

interface TasksViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  initialSubjectFilter?: string;
  onToggleTask: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (taskId: string) => void;
  onOpenAddTask: () => void;
}

type StatusFilter = 'all' | 'pending' | 'completed';
type SortOption = 'dueDate' | 'priority' | 'title';

const PRIORITY_RANK: Record<Priority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export function TasksView({
  tasks,
  subjects,
  initialSubjectFilter = 'all',
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onOpenAddTask,
}: TasksViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>(initialSubjectFilter);
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSubjectFilter(initialSubjectFilter);
  }, [initialSubjectFilter]);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...tasks]
      .filter((task) => {
        if (statusFilter === 'pending' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
        if (subjectFilter !== 'all' && task.subjectId !== subjectFilter) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
        if (query) {
          const subjectName = subjectMap.get(task.subjectId)?.name.toLowerCase() ?? '';
          const matchTitle = task.title.toLowerCase().includes(query);
          const matchNotes = task.notes?.toLowerCase().includes(query) ?? false;
          const matchSubject = subjectName.includes(query);
          if (!matchTitle && !matchNotes && !matchSubject) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (sortBy === 'priority') {
          const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
          if (diff !== 0) return diff;
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [
    tasks,
    statusFilter,
    subjectFilter,
    priorityFilter,
    sortBy,
    searchQuery,
    subjectMap,
  ]);

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.length - pendingCount;

  const clearFilters = () => {
    setStatusFilter('all');
    setSubjectFilter('all');
    setPriorityFilter('all');
    setSortBy('dueDate');
    setSearchQuery('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Task Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-mono tabular-nums">{pendingCount}</span> pending ·{' '}
            <span className="font-mono tabular-nums">{completedCount}</span> completed
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddTask}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-purple-700 transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Study Task</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="overflow-x-auto pb-1 xl:pb-0">
            <div
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
              role="group"
              aria-label="Filter tasks by status"
            >
              {(
                [
                  { id: 'all', label: `All (${tasks.length})` },
                  { id: 'pending', label: `Pending (${pendingCount})` },
                  { id: 'completed', label: `Completed (${completedCount})` },
                ] as { id: StatusFilter; label: string }[]
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`rounded-lg px-3.5 py-2 min-h-[38px] text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-purple-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5">
            <div className="relative sm:col-span-2 lg:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                aria-label="Search study tasks"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3.5 py-2 min-h-[42px] text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 min-h-[42px] text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">All Subjects</option>
              {subjects.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.name}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'all' | Priority)}
              aria-label="Filter by priority"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 min-h-[42px] text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort tasks"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 min-h-[42px] text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="dueDate">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-medium text-slate-800">
              {tasks.length === 0
                ? 'Your task list is empty'
                : 'No matching study tasks'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {tasks.length === 0
                ? 'Add an assignment, lab report, or exam study goal to get started.'
                : 'Try adjusting your search or status filters.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {tasks.length > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 min-h-[42px] text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                onClick={onOpenAddTask}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 min-h-[42px] text-sm font-medium text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Task</span>
              </button>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200/80">
            {filteredTasks.map((task) => {
              const subject = subjectMap.get(task.subjectId);
              const accent = subject
                ? SUBJECT_ACCENT_STYLES[subject.accent]
                : SUBJECT_ACCENT_STYLES.blue;
              const overdue = isOverdue(task.dueDate, task.completed);

              return (
                <li
                  key={task.id}
                  className="flex items-start justify-between gap-3 px-4 sm:px-6 py-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={
                        task.completed
                          ? `Mark "${task.title}" as pending`
                          : `Mark "${task.title}" as completed`
                      }
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        task.completed
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white hover:border-purple-500'
                      }`}
                    >
                      {task.completed && (
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`text-sm sm:text-base font-medium leading-snug ${
                          task.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.notes && (
                        <p className="mt-1 text-xs sm:text-sm text-slate-500">
                          {task.notes}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className={`font-semibold ${accent.text}`}>
                          {subject ? `${subject.name} (${subject.code})` : 'General'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-mono tabular-nums ${
                            overdue ? 'text-rose-600 font-semibold' : ''
                          }`}
                        >
                          {overdue ? 'Overdue · ' : 'Due '}
                          {formatReadableDate(task.dueDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        {task.priority === 'High' && (
                          <span className="inline-flex items-center gap-1 text-rose-600 font-medium">
                            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>High Priority</span>
                          </span>
                        )}
                        {task.priority === 'Medium' && (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Medium Priority</span>
                          </span>
                        )}
                        {task.priority === 'Low' && (
                          <span className="text-slate-500">Low Priority</span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            task.completed
                              ? 'text-emerald-700 font-medium'
                              : 'text-slate-500'
                          }
                        >
                          {task.completed ? 'Completed' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit task "${task.title}"`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`Delete task "${task.title}"`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
