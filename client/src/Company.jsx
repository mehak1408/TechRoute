import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApi, api, session } from './api.js';
import { Track, useProgress } from './Study.jsx';

const windows = [['all', 'All time'], ['thirty-days', 'Last 30 days'], ['three-months', 'Last 3 months'],
  ['six-months', 'Last 6 months'], ['more-than-six-months', 'Older than 6 months'], ['any', 'Include curated']];
const colors = { Easy: 'bg-emerald-50 text-solved', Medium: 'bg-amber-50 text-amber-800', Hard: 'bg-red-50 text-red-700' };

export default function Company() {
  const { slug } = useParams();
  const [f, setF] = useState({ window: 'all', difficulty: '', topic: '', text: '' });
  const [progress, save] = useProgress();
  const [tags, setTags] = useState({});
  const isAdmin = session()?.user.role === 'admin';
  const tag = async (id, next) => {
    try {
      await api(`/admin/links/${id}`, { rounds: next }, 'PATCH');
      setTags((t) => ({ ...t, [id]: next }));
    } catch (e) { alert(e.message); }
  };
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });
  const info = useApi(`/companies/${slug}`);
  const { text, ...query } = f;
  const list = useApi(`/companies/${slug}/questions?${new URLSearchParams(query)}`);
  if (info.loading) return <p>Loading…</p>;
  if (info.error) return <p role="alert">{info.error}</p>;
  const { company, resources } = info.data;
  const shown = list.data?.filter((l) => l.question.title.toLowerCase().includes(text.toLowerCase())) ?? [];

  return (
    <>
      <div className="card p-6">
      <h1 className="text-3xl font-bold">{company.name}</h1>

      {session() && (() => {
        const solved = shown.filter((l) => progress[l.question._id]?.status === 'solved').length;
        return <>
          <p className="mt-2 text-sm text-slate-600">{solved} of {shown.length} shown questions solved</p>
          <progress className="mt-2 h-2 w-full accent-solved" value={solved} max={shown.length || 1} />
        </>;
      })()}
      </div>

      {company.hiringProcess.map((s) => (
        <p key={s._id} className="mb-2"><strong>{s.title}.</strong> {s.details}</p>
      ))}

      <div className="my-4 grid gap-2 sm:grid-cols-4">
        <select className="field" aria-label="Recency" value={f.window} onChange={set('window')}>
          {windows.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select className="field" aria-label="Difficulty" value={f.difficulty} onChange={set('difficulty')}>
          <option value="">All difficulties</option><option>Easy</option><option>Medium</option><option>Hard</option>
        </select>
        <select className="field" aria-label="Topic" value={f.topic} onChange={set('topic')}>
  <option value="">All topics</option>
  {['Array', 'String', 'Hash Table', 'Dynamic Programming', 'Math', 'Sorting', 'Greedy',
    'Depth-First Search', 'Breadth-First Search', 'Binary Search', 'Tree', 'Binary Tree',
    'Graph', 'Matrix', 'Two Pointers', 'Sliding Window', 'Stack', 'Queue',
    'Heap (Priority Queue)', 'Linked List', 'Backtracking', 'Recursion', 'Trie',
    'Union Find', 'Bit Manipulation', 'Prefix Sum', 'Design'].map((t) => <option key={t}>{t}</option>)}
</select>
        <input className="field" aria-label="Question title" placeholder="Search titles" value={text} onChange={set('text')} />
      </div>

      {list.loading && <p>Loading questions…</p>}
      {list.error && <p role="alert">{list.error}</p>}
      {list.data && !shown.length && <p>No questions match. Clear a filter; some rounds and topics are not tagged yet.</p>}
      <ul className="card divide-y divide-slate-100 overflow-hidden">
        {shown.map(({ _id, question: q, frequency, curated, askedYears, rounds: r }) => (
          <li key={_id} className="flex flex-col gap-2 p-4 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {q.url ? <a href={q.url} target="_blank" rel="noreferrer" className="font-medium hover:underline">{q.title}</a> : q.title}
              <p className="text-sm text-slate-600">
                {[curated && 'Curated', q.topics.join(', '), askedYears.join(', ')].filter(Boolean).join('. ')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {isAdmin && ['oa', 'technical', 'hr'].map((id) => {
                const now = tags[_id] ?? r;
                return <label key={id}><input type="checkbox" checked={now.includes(id)}
                  onChange={() => tag(_id, now.includes(id) ? now.filter((x) => x !== id) : [...now, id])} /> {id}</label>;
              })}
              <Track id={q._id} item={progress[q._id]} save={save} />
              <span className={`rounded-full px-2.5 py-0.5 font-medium ${colors[q.difficulty]}`}>{q.difficulty}</span>
              {frequency != null && <span>Frequency {frequency}%</span>}
            </div>
          </li>
        ))}
      </ul>

      {resources.length > 0 && <h2 className="mt-8 text-xl font-bold">Guides and experiences</h2>}
      {resources.map((x) => (
        <details key={x._id} className="card mt-3 p-4">
          <summary>{x.title} {x.year}</summary>
          <p className="mt-2 whitespace-pre-line">{x.body}</p>
          <p className="text-sm text-slate-600">Source: {x.source || 'not given'}</p>
        </details>
      ))}
    </>
  );
}