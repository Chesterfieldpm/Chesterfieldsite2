
'use client';

import React, { useMemo, useRef, useState, useEffect } from "react";
import { ArrowRight, BarChart3, CalendarClock, CheckCircle2, MapPin, Sparkles, Star, X } from "lucide-react";

const CALENDLY_URL: string = process.env.NEXT_PUBLIC_CALENDLY_URL || "https://calendly.com/your-link/15min";

function KpiTile({ number, label, prefix = "", suffix = "" }: { number: number; label: string; prefix?: string; suffix?: string }) {
  const [val, setVal] = useState(0);
  const shown = useRef(false);
  useEffect(() => {
    const prefersReduced = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) { setVal(number); return; }
    let raf: number;
    const target = number;
    const step = () => {
      setVal((v) => {
        const next = v + Math.max(0.5, target / 40);
        if (next >= target) { cancelAnimationFrame(raf); return target; }
        return next;
      });
      raf = requestAnimationFrame(step);
    };
    if (!shown.current) { shown.current = true; raf = requestAnimationFrame(step); }
    return () => cancelAnimationFrame(raf);
  }, [number]);
  return (
    <div className="rounded-3xl bg-white/5 border border-white/10 p-6">
      <div className="text-3xl font-extrabold tracking-tight font-mono tabular-nums">{prefix}{Number(val).toFixed(Number.isInteger(number)?0:1)}{suffix}</div>
      <div className="text-sm text-white/70 mt-1">{label}</div>
    </div>
  );
}

function SchedulerModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  const url = CALENDLY_URL + (CALENDLY_URL.includes("?") ? "&" : "?") + "hide_gdpr_banner=1";
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-2xl rounded-2xl bg-white text-ink p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="font-semibold">Book a 15‑min portfolio review</div>
          <button onClick={onClose} className="p-1 rounded hover:bg-neutral-100" aria-label="Close scheduler"><X className="size-5"/></button>
        </div>
        <div className="mt-4 rounded-xl overflow-hidden border">
          <iframe title="Calendly" src={url} className="w-full h-[520px]" /> 
        </div>
        <div className="mt-3 text-xs text-neutral-600">Set <code>NEXT_PUBLIC_CALENDLY_URL</code> in Vercel → Settings → Environment Variables.</div>
      </div>
    </div>
  );
}

function Logo() {
  const [err, setErr] = useState(false);
  if (!err) return <img src="/logo.svg" alt="Chesterfield Property Management logo" className="h-9 w-auto" onError={() => setErr(true)} />;
  return <div className="w-9 h-9 rounded-xl bg-white text-ink grid place-content-center font-semibold">CP</div>;
}

export default function HomePage() {
  const [rent, setRent] = useState<number | "">(1800);
  const [doors, setDoors] = useState<number | "">(3);
  const typicalPct = 0.85;
  const savings = (Number(rent) || 0) * typicalPct * (Number(doors) || 0);

  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState({ email: "", city: "Kitchener", units: "1", name: "", phone: "", address: "", notes: "" });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [openSched, setOpenSched] = useState(false);

  const jsonLd = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "Chesterfield Property Management",
    areaServed: ["Kitchener", "Waterloo", "Cambridge", "Guelph"],
    telephone: "+1-519-722-3378",
  }), []);

  async function submitLead() {
    setError(null);
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, source: "homepage" }) });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      setSuccess(true);
    } catch (e: any) { setError(e?.message || "Something went wrong. Please try again."); }
  }

  return (
    <main className="min-h-screen bg-ink text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="sticky top-0 z-50 bg-ink/75 backdrop-blur border-b border-white/10">
        <div className="mx-auto max-w-7xl h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <a href="#" className="flex items-center gap-3 group">
            <Logo />
            <div className="font-semibold tracking-tight group-hover:opacity-90 transition">Chesterfield Property Management</div>
          </a>
          <nav className="hidden md:flex items-center gap-7 text-sm text-white/80">
            <a href="#calc" className="hover:text-white">Calculator</a>
            <a href="#compare" className="hover:text-white">Compare</a>
            <a href="#cases" className="hover:text-white">Case Studies</a>
            <a href="#areas" className="hover:text-white">Areas</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <a href="tel:+15197223378" className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm hover:bg-white/5">(519) 722‑3378</a>
            <button onClick={() => setOpenSched(true)} className="inline-flex items-center gap-2 rounded-xl bg-white text-ink px-4 py-2 text-sm hover:opacity-90" data-analytics="cta_book_call">
              <CalendarClock className="size-4"/> Book review
            </button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_70%_-10%,rgba(47,115,255,0.3),transparent)]"/>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-2 gap-10 items-start">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80">
              <Sparkles className="size-4"/> Data‑driven property management • KWCG
            </span>
            <h1 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">Operational performance, on autopilot.</h1>
            <p className="mt-3 text-white/80 text-lg max-w-xl">Pricing intelligence, fast leasing, and tight maintenance SLAs—without a leasing fee. See the impact on NOI before we talk.</p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a href="#calc" className="inline-flex items-center gap-2 rounded-2xl bg-blue text-white px-5 py-3 text-base font-medium hover:opacity-90 transition" data-analytics="cta_calc">Estimate my savings <ArrowRight className="size-5"/></a>
              <button onClick={() => setOpenSched(true)} className="inline-flex items-center gap-2 rounded-2xl bg-white text-ink px-5 py-3 text-base font-medium hover:opacity-90 transition">Book portfolio review</button>
            </div>
            <div className="mt-4 text-xs text-white/70">Cancel anytime • No leasing fee • Pay when rent is collected</div>
            <div className="mt-5 flex items-center gap-4 text-white/80">
              <div className="flex items-center gap-1 text-sm"><Star className="size-4 fill-yellow-400 text-yellow-400"/><b>4.9</b><span className="opacity-80">· 217 Google reviews</span></div>
              <div className="text-xs opacity-70 hidden md:flex gap-2">
                <span className="px-2 py-1 rounded bg-white/5 border border-white/10">Apartments.com</span>
                <span className="px-2 py-1 rounded bg-white/5 border border-white/10">Zillow</span>
                <span className="px-2 py-1 rounded bg-white/5 border border-white/10">Payments</span>
                <span className="px-2 py-1 rounded bg-white/5 border border-white/10">Accounting</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white/5 border border-white/10 p-6">
            <div className="grid grid-cols-3 gap-3">
              <KpiTile number={12} suffix="d" label="Time‑to‑lease" />
              <KpiTile number={96} prefix=">" suffix="%" label="Occupancy" />
              <KpiTile number={3.2} suffix="h" label="Avg. response" />
            </div>
            <div className="mt-6 rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="text-sm text-white/70">Vacancy trend</div>
              <div className="mt-2 h-24 rounded bg-gradient-to-r from-blue/30 to-mint/30 grid place-content-center text-xs text-white/60">sparkline placeholder</div>
            </div>
          </div>
        </div>
      </section>

      <section id="calc" className="py-14 border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-6 items-start">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
            <div className="font-semibold flex items-center gap-2"><BarChart3 className="size-5"/> Savings calculator</div>
            <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
              <input value={rent} onChange={(e)=>setRent(Number(e.target.value)||"")} placeholder="Monthly rent" className="rounded-xl bg-[#0f1216] border border-white/10 px-3 py-2" />
              <input value={doors} onChange={(e)=>setDoors(Number(e.target.value)||"")} placeholder="# of units" className="rounded-xl bg-[#0f1216] border border-white/10 px-3 py-2" />
              <button className="col-span-2 rounded-xl bg-blue text-white px-4 py-2 font-medium" data-analytics="calc_submit">Calculate</button>
              <div className="col-span-2 rounded-xl bg-blue text-white p-3 text-center font-medium">Est. savings on leasing fees: ${Number.isFinite(savings) ? savings.toLocaleString() : 0}</div>
              <div className="col-span-2 text-xs text-white/60">Assumes typical leasing fee ≈ {Math.round(typicalPct*100)}% of one month’s rent per unit.</div>
            </div>
          </div>
          <div id="compare" className="rounded-2xl bg-white/5 border border-white/10 p-6">
            <div className="font-semibold mb-3">Us vs Typical PM vs Self‑manage</div>
            <div className="grid grid-cols-3 text-sm">
              <div className="opacity-70">Feature</div>
              <div className="font-medium">Us</div>
              <div className="opacity-70">Typical PM</div>
            </div>
            <div className="mt-2 space-y-2 text-sm">
              {[
                ["Leasing fee", "$0", "75–100% month rent"],
                ["Owner portal", "Included", "Varies"],
                ["Maintenance SLAs", "Yes", "-"],
                ["Contract term", "Month‑to‑month", "12 months"],
              ].map(([f, a, b]) => (
                <div key={String(f)} className="grid grid-cols-3 gap-3 py-2 border-b border-white/10">
                  <div className="opacity-70">{f}</div>
                  <div className="text-mint">{a}</div>
                  <div className="opacity-70">{b}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-6 items-start">
            <div>
              <div className="text-lg font-semibold mb-3">Operational playbook</div>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  ["Pricing engine","Reduce days‑vacant with demand‑based pricing"],
                  ["Acquisition funnel","Fast lead response & booked showings"],
                  ["Screening","Credit, income, landlord refs, fraud checks"],
                  ["Ops cadence","SLAs for maintenance & turns"],
                ].map(([t, d]) => (
                  <div key={String(t)} className="rounded-xl bg-white/5 border border-white/10 p-4 transition hover:bg-white/10">
                    <div className="font-medium">{t}</div>
                    <div className="text-sm text-white/70 mt-1">{d}</div>
                  </div>
                ))}
              </div>
            </div>
            <div id="cases">
              <div className="text-lg font-semibold mb-3">Case studies (NOI impact)</div>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  ["12‑unit portfolio","−18 days vacant/year","+ $9.4k NOI"],
                  ["Uptown condo","Leased in 11 days","+ $175/mo over ask"],
                ].map(([t, a, r]) => (
                  <div key={String(t)} className="rounded-xl bg-white/5 border border-white/10 p-4">
                    <div className="h-24 rounded bg-gradient-to-r from-blue/30 to-mint/30 grid place-content-center text-xs text-white/60">chart placeholder</div>
                    <div className="mt-2 font-medium">{t}</div>
                    <div className="text-sm text-white/80">{a}</div>
                    <div className="text-sm text-mint">{r}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="areas" className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-lg font-semibold mb-3">Service areas</div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {["Kitchener","Waterloo","Cambridge","Guelph"].map((c)=> (
              <a key={c} href={`/areas/${c.toLowerCase()}`} className="rounded-2xl bg-white/5 border border-white/10 p-5 hover:bg-white/10 transition flex items-center gap-2">
                <MapPin className="size-4"/> {c}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-14 border-t border-white/10 bg-[#0f1216]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Landlord FAQ</h2>
          <div className="mt-6 grid gap-4">
            {[
              { q: "Do you really charge no leasing fee?", a: "Yes. You pay only monthly management when rent is collected—aligning incentives for long‑term tenancy quality." },
              { q: "What’s included in management?", a: "Leasing & marketing, screening, rent collection, maintenance coordination, legal notices, statements/tax package, and compliance." },
              { q: "How do I get started?", a: "Use the calculator, then request a rent analysis. We’ll confirm pricing and onboard you within one business day." }
            ].map((item, i) => (
              <details key={i} className="rounded-2xl border border-white/10 p-5 bg-white/5">
                <summary className="font-medium cursor-pointer">{item.q}</summary>
                <p className="mt-2 text-white/80 text-sm">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="lead" className="py-16 bg-white text-ink">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Get your free rent analysis</h2>
              <p className="text-neutral-600 mt-2">Step {step} of 2 — we’ll email your estimate and follow up to confirm details.</p>
              <ul className="mt-6 space-y-2 text-sm text-neutral-700">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 text-mint"/> No leasing fee—ever</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 text-mint"/> Owner portal & monthly statements</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 text-mint"/> Coverage across KWCG</li>
              </ul>
            </div>

            {!success ? (
              <form onSubmit={async (e)=>{e.preventDefault(); if(step===1){setStep(2);} else { await submitLead(); } }} className="rounded-2xl bg-white p-6 border grid gap-4" aria-labelledby="leadTitle" data-analytics={step===1?"form_step1_submit":"form_submit_success"}>
                {step===1 ? (
                  <>
                    <div>
                      <label className="text-sm">Email</label>
                      <input value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} required type="email" className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="you@email.com" />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm">City</label>
                        <select value={form.city} onChange={e=>setForm(f=>({...f,city:e.target.value}))} className="mt-1 w-full rounded-xl border px-3 py-2">
                          {["Kitchener","Waterloo","Cambridge","Guelph"].map((c)=>(<option key={c}>{c}</option>))}
                        </select>
                      </div>
                      <div>
                        <label className="text-sm"># of units</label>
                        <input value={form.units} onChange={e=>setForm(f=>({...f,units:e.target.value}))} className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="1" />
                      </div>
                    </div>
                    <button className="mt-2 inline-flex items-center justify-center gap-2 rounded-2xl bg-blue text-white px-5 py-3 text-base font-medium hover:opacity-90">Continue</button>
                  </>
                ) : (
                  <>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm">Name</label>
                        <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} required className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="Jane Doe" />
                      </div>
                      <div>
                        <label className="text-sm">Phone</label>
                        <input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="(519) 555‑1234" />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm">Property address</label>
                      <input value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))} className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="123 King St W, Kitchener" />
                    </div>
                    <div>
                      <label className="text-sm">Notes</label>
                      <textarea value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} className="mt-1 w-full rounded-xl border px-3 py-2" rows={3} placeholder="Timelines, pets, parking, etc." />
                    </div>
                    {error && <div className="text-sm text-red-600">{error}</div>}
                    <div className="flex items-center gap-3">
                      <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue text-white px-5 py-3 text-base font-medium hover:opacity-90">Request analysis <ArrowRight className="size-5"/></button>
                      <button type="button" onClick={()=>setStep(1)} className="text-sm text-neutral-600 hover:underline">Back</button>
                    </div>
                  </>
                )}
              </form>
            ) : (
              <div className="rounded-2xl bg-white p-6 border grid gap-3">
                <div className="text-lg font-semibold">Thanks! We’ll follow up within one business day.</div>
                <div className="text-sm text-neutral-700">We’ll email your preliminary rent analysis shortly. Reply to the email if you’d like to add details.</div>
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#0f1216]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-3">
              <Logo />
              <div className="font-semibold tracking-tight">Chesterfield Property Management</div>
            </div>
            <p className="text-sm text-white/70 mt-4">Maximize your rental income and minimize stress. Proudly managing in Kitchener, Waterloo, Cambridge & Guelph.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Company</h4>
            <ul className="space-y-2 text-sm text-white/80">
              <li><a className="hover:underline" href="#">About</a></li>
              <li><a className="hover:underline" href="#calc">Calculator</a></li>
              <li><a className="hover:underline" href="#compare">Compare</a></li>
              <li><a className="hover:underline" href="#lead">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Resources</h4>
            <ul className="space-y-2 text-sm text-white/80">
              <li><a className="hover:underline" href="#faq">FAQ</a></li>
              <li><a className="hover:underline" href="#cases">Case studies</a></li>
              <li><a className="hover:underline" href="#areas">Service areas</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Contact</h4>
            <ul className="space-y-1 text-sm text-white/80">
              <li>161 Victoria Street South, Kitchener, ON N2G 2B7</li>
              <li>Mon–Fri 9am–6pm</li>
              <li><a className="hover:underline" href="tel:+15197223378">(519) 722‑3378</a></li>
              <li><a className="hover:underline" href="mailto:hello@chesterfieldgroup.ca">hello@chesterfieldgroup.ca</a></li>
            </ul>
          </div>
        </div>
        <div className="text-center text-xs text-white/60 py-6">© {new Date().getFullYear()} Chesterfield Property Management. All rights reserved.</div>
      </footer>

      <div className="fixed bottom-3 inset-x-3 md:hidden z-40">
        <div className="rounded-xl bg-white text-ink shadow-lg border flex overflow-hidden">
          <a href="tel:+15197223378" className="flex-1 text-center py-3 font-medium border-r">Call</a>
          <a href="#lead" className="flex-1 text-center py-3 font-medium bg-blue text-white">Get analysis</a>
        </div>
      </div>

      {openSched && <SchedulerModal onClose={()=>setOpenSched(false)} />}
    </main>
  );
}
