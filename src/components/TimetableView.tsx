import { FormEvent, useMemo, useState } from 'react';
import { CalendarDays, Clock, MapPin, Plus, Trash2, X } from 'lucide-react';
import { DAYS_OF_WEEK } from '../data/sampleData';
import { DayOfWeek, Subject, TimetableSession } from '../types/planner';
import {
  SUBJECT_ACCENT_STYLES,
  formatTime12h,
  getTodayWeekday,
} from '../utils/formatting';

interface TimetableViewProps {
  timetable: TimetableSession[];
  subjects: Subject[];
  onAddSession: (input: Omit<TimetableSession, 'id'>) => void;
  onDeleteSession: (sessionId: string) => void;
}

function getDurationHours(start: string, end: string): number {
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

export function TimetableView({
  timetable,
  subjects,
  onAddSession,
  onDeleteSession,
}: TimetableViewProps) {
  const [selectedDay, setSelectedDay] = useState<'all' | DayOfWeek>('all');
  const [showForm, setShowForm] = useState(false);

  const [day, setDay] = useState<DayOfWeek>('Monday');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [topic, setTopic] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const todayWeekday = getTodayWeekday();

  const totalWeeklyHours = useMemo(() => {
    const total = timetable.reduce(
      (sum, s) => sum + getDurationHours(s.startTime, s.endTime),
      0
    );
    return Math.round(total * 10) / 10;
  }, [timetable]);

  const subjectHoursBreakdown = useMemo(() => {
    return subjects
      .map((subj) => {
        const hours =
          Math.round(
            timetable
              .filter((s) => s.subjectId === subj.id)
              .reduce(
                (sum, s) => sum + getDurationHours(s.startTime, s.endTime),
                0
              ) * 10
          ) / 10;
        return { subject: subj, hours };
      })
      .filter((entry) => entry.hours > 0);
  }, [subjects, timetable]);

  const visibleDays = selectedDay === 'all' ? DAYS_OF_WEEK : [selectedDay];

  const handleOpenForm = (presetDay?: DayOfWeek) => {
    setSubjectId(subjects[0]?.id || '');
    if (presetDay) {
      setDay(presetDay);
      setShowForm(true);
    } else {
      setShowForm((prev) => !prev);
    }
    setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!subjectId) {
      setError('Please select a subject.');
      return;
    }
    if (!topic.trim()) {
      setError('Please enter a study topic or activity.');
      return;
    }
    if (startTime >= endTime) {
      setError('End time must be after start time.');
      return;
    }

    onAddSession({
      day,
      subjectId,
      startTime,
      endTime,
      topic,
      location,
    });
    setTopic('');
    setLocation('');
    setError('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Weekly Timetable
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-mono tabular-nums">{timetable.length}</span> study sessions ·{' '}
            <span className="font-mono tabular-nums">{totalWeeklyHours}</span> hours scheduled this week
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenForm()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-purple-700 transition-all whitespace-nowrap shrink-0"
        >
          {showForm ? (
            <>
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Close Form</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Study Session</span>
            </>
          )}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-blue-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Schedule Weekly Study Session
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
                htmlFor="sess-day"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Day of Week
              </label>
              <select
                id="sess-day"
                value={day}
                onChange={(e) => setDay(e.target.value as DayOfWeek)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 min-h-[42px] text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sess-subject"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Subject
              </label>
              <select
                id="sess-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 min-h-[42px] text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sess-start"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Start Time
              </label>
              <input
                id="sess-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 min-h-[42px] text-sm font-mono text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="sess-end"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                End Time
              </label>
              <input
                id="sess-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 min-h-[42px] text-sm font-mono text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="sess-topic"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Study Topic / Focus
              </label>
              <input
                id="sess-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Quantum Mechanics Problem Practice"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 min-h-[42px] text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="sess-location"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Location (Optional)
              </label>
              <input
                id="sess-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Library Room 204"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 min-h-[42px] text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={subjects.length === 0}
              className="rounded-xl bg-blue-600 px-5 py-2.5 min-h-[42px] text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              Add to Timetable
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto pb-1">
        <div
          className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
          role="group"
          aria-label="Filter timetable by weekday"
        >
          <button
            type="button"
            onClick={() => setSelectedDay('all')}
            className={`rounded-lg px-3.5 py-2 min-h-[38px] text-xs font-medium transition-colors whitespace-nowrap ${
              selectedDay === 'all'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Week
          </button>
          {DAYS_OF_WEEK.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDay(d)}
              className={`rounded-lg px-3 py-2 min-h-[38px] text-xs font-medium transition-colors whitespace-nowrap ${
                selectedDay === d
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {d.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`grid gap-4 ${
          selectedDay === 'all'
            ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
            : 'grid-cols-1 max-w-2xl'
        }`}
      >
        {visibleDays.map((dayName) => {
          const daySessions = timetable
            .filter((s) => s.day === dayName)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          const isToday = dayName === todayWeekday;

          return (
            <section
              key={dayName}
              className={`rounded-2xl border bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col ${
                isToday ? 'border-blue-300' : 'border-slate-200/90'
              }`}
            >
              <header
                className={`flex items-center justify-between px-4 py-3.5 border-b border-slate-200/80 ${
                  isToday ? 'bg-blue-50/70' : 'bg-slate-50/70'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CalendarDays
                    className={`h-4 w-4 shrink-0 ${
                      isToday ? 'text-blue-600' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <h2 className="text-sm font-semibold text-slate-900 truncate">
                    {dayName}
                  </h2>
                  {isToday && (
                    <span className="text-xs font-semibold text-blue-700 whitespace-nowrap">
                      · Today
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenForm(dayName)}
                  aria-label={`Add session on ${dayName}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-blue-600 transition-colors"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </header>

              {daySessions.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-slate-500 flex-1 flex items-center justify-center">
                  No sessions scheduled
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/80 flex-1">
                  {daySessions.map((session) => {
                    const subject = subjectMap.get(session.subjectId);
                    const accent = subject
                      ? SUBJECT_ACCENT_STYLES[subject.accent]
                      : SUBJECT_ACCENT_STYLES.blue;

                    return (
                      <li
                        key={session.id}
                        className="px-4 py-3.5 hover:bg-slate-50/70 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className={`text-xs font-semibold ${accent.text}`}>
                              {subject ? `${subject.name} · ${subject.code}` : 'Study Block'}
                            </p>
                            <p className="mt-1 text-sm font-medium text-slate-900 leading-snug">
                              {session.topic}
                            </p>
                            <div className="mt-2 flex flex-col gap-1 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                                <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                                {formatTime12h(session.startTime)} – {formatTime12h(session.endTime)}
                              </span>
                              <span className="inline-flex items-center gap-1 truncate">
                                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                                <span className="truncate">{session.location}</span>
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onDeleteSession(session.id)}
                            aria-label={`Remove ${session.topic} on ${dayName}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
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
          );
        })}

        {selectedDay === 'all' && (
          <section className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-blue-50/50 via-white to-purple-50/60 shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-5 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Weekly Study Balance
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Total scheduled hours per subject
              </p>

              <div className="mt-4 space-y-3">
                {subjectHoursBreakdown.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">
                    Add study sessions to see your weekly balance.
                  </p>
                ) : (
                  subjectHoursBreakdown.map(({ subject, hours }) => {
                    const style = SUBJECT_ACCENT_STYLES[subject.accent];
                    const pct = Math.min(
                      100,
                      Math.round((hours / Math.max(1, totalWeeklyHours)) * 100)
                    );
                    return (
                      <div key={subject.id}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-slate-700 truncate">
                            {subject.name}
                          </span>
                          <span className="font-mono tabular-nums text-slate-600 shrink-0">
                            {hours}h
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                          <div
                            className={`h-full rounded-full ${style.bar}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs">
              <span className="text-slate-500">Total Weekly Load</span>
              <span className="font-mono font-semibold tabular-nums text-purple-700">
                {totalWeeklyHours} hrs
              </span>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
