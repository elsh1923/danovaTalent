"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowRight } from "lucide-react";
import { credentials } from "@/data/homepage";
import { pipeline } from "@/data/sections";
import { useLang } from "./LanguageProvider";
import { Eyebrow, MaskImage, MaskLines, Reveal } from "./motion/primitives";
import { TornEdge } from "./craft/Paper";
import { TibebCorner } from "./craft/Tibeb";

const SW = 1.5;

/** Five vetting checks on a line that fills as the section scrolls through the viewport. */
export function EmployerPipeline() {
  const { t } = useLang();
  const track = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 85%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 110, damping: 28 });
  const n = pipeline.steps.length;

  return (
    <section id="pipeline" aria-labelledby="pipe-title" className="paper-navy on-navy relative bg-navy-900 py-20 text-white md:py-28">
      <TornEdge color="#0F2444" side="top" seed={5} height={24} />
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Eyebrow tone="dark">{t(pipeline.eyebrow)}</Eyebrow>
          <MaskLines as="h2" id="pipe-title" className="mt-5 text-4xl leading-[1.08] !text-white md:text-5xl" lines={[t(pipeline.heading)]} />
          <Reveal delay={0.15}><p className="mt-6 max-w-[52ch] text-slate-200">{t(pipeline.lead)}</p></Reveal>
          <Reveal delay={0.25} className="mt-8 flex flex-wrap gap-3">
            <a href="#contact" className="btn btn-gold btn-press group/b">
              {t(pipeline.cta)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span>
</a>
            <a href="#credentials" className="btn btn-glass btn-press">{t(credentials.eyebrow)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span></a>
          </Reveal>
        </div>
        <div className="relative lg:col-span-5 lg:col-start-8">
          <MaskImage src={pipeline.image} alt={t(pipeline.alt)} parallax={6} deckle={14} from="right" sizes="(min-width:1024px) 38vw, 100vw" className="aspect-[5/4]" />
          <TibebCorner tone="dark" className="absolute -bottom-4 -start-4 z-[3] rotate-[-90deg] rtl:rotate-180" />
        </div>
      </div>

      <div className="container-x mt-20">
        <ol ref={track} className="relative grid gap-10 md:grid-cols-5 md:gap-6">
          {/* horizontal line (desktop) */}
          <span aria-hidden className="absolute inset-x-0 top-[19px] hidden h-px bg-white/15 md:block">
            <motion.span className="absolute inset-0 origin-left bg-gold rtl:origin-right" style={{ scaleX: fill }} />
          </span>
          {/* vertical line (mobile) */}
          <span aria-hidden className="absolute bottom-0 start-[19px] top-0 w-px bg-white/15 md:hidden">
            <motion.span className="absolute inset-0 origin-top bg-gold" style={{ scaleY: fill }} />
          </span>
          {pipeline.steps.map((s, i) => (
            <Step key={s.title.en} i={i} n={n} progress={fill} title={t(s.title)} text={t(s.text)} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Step({ i, n, progress, title, text }: { i: number; n: number; progress: MotionValue<number>; title: string; text: string }) {
  const at = i / (n - 1);
  const lit = useTransform(progress, [Math.max(0, at - 0.08), at], [0, 1]);
  const bg = useTransform(lit, [0, 1], ["#0F2444", "#C9972B"]);
  const color = useTransform(lit, [0, 1], ["#FFFFFF", "#16315C"]);
  const border = useTransform(lit, [0, 1], ["rgba(255,255,255,0.35)", "rgba(201,151,43,1)"]);
  return (
    <li className="relative flex gap-5 md:block">
      <motion.span style={{ backgroundColor: bg, color, borderColor: border }} className="tnum ltr relative z-[1] flex h-10 w-10 shrink-0 items-center justify-center border text-sm font-bold">
        {String(i + 1).padStart(2, "0")}
      </motion.span>
      <Reveal delay={i * 0.06} y={16} className="md:mt-6">
        <h3 className="text-lg !text-white">{title}</h3>
        <p className="mt-2 text-sm text-slate-300">{text}</p>
      </Reveal>
    </li>
  );
}
