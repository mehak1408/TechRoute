import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';
import Companies from './Companies.jsx';
import Company from './Company.jsx';
import Auth from './Auth.jsx';
import { Dashboard } from './Study.jsx';
import Fundamentals from './Notes.jsx';
import Admin from './Admin.jsx';
import TestYourself from './TestYourself.jsx';
import Resume from './Resume.jsx';
import Prep from './Prep.jsx';
import './index.css';
import ThemeToggle from './ThemeToggle.jsx';
const link = ({ isActive }) => `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-blue-50 text-route' : 'text-slate-600 hover:text-ink'}`;

function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('session'))?.user; } catch { return null; }
  });
  const save = (s) => {
    s ? localStorage.setItem('session', JSON.stringify(s)) : localStorage.removeItem('session');
    setUser(s?.user);
  };
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
            <Link to="/" className="mr-auto flex items-center gap-2 text-xl font-bold">
              <span className="grid size-8 place-items-center rounded-lg bg-route text-sm text-white">TR</span>TechRoute
            </Link>
            <NavLink to="/" end className={link}>Companies</NavLink>
            <NavLink to="/fundamentals" className={link}>CS Fundamentals</NavLink>
            <NavLink to="/prep" className={link}>Interview Prep</NavLink>
            {user && <NavLink to="/dashboard" className={link}>Progress</NavLink>}
            <NavLink to="/resume" className={link}>Resume Analyzer</NavLink>
            {user && <TestYourself />}
            {user?.role === 'admin' && <NavLink to="/admin" className={link}>Admin</NavLink>}
            <ThemeToggle />
            {user ? <button onClick={() => save(null)} className="chip">Log out</button> : <Link to="/login" className="btn text-sm">Log in</Link>}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          <Routes>
            <Route path="/" element={<Companies />} />
            <Route path="/companies/:slug" element={<Company />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/prep" element={<Prep />} />
            <Route path="/fundamentals" element={<Fundamentals />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/login" element={<Auth onSession={save} />} />
            <Route path="*" element={<p>Page not found. <Link to="/" className="underline">Search companies</Link></p>} />
          </Routes>
        </main>
        <footer className="border-t border-slate-200 py-5 text-center text-sm text-slate-500">TechRoute. Company-wise placement preparation.</footer>
      </div>
    </BrowserRouter>
  );
}
createRoot(document.getElementById('root')).render(<App />);