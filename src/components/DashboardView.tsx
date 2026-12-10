import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ListTodo,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { NavSection, Priority, StudyTask, Subject, TimetableSession } from '../types/planner';
import {
  SUBJECT_ACCENT_STYLES,
  formatReadableDate,
  formatTime12h,
  formatTodayFull,
  getTodayWeekday,
  isOverdue,
} from '../utils/formatting';

interface DashboardViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  timetable: TimetableSession[];
  onToggleTask: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (taskId: string) => void;
  onNavigate: (section: NavSection) => void;
  onFilterBySubject: (subjectId: string) => void;
  onOpenAddTask: () => void;
}

type DashboardTaskTab = 'upcoming' | 'high' | 'completed';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function PriorityInline({ priority }: { priority: Priority }) {
  if (priority === 'High') {
    return (
      <span className="inline-flex items-center gap-1 text-rose-600 font-medium">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>High Priority</span>
      </span>
    );
  }
  if (priority === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Medium Priority</span>
      </span>
    );
  }
  return <span className="text-slate-500">Low Priority</span>;
}

export function DashboardView({
  tasks,
  subjects,
  timetable,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onNavigate,
  onFilterBySubject,
  onOpenAddTask,
}: DashboardViewProps) {
  const [taskTab, setTaskTab] = useState<DashboardTaskTab>('upcoming');

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const progressPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const highPriorityPending = tasks.filter(
    (t) => !t.completed && t.priority === 'High'
  ).length;

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const filteredDashboardTasks = [...tasks]
    .filter((t) => {
      if (taskTab === 'upcoming') return !t.completed;
      if (taskTab === 'high') return !t.completed && t.priority === 'High';
      return t.completed;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  const todayName = getTodayWeekday();
  const todaysSessions = timetable
    .filter((s) => s.day === todayName)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-blue-50/80 via-white to-purple-50/80 p-6 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_24px_-12px_rgba(59,130,246,0.14)]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-semibold text-purple-700 font-mono tabular-nums">
              {formatTodayFull()}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {getGreeting()}, welcome back to StudyMate
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {pendingTasks > 0
                ? `You have ${pendingTasks} pending study ${pendingTasks === 1 ? 'task' : 'tasks'}${highPriorityPending > 0 ? ` (${highPriorityPending} high priority)` : ''} and ${todaysSessions.length} scheduled ${todaysSessions.length === 1 ? 'session' : 'sessions'} today.`
                : 'All study tasks are completed. Review your timetable or add new goals for the week ahead.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAddTask}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-purple-700 transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Study Task</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Calendar className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
              <span>View Timetable</span>
            </button>
          </div>
        </div>
      </section>

      <section
        aria-label="Study Summary Statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Tasks</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ListTodo className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {totalTasks}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {subjects.length} active subjects
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Completed Tasks</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {completedTasks}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Finished assignments &amp; prep
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Pending Tasks</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {pendingTasks}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {highPriorityPending} marked high priority
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Study Progress</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {progressPercent}%
          </p>
          <div
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall study progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-5 border-b border-slate-200/80">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Study Task Queue
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Check off finished work or update upcoming deadlines
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
                role="group"
                aria-label="Filter dashboard task queue"
              >
                {(
                  [
                    { id: 'upcoming', label: 'Pending' },
                    { id: 'high', label: 'High Priority' },
                    { id: 'completed', label: 'Done' },
                  ] as { id: DashboardTaskTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTaskTab(tab.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      taskTab === tab.id
                        ? 'bg-white text-purple-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-blue-600 hover:text-purple-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>View All</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {filteredDashboardTasks.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-700">
                {taskTab === 'completed'
                  ? 'No completed tasks yet.'
                  : taskTab === 'high'
                    ? 'No high-priority pending tasks.'
                    : 'All caught up! No pending tasks.'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Add a new study task or switch filters to review other items.
              </p>
              <button
                type="button"
                onClick={onOpenAddTask}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 min-h-[40px] text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Task</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200/80">
              {filteredDashboardTasks.map((task) => {
                const subject = subjectMap.get(task.subjectId);
                const overdue = isOverdue(task.dueDate, task.completed);
                const accent = subject
                  ? SUBJECT_ACCENT_STYLES[subject.accent]
                  : SUBJECT_ACCENT_STYLES.blue;

                return (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-3 px-5 sm:px-6 py-4 hover:bg-slate-50/70 transition-colors"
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
                          className={`text-sm font-medium leading-snug ${
                            task.completed
                              ? 'line-through text-slate-400'
                              : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                          <span className={`font-medium ${accent.text}`}>
                            {subject ? subject.name : 'General'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-mono tabular-nums ${
                              overdue ? 'text-rose-600 font-medium' : ''
                            }`}
                          >
                            {overdue ? 'Overdue: ' : 'Due '}
                            {formatReadableDate(task.dueDate)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <PriorityInline priority={task.priority} />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        aria-label={`Edit task "${task.title}"`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`Delete task "${task.title}"`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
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

        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200/80">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {todayName}&apos;s Study Sessions
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Scheduled blocks from your weekly timetable
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('timetable')}
                className="text-sm font-medium text-purple-600 hover:text-purple-800 transition-colors whitespace-nowrap shrink-0"
              >
                Timetable
              </button>
            </div>

            {todaysSessions.length === 0 ? (
              <div className="px-6 py-8 text-center">
                <p className="text-sm text-slate-600">
                  No study sessions scheduled for {todayName}.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('timetable')}
                  className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  Schedule a session
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/80">
                {todaysSessions.map((session) => {
                  const subject = subjectMap.get(session.subjectId);
                  const accent = subject
                    ? SUBJECT_ACCENT_STYLES[subject.accent]
                    : SUBJECT_ACCENT_STYLES.purple;

                  return (
                    <li key={session.id} className="px-6 py-4">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-semibold ${accent.text}`}>
                          {subject ? subject.name : 'Study Session'}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {formatTime12h(session.startTime)} – {formatTime12h(session.endTime)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {session.topic}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {session.location}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Subject Completion
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className="text-xs font-medium text-blue-600 hover:text-purple-700 whitespace-nowrap"
              >
                Detailed Progress
              </button>
            </div>
            {subjects.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">
                No subjects added yet.
              </p>
            ) : (
              <div className="space-y-3">
                {subjects.slice(0, 5).map((subject) => {
                  const subTasks = tasks.filter((t) => t.subjectId === subject.id);
                  const done = subTasks.filter((t) => t.completed).length;
                  const pct =
                    subTasks.length > 0
                      ? Math.round((done / subTasks.length) * 100)
                      : 0;
                  const accent = SUBJECT_ACCENT_STYLES[subject.accent];

                  return (
                    <button
                      key={subject.id}
                      type="button"
                      onClick={() => onFilterBySubject(subject.id)}
                      className="w-full text-left rounded-xl px-2.5 py-2 -mx-2.5 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-slate-700 truncate">
                          {subject.name}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 shrink-0">
                          {done}/{subTasks.length} · {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${accent.bar} transition-all duration-300`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
