
import Link from "next/link";

export default function CityPage({ params }: { params: { city: string } }) {
  const city = decodeURIComponent(params.city || "").replace(/\b\w/g, (l) => l.toUpperCase());
  return (
    <main className="min-h-screen bg-ink text-white">
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-4xl font-extrabold tracking-tight">{city} Property Management</h1>
        <p className="mt-3 text-white/80 max-w-2xl">
          Professional leasing, responsive maintenance, and transparent reporting in {city}.
          Get a free rent analysis to see your expected monthly income.
        </p>
        <div className="mt-6 flex gap-3">
          <a href="/#lead" className="inline-flex items-center rounded-2xl bg-blue px-5 py-3 font-medium">Get rent analysis</a>
          <Link href="/" className="inline-flex items-center rounded-2xl border border-white/15 px-5 py-3">Back home</Link>
        </div>
        <div className="mt-12 grid sm:grid-cols-2 gap-4">
          {["Downtown","Uptown","Eastside","West End"].map(n => (
            <div key={n} className="rounded-2xl bg-white/5 border border-white/10 p-5">{n}</div>
          ))}
        </div>
      </section>
    </main>
  );
}
