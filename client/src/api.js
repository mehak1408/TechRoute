
import { useEffect, useState } from 'react';

export const session = () => {
  try { return JSON.parse(localStorage.getItem('session')); } catch { return null; }
};

const API_URL = import.meta.env.VITE_API_URL || '';

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const token = session()?.token;
  const res = await fetch(`${API_URL}/api${path}`, {
    method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
  });
  if (res.status === 401 && token) { localStorage.removeItem('session'); location.assign('/login'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not reach the server. Try again.');
  return data;
}

export function useApi(path) {
  const [state, set] = useState({ loading: true });
  useEffect(() => {
    let live = true;
    set({ loading: true });
    api(path).then((data) => live && set({ data }), (e) => live && set({ error: e.message }));
    return () => { live = false; };
  }, [path]);
  return state;
}
