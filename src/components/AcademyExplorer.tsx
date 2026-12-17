"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowRight, Award, Check, Clock, Info, Loader2, X } from "lucide-react";
import { academy, type ProgrammeKey } from "@/data/sections";
import { EASE } from "@/lib/motion";
import { supabaseConfigured } from "@/lib/supabase/env";
import { useLang } from "./LanguageProvider";
import { Eyebrow, MaskLines } from "./motion/primitives";
import { deckle } from "./craft/Paper";

const SW = 1.5;
const FRAME = deckle(31, 6);
type FormState = "closed" | "open" | "sending" | "done" | "error";

export function AcademyExplorer() {
  const { t, dir, lang } = useLang();
  const [key, setKey] = useState<ProgrammeKey>("tvet");
  const [form, setForm] = useState<FormState>("closed");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ name?: boolean; phone?: boolean }>({});
  const [stored, setStored] = useState(false);
  const p = academy.programmes.find((x) => x.key === key)!;
  const idx = academy.programmes.findIndex((x) => x.key === key);

  // Hero "Search courses" hands off here
  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent<{ programme: ProgrammeKey | "all" }>).detail;
      if (d.programme !== "all") choose(d.programme);
    };
    window.addEventListener("danova:programme", h);
    return () => window.removeEventListener("danova:programme", h);
  }, []);

  function choose(k: ProgrammeKey) {
    setKey(k);
    setForm((f) => (f === "done" ? "closed" : f));
  }

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const len = academy.programmes.length;
    const fwd = ["ArrowDown", dir === "rtl" ? "ArrowLeft" : "ArrowRight"];
    const back = ["ArrowUp", dir === "rtl" ? "ArrowRight" : "ArrowLeft"];
    let n = idx;
    if (fwd.includes(e.key)) n = (idx + 1) % len;
    else if (back.includes(e.key)) n = (idx - 1 + len) % len;
    else return;
    e.preventDefault();
    choose(academy.programmes[n].key);
    document.getElementById(`acad-tab-${academy.programmes[n].key}`)?.focus();
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs = { name: name.trim().length < 2, phone: !/^\+?\d{9,15}$/.test(phone.replace(/[\s()-]/g, "")) };
    setErrors(errs);
    if (errs.name || errs.phone) return;
    setForm("sending");
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, phone, programme: key, locale: lang }) });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { demo?: boolean };
      setStored(!data.demo);
      setForm("done");
      setName(""); setPhone("");
    } catch {
      setForm("error");
    }
  }

  const input = (bad?: boolean) =>
    `min-h-[48px] w-full border bg-white px-3 text-[0.9375rem] text-ink outline-none transition-[border-color,box-shadow] duration-300 focus:border-navy focus:shadow-[0_0_0_3px_rgba(201,151,43,0.28)] ${bad ? "border-red-700" : "border-slate-300"}`;

  return (
    <section id="academy" aria-labelledby="acad-title" className="paper bg-white py-20 md:py-28">
      <div className="container-x">
        <Eyebrow>{t(academy.eyebrow)}</Eyebrow>
        <MaskLines as="h2" id="acad-title" className="mt-5 max-w-[22ch] text-4xl leading-[1.08] md:text-5xl" lines={[t(academy.heading)]} />

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          {/* Programme list */}
          <LayoutGroup id="academy">
            <div role="tablist" aria-label={t(academy.eyebrow)} aria-orientation="vertical" onKeyDown={onKey} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:col-span-3 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0">
              {academy.programmes.map((x) => {
                const on = x.key === key;
                return (
                  <button
                    key={x.key}
                    id={`acad-tab-${x.key}`}
                    role="tab"
                    type="button"
                    aria-selected={on}
                    aria-controls="acad-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => choose(x.key)}
                    className={`relative flex min-h-[48px] shrink-0 items-center whitespace-nowrap px-4 text-start text-[0.9375rem] font-semibold transition-colors duration-300 lg:min-h-[56px] lg:whitespace-normal lg:border-b lg:border-line ${on ? "text-white lg:text-navy" : "border border-line text-slate-600 hover:text-navy lg:border-x-0 lg:border-t-0"}`}
                  >
                    {on && (
                      <motion.span layoutId="acad-bg" className="absolute inset-0 -z-0 bg-navy lg:bg-surface" transition={{ type: "spring", stiffness: 380, damping: 34 }}>
                        <span className="absolute inset-y-0 start-0 hidden w-[3px] bg-gold lg:block" />
                      </motion.span>
                    )}
                    <span className="relative">{t(x.label)}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          {/* Detail */}
          <div id="acad-panel" role="tabpanel" aria-labelledby={`acad-tab-${key}`} className="grid gap-8 lg:col-span-9 lg:grid-cols-9">
            <div className="group relative aspect-[4/3] overflow-hidden bg-surface lg:col-span-4 lg:aspect-[4/5]" style={{ clipPath: FRAME }}>
              <AnimatePresence initial={false}>
                <motion.div
                  key={key}
                  className="absolute inset-0"
                  initial={{ clipPath: "circle(0% at 50% 50%)" }}
                  animate={{ clipPath: "circle(75% at 50% 50%)" }}
                  exit={{ opacity: 0, transition: { delay: 0.6, duration: 0.2 } }}
                  transition={{ duration: 0.9, ease: EASE }}
                >
                  <Image src={p.image} alt={t(p.alt)} fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="lg:col-span-5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={key}
                  initial="hidden"
                  animate="show"
                  exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
                >
                  <motion.h3 variants={rise} className="text-3xl">{t(p.title)}</motion.h3>
                  <motion.p variants={rise} className="mt-4 text-ink">{t(p.desc)}</motion.p>
                  <motion.p variants={rise} className="mt-7 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">{t(academy.modulesTitle)}</motion.p>
                  <ol className="mt-3 grid gap-x-6 sm:grid-cols-2">
                    {p.modules.map((m, i) => (
                      <motion.li key={m.en} variants={rise} className="flex items-start gap-3 border-b border-line py-3 text-sm text-navy">
                        <span className="tnum ltr mt-0.5 text-xs font-bold text-gold-600">{String(i + 1).padStart(2, "0")}</span>
                        {t(m)}
                      </motion.li>
                    ))}
                  </ol>
                  <motion.dl variants={rise} className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                    <div className="flex gap-3"><Clock size={18} strokeWidth={SW} aria-hidden className="mt-0.5 shrink-0 text-navy" /><div><dt className="font-semibold text-navy">{t(academy.formatLabel)}</dt><dd className="text-slate-600">{t(p.format)}</dd></div></div>
                    <div className="flex gap-3"><Award size={18} strokeWidth={SW} aria-hidden className="mt-0.5 shrink-0 text-navy" /><div><dt className="font-semibold text-navy">{t(academy.certLabel)}</dt><dd className="text-slate-600">{t(academy.certValue)}</dd></div></div>
                  </motion.dl>
                  <motion.p variants={rise} className="mt-6 text-sm text-slate-600">{t(academy.intake)}</motion.p>
                </motion.div>
              </AnimatePresence>

              {/* Register interest (demo) */}
              <div className="mt-7">
                <AnimatePresence mode="wait" initial={false}>
                  {form === "closed" && (
                    <motion.div key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <button type="button" onClick={() => setForm("open")} className="btn btn-gold btn-press group/b">
                        {t(academy.register)} <ArrowRight size={18} strokeWidth={SW} aria-hidden className="transition-transform duration-300 group-hover/b:translate-x-1" />
                      </button>
                    </motion.div>
                  )}
                  {(form === "open" || form === "sending" || form === "error") && (
                    <motion.form
                      key="form"
                      noValidate
                      onSubmit={submit}
                      className="overflow-hidden border border-line bg-surface p-5"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                    >
                      <p className="flex items-center gap-2 text-xs font-semibold text-slate-600"><Info size={14} strokeWidth={SW} aria-hidden />{t(supabaseConfigured ? academy.form.privacy : academy.form.demo)}</p>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="acad-name" className="mb-1 block text-xs font-semibold text-slate-600">{t(academy.form.name)}</label>
                          <input id="acad-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={errors.name || undefined} aria-describedby={errors.name ? "acad-name-err" : undefined} className={input(errors.name)} />
                          {errors.name && <p id="acad-name-err" className="mt-1 text-xs text-red-700">{t(academy.form.nameError)}</p>}
                        </div>
                        <div>
                          <label htmlFor="acad-phone" className="mb-1 block text-xs font-semibold text-slate-600">{t(academy.form.phone)}</label>
                          <input id="acad-phone" type="tel" dir="ltr" autoComplete="tel" placeholder="+251 9…" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={errors.phone || undefined} aria-describedby={errors.phone ? "acad-phone-err" : undefined} className={`${input(errors.phone)} text-start rtl:text-right`} />
                          {errors.phone && <p id="acad-phone-err" className="mt-1 text-xs text-red-700">{t(academy.form.phoneError)}</p>}
                        </div>
                      </div>
                      {form === "error" && <p role="alert" className="mt-3 text-sm text-red-700">{t(academy.form.failed)}</p>}
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button type="submit" disabled={form === "sending"} className="btn btn-navy btn-press disabled:opacity-70">
                          {form === "sending" ? <><Loader2 size={16} strokeWidth={SW} aria-hidden className="animate-spin" />{t(academy.form.sending)}</> : <>{t(academy.form.submit)} · {t(p.label)}</>}
                        </button>
                        <button type="button" onClick={() => { setForm("closed"); setErrors({}); }} className="btn btn-ghost btn-press">
                          <X size={16} strokeWidth={SW} aria-hidden />{t(academy.form.cancel)}
                        </button>
                      </div>
                    </motion.form>
                  )}
                  {form === "done" && (
                    <motion.div key="done" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-3 border border-line bg-surface p-5">
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 18, delay: 0.1 }} className="flex h-8 w-8 shrink-0 items-center justify-center bg-gold text-navy">
                        <Check size={18} strokeWidth={2.5} aria-hidden />
                      </motion.span>
                      <div>
                        <p className="font-semibold text-navy">{t(academy.form.success)}</p>
                        {!stored && <p className="mt-1 text-xs text-slate-600">{t(academy.form.demo)}</p>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const rise = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };
