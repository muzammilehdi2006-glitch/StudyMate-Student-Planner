import { Check, CheckCircle2, Clock, Pencil, Trash2 } from 'lucide-react';
import { Priority, StudyTask, Subject, TimetableSession } from '../types/planner';
import { SUBJECT_ACCENT_STYLES, formatReadableDate } from '../utils/formatting';

interface ProgressViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  timetable: TimetableSession[];
  onToggleTask: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (taskId: string) => void;
}

function getSessionDurationHours(start: string, end: string): number {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  if (
    Number.isNaN(sh) ||
    Number.isNaN(sm) ||
    Number.isNaN(eh) ||
    Number.isNaN(em)
  ) {
    return 0;
  }
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff / 60 : 0;
}

export function ProgressView({
  tasks,
  subjects,
  timetable,
  onToggleTask,
  onEditTask,
  onDeleteTask,
}: ProgressViewProps) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed);
  const pendingCount = totalTasks - completedTasks.length;
  const overallPercent =
    totalTasks > 0
      ? Math.round((completedTasks.length / totalTasks) * 100)
      : 0;

  const totalTargetHours = subjects.reduce(
    (sum, s) => sum + s.targetHoursPerWeek,
    0
  );
  const totalScheduledHours =
    Math.round(
      timetable.reduce(
        (sum, s) => sum + getSessionDurationHours(s.startTime, s.endTime),
        0
      ) * 10
    ) / 10;

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const priorities: Priority[] = ['High', 'Medium', 'Low'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Progress Tracking
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review task completion rates, subject progress, and weekly study hours.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-blue-50/50 via-white to-purple-50/50 p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Overall Study Completion
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-4xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                {overallPercent}%
              </span>
              <span className="text-sm text-slate-600">
                <span className="font-mono tabular-nums font-medium text-slate-900">
                  {completedTasks.length}
                </span>{' '}
                of{' '}
                <span className="font-mono tabular-nums font-medium text-slate-900">
                  {totalTasks}
                </span>{' '}
                tasks completed
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div>
              <p className="text-xs text-slate-500">Remaining Tasks</p>
              <p className="mt-0.5 text-lg font-semibold text-purple-700 font-mono tabular-nums">
                {pendingCount}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />
            <div>
              <p className="text-xs text-slate-500">Scheduled Study / Goal</p>
              <p className="mt-0.5 text-lg font-semibold text-blue-700 font-mono tabular-nums">
                {totalScheduledHours}h / {totalTargetHours}h
              </p>
            </div>
          </div>
        </div>

        <div
          className="mt-6 h-3 w-full overflow-hidden rounded-full bg-slate-200/80"
          role="progressbar"
          aria-valuenow={overallPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall study completion percentage"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <h2 className="text-lg font-semibold text-slate-900 pb-4 border-b border-slate-200/80">
            Progress by Subject
          </h2>

          {subjects.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No subjects configured yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-200/80">
              {subjects.map((subject) => {
                const subTasks = tasks.filter((t) => t.subjectId === subject.id);
                const done = subTasks.filter((t) => t.completed).length;
                const pct =
                  subTasks.length > 0
                    ? Math.round((done / subTasks.length) * 100)
                    : 0;
                const scheduledHours =
                  Math.round(
                    timetable
                      .filter((s) => s.subjectId === subject.id)
                      .reduce(
                        (sum, s) =>
                          sum + getSessionDurationHours(s.startTime, s.endTime),
                        0
                      ) * 10
                  ) / 10;
                const accent = SUBJECT_ACCENT_STYLES[subject.accent];

                return (
                  <div key={subject.id} className="py-4 first:pt-4 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div>
                        <span className="text-sm font-semibold text-slate-900">
                          {subject.name}
                        </span>
                        <span className="ml-2 text-xs font-mono text-slate-500">
                          {subject.code}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-600 font-mono tabular-nums">
                        <span>
                          {scheduledHours}h / {subject.targetHoursPerWeek}h wk
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-900">
                          {done}/{subTasks.length} tasks ({pct}%)
                        </span>
                      </div>
                    </div>

                    <div
                      className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${subject.name} progress`}
                    >
                      <div
                        className={`h-full rounded-full ${accent.bar} transition-all duration-300`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <h2 className="text-lg font-semibold text-slate-900 pb-4 border-b border-slate-200/80">
            Completion by Priority
          </h2>

          <div className="mt-4 space-y-5">
            {priorities.map((level) => {
              const group = tasks.filter((t) => t.priority === level);
              const done = group.filter((t) => t.completed).length;
              const pct =
                group.length > 0 ? Math.round((done / group.length) * 100) : 0;

              const barColor =
                level === 'High'
                  ? 'bg-rose-500'
                  : level === 'Medium'
                    ? 'bg-purple-500'
                    : 'bg-blue-500';

              return (
                <div key={level}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-800">
                      {level} Priority
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-600">
                      {done}/{group.length} · {pct}%
                    </span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${level} priority task completion`}
                  >
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200/80 grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span>Done Tasks</span>
              </div>
              <p className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums">
                {completedTasks.length}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <span>In Queue</span>
              </div>
              <p className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums">
                {pendingCount}
              </p>
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Completed Study Tasks ({completedTasks.length})
          </h2>
        </div>

        {completedTasks.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            No tasks marked as completed yet. Check off tasks from the Dashboard or Tasks view to record your progress.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200/80">
            {completedTasks.map((task) => {
              const subject = subjectMap.get(task.subjectId);
              return (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-4 px-5 sm:px-6 py-3.5 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={`Reopen task "${task.title}"`}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-blue-600 bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                    </button>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {subject ? subject.name : 'General'} · Due{' '}
                        <span className="font-mono tabular-nums">
                          {formatReadableDate(task.dueDate)}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit completed task "${task.title}"`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`Delete completed task "${task.title}"`}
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
    </div>
  );
}
