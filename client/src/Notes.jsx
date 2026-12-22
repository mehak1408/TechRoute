import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import Markdown from 'react-markdown';
import gfm from 'remark-gfm';
import { api, session } from './api.js';
import { Fundamentals } from './Study.jsx';
import os from './notes/os.md?raw';
import dbms from './notes/dbms.md?raw';
import oop from './notes/oop.md?raw';
import cn from './notes/cn.md?raw';
import sql from './notes/sql.md?raw';
import './notes.css';

const topics = Object.entries({ OS: os, DBMS: dbms, OOP: oop, CN: cn, SQL: sql }).flatMap(([subject, md]) =>
  md.split(/^## /m).slice(1).map((part) => {
    const [title, ...body] = part.split('\n');
    const id = `${subject}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    return { id, subject, title: title.trim(), body: body.join('\n') };
  }));

function Notes() {
  const [subject, setSubject] = useState('OS');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState({});
  const [marks, setMarks] = useState({});
  const [onlyMarked, setOnly] = useState(false);
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    if (session()) api('/notes').then((all) => setMarks(Object.fromEntries(all.map((m) => [m.topic, m]))), (e) => alert(e.message));
  }, []);
  const toggle = (id, key) => api(`/notes/${id}`, { [key]: !marks[id]?.[key] }, 'PUT')
    .then((m) => setMarks((old) => ({ ...old, [id]: m })), (e) => alert(e.message));
  const shown = topics.filter((t) => (q ? `${t.title} ${t.body}`.toLowerCase().includes(q.toLowerCase()) : t.subject === subject)
    && (!onlyMarked || marks[t.id]?.bookmarked));
  const print = () => { flushSync(() => setPrinting(true)); window.print(); setPrinting(false); };
  const done = topics.filter((t) => t.subject === subject && marks[t.id]?.completed).length;

  return (
    <>
      <div className="no-print mb-4 grid gap-3">
        <div className="flex flex-wrap gap-2">
          {['OS', 'DBMS', 'OOP', 'CN', 'SQL'].map((s) => (
            <button key={s} aria-pressed={s === subject} onClick={() => { setSubject(s); setQ(''); }}
              className="chip">{s}</button>
          ))}
          <button onClick={print} disabled={!shown.length} className="btn ml-auto text-sm">Download PDF</button>
        </div>
        <input className="field" aria-label="Search notes" placeholder="Search all notes" value={q} onChange={(e) => setQ(e.target.value)} />
        {session() ? <label><input type="checkbox" checked={onlyMarked} onChange={(e) => setOnly(e.target.checked)} /> Bookmarked only. {done} {subject} topics completed.</label>
          : <p>Log in to bookmark and complete topics.</p>}
        <nav aria-label="Topics" className="card flex flex-wrap gap-2 p-3 text-sm text-route [&>button]:rounded-lg [&>button]:bg-blue-50 [&>button]:px-2.5 [&>button]:py-1">
          {shown.map((t) => <button key={t.id} onClick={() => { flushSync(() => setOpen((o) => ({ ...o, [t.id]: true }))); document.getElementById(t.id).scrollIntoView(); }}>{t.title}</button>)}
        </nav>
      </div>
      {!shown.length && <p>No topics match.</p>}
      {shown.map((t) => (
        <article key={t.id} id={t.id} className="note card mb-3 scroll-mt-32 p-5 leading-7">
          <button className="w-full text-left text-lg font-bold" aria-expanded={!!open[t.id]} onClick={() => setOpen({ ...open, [t.id]: !open[t.id] })}>
            {open[t.id] ? '▾' : '▸'} {t.subject}: {t.title}
          </button>
          {(open[t.id] || printing) && <Markdown remarkPlugins={[gfm]}>{t.body}</Markdown>}
          {session() && <div className="no-print mt-2 flex gap-4 text-sm">
            <button onClick={() => toggle(t.id, 'bookmarked')}>{marks[t.id]?.bookmarked ? '★ Bookmarked' : '☆ Bookmark'}</button>
            <button onClick={() => toggle(t.id, 'completed')}>{marks[t.id]?.completed ? '✓ Completed' : 'Mark as completed'}</button>
          </div>}
        </article>
      ))}
    </>
  );
}

export default function CSFundamentals() {
  const [tab, setTab] = useState('Notes');
  return (
    <>
      <div className="no-print mb-6 flex gap-6 border-b">
        {['Notes', 'Interview Questions'].map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)} className="pb-2 aria-pressed:border-b-2 aria-pressed:border-route aria-pressed:font-bold">{t}</button>
        ))}
      </div>
      {tab === 'Notes' ? <Notes /> : <Fundamentals />}
    </>
  );
}
