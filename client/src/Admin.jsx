import { useEffect, useState } from 'react';
import { api, session } from './api.js';

const templates = {
  companies: { slug: '', name: '', guide: '', hiringProcess: [{ round: 'oa', title: '', details: '' }] },
  questions: { key: 'cs-unique-name', kind: 'cs', subject: 'OS', title: '', answer: '' },
  resources: { company: 'COMPANY _id', type: 'experience', title: '', body: '', year: 2026, source: '', published: false },
  links: { company: 'COMPANY _id', question: 'QUESTION _id', rounds: ['technical'], curated: true, askedYears: [], windows: [] },
};

export default function Admin() {
  const [type, setType] = useState('companies');
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState([]);
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const load = () => api(`/admin/${type}?skip=${page * 50}`).then(setRows, (e) => setMessage(e.message));
  useEffect(() => { setRows([]); load(); }, [type, page]);
  if (session()?.user.role !== 'admin') return <p>Admins only.</p>;

  const run = async (method) => {
    try {
      const { _id, createdAt, updatedAt, __v, ...doc } = JSON.parse(text);
      if (method === 'DELETE' && !confirm('Delete this record?')) return;
      await api(`/admin/${type}${_id ? `/${_id}` : ''}`, method === 'DELETE' ? undefined : doc, method ?? (_id ? 'PATCH' : 'POST'));
      setMessage(method ? 'Deleted' : 'Saved');
      setText('');
      load();
    } catch (e) { setMessage(e.message); }
  };
  return (
    <>
      <div className="card mb-4 flex flex-wrap items-center gap-3 p-4 [&>button]:rounded-lg [&>button]:border [&>button]:border-slate-300 [&>button]:px-3 [&>button]:py-1">
        <select aria-label="Collection" className="rounded border p-1" value={type}
          onChange={(e) => { setType(e.target.value); setPage(0); setText(''); }}>
          {Object.keys(templates).map((t) => <option key={t}>{t}</option>)}
        </select>
        <button onClick={() => setText(JSON.stringify(templates[type], null, 2))}>New record</button>
        <button disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
        <button disabled={rows.length < 50} onClick={() => setPage(page + 1)}>Next</button>
      </div>
      <p role="status">{message}</p>
      {text && <>
        <textarea aria-label="Record" className="field h-72 font-mono text-sm" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="my-2 flex gap-4">
          <button className="btn" onClick={() => run()}>Save</button>
          {text.includes('"_id"') && <button className="text-red-700" onClick={() => run('DELETE')}>Delete</button>}
        </div>
      </>}
      {rows.map((r) => (
        <button key={r._id} className="block w-full border-b border-slate-200 bg-white p-3 text-left hover:bg-blue-50" onClick={() => setText(JSON.stringify(r, null, 2))}>
          {r.name ?? r.title ?? r.question} <span className="text-xs text-slate-500">{r._id}</span>
        </button>
      ))}
    </>
  );
}
