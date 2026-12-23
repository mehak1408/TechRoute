import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, session, useApi } from './api.js';

export function useProgress() {
  const [items, set] = useState({});
  const add = (p) => set((old) => ({ ...old, [p.question?._id ?? p.question]: p }));
  useEffect(() => {
    if (!session()) return;
    const load = () => api('/progress').then((all) => all.forEach(add), (e) => alert(e.message));
    load();
    window.addEventListener('test-saved', load);
    return () => window.removeEventListener('test-saved', load);
  }, []);
  const save = (id, change) => api(`/progress/${id}`, change, 'PUT').then(add, (e) => alert(e.message));
  return [items, save];
}

export function Track({ id, item, save }) {
  if (!session()) return <Link to="/login" className="underline">Log in to track</Link>;
  return (
    <>
      <select aria-label="Status" className="text-sm" value={item?.status ?? 'todo'} onChange={(e) => save(id, { status: e.target.value })}>
        <option value="todo">To do</option><option value="attempted">Attempted</option><option value="solved">Solved</option>
      </select>
      <button aria-pressed={!!item?.bookmarked} className="aria-pressed:font-bold aria-pressed:text-route"
        onClick={() => save(id, { bookmarked: !item?.bookmarked })}>{item?.bookmarked ? 'Bookmarked' : 'Bookmark'}</button>
    </>
  );
}


const percent = (t) => Math.round((t.csScore + t.dsaSolved) / (t.csTotal + t.dsaTotal) * 100);
const duration = (s) => `${Math.floor(s / 60)}m ${s % 60}s`;
const when = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

function TestHistory() {
  const [tests, setTests] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () => api('/tests').then((data) => { setTests(data); setError(''); }, (e) => setError(e.message));
    load();
    window.addEventListener('test-saved', load);
    return () => window.removeEventListener('test-saved', load);
  }, []);

  const best = tests?.length ? Math.max(...tests.map(percent)) : null;

  return (
    <section className="card overflow-hidden border-2 border-route">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-blue-50 px-5 py-4">
        <div>
          <h2 className="font-bold text-slate-800">Tests</h2>
          <p className="text-sm text-slate-500">{tests?.length ?? 0} taken</p>
        </div>
        {best !== null && (
          <div className="text-right">
            <p className="text-sm text-slate-500">Best score</p>
            <p className="text-2xl font-bold text-route">{best}%</p>
          </div>
        )}
      </div>

      {error && <p role="alert" className="px-5 py-4">{error}</p>}
      {!tests && !error && <p className="px-5 py-4 text-sm text-slate-500">Loading tests…</p>}
      {tests?.length === 0 && (
        <p className="px-5 py-7 text-center text-sm text-slate-500">
          Click “Test yourself” in the top bar. Your results will appear here.
        </p>
      )}

      <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
        {tests?.map((t, i) => (
          <li key={t._id} className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 ${i === 0 ? 'bg-amber-50' : ''}`}>
            <div>
              <p className="font-medium text-slate-800">
                {when(t.createdAt)}
                {i === 0 && <span className="ml-2 rounded-full bg-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-900">Latest</span>}
              </p>
              <p className="text-sm text-slate-500">Time taken: {duration(t.seconds)}</p>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-700">
              <span>CS {t.csScore}/{t.csTotal}</span>
              <span>DSA {t.dsaSolved}/{t.dsaTotal}</span>
              <span className="text-lg font-bold text-slate-900">{percent(t)}%</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Dashboard() {
  const [items, save] = useProgress();

  if (!session())
    return <Link to="/login" className="underline">Log in to see your progress</Link>;

  const all = Object.values(items).filter((p) => p.question);

  const bookmarked = all.filter((p) => p.bookmarked);
  const attempted = all.filter((p) => p.status === 'attempted');
  const solved = all.filter((p) => p.status === 'solved');

  const groups = [
    {
      title: 'Solved Questions',
      list: solved,
      color: 'emerald',
      icon: '✓',
      empty: 'Questions you solve will appear here.'
    },
    {
      title: 'Attempted Questions',
      list: attempted,
      color: 'amber',
      icon: '◷',
      empty: 'Questions you attempt will appear here.'
    },
    {
      title: 'Bookmarked Questions',
      list: bookmarked,
      color: 'blue',
      icon: '☆',
      empty: 'Bookmark questions from any company page.'
    }
  ];

  const stats = [
    { title: 'Solved', count: solved.length, icon: '✓', style: 'bg-emerald-50 text-emerald-700' },
    { title: 'Attempted', count: attempted.length, icon: '◷', style: 'bg-amber-50 text-amber-700' },
    { title: 'Bookmarked', count: bookmarked.length, icon: '☆', style: 'bg-blue-50 text-blue-700' }
  ];

  return (
    <div className="space-y-7">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          My Progress
        </h1>
        <p className="mt-2 text-slate-500">
          Track your preparation and keep moving towards your goals.
        </p>
      </div>

      <TestHistory />

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.title}
            className="card flex items-center gap-4 p-5 transition hover:-translate-y-1 hover:shadow-md">

            <div className={`grid size-12 place-items-center rounded-xl text-2xl font-bold ${s.style}`}>
              {s.icon}
            </div>

            <div>
              <p className="text-sm text-slate-500">{s.title}</p>
              <p className="text-2xl font-bold text-slate-900">{s.count}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Progress overview */}
      <div className="card p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800">Preparation Overview</h2>
            <p className="mt-1 text-sm text-slate-500">
              Your solved questions out of all attempted questions.
            </p>
          </div>
          <span className="text-lg font-bold text-route">
            {all.length ? Math.round(solved.length / all.length * 100) : 0}%
          </span>
        </div>

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${all.length ? solved.length / all.length * 100 : 0}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-slate-500">
          {solved.length} solved out of {all.length} attempted questions
        </p>
      </div>

      {/* Question categories */}
      <div className="space-y-5">
        {groups.map((g) => (
          <section key={g.title} className="card overflow-hidden">

            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="text-xl">{g.icon}</span>
                <h2 className="font-bold text-slate-800">{g.title}</h2>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                {g.list.length}
              </span>
            </div>

            {g.list.length === 0 ? (
              <div className="px-5 py-7 text-center">
                <p className="text-sm text-slate-500">{g.empty}</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {g.list.map((p) => (
                  <div key={p._id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-slate-50">

                    <div className="min-w-0">
                      {p.question.url ? (
                        <a href={p.question.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-slate-800 hover:text-route hover:underline">
                          {p.question.title}
                        </a>
                      ) : (
                        <span className="font-medium text-slate-800">
                          {p.question.title}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <Track id={p.question._id} item={p} save={save} />
                    </div>

                  </div>
                ))}
              </div>
            )}

          </section>
        ))}
      </div>

    </div>
  );
}


export function Fundamentals() {
  const [subject, setSubject] = useState('OS');
  const { data, error } = useApi(`/fundamentals/${subject}`);
  const [items, save] = useProgress();
  return (
    <>
      <h1 className="text-3xl font-bold">CS Fundamentals</h1>
      <div className="my-4 flex gap-2">
        {['OS', 'DBMS', 'OOP', 'CN', 'SQL'].map((s) => (
          <button key={s} aria-pressed={s === subject} onClick={() => setSubject(s)}
            className="chip">{s}</button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      {data?.length === 0 && <p>No questions yet for {subject}.</p>}
      {data?.map((q) => (
        <details key={q._id} className="card mb-3 p-4">
          <summary>{q.title}</summary>
          <p className="my-3 whitespace-pre-line leading-7 text-slate-700">{q.answer}</p>
          <span className="flex gap-3"><Track id={q._id} item={items[q._id]} save={save} /></span>
        </details>
      ))}
    </>
  );
}