'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

type List = { items: { id: number; name: string; area: string; price: number }[]; pages: number };

export default function Home() {
  const [q, setQ] = useState({ search: '', area: '', sort: 'new', page: 1 });
  const [data, setData] = useState<List>();
  const [error, setError] = useState('');
  useEffect(() => {
    let old = false;
    setError('');
    api<List>('/turfs?' + new URLSearchParams({ ...q, page: String(q.page) }))
      .then((d) => { if (!old) setData(d); }).catch((e) => setError(e.message));
    return () => { old = true; };
  }, [q]);
  const set = (key: string, value: string) => setQ({ ...q, [key]: value, page: 1 });

  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-[#0c2a1c] px-5 pt-12 pb-5 text-white sm:px-10 sm:pt-20">
        <div className="pitch absolute -top-24 -right-32 h-96 w-[36rem] -rotate-12 rounded-3xl opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c2a1c] via-[#0c2a1c]/85 to-transparent" />
        <div className="relative">
        <span className="badge">Hourly turf booking</span>
        <h1 className="mt-5 max-w-xl !text-4xl leading-tight sm:!text-6xl">Your next match starts <span className="text-lime-300">here.</span></h1>
        <p className="max-w-md text-white/75">Find a field, pick a free slot and pay online.</p>
        <div className="mt-10 rounded-3xl bg-white p-4 text-[#152118] sm:p-5">
          <p className="!mt-0 font-semibold">Find your turf</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <input aria-label="Turf name" placeholder="Turf name" value={q.search} onChange={(e) => set('search', e.target.value)} />
            <input aria-label="Area" placeholder="Area" value={q.area} onChange={(e) => set('area', e.target.value)} />
            <select aria-label="Sort" value={q.sort} onChange={(e) => set('sort', e.target.value)}>
              <option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
            </select>
          </div>
        </div>
        </div>
      </section>

      <section id="turfs" className="pt-10">
        <h1>Available turfs</h1>
        {error ? <p className="error">{error}</p> : !data ? <p>Loading…</p> : !data.items.length ? <p>No turf found. Try another name or area.</p> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((t) => (
              <article className="card !p-3 transition hover:-translate-y-1 hover:shadow-xl" key={t.id}>
                <div className="pitch h-40 rounded-2xl" />
                <div className="p-2">
                  <p className="text-sm text-black/60">{t.area}</p>
                  <h2 className="text-xl font-semibold break-words">{t.name}</h2>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-bold">৳{t.price}<small className="font-normal">/hour</small></span>
                    <Link className="rounded-full bg-emerald-700 px-4 py-2 font-semibold text-white" href={`/turfs/${t.id}`}>View slots</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        {data && <p className="mt-8 flex items-center justify-center gap-3">
          <button disabled={q.page <= 1} onClick={() => setQ({ ...q, page: q.page - 1 })}>Previous</button>
          Page {q.page} of {data.pages}
          <button disabled={q.page >= data.pages} onClick={() => setQ({ ...q, page: q.page + 1 })}>Next</button>
        </p>}
      </section>
    </>
  );
}
