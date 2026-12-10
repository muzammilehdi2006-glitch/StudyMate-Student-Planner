import { FormEvent, useState } from 'react';
import { ArrowRight, BookOpen, Plus, Trash2, X } from 'lucide-react';
import { StudyTask, Subject, SubjectAccent, TimetableSession } from '../types/planner';
import { SUBJECT_ACCENT_STYLES } from '../utils/formatting';

interface SubjectsViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  timetable: TimetableSession[];
  onAddSubject: (input: {
    name: string;
    code: string;
    instructor: string;
    targetHoursPerWeek: number;
    accent: SubjectAccent;
  }) => void;
  onDeleteSubject: (subjectId: string) => void;
  onAddTaskForSubject: (subjectId: string) => void;
  onViewSubjectTasks: (subjectId: string) => void;
}

const ACCENT_OPTIONS: { id: SubjectAccent; label: string }[] = [
  { id: 'blue', label: 'Sky Blue' },
  { id: 'purple', label: 'Royal Purple' },
  { id: 'indigo', label: 'Indigo' },
  { id: 'sky', label: 'Light Blue' },
  { id: 'violet', label: 'Soft Violet' },
];

export function SubjectsView({
  subjects,
  tasks,
  timetable,
  onAddSubject,
  onDeleteSubject,
  onAddTaskForSubject,
  onViewSubjectTasks,
}: SubjectsViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [instructor, setInstructor] = useState('');
  const [targetHours, setTargetHours] = useState(4);
  const [accent, setAccent] = useState<SubjectAccent>('blue');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a subject name.');
      return;
    }
    onAddSubject({
      name,
      code: code || name.slice(0, 4).toUpperCase() + ' 101',
      instructor,
      targetHoursPerWeek: targetHours,
      accent,
    });
    setName('');
    setCode('');
    setInstructor('');
    setTargetHours(4);
    setAccent('blue');
    setError('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Subjects &amp; Courses
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your enrolled college courses and track workload per subject.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-purple-700 transition-all whitespace-nowrap shrink-0"
        >
          {showAddForm ? (
            <>
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Close Form</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Subject</span>
            </>
          )}
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-purple-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Add New Subject
            </h2>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 border border-rose-200">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="subj-name"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Subject Name
              </label>
              <input
                id="subj-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Economics"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 min-h-[42px] text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="subj-code"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Course Code
              </label>
              <input
                id="subj-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g., ECON 201"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 min-h-[42px] text-sm font-mono text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="subj-instructor"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Instructor
              </label>
              <input
                id="subj-instructor"
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                placeholder="e.g., Dr. Hannah Lee"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 min-h-[42px] text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="subj-hours"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Weekly Goal (Hours)
              </label>
              <input
                id="subj-hours"
                type="number"
                min={1}
                max={40}
                value={targetHours}
                onChange={(e) => setTargetHours(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 min-h-[42px] text-sm font-mono text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-600 mr-1">
                Accent:
              </span>
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAccent(opt.id)}
                  className={`rounded-lg border px-3 py-1.5 min-h-[36px] text-xs font-medium transition-colors whitespace-nowrap ${
                    accent === opt.id
                      ? 'border-purple-500 bg-purple-50 text-purple-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 min-h-[42px] text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap self-end sm:self-auto"
            >
              Save Subject
            </button>
          </div>
        </form>
      )}

      {subjects.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-base font-medium text-slate-800">
            No subjects added yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Add your courses so you can assign tasks and schedule weekly study blocks.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {subjects.map((subject) => {
            const subTasks = tasks.filter((t) => t.subjectId === subject.id);
            const completed = subTasks.filter((t) => t.completed).length;
            const pending = subTasks.length - completed;
            const completionPct =
              subTasks.length > 0
                ? Math.round((completed / subTasks.length) * 100)
                : 0;
            const sessionCount = timetable.filter(
              (s) => s.subjectId === subject.id
            ).length;
            const style = SUBJECT_ACCENT_STYLES[subject.accent];
            const isConfirming = confirmDeleteId === subject.id;

            return (
              <article
                key={subject.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.softBg} ${style.iconText}`}
                      >
                        <BookOpen className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-slate-500 truncate">
                          {subject.code} · {subject.instructor}
                        </p>
                        <h2 className="text-lg font-semibold text-slate-900 truncate">
                          {subject.name}
                        </h2>
                      </div>
                    </div>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSubject(subject.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(subject.id)}
                        aria-label={`Remove subject ${subject.name}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-y border-slate-200/80 py-3.5 text-center">
                    <div>
                      <p className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                        {pending}
                      </p>
                      <p className="text-xs text-slate-500">Pending</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                        {completed}
                      </p>
                      <p className="text-xs text-slate-500">Done</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                        {sessionCount}
                      </p>
                      <p className="text-xs text-slate-500">Sessions/wk</p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-600 font-medium">
                        Task Completion · Goal{' '}
                        <span className="font-mono tabular-nums">
                          {subject.targetHoursPerWeek}h/wk
                        </span>
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        {completionPct}%
                      </span>
                    </div>
                    <div
                      className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-valuenow={completionPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${subject.name} task completion`}
                    >
                      <div
                        className={`h-full rounded-full ${style.bar} transition-all duration-300`}
                        style={{ width: `${completionPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onAddTaskForSubject(subject.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border ${style.border} ${style.softBg} px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium ${style.text} hover:opacity-90 transition-opacity whitespace-nowrap`}
                  >
                    <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Add Task</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewSubjectTasks(subject.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <span>Tasks</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
