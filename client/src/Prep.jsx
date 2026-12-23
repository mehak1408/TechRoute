import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Markdown from 'react-markdown';
import gfm from 'remark-gfm';
import { api, session } from './api.js';
import sheets from './sheets.json';
import './notes.css';

const files = import.meta.glob('./notes/*.md', { query: '?raw', import: 'default', eager: true });
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const coding = sheets.map((s) => ({ ...s, groups: s.groups.map((g) => ({
  topic: g.topic,
  items: g.items.map(([title, url, level]) => ({ id: `sheet-${url.split('/').filter(Boolean).pop()}`, title, url, level })),
})) }));
const core = {
  name: 'Core Subjects', about: 'Every topic from your CS notes. Completion is shared with the Notes page.',
  groups: Object.entries(files).map(([path, md]) => {
    const subject = path.split('/').pop().replace('.md', '').toUpperCase();
    return { topic: subject, items: md.split(/^## /m).slice(1).map((part) => {
      const [title, ...body] = part.split('\n');
      // Same ID rule as the Notes page, so completion stays in sync.
      return { id: `${subject}-${slug(title)}`, title: title.trim(), body: body.join('\n') };
    }) };
  }),
};
const all = [...coding, core];
const colors = { Easy: 'bg-emerald-50 text-emerald-700', Medium: 'bg-amber-50 text-amber-800', Hard: 'bg-red-50 text-red-700' };

export default function Prep() {
  const [active, setActive] = useState(0);
  const [done, setDone] = useState({});
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('');
  useEffect(() => {
    if (session()) api('/notes').then((m) => setDone(Object.fromEntries(m.map((x) => [x.topic, x.completed]))), (e) => alert(e.message));
  }, []);
  const toggle = (id) => api(`/notes/${id}`, { completed: !done[id] }, 'PUT')
    .then((m) => setDone((d) => ({ ...d, [id]: m.completed })), (e) => alert(e.message));
  const count = (items) => items.filter((i) => done[i.id]).length;
  const sheet = all[active];
  const groups = sheet.groups.map((g) => ({ ...g, shown: g.items.filter((i) =>
    i.title.toLowerCase().includes(q.toLowerCase()) && (!level || !i.level || i.level === level)) })).filter((g) => g.shown.length);

  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-[#172033] px-6 py-10 text-white sm:px-10">
        <h1 className="text-3xl font-bold">Interview Preparation</h1>
        <p className="mt-2 text-slate-300">Pick a sheet and work through it topic by topic.</p>
        {!session() && <p className="mt-2 text-sm"><Link to="/login" className="underline">Log in</Link> to save your progress.</p>}
      </section>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {all.map((s, i) => {
          const items = s.groups.flatMap((g) => g.items);
          return (
            <button key={s.name} aria-pressed={i === active} onClick={() => { setActive(i); setQ(''); setLevel(''); }}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm aria-pressed:border-blue-700 aria-pressed:ring-2 aria-pressed:ring-blue-200">
              <b className="block text-lg">{s.name}</b>
              <span className="block text-sm text-slate-500">{s.about}</span>
              <progress className="mt-3 h-1.5 w-full accent-emerald-700" value={count(items)} max={items.length} />
              <span className="text-sm">{count(items)} / {items.length} done</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input aria-label="Search sheet" placeholder="Search this sheet" value={q} onChange={(e) => setQ(e.target.value)}
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2" />
        {sheet !== core && <select aria-label="Difficulty" value={level} onChange={(e) => setLevel(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-4 py-2">
          <option value="">All difficulties</option><option>Easy</option><option>Medium</option><option>Hard</option>
        </select>}
      </div>
      {!groups.length && <p>Nothing matches. Clear the search or difficulty.</p>}
      {groups.map((g) => (
        <details key={`${sheet.name}-${g.topic}`} open={!!q || !!level || undefined} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <summary className="cursor-pointer p-4 font-bold">{g.topic} <span className="font-normal text-slate-500">{count(g.items)}/{g.items.length}</span></summary>
          {g.shown.map((t) => (
            <div key={t.id} className="flex items-start gap-3 border-t border-slate-100 px-4 py-3">
              <input type="checkbox" className="mt-1 size-4 accent-emerald-700" aria-label={`Done: ${t.title}`}
                checked={!!done[t.id]} disabled={!session()} onChange={() => toggle(t.id)} />
              {t.url ? <>
                <a href={t.url} target="_blank" rel="noreferrer" className="flex-1 font-medium hover:text-blue-700 hover:underline">{t.title} ↗</a>
                <span className={`rounded-full px-2.5 py-0.5 text-sm ${colors[t.level]}`}>{t.level}</span>
              </> : <details className="note min-w-0 flex-1">
                <summary className="cursor-pointer font-medium">{t.title}</summary>
                <Markdown remarkPlugins={[gfm]}>{t.body}</Markdown>
              </details>}
            </div>
          ))}
        </details>
      ))}
    </div>
  );
}
