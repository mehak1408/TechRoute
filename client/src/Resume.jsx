import { useState } from 'react';
import AIReview from './AIReview.jsx';
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

async function readFile(file) {
  const data = await file.arrayBuffer();
  if (/\.docx$/i.test(file.name)) return (await (await import('mammoth')).default.extractRawText({ arrayBuffer: data })).value;
  if (!/\.pdf$/i.test(file.name)) throw new Error('Upload a PDF or DOCX file.');
  const pdf = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdf.GlobalWorkerOptions.workerSrc = worker;
  const doc = await pdf.getDocument({ data }).promise;
  let text = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const { items } = await (await doc.getPage(i)).getTextContent();
    text += items.map((x) => x.str + (x.hasEOL ? '\n' : ' ')).join('') + '\n';
  }
  return text;
}

const SKILLS = ['java', 'python', 'c++', 'c#', 'javascript', 'typescript', 'golang', 'sql', 'html', 'css', 'react', 'node.js', 'express', 'spring', 'django', 'mongodb', 'mysql', 'postgresql', 'redis', 'kafka', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'git', 'linux', 'rest', 'graphql', 'microservices', 'data structures', 'algorithms', 'system design', 'oop', 'dbms', 'operating systems', 'computer networks', 'machine learning', 'ci/cd'];
const VERBS = /\b(built|developed|designed|implemented|created|led|improved|reduced|increased|optimi[sz]ed|automated|deployed|integrated|launched|migrated|solved|achieved)\b/gi;
const has = (text, word) => new RegExp(`(^|[^a-z0-9])${word.replace(/[.+/]/g, '\\$&')}($|[^a-z0-9+#])`, 'i').test(text);

function analyze(text, job) {
  const words = text.split(/\s+/).filter(Boolean).length;
  const skills = SKILLS.filter((s) => has(text, s));
  const verbs = (text.match(VERBS) || []).length;
  const metrics = (text.match(/\d+(\.\d+)?\s?(%|x\b|\+|k\b|ms\b|users|students|requests)/gi) || []).length;
  const fixes = [];
  const parts = [];
  const part = (name, max, checks) => {
    let score = 0;
    for (const [ok, points, fix] of checks) ok ? (score += points) : fixes.push({ points, fix, name });
    parts.push({ name, score, max });
  };
  part('Contact details', 15, [
    [/[\w.+-]+@[\w-]+\.\w+/.test(text), 6, 'Add a professional email address as plain text.'],
    [/(\+?\d[\s-]?){10,}/.test(text), 4, 'Add a phone number.'],
    [/linkedin/i.test(text), 3, 'Add your LinkedIn URL, written out.'],
    [/github|leetcode|portfolio/i.test(text), 2, 'Add a GitHub, LeetCode or portfolio link.']]);
  part('Sections', 20, [
    [/\beducation\b/i.test(text), 5, 'Add a section headed "Education".'],
    [/\b(technical )?skills\b/i.test(text), 5, 'Add a section headed "Skills".'],
    [/\bprojects?\b/i.test(text), 5, 'Add a "Projects" section with 2 to 3 strong projects.'],
    [/\b(experience|internships?)\b/i.test(text), 5, 'Add an "Experience" section: internships, freelance or open source.']]);
  part('Impact', 30, [
    [verbs >= 3, 8, 'Start bullets with action verbs such as Built, Designed or Optimised.'],
    [verbs >= 8, 6, `Use more action verbs (found ${verbs}, aim for 8 or more).`],
    [metrics >= 2, 9, 'Quantify results, for example "cut load time by 40%". Use only real numbers.'],
    [metrics >= 5, 7, `Add more measurable results (found ${metrics}, aim for 5).`]]);
  part('Skills', 20, [
    [skills.length >= 5, 10, 'List the languages, frameworks and tools you actually know.'],
    [skills.length >= 10, 5, 'Name more relevant technologies that you can defend in an interview.'],
    [skills.some((s) => ['data structures', 'algorithms', 'oop', 'dbms', 'operating systems', 'computer networks'].includes(s)), 5, 'Mention core CS subjects such as Data Structures, OOP or DBMS.']]);
  part('Length and readability', 15, [
    [words >= 250, 6, `The resume is thin (${words} words). Add detail to projects and experience.`],
    [words <= 800, 6, `The resume is long (${words} words). Trim it to one page.`],
    [!/\b(I|my)\b/.test(text), 3, 'Remove "I" and "my"; write in resume style.']]);
  const wanted = SKILLS.filter((s) => has(job, s));
  const missing = wanted.filter((s) => !skills.includes(s));
  const base = parts.reduce((n, p) => n + p.score, 0);
  const match = wanted.length ? Math.round((100 * (wanted.length - missing.length)) / wanted.length) : null;
  return { score: match === null ? base : Math.round(base * 0.7 + match * 0.3), parts, skills, missing, match, fixes: fixes.sort((a, b) => b.points - a.points) };
}

const box = 'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm';
const tone = (p) => (p >= 75 ? '#16805b' : p >= 50 ? '#d97706' : '#dc2626');

export default function Resume() {
  const [text, setText] = useState('');
  const [job, setJob] = useState('');
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('');

  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setStatus('Reading your resume…');
    setResult(null);
    try {
      const out = await readFile(file);
      setText(out);
      setStatus(out.trim().length < 100 ? 'Very little text found. A scanned or image resume cannot be read by many ATS either.' : `Loaded ${file.name}`);
    } catch (err) { setText(''); setStatus(err.message); }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-[#172033] px-6 py-10 text-white sm:px-10">
        <h1 className="text-3xl font-bold">Resume Analyzer</h1>
        <p className="mt-2 text-slate-300">Get an estimated ATS score and a list of what to fix first. The quick check runs in your browser; the AI review is optional.</p>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <div className={box}>
          <h2 className="font-bold">1. Your resume</h2>
          <input type="file" accept=".pdf,.docx" onChange={upload} aria-label="Upload resume"
            className="my-3 w-full rounded-xl border-2 border-dashed border-slate-300 p-4 text-sm" />
          <textarea aria-label="Resume text" rows="6" value={text} onChange={(e) => { setText(e.target.value); setResult(null); }}
            placeholder="Or paste your resume text here" className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
          <p role="status" className="mt-1 text-sm text-slate-600">{status}</p>
        </div>
        <div className={box}>
          <h2 className="font-bold">2. Job description <span className="font-normal text-slate-500">(optional)</span></h2>
          <textarea aria-label="Job description" rows="10" value={job} onChange={(e) => { setJob(e.target.value); setResult(null); }}
            placeholder="Paste the job description to check matching skills" className="mt-3 w-full rounded-xl border border-slate-300 p-3 text-sm" />
        </div>
      </div>
      <button onClick={() => setResult(analyze(text, job))} disabled={text.trim().length < 100}
        className="w-full rounded-xl bg-blue-700 py-3 font-bold text-white disabled:opacity-40">Quick check</button>

      <AIReview text={text} job={job} />

      {result && <>
        <div className="grid gap-4 md:grid-cols-[18rem_1fr]">
          <div className={`${box} grid place-items-center text-center`}>
            <div className="grid size-44 place-items-center rounded-full" style={{ background: `conic-gradient(${tone(result.score)} ${result.score}%, #e2e8f0 0)` }}>
              <div className="grid size-36 place-content-center rounded-full bg-white">
                <b className="text-5xl">{result.score}</b><span className="text-sm text-slate-500">out of 100</span>
              </div>
            </div>
            <p className="mt-3 font-bold" style={{ color: tone(result.score) }}>{result.score >= 75 ? 'Strong' : result.score >= 50 ? 'Needs work' : 'Needs major changes'}</p>
          </div>
          <div className={`${box} space-y-4`}>
            {result.parts.map((p) => (
              <div key={p.name}>
                <div className="flex justify-between text-sm"><span>{p.name}</span><b>{p.score}/{p.max}</b></div>
                <div className="mt-1 h-2 rounded-full bg-slate-200">
                  <div className="h-2 rounded-full" style={{ width: `${(100 * p.score) / p.max}%`, background: tone((100 * p.score) / p.max) }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className={box}>
          <h2 className="text-xl font-bold">Recommended changes</h2>
          {!result.fixes.length && <p className="mt-2">All basic checks passed. Now tailor it to each role.</p>}
          <ol className="mt-3 space-y-2">
            {result.fixes.map((f) => (
              <li key={f.fix} className="flex gap-3 rounded-xl bg-slate-50 p-3">
                <span className={`h-fit shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${f.points >= 6 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{f.points >= 6 ? 'High' : 'Medium'}</span>
                <span>{f.fix}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className={box}>
          <h2 className="font-bold">Skills found</h2>
          <p className="mt-2 text-slate-700">{result.skills.join(', ') || 'None recognised'}</p>
          {result.match !== null && <>
            <h2 className="mt-4 font-bold">Job match: {result.match}%</h2>
            <p className="mt-1 text-slate-700">{result.missing.length ? `Missing: ${result.missing.join(', ')}. Add these only if you really know them.` : 'No listed skills are missing.'}</p>
          </>}
          {job && result.match === null && <p className="mt-3 text-sm">No recognised technical skills in that job description.</p>}
        </div>
      </>}
    </div>
  );
}
