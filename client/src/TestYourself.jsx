import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { api, session } from './api.js';
import './test.css';

const MINUTES = 45;

export default function TestYourself({ company }) {
  const [open, setOpen] = useState(false);
  const [test, setTest] = useState(null);
  const [error, setError] = useState('');
  const [end, setEnd] = useState(0);
  const [left, setLeft] = useState(0);
  const [picked, setPicked] = useState({});
  const [solved, setSolved] = useState({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  // Shows the instructions. The timer does not run until "Start test" is clicked.
  const showIntro = () => {
    setOpen(true); setTest(null); setError(''); setPicked({}); setSolved({}); setDone(false);
  };

  const start = async () => {
    setLoading(true); setError('');
    try {
      const data = await api(company ? `/test?company=${encodeURIComponent(company)}` : '/test');
      setTest(data);
      setEnd(Date.now() + MINUTES * 60000);
      setLeft(MINUTES * 60);
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  const submit = async () => {
    setDone(true);
    const seconds = Math.min(MINUTES * 60, Math.round((Date.now() - (end - MINUTES * 60000)) / 1000));
    try {
      // Only "solved" is saved per question, so a test never downgrades earlier progress.
      await Promise.all(test.dsa.filter((q) => solved[q._id])
        .map((q) => api(`/progress/${q._id}`, { status: 'solved' }, 'PUT')));
      await api('/tests', {
        cs: test.cs.map((q) => ({ id: q._id, answer: picked[q._id] })),
        dsa: test.dsa.map((q) => ({ id: q._id, solved: !!solved[q._id] })),
        seconds,
      });
      // Tells the Progress page to reload if it is already open.
      window.dispatchEvent(new Event('test-saved'));
    } catch { setError('Could not save this test to Progress.'); }
  };

  // Counts down to a fixed end time, so it stays right while you are on LeetCode.
  useEffect(() => {
    if (!test || done) return;
    const id = setInterval(() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))), 500);
    return () => clearInterval(id);
  }, [test, done, end]);

  useEffect(() => {
    if (test && !done && end && Date.now() >= end) submit();
  }, [left]);

  const close = () => {
    if (!test || done || window.confirm('Quit this test? Your answers will be lost.')) { setOpen(false); setTest(null); }
  };

  if (!session()) return null;
  const score = test ? test.cs.filter((q) => picked[q._id] === q.answer).length : 0;
  const solvedCount = test ? test.dsa.filter((q) => solved[q._id]).length : 0;

  return (
    <>
      <button type="button" className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-ink" onClick={showIntro}>Test yourself</button>

      {/* Rendered on the page body so the navbar's styles cannot trap the popup. */}
      {open && createPortal(
        <div className="ty-overlay" role="dialog" aria-modal="true" aria-label="Test yourself">
          <div className="ty-card">
            <div className="ty-head">
              <h2>{done ? 'Your result' : 'Test yourself'}</h2>
              {test && !done && <span className="ty-clock">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}
              <button type="button" className="ty-link" onClick={close}>Close</button>
            </div>

            {error && <p role="alert">{error}</p>}
            {!test && (
              <>
                <p>Read these before you start.</p>
                <ul className="ty-rules">
                  <li><strong>7 questions:</strong> 2 DSA problems and 5 CS fundamentals (multiple choice).</li>
                  <li><strong>Time:</strong> {MINUTES} minutes. It submits automatically when time runs out.</li>
                  <li><strong>DSA:</strong> open each problem on LeetCode, solve it there, then tick "I solved it".</li>
                  <li><strong>Marks:</strong> CS answers are checked for you, with no negative marking. DSA relies on your tick.</li>
                  <li><strong>Progress:</strong> your score is saved under Tests, and problems you tick are marked solved.</li>
                  <li>Closing or refreshing the page during the test loses your answers.</li>
                </ul>
                <button type="button" className="ty-primary" disabled={loading} onClick={start}>
                  {loading ? 'Picking your questions…' : 'Start test'}
                </button>
              </>
            )}

            {test && (
              <>
                {done && <p className="ty-score">CS: {score}/{test.cs.length} · DSA: {solvedCount}/{test.dsa.length}</p>}

                <h3>DSA</h3>
                {!test.dsa.length && <p>No coding problems found.</p>}
                {test.dsa.map((q) => (
                  <div key={q._id} className="ty-option">
                    <a className="ty-link" href={q.url} target="_blank" rel="noreferrer">{q.title}</a> ({q.difficulty})
                    <label style={{ display: 'block', marginTop: 8 }}>
                      <input type="checkbox" disabled={done} checked={!!solved[q._id]}
                        onChange={(e) => setSolved({ ...solved, [q._id]: e.target.checked })} /> I solved it
                    </label>
                  </div>
                ))}

                <h3>CS fundamentals</h3>
                {!test.cs.length && <p>No CS questions found.</p>}
                {test.cs.map((q, i) => (
                  <fieldset key={q._id} disabled={done}
                    className={done ? `ty-review ${picked[q._id] === q.answer ? 'ty-right' : 'ty-wrong'}` : 'ty-question'}>
                    <p><strong>{i + 1}. {q.title}</strong> <small>{q.subject}</small></p>
                    {q.options.map((o) => (
                      <label key={o} className={`ty-option ${picked[q._id] === o ? 'ty-selected' : ''}`}>
                        <input type="radio" name={q._id} checked={picked[q._id] === o}
                          onChange={() => setPicked({ ...picked, [q._id]: o })} /> {o}
                      </label>
                    ))}
                    {done && picked[q._id] !== q.answer && <p>Correct answer: {q.answer}</p>}
                  </fieldset>
                ))}

                <button type="button" className="ty-primary" onClick={done ? showIntro : submit}>
                  {done ? 'Take another test' : 'Submit test'}
                </button>
              </>
            )}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}