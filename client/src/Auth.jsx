import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api.js';

export default function Auth({ onSession }) {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const go = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      onSession(await api(`/auth/${isNew ? 'register' : 'login'}`, Object.fromEntries(new FormData(e.target))));
      go('/');
    } catch (err) { setError(err.message); setBusy(false); }
  };
  const action = isNew ? 'Create account' : 'Log in';
  return (
    <form onSubmit={submit} className="card mx-auto mt-6 grid max-w-md gap-4 p-8">
      <h1 className="text-2xl font-bold">{action}</h1>
      {isNew && <input className="field" name="name" placeholder="Name" aria-label="Name" required />}
      <input className="field" name="email" type="email" placeholder="Email" aria-label="Email" required />
      <input className="field" name="password" type="password" placeholder="Password" aria-label="Password" minLength={isNew ? 8 : undefined} required />
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button disabled={busy} className="btn">{action}</button>
      <button type="button" className="underline" onClick={() => { setNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  );
}
