"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Booking = {
  id: number;
  date: string;
  hour: number;
  amount: number;
  status: string;
  paymentStatus: string;
  turf: { name: string };
  user: { name: string };
};
type Stats = { total: number; rows: { status: string; count: number }[] };
type Turf = {
  id: number;
  name: string;
  area: string;
  price: number;
  details: string;
};

function useData<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const load = () =>
    api<T>(path)
      .then(setData)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  const run = (p: string, method: string, body?: object) => {
    setError("");
    return api<{ url?: string }>(p, method, body)
      .then((r) => {
        if (r.url) location.href = r.url;
        else load();
        return true;
      })
      .catch((e) => {
        setError(e.message);
        return false;
      });
  };
  return { data, error, run, load };
}

export function Bookings({ role }: { role: string }) {
  const { data, error, run } = useData<Booking[]>("/bookings");
  const summary = useData<Stats>("/bookings/stats");
  const stats = summary.data;
  useEffect(() => {
    summary.load();
  }, [data]);
  const [edit, setEdit] = useState(0);
  const max = Math.max(1, ...(stats?.rows.map((r) => r.count) ?? []));
  const status = (id: number, s: string) =>
    run(`/bookings/${id}/status`, "PATCH", { status: s });
  return (
    <>
      {stats && (
        <div className="mb-5 grid gap-4 md:grid-cols-3">
          <div className="card">
            <p className="!mt-0 text-black/60">
              {role === "player" ? "Total spent" : "Total paid"}
            </p>
            <p className="!mb-0 text-4xl font-extrabold text-emerald-700">
              ৳{stats.total}
            </p>
          </div>
          <div className="card md:col-span-2">
            {!stats.rows.length && (
              <p className="text-black/60">
                Stats will appear after the first booking.
              </p>
            )}
            {stats.rows.map((r) => (
              <div key={r.status} className="mb-2 text-xs font-bold">
                {r.status}: {r.count}
                <div
                  className="mt-1 h-2 rounded-full bg-emerald-600"
                  style={{ width: `${(r.count / max) * 100}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      {!data ? (
        <p>Loading…</p>
      ) : !data.length ? (
        <p>No bookings yet.</p>
      ) : (
        data.map((b) => (
          <div className="row" key={b.id}>
            <span>
              <b>{b.turf.name}</b>
              <br />
              <small className="text-black/60">
                {b.date} at {b.hour}:00 · ৳{b.amount} · {b.user.name}
              </small>
            </span>
            <em className="badge not-italic">
              {b.status} / {b.paymentStatus}
            </em>
            {role === "player" && b.status === "PENDING" && (
              <>
                <button onClick={() => run(`/payment/init/${b.id}`, "POST")}>
                  Pay
                </button>
                <button onClick={() => setEdit(b.id)}>Change time</button>
              </>
            )}
            {role === "player" &&
              ["PENDING", "CANCELLED"].includes(b.status) &&
              b.paymentStatus === "UNPAID" && (
                <button onClick={() => run(`/bookings/${b.id}`, "DELETE")}>
                  Delete
                </button>
              )}
            {role === "owner" && b.status === "PAID" && (
              <button onClick={() => status(b.id, "APPROVED")}>Approve</button>
            )}
            {role === "owner" && b.status === "APPROVED" && (
              <button onClick={() => status(b.id, "COMPLETED")}>
                Complete
              </button>
            )}
            {role === "owner" && ["PAID", "APPROVED"].includes(b.status) && (
              <button onClick={() => status(b.id, "CANCELLED")}>Decline</button>
            )}
            {edit === b.id && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  if (
                    await run(`/bookings/${b.id}`, "PUT", {
                      date: f.get("date"),
                      hour: Number(f.get("hour")),
                    })
                  )
                    setEdit(0);
                }}
              >
                <input name="date" type="date" required />
                <input name="hour" type="number" min={6} max={22} required />
                <button>Save</button>
              </form>
            )}
          </div>
        ))
      )}
    </>
  );
}

export function Turfs() {
  const { data, error, run } = useData<Turf[]>("/turfs/mine");
  const [edit, setEdit] = useState<Turf>();
  return (
    <>
      <h1>{edit ? "Edit turf" : "Add turf"}</h1>
      <form
        className="card mb-5 sm:grid-cols-2"
        key={edit?.id ?? "new"}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const ok = await run(
            edit ? `/turfs/${edit.id}` : "/turfs",
            edit ? "PUT" : "POST",
            Object.fromEntries(new FormData(form)),
          );
          if (ok) {
            form.reset();
            setEdit(undefined);
          }
        }}
      >
        <input
          name="name"
          placeholder="Name"
          minLength={3}
          required
          defaultValue={edit?.name}
        />
        <input
          name="area"
          placeholder="Area"
          minLength={2}
          required
          defaultValue={edit?.area}
        />
        <input
          name="price"
          type="number"
          placeholder="Price per hour"
          min={100}
          max={100000}
          required
          defaultValue={edit?.price}
        />
        <input
          name="details"
          placeholder="Details"
          minLength={5}
          required
          defaultValue={edit?.details}
        />
        <button>Save turf</button>
      </form>
      {error && <p className="error">{error}</p>}
      {!data ? (
        <p>Loading…</p>
      ) : !data.length ? (
        <p>Add your first turf above.</p>
      ) : (
        data.map((t) => (
          <div className="row" key={t.id}>
            <span>
              {t.name}, {t.area}: ৳{t.price}
            </span>
            <button onClick={() => setEdit(t)}>Edit</button>
            <button onClick={() => run(`/turfs/${t.id}`, "DELETE")}>
              Delete
            </button>
          </div>
        ))
      )}
    </>
  );
}
