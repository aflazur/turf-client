'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Bookings, Turfs } from './parts';

type User = { id: number; name: string; email: string; role: 'player' | 'owner' | 'admin'; blocked: boolean };

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    api<User>('/auth/me').then(setUser).catch(() => {
      location.href = '/login?next=' + encodeURIComponent(location.pathname);
    });
  }, []);

  if (!user) return <p>Loading…</p>;
  const logout = () => api('/auth/logout', 'POST').then(() => (location.href = '/login'));

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#0c2a1c] p-6 text-white">
        <div><span className="badge capitalize">{user.role}</span><h1 className="!mt-3 !mb-0 break-words">Hello, {user.name}</h1></div>
        <button onClick={logout}>Log out</button>
      </div>
      <Panel role={user.role} />
    </>
  );
}

function Panel({ role }: { role: User['role'] }) {
  const menu = { player: ['Bookings'], owner: ['Bookings', 'My turfs'], admin: ['Payments', 'Users'] }[role];
  const [tab, setTab] = useState(menu[0]);
  return (
    <>
      <nav className="flex flex-wrap items-center gap-2 border-b border-black/10 pb-4 mb-5">
        {menu.map((m) => <button key={m} onClick={() => setTab(m)} disabled={m === tab}>{m}</button>)}
        <Link href="/" className="ml-auto font-semibold text-emerald-700">Browse turfs →</Link>
      </nav>
      {tab === 'Users' ? <Admin /> : tab === 'My turfs' ? <Turfs /> : <Bookings role={role} />}
    </>
  );
}

function Admin() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState('');
  const load = () => api<User[]>('/admin/users').then(setUsers).catch((e: Error) => setError(e.message));
  useEffect(() => { load(); }, []);
  const change = (id: number, body: object) => api('/admin/users/' + id, 'PATCH', body).then(load).catch((e: Error) => setError(e.message));

  if (error) return <p className="error">{error}</p>;
  if (!users) return <p>Loading users…</p>;
  return (
    <>
      <h1>Users: {users.length}</h1>
      {users.map((u) => (
        <div className="row" key={u.id}>
          <span>{u.name} · {u.email}</span>
          <select value={u.role} onChange={(e) => change(u.id, { role: e.target.value })}>
            <option>player</option><option>owner</option><option>admin</option>
          </select>
          <button onClick={() => change(u.id, { blocked: !u.blocked })}>{u.blocked ? 'Unblock' : 'Block'}</button>
        </div>
      ))}
    </>
  );
}
