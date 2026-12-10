import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Priority, StudyTask, Subject } from '../types/planner';
import { getTodayIso } from '../utils/formatting';

interface AddTaskModalProps {
  isOpen: boolean;
  subjects: Subject[];
  defaultSubjectId?: string;
  editingTask?: StudyTask | null;
  onClose: () => void;
  onSaveTask: (input: {
    id?: string;
    title: string;
    subjectId: string;
    dueDate: string;
    priority: Priority;
    notes?: string;
  }) => void;
}

export function AddTaskModal({
  isOpen,
  subjects,
  defaultSubjectId,
  editingTask,
  onClose,
  onSaveTask,
}: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState(
    defaultSubjectId || subjects[0]?.id || ''
  );
  const [dueDate, setDueDate] = useState(getTodayIso());
  const [priority, setPriority] = useState<Priority>('Medium');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setSubjectId(editingTask.subjectId || subjects[0]?.id || '');
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setNotes(editingTask.notes || '');
      setError('');
    } else {
      setTitle('');
      setSubjectId(defaultSubjectId || subjects[0]?.id || '');
      setDueDate(getTodayIso());
      setPriority('Medium');
      setNotes('');
      setError('');
    }
  }, [isOpen, defaultSubjectId, editingTask, subjects]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a study task title.');
      return;
    }
    if (!subjectId) {
      setError('Please select a subject.');
      return;
    }
    if (!dueDate) {
      setError('Please pick a due date.');
      return;
    }

    onSaveTask({
      id: editingTask?.id,
      title,
      subjectId,
      dueDate,
      priority,
      notes,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-task-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
          <div>
            <h2
              id="add-task-title"
              className="text-lg font-semibold text-slate-900"
            >
              {editingTask ? 'Edit Study Task' : 'Add Study Task'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {editingTask
                ? 'Update assignment details, due date, or priority'
                : 'Organize an assignment, reading, or exam prep goal'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 border border-rose-200">
              {error}
            </p>
          )}

          <div>
            <label
              htmlFor="task-title-input"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Task Title
            </label>
            <input
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Complete Calculus Problem Set 6"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 min-h-[44px] text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-subject-select"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Subject
              </label>
              <select
                id="task-subject-select"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 min-h-[44px] text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {subjects.length === 0 ? (
                  <option value="">No subjects available</option>
                ) : (
                  subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name} ({subject.code})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-due-input"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Due Date
              </label>
              <input
                id="task-due-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 min-h-[44px] text-sm font-mono text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1.5">
              Priority
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['High', 'Medium', 'Low'] as Priority[]).map((level) => {
                const active = priority === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setPriority(level)}
                    className={`rounded-xl border px-3 py-2.5 min-h-[44px] text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-purple-500 bg-purple-50 text-purple-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="task-notes-input"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Notes (Optional)
            </label>
            <textarea
              id="task-notes-input"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Chapters, formulas, or submission reminders..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={subjects.length === 0}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 whitespace-nowrap"
            >
              {editingTask ? 'Save Changes' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
