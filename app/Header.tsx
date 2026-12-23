'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function Header() {
  const [name, setName] = useState<string | null>(); // undefined = loading
  useEffect(() => { api<{ name: string }>('/auth/me').then((u) => setName(u.name)).catch(() => setName(null)); }, []);
  return (
    <header className="sticky top-0 z-10 border-b border-black/5 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold">
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-700 text-lime-200">⚽</span>
          <span className="hidden sm:inline">Turf Booking</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold">
          <Link href="/#turfs">Turfs</Link>
          {name ? (
            <Link href="/dashboard" className="flex items-center gap-2 rounded-full bg-emerald-50 py-1 pr-4 pl-1">
              <span className="grid size-8 place-items-center rounded-full bg-emerald-700 text-white">{name[0].toUpperCase()}</span>
              <span className="max-w-32 truncate">{name}</span>
            </Link>
          ) : name === null && <Link href="/login" className="rounded-full bg-emerald-700 px-5 py-2 text-white">Log in</Link>}
        </nav>
      </div>
    </header>
  );
}
