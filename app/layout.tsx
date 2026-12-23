import Link from 'next/link';
import './globals.css';
import Header from './Header';

export const metadata = { title: 'Turf Booking' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap" /></head>
      <body>
        <Header />
        <main>{children}</main>
        <footer className="mt-12 bg-[#0c2a1c] text-white/70">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-3">
            <div>
              <p className="!mt-0 text-xl font-extrabold text-white">⚽ Turf Booking</p>
              <p className="text-sm">Find a turf, pick an hour and pay online.</p>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <b className="text-white">Explore</b>
              <Link href="/#turfs">Browse turfs</Link>
              <Link href="/dashboard">My dashboard</Link>
              <Link href="/login">Log in</Link>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <b className="text-white">How it works</b>
              <span>1. Choose a turf</span><span>2. Pick a date and time</span><span>3. Pay and wait for approval</span>
            </div>
          </div>
          <p className="!my-0 border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} Turf Booking</p>
        </footer>
      </body>
    </html>
  );
}
