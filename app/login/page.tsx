'use client';
import { useState } from 'react';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { api } from '@/lib/api';

export default function Login() {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const googleId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  async function send(path: string, body: object) {
    setError(''); setBusy(true);
    try {
      await api(path, 'POST', body);
      const next = new URLSearchParams(location.search).get('next');
      // shudhu nijer site-er path, open redirect thekate
      location.href = next && /^\/(dashboard|turfs\/\d+)$/.test(next) ? next : '/dashboard';
    } catch (e) { setError((e as Error).message); setBusy(false); }
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    send(isNew ? '/auth/register' : '/auth/login', Object.fromEntries(new FormData(e.currentTarget)));
  }

  return (
    <>
      <div className="card mx-auto my-6 max-w-md !p-7">
      <h1>{isNew ? 'Create your account' : 'Welcome back'}</h1>
      <div className="mb-5 rounded-2xl bg-emerald-50 p-4">
        <p className="!mt-0 text-sm font-bold">Try a demo account (one click)</p>
        <div className="grid grid-cols-3 gap-2">
          {['player', 'owner', 'admin'].map((r) => (
            <button key={r} type="button" disabled={busy} className="!px-2 capitalize"
              onClick={() => send('/auth/login', { email: `${r}@demo.com`, password: 'demo1234' })}>{r}</button>
          ))}
        </div>
      </div>
      <form onSubmit={submit}>
        {isNew && <input name="name" placeholder="Name" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength={6} required />
        {isNew && <select name="role"><option value="player">Player</option><option value="owner">Turf owner</option></select>}
        <button disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Register' : 'Log in'}</button>
      </form>
      {error && <p className="error">{error}</p>}
      {googleId && (
        <GoogleOAuthProvider clientId={googleId}>
          <p><GoogleLogin onSuccess={(r) => send('/auth/google', { credential: r.credential })}
            onError={() => setError('Google login failed')} /></p>
        </GoogleOAuthProvider>
      )}
      <p><button type="button" onClick={() => setIsNew(!isNew)}>{isNew ? 'I have an account' : 'I am new here'}</button></p>
      </div>
    </>
  );
}
