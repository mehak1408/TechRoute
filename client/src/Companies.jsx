import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from './api.js';

const tints = ['bg-blue-100 text-blue-800', 'bg-emerald-100 text-emerald-800', 'bg-amber-100 text-amber-800', 'bg-rose-100 text-rose-800', 'bg-violet-100 text-violet-800'];

export default function Companies() {
  const [q, setQ] = useState('');
  const { data, error, loading } = useApi(`/companies?q=${encodeURIComponent(q)}`);
  return (
    <>
      <section className="rounded-3xl bg-ink px-6 py-10 text-white sm:px-12 sm:py-14">
        <h1 className="max-w-xl text-3xl font-bold sm:text-5xl">Which company are you preparing for?</h1>
        <p className="mt-3 max-w-lg text-slate-300">Practise the questions for your target company, round by round.</p>
        <input className="field mt-6 max-w-md" aria-label="Search companies" placeholder="Search Amazon, Google, Adobe"
          value={q} onChange={(e) => setQ(e.target.value)} />
        <ol className="mt-8 flex flex-col gap-3 text-sm sm:flex-row sm:items-center">
          {['Online Assessment', 'Technical Interviews', 'HR'].map((r, i) => (
            <li key={r} className="flex items-center gap-2">
              {i > 0 && <span className="hidden h-px w-12 bg-slate-500 sm:block" />}
              <span className="grid size-7 place-items-center rounded-full bg-route font-bold">{i + 1}</span>{r}
            </li>
          ))}
        </ol>
      </section>
      <h2 className="mb-4 mt-10 text-xl font-bold">Companies</h2>
      {loading && <p>Loading companies…</p>}
      {error && <p role="alert">{error}</p>}
      {data?.length === 0 && <p className="card p-6">No company matches. Try a shorter name.</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data?.map((c, i) => (
          <li key={c.slug}>
            <Link to={`/companies/${c.slug}`} className="card flex items-center gap-3 p-4 font-medium transition hover:-translate-y-0.5 hover:border-route hover:shadow-md">
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl text-lg font-bold ${tints[i % 5]}`}>{c.name[0]}</span>
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}