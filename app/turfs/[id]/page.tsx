'use client';
import { use, useEffect, useState } from 'react';
import { api } from '@/lib/api';

type Turf = { name: string; area: string; price: number; details: string; taken: number[] };

export default function Details({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [date, setDate] = useState('');
  const [turf, setTurf] = useState<Turf>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api<Turf>(`/turfs/${id}?date=${date}`).then(setTurf).catch((e) => setError(e.message)); }, [id, date]);

  async function book(hour: number) {
    setError(''); setBusy(true);
    try {
      const me = await api<{ role: string }>('/auth/me').catch(() => null);
      if (!me) { location.href = `/login?next=/turfs/${id}`; return; }
      const b = await api<{ id: number }>('/bookings', 'POST', { turfId: Number(id), date, hour });
      const { url } = await api<{ url: string }>(`/payment/init/${b.id}`, 'POST');
      location.href = url;
    } catch (e) { setError((e as Error).message); setBusy(false); }
  }

  if (!turf) return <p className={error ? 'error' : ''}>{error || 'Loading…'}</p>;
  return (
    <>
      <div className="pitch h-48 rounded-[2rem] sm:h-64" />
      <div className="card relative mx-3 -mt-12 mb-5">
        <span className="badge">{turf.area}</span>
        <h1 className="mt-3 break-words">{turf.name}</h1>
        <p className="text-black/60">{turf.details}</p>
        <p className="!mb-0 text-2xl font-extrabold">৳{turf.price}<small className="text-sm font-normal">/hour</small></p>
      </div>
      <h2 className="mb-2 text-lg font-bold">Choose date and time</h2>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      {error && <p className="error">{error}</p>}
      {!date ? <p>Pick a date to see slots.</p> : (
        <div className="my-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {Array.from({ length: 17 }, (_, i) => i + 6).map((h) => (
            <button key={h} disabled={busy || turf.taken.includes(h)} onClick={() => book(h)}>{h}:00</button>
          ))}
        </div>
      )}
    </>
  );
}
