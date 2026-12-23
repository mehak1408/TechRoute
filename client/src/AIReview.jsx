import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, session } from './api.js';

const tones = { High: 'bg-red-100 text-red-700', Medium: 'bg-amber-100 text-amber-800', Low: 'bg-slate-200 text-slate-700' };
const box = 'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm';

export default function AIReview({ text, job }) {
  const [state, setState] = useState({});
  useEffect(() => setState({}), [text, job]);
  const run = () => {
    setState({ loading: true });
    api('/resume-review', { text, job }).then((r) => setState({ r }), (e) => setState({ error: e.message }));
  };
  const { r, error, loading } = state;
  return (
    <div className="space-y-4">
      <div className={box}>
        <h2 className="text-xl font-bold">AI deep review</h2>
        <p className="my-2 text-sm text-slate-600">Line-by-line feedback with rewrites. This sends your resume text to Google’s Gemini API, which may use free-tier data to improve its products. Remove your phone number, email and address first.</p>
        {session() ? <button onClick={run} disabled={loading || text.trim().length < 100}
          className="rounded-xl bg-blue-700 px-5 py-2 font-bold text-white disabled:opacity-40">{loading ? 'Reviewing…' : 'Review with AI'}</button>
          : <Link to="/login" className="underline">Log in to use the AI review</Link>}
        {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
      </div>
      {r && <>
        <div className={box}>
          <p className="text-4xl font-bold">{r.score}<span className="text-base font-normal text-slate-500"> / 100 AI estimate</span></p>
          <p className="mt-2">{r.verdict}</p>
          <h3 className="mt-4 font-bold">What works</h3>
          <ul className="list-disc pl-5">{r.strengths?.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        {r.issues?.map((i, n) => (
          <div key={n} className={box}>
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tones[i.priority] ?? tones.Low}`}>{i.priority}</span> <b>{i.section}</b>
            {i.quote && <blockquote className="mt-3 rounded-lg bg-red-50 p-3 text-sm">{i.quote}</blockquote>}
            <p className="mt-2">{i.problem}</p>
            {i.rewrite && <p className="mt-2 whitespace-pre-line rounded-lg bg-emerald-50 p-3 text-sm"><b>Try: </b>{i.rewrite}</p>}
          </div>
        ))}
        <div className={box}>
          <h3 className="font-bold">Missing keywords</h3>
          <p>{r.missingKeywords?.join(', ') || 'None noted'}</p>
          <h3 className="mt-4 font-bold">Next steps</h3>
          <ol className="list-decimal pl-5">{r.nextSteps?.map((s) => <li key={s}>{s}</li>)}</ol>
        </div>
      </>}
    </div>
  );
}
