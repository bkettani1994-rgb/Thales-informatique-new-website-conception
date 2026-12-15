"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Info,
  X,
  Loader2,
  Percent,
  Scale,
  Calculator,
  FileText,
  Settings2,
  RefreshCcw,
  Clock,
  Users,
  Phone,
  Mail,
  MapPin,
  Cog,
  ShieldCheck,
  Building2,
  Banknote,
  Megaphone,
} from "lucide-react";
import {
  REFORM_STATUS,
  SEUIL_EXONERATION,
  FRAIS_PROFESSIONNELS,
  BAREME_CIBLE,
  TAUX_MARGINAL_TIMELINE,
  INDEMNITES_PERMANENTES,
  faqs,
} from "./data";

/* ─────────────────────────────────────────────────────────
   Tracking — même helper que le reste du site (GA4 via gtag)
───────────────────────────────────────────────────────── */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    lintrk?: (...args: unknown[]) => void;
  }
}

function track(eventName: string, params?: Record<string, unknown>) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", eventName, params ?? {});
  }
}

/* ─────────────────────────────────────────────────────────
   État partagé — formulaire de contact
───────────────────────────────────────────────────────── */

type FormFields = {
  nom: string;
  fonction: string;
  entreprise: string;
  email: string;
  telephone: string;
  consentement: boolean;
  website: string; // honeypot
};

function isMoroccanPhone(phone: string) {
  const clean = phone.replace(/[\s.-]/g, "");
  return /^(0[5-7]\d{8}|\+212[5-7]\d{8})$/.test(clean);
}

type Ir2027ContextValue = {
  form: FormFields;
  setField: <K extends keyof FormFields>(key: K, value: FormFields[K]) => void;
  loading: boolean;
  errorMsg: string;
  handleSubmit: (e: React.FormEvent) => void;
  scrollToForm: (origin: string) => void;
};

const Ir2027Context = createContext<Ir2027ContextValue | null>(null);

function useIr2027() {
  const ctx = useContext(Ir2027Context);
  if (!ctx) throw new Error("useIr2027 must be used within Ir2027Provider");
  return ctx;
}

function getUtmParams() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get("utm_source") || "",
    utm_medium: params.get("utm_medium") || "",
    utm_campaign: params.get("utm_campaign") || "",
    utm_content: params.get("utm_content") || "",
  };
}

/* ─────────────────────────────────────────────────────────
   Composants utilitaires
───────────────────────────────────────────────────────── */

function FadeIn({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function formatNumber(n: number) {
  return n.toLocaleString("fr-FR");
}

/** Chiffre qui s'anime de 0 à sa valeur finale lorsqu'il entre dans l'écran. */
function CountUp({ target, suffix = "", duration = 1400 }: { target: number; suffix?: string; duration?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduced = useReducedMotion();
  const [value, setValue] = useState(reduced ? target : 0);

  useEffect(() => {
    if (!inView || reduced) return;
    // Nombre d'étapes volontairement limité (plutôt qu'un setState à chaque frame)
    // pour éviter de saturer le thread principal sous contrainte CPU.
    const steps = 24;
    let current = 0;
    const id = setInterval(() => {
      current += 1;
      const progress = Math.min(current / steps, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (current >= steps) clearInterval(id);
    }, duration / steps);
    return () => clearInterval(id);
  }, [inView, reduced, target, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {formatNumber(value)}
      {suffix}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────
   Bandeau d'information légale — statut de la loi, discret et dismissible
───────────────────────────────────────────────────────── */

function DisclaimerBar() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="relative bg-signal/10 border-b border-signal/25 text-[#9A3412]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 pr-10 sm:pr-12 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] sm:text-xs text-center leading-snug">
        <Info size={14} className="shrink-0" aria-hidden="true" />
        <span>
          <strong>Loi de Finances 2027 n° {REFORM_STATUS.loiNumero}</strong> adoptée le {REFORM_STATUS.dateAdoption},{" "}
          {REFORM_STATUS.statut}. Les chiffres de cette page sont provisoires et susceptibles d&apos;évoluer.
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        aria-label="Fermer le bandeau d'information"
        className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-[#9A3412]/70 hover:text-[#9A3412] transition-colors cursor-pointer"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Hero
───────────────────────────────────────────────────────── */

const heroTrustItems = [
  { icon: ShieldCheck, text: "Sources publiques vérifiées" },
  { icon: RefreshCcw, text: "Données mises à jour au fil du texte" },
  { icon: Cog, text: "Paramétrage Sage Paie & Factorial" },
];

function HeroBarsIllustration() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduced = useReducedMotion();
  const bars = [
    { label: "10 %", height: 34, color: "bg-accent" },
    { label: "20 %", height: 62, color: "bg-white" },
    { label: "30 %*", height: 92, color: "bg-cta-hover" },
  ];

  return (
    <div ref={ref} className="relative bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-6 sm:p-7 w-full max-w-sm mx-auto lg:mx-0">
      <div className="flex items-center justify-between mb-5">
        <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">Barème cible IR</p>
        <span className="text-[10px] font-bold text-signal bg-white/90 rounded-full px-2 py-0.5">Provisoire</span>
      </div>
      <div className="flex items-end justify-between gap-3 h-32 mb-4">
        {bars.map((b, i) => (
          <div key={b.label} className="flex-1 flex flex-col items-center justify-end h-full">
            <motion.div
              initial={reduced ? false : { height: 0 }}
              animate={inView ? { height: `${b.height}%` } : {}}
              transition={{ duration: 0.8, delay: 0.15 + i * 0.15, ease: "easeOut" }}
              className={`w-full rounded-t-lg ${b.color}`}
              style={reduced ? { height: `${b.height}%` } : undefined}
            />
            <span className="text-white text-xs font-bold mt-2">{b.label}</span>
          </div>
        ))}
      </div>
      <p className="text-white/50 text-[10px] leading-relaxed">
        *Taux marginal cible — atteint progressivement d&apos;ici 2030-2031 (37 % en 2027).
      </p>
    </div>
  );
}

const HERO_BG_DESKTOP =
  "https://res.cloudinary.com/dmutnjgp8/image/upload/v1797354011/R%C3%A9forme_de_l_IR_2027___anticipez_sereinement_Thales_Informatique_jyieyv.webp";
const HERO_BG_MOBILE =
  "https://res.cloudinary.com/dmutnjgp8/image/upload/v1797354019/R%C3%A9forme_de_l_IR_2027___votre_paie_%C3%A9volue_Thales_Informatique_rdf2mc.webp";

function Hero() {
  const { scrollToForm } = useIr2027();

  return (
    <section className="relative isolate overflow-hidden bg-primary" id="hero">
      {/* Bannière — versions séparées mobile/desktop pour ne charger que l'image utile */}
      <div
        aria-hidden="true"
        className="block lg:hidden absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${HERO_BG_MOBILE}')` }}
      />
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${HERO_BG_DESKTOP}')` }}
      />

      {/* Voile de lisibilité au-dessus de la bannière */}
      <div
        aria-hidden="true"
        className="block lg:hidden absolute inset-0 bg-gradient-to-b from-primary/95 via-primary/80 to-primary/60"
      />
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/75 to-primary/35"
      />

      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
        aria-hidden="true"
      />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <FadeIn>
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white text-[11px] font-bold uppercase tracking-widest rounded-full px-4 py-1.5 mb-5">
              Loi de Finances 2027 · Réforme de l&apos;IR
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-white leading-tight mb-5">
              L&apos;impôt sur le revenu change en 2027.{" "}
              <span className="text-accent">Votre paie doit changer avec lui.</span>
            </h1>
            <p className="text-lg text-white/80 leading-relaxed mb-6 max-w-xl">
              Seuil d&apos;exonération relevé, nouveau barème à trois tranches, frais professionnels revalorisés,
              indemnités progressivement imposables : la réforme de l&apos;IR prévue par la Loi de Finances 2027
              va transformer le bulletin de paie de vos salariés. Thalès Informatique vous aide à anticiper.
            </p>
            <div>
              <button
                onClick={() => scrollToForm("hero")}
                className="inline-flex items-center gap-2 bg-cta text-white font-bold px-7 py-4 rounded-xl hover:bg-cta-hover transition-colors duration-200 cursor-pointer"
              >
                Demander un accompagnement <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-6">
              {heroTrustItems.map((t) => (
                <li key={t.text} className="flex items-center gap-1.5 text-xs font-medium text-white/70">
                  <t.icon size={14} className="text-accent" aria-hidden="true" /> {t.text}
                </li>
              ))}
            </ul>
          </FadeIn>

          <FadeIn delay={0.15}>
            <HeroBarsIllustration />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Chiffres clés — stats animées
───────────────────────────────────────────────────────── */

function ChiffresClesSection() {
  return (
    <section className="py-16 lg:py-20 bg-white" id="chiffres-cles">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-cta uppercase tracking-widest">Les chiffres clés de la réforme</p>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center mb-10">
            Trois changements à anticiper dès maintenant.
          </h2>
        </FadeIn>

        <div className="grid sm:grid-cols-3 gap-5">
          <FadeIn delay={0}>
            <div className="card-hover bg-bg rounded-2xl border border-slate-200 h-full p-6 text-center">
              <span className="inline-flex w-12 h-12 rounded-xl bg-cta/10 items-center justify-center mb-4">
                <Banknote size={22} className="text-cta" aria-hidden="true" />
              </span>
              <p className="text-sm text-secondary mb-1">Seuil d&apos;exonération</p>
              <p className="text-3xl sm:text-4xl font-black text-primary mb-1">
                <CountUp target={SEUIL_EXONERATION.apres} suffix=" DH" />
              </p>
              <p className="text-xs text-secondary">
                contre {formatNumber(SEUIL_EXONERATION.avant)} DH aujourd&apos;hui — soit des salaires jusqu&apos;à environ{" "}
                {formatNumber(SEUIL_EXONERATION.equivalentMensuelApprox)} DH/mois
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="card-hover bg-bg rounded-2xl border border-slate-200 h-full p-6 text-center">
              <span className="inline-flex w-12 h-12 rounded-xl bg-cta/10 items-center justify-center mb-4">
                <Percent size={22} className="text-cta" aria-hidden="true" />
              </span>
              <p className="text-sm text-secondary mb-1">Frais professionnels</p>
              <p className="text-3xl sm:text-4xl font-black text-primary mb-1">
                <CountUp target={FRAIS_PROFESSIONNELS.apresTauxPct} suffix=" %" />
              </p>
              <p className="text-xs text-secondary">
                de déduction forfaitaire, contre {FRAIS_PROFESSIONNELS.avantLabel} actuellement
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="card-hover bg-bg rounded-2xl border border-slate-200 h-full p-6 text-center">
              <span className="inline-flex w-12 h-12 rounded-xl bg-cta/10 items-center justify-center mb-4">
                <Scale size={22} className="text-cta" aria-hidden="true" />
              </span>
              <p className="text-sm text-secondary mb-1">Plafond annuel</p>
              <p className="text-3xl sm:text-4xl font-black text-primary mb-1">
                <CountUp target={FRAIS_PROFESSIONNELS.plafondAnnuel} suffix=" DH" />
              </p>
              <p className="text-xs text-secondary">nouveau plafond de déduction des frais professionnels</p>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Nouveau barème — comparatif avant/après + tranches visuelles
───────────────────────────────────────────────────────── */

function BaremeBarVisual() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduced = useReducedMotion();
  // Largeurs proportionnelles illustratives (la dernière tranche est ouverte, largeur forfaitaire)
  const widths = [14, 24, 32, 30];
  const colors = ["bg-slate-200", "bg-accent/70", "bg-cta", "bg-cta-hover"];

  return (
    <div ref={ref}>
      <div className="flex w-full h-10 sm:h-12 rounded-xl overflow-hidden border border-slate-200">
        {BAREME_CIBLE.map((t, i) => (
          <motion.div
            key={t.label}
            initial={reduced ? false : { width: 0 }}
            animate={inView ? { width: `${widths[i]}%` } : {}}
            transition={{ duration: 0.6, delay: i * 0.12, ease: "easeOut" }}
            style={reduced ? { width: `${widths[i]}%` } : undefined}
            className={`h-full flex items-center justify-center ${colors[i]}`}
          >
            <span className={`text-[11px] sm:text-xs font-bold ${i === 0 ? "text-slate-500" : "text-white"}`}>
              {t.label}
            </span>
          </motion.div>
        ))}
      </div>
      <div className="flex justify-between mt-2 text-[10px] sm:text-xs text-secondary">
        <span>0 DH</span>
        <span>60 000 DH</span>
        <span>150 000 DH</span>
        <span>500 000 DH</span>
        <span>+</span>
      </div>
    </div>
  );
}

function BaremeSection() {
  return (
    <section className="py-16 lg:py-20 bg-bg" id="bareme">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-cta uppercase tracking-widest">Le nouveau barème de l&apos;IR</p>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-center mb-4">
            <span className="text-primary">Une structure simplifiée</span>
            <br />
            <span className="text-cta">à trois tranches.</span>
          </h2>
          <p className="text-secondary leading-relaxed max-w-2xl mx-auto text-center mb-12">
            Le texte prévoit un barème cible à trois tranches (10 %, 20 %, 30 %). Son taux marginal le plus élevé
            n&apos;atteint toutefois pas 30 % dès 2027 : il baisse progressivement jusqu&apos;en 2030-2031
            (voir la trajectoire ci-dessous).
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 mb-10">
            <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-4">Barème cible — tranches annuelles</p>
            <BaremeBarVisual />
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-4">Avant (barème actuel)</p>
              <ul className="space-y-3 text-sm text-primary">
                <li className="flex items-center justify-between gap-3">
                  <span className="text-secondary">Seuil d&apos;exonération</span>
                  <span className="font-bold">{formatNumber(SEUIL_EXONERATION.avant)} DH</span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-secondary">Frais professionnels</span>
                  <span className="font-bold">{FRAIS_PROFESSIONNELS.avantLabel}</span>
                </li>
              </ul>
            </div>
            <div className="bg-cta/5 rounded-2xl border-2 border-cta p-6">
              <p className="text-xs font-bold text-cta uppercase tracking-widest mb-4">Après (barème cible 2027)</p>
              <ul className="space-y-3 text-sm text-primary">
                <li className="flex items-center justify-between gap-3">
                  <span className="text-secondary">Seuil d&apos;exonération</span>
                  <span className="font-bold text-cta">{formatNumber(SEUIL_EXONERATION.apres)} DH</span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-secondary">Frais professionnels</span>
                  <span className="font-bold text-cta">{FRAIS_PROFESSIONNELS.apresTauxPct} % (plafond {formatNumber(FRAIS_PROFESSIONNELS.plafondAnnuel)} DH)</span>
                </li>
              </ul>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Trajectoire du taux marginal — timeline interactive 2027-2031
───────────────────────────────────────────────────────── */

function TimelineSection() {
  const [selected, setSelected] = useState(0);
  const active = TAUX_MARGINAL_TIMELINE[selected];

  return (
    <section className="py-16 lg:py-20 bg-white" id="trajectoire">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <FadeIn>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-cta uppercase tracking-widest">Évolution du taux marginal</p>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-4">
            Une baisse progressive, de 2027 à 2031.
          </h2>
          <p className="text-secondary max-w-2xl mx-auto mb-10">
            Cliquez sur une année pour voir le taux marginal (tranche la plus élevée) communiqué à ce jour.
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="relative mb-10">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-200" aria-hidden="true" />
            <div className="relative grid grid-cols-5">
              {TAUX_MARGINAL_TIMELINE.map((t, i) => (
                <button
                  key={t.annee}
                  onClick={() => setSelected(i)}
                  className="flex flex-col items-center gap-3 cursor-pointer group"
                  aria-pressed={selected === i}
                >
                  <span
                    className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors duration-200 ${
                      selected === i
                        ? "bg-cta border-cta text-white"
                        : t.confirme
                        ? "bg-white border-cta/40 text-cta group-hover:border-cta"
                        : "bg-white border-dashed border-slate-300 text-slate-400 group-hover:border-slate-400"
                    }`}
                  >
                    {t.annee}
                  </span>
                  <span className={`text-xs font-semibold ${selected === i ? "text-cta" : "text-secondary"}`}>
                    {t.tauxPct !== null ? `${t.tauxPct} %` : "?"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="bg-bg rounded-2xl border border-slate-200 p-8 min-h-[140px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.annee}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                {active.tauxPct !== null ? (
                  <>
                    <p className="text-sm text-secondary mb-1">Taux marginal en {active.annee}</p>
                    <p className="text-5xl font-black text-cta">{active.tauxPct} %</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-secondary mb-1">Taux marginal en {active.annee}</p>
                    <p className="text-lg font-semibold text-secondary">Valeur non communiquée à ce jour</p>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Indemnités permanentes
───────────────────────────────────────────────────────── */

function IndemnitesSection() {
  return (
    <section className="py-16 lg:py-20 bg-bg" id="indemnites">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-cta uppercase tracking-widest">Indemnités permanentes</p>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center mb-4">
            Une intégration progressive dans le revenu imposable.
          </h2>
          <p className="text-secondary max-w-2xl mx-auto text-center mb-10">
            {INDEMNITES_PERMANENTES.description}
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="grid sm:grid-cols-2 gap-5 mb-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-3">Avant</p>
              <p className="text-sm text-primary leading-relaxed">
                Les indemnités permanentes bénéficient généralement d&apos;un traitement distinct du salaire de base
                dans le calcul du revenu imposable.
              </p>
            </div>
            <div className="bg-cta/5 rounded-2xl border-2 border-cta p-6">
              <p className="text-xs font-bold text-cta uppercase tracking-widest mb-3">Après</p>
              <p className="text-sm text-primary leading-relaxed">
                Elles seront traitées comme des compléments de salaire imposables, avec une intégration progressive
                jusqu&apos;à une application pleine en {INDEMNITES_PERMANENTES.anneeApplicationPleine}.
              </p>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="flex items-center gap-4 bg-white rounded-2xl border border-slate-200 px-6 py-5">
            <div className="flex-1 relative h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "100%" }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-accent to-cta rounded-full"
              />
            </div>
            <span className="text-xs font-bold text-secondary whitespace-nowrap">
              2027 → {INDEMNITES_PERMANENTES.anneeApplicationPleine} : application pleine
            </span>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Impact sur les entreprises
───────────────────────────────────────────────────────── */

const impacts = [
  {
    icon: Settings2,
    title: "Reparamétrer le seuil d'exonération",
    desc: "Mettre à jour le nouveau seuil annuel dans le moteur de calcul de la paie.",
  },
  {
    icon: Calculator,
    title: "Mettre à jour le barème de calcul",
    desc: "Intégrer les nouvelles tranches et leur trajectoire de taux marginal.",
  },
  {
    icon: Percent,
    title: "Ajuster les frais professionnels",
    desc: "Appliquer le nouveau taux de déduction et son plafond annuel.",
  },
  {
    icon: FileText,
    title: "Revoir le traitement des indemnités",
    desc: "Anticiper l'intégration progressive des indemnités permanentes dans le revenu imposable.",
  },
  {
    icon: Megaphone,
    title: "Communiquer en interne",
    desc: "Informer vos salariés de l'impact de la réforme sur leur bulletin de paie.",
  },
  {
    icon: RefreshCcw,
    title: "Tester avant bascule",
    desc: "Valider le nouveau paramétrage avant son entrée en vigueur officielle.",
  },
];

function ImpactEntreprisesSection() {
  return (
    <section className="py-16 lg:py-20 bg-white" id="impact-entreprises">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-cta uppercase tracking-widest">Impact sur les entreprises</p>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center mb-2">
            Un reparamétrage de votre logiciel de paie à anticiper.
          </h2>
          <p className="text-secondary text-center max-w-2xl mx-auto mb-12">
            La réforme touche directement le calcul du bulletin de paie : chaque changement doit être répercuté
            dans votre logiciel de gestion RH et paie.
          </p>
        </FadeIn>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {impacts.map((item, i) => (
            <FadeIn key={item.title} delay={i * 0.06}>
              <div className="card-hover bg-bg rounded-2xl border border-slate-200 h-full p-6">
                <span className="w-11 h-11 rounded-xl bg-cta/10 flex items-center justify-center mb-4">
                  <item.icon size={20} className="text-cta" aria-hidden="true" />
                </span>
                <h3 className="text-sm font-bold text-primary mb-1.5 leading-snug">{item.title}</h3>
                <p className="text-xs text-secondary leading-relaxed">{item.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Accompagnement Thalès Informatique
───────────────────────────────────────────────────────── */

const accompagnementSolutions = [
  {
    name: "Sage Paie & RH",
    icon: Building2,
    desc: "Le paramétrage du barème, des seuils et des frais professionnels directement dans votre solution Sage.",
  },
  {
    name: "Factorial",
    icon: Users,
    desc: "La plateforme RH qui centralise et adapte vos bulletins de paie aux évolutions réglementaires.",
  },
  {
    name: "Veille réglementaire",
    icon: ShieldCheck,
    desc: "Un suivi continu du texte jusqu'à sa publication officielle, pour une mise à jour au bon moment.",
  },
];

const proofStats = [
  { icon: Clock, value: "30 ans", label: "d'expertise Sage au Maroc" },
  { icon: Cog, value: "Paramétrage", label: "inclus dans l'accompagnement" },
  { icon: Users, value: "Un consultant dédié", label: "pour votre entreprise" },
];

function AccompagnementSection() {
  return (
    <section className="py-16 lg:py-20 bg-bg" id="accompagnement">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-cta uppercase tracking-widest">Accompagnement Thalès Informatique</p>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center mb-2">
            Un partenaire de confiance pour aborder la réforme sereinement.
          </h2>
          <p className="text-secondary text-center max-w-2xl mx-auto mb-10">
            Nos consultants paie suivent l&apos;actualité du texte et préparent dès maintenant le paramétrage de vos
            outils de gestion RH.
          </p>
        </FadeIn>

        <div className="grid sm:grid-cols-3 gap-5 mb-10">
          {accompagnementSolutions.map((s, i) => (
            <FadeIn key={s.name} delay={i * 0.1}>
              <div className="card-hover bg-white rounded-2xl border border-slate-200 h-full p-6 text-left">
                <span className="w-12 h-12 rounded-xl bg-cta/10 flex items-center justify-center mb-4">
                  <s.icon size={22} className="text-cta" aria-hidden="true" />
                </span>
                <h3 className="text-base font-black text-primary mb-2">{s.name}</h3>
                <p className="text-sm text-secondary leading-relaxed">{s.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.2}>
          <div className="flex flex-col sm:flex-row items-center sm:justify-center gap-6 sm:gap-12 bg-white rounded-2xl border border-slate-200 px-6 py-6">
            {proofStats.map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-xl bg-cta/10 flex items-center justify-center shrink-0">
                  <s.icon size={20} className="text-cta" aria-hidden="true" />
                </span>
                <p className="text-base font-bold text-primary text-left">
                  {s.value} <span className="font-normal text-secondary block sm:inline">{s.label}</span>
                </p>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Formulaire de contact + FAQ
───────────────────────────────────────────────────────── */

const fieldClass =
  "w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-primary text-sm placeholder:text-slate-400 focus:border-cta focus:ring-1 focus:ring-cta outline-none";

function ContactForm({ id }: { id?: string }) {
  const { form, setField, loading, errorMsg, handleSubmit } = useIr2027();

  return (
    <div id={id} className="bg-white rounded-2xl shadow-xl p-6 sm:p-7">
      <h3 className="text-lg font-bold text-primary mb-1">Préparez votre paie à la réforme de l&apos;IR 2027.</h3>
      <p className="text-secondary text-sm mb-5 leading-relaxed">
        Un consultant Thalès Informatique vous recontacte pour faire le point sur votre logiciel de paie.
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div className="absolute left-[-9999px]" aria-hidden="true">
          <label htmlFor="website-ir2027">Site web</label>
          <input id="website-ir2027" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setField("website", e.target.value)} />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text" placeholder="Nom et prénom *" required value={form.nom}
            onChange={(e) => setField("nom", e.target.value)}
            className={fieldClass}
          />
          <input
            type="text" placeholder="Entreprise *" required value={form.entreprise}
            onChange={(e) => setField("entreprise", e.target.value)}
            className={fieldClass}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text" placeholder="Fonction *" required value={form.fonction}
            onChange={(e) => setField("fonction", e.target.value)}
            className={fieldClass}
          />
          <input
            type="tel" placeholder="Téléphone *" required value={form.telephone}
            onChange={(e) => setField("telephone", e.target.value)}
            className={fieldClass}
          />
        </div>

        <input
          type="email" placeholder="Email professionnel *" required value={form.email}
          onChange={(e) => setField("email", e.target.value)}
          className={fieldClass}
        />

        <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
          <input
            type="checkbox" required checked={form.consentement}
            onChange={(e) => setField("consentement", e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-slate-300 text-cta focus:ring-cta focus:ring-1 cursor-pointer"
          />
          <span className="text-xs text-secondary leading-relaxed">
            J&apos;accepte que Thalès Informatique utilise ces informations pour me recontacter, conformément à la loi 09-08. Voir la{" "}
            <Link href="/politique-de-confidentialite" className="text-cta underline">politique de confidentialité</Link>.
          </span>
        </label>

        {errorMsg && (
          <p role="alert" className="text-xs text-signal-dark bg-signal/10 border border-signal/30 rounded-lg px-3 py-2">
            {errorMsg}
          </p>
        )}

        <button
          type="submit" disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 bg-cta text-white font-bold px-6 py-3.5 rounded-xl hover:bg-cta-hover transition-colors duration-200 disabled:opacity-60 cursor-pointer"
        >
          {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
          {loading ? "Envoi en cours..." : "Demander un accompagnement"}
          {!loading && <ArrowRight size={16} aria-hidden="true" />}
        </button>
      </form>
    </div>
  );
}

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
      <h3>
        <button onClick={onToggle} aria-expanded={open} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer">
          <span className="font-semibold text-primary text-sm">{q}</span>
          <ChevronDown size={18} className={`text-cta shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h3>
      {open && <div className="px-5 pb-4 text-sm text-secondary leading-relaxed">{a}</div>}
    </div>
  );
}

function FormSection() {
  return (
    <section className="py-16 lg:py-20 bg-primary" id="formulaire-section">
      <div className="max-w-md mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-8 h-0.5 bg-accent rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-accent uppercase tracking-widest">Passez à l&apos;action</p>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-3">
            Besoin d&apos;anticiper la réforme de l&apos;IR 2027 ?
          </h2>
          <p className="text-white/70 text-center mb-10">
            Échangez avec un consultant Thalès Informatique sur l&apos;impact pour votre entreprise.
          </p>
        </FadeIn>
        <FadeIn delay={0.1}>
          <ContactForm id="formulaire-final" />
        </FadeIn>
      </div>
    </section>
  );
}

function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-16 lg:py-20 bg-bg" id="faq">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-cta uppercase tracking-widest">Vos questions, nos réponses</p>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center mb-10">FAQ</h2>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <FaqItem
                key={f.q} q={f.q} a={f.a} open={openIndex === i}
                onToggle={() => {
                  const next = openIndex === i ? null : i;
                  setOpenIndex(next);
                  if (next !== null) track("faq_interaction", { question: f.q, page: "ir-2027" });
                }}
              />
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Footer — version allégée dédiée aux landing pages (cf. /lp/ras-tva)
───────────────────────────────────────────────────────── */

function LpFooter() {
  const { scrollToForm } = useIr2027();

  return (
    <footer className="bg-primary border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 text-center sm:text-left">
          <div className="flex flex-col items-center sm:items-start">
            <img
              src="https://res.cloudinary.com/dmutnjgp8/image/upload/v1780666585/thales_logo_blanc_petit_abarsy.png"
              alt="Thalès Informatique"
              className="h-9 w-auto mb-4"
            />
            <p className="text-white/60 text-xs leading-relaxed mb-4 max-w-[240px]">
              Votre partenaire de confiance pour la transformation digitale des entreprises, depuis plus de 30 ans.
            </p>
            <img
              src="https://res.cloudinary.com/dmutnjgp8/image/upload/v1772719817/Sage_Partner-Badge_Business-Partner-Platinum_Full-Colour_RGB_jvbprx.jpg"
              alt="Sage Business Partner Platinum"
              className="h-8 w-auto rounded-lg"
            />
          </div>

          <div className="flex flex-col items-center sm:items-start">
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">Nous contacter</h4>
            <div className="space-y-2.5">
              <a href="tel:+212522548780" className="flex items-center gap-2.5 text-white/65 hover:text-white text-sm transition-colors">
                <Phone size={14} className="shrink-0 text-accent" aria-hidden="true" />
                +212 5 22 54 87 80
              </a>
              <a href="mailto:contact@thales.ma" className="flex items-center gap-2.5 text-white/65 hover:text-white text-sm transition-colors">
                <Mail size={14} className="shrink-0 text-accent" aria-hidden="true" />
                contact@thales.ma
              </a>
              <a
                href="https://maps.app.goo.gl/XK8BzRFH58aUSTnU6"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-center sm:justify-start gap-2.5 text-white/65 hover:text-white text-sm transition-colors"
              >
                <MapPin size={14} className="shrink-0 text-accent mt-0.5" aria-hidden="true" />
                <span>310 Rue Hadj Omar Riffi,<br />Casablanca 20120</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col items-center sm:items-start">
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">Un projet de paramétrage paie ?</h4>
            <button
              onClick={() => scrollToForm("footer")}
              className="inline-flex items-center gap-2 bg-cta text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-cta-hover transition-colors cursor-pointer mb-5"
            >
              Demander un accompagnement <ArrowRight size={14} aria-hidden="true" />
            </button>
            <div className="flex flex-col items-center sm:items-start gap-2 text-xs">
              <Link href="/mentions-legales" className="text-white/50 hover:text-white/80 transition-colors">Mentions légales</Link>
              <Link href="/politique-de-confidentialite" className="text-white/50 hover:text-white/80 transition-colors">Politique de confidentialité</Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 text-center">
          <p className="text-white/55 text-xs">© {new Date().getFullYear()} Thalès Informatique. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────────────────────
   Barre mobile fixe
───────────────────────────────────────────────────────── */

function MobileStickyBar() {
  const { scrollToForm } = useIr2027();
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const el = document.getElementById("formulaire-final");
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 p-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] transition-transform duration-300 ${
        formVisible ? "translate-y-full" : "translate-y-0"
      }`}
    >
      <button
        onClick={() => scrollToForm("sticky-mobile")}
        className="w-full inline-flex items-center justify-center gap-2 bg-cta text-white font-bold py-3 rounded-xl cursor-pointer"
      >
        Demander un accompagnement
      </button>
    </div>
  );
}

const navItems = [
  { id: "chiffres-cles", label: "Chiffres clés" },
  { id: "bareme", label: "Barème" },
  { id: "trajectoire", label: "Trajectoire" },
  { id: "impact-entreprises", label: "Impact" },
  { id: "faq", label: "FAQ" },
];

/* ─────────────────────────────────────────────────────────
   Composant principal
───────────────────────────────────────────────────────── */

export default function Ir2027Client() {
  const router = useRouter();

  const [form, setForm] = useState<FormFields>({
    nom: "", fonction: "", entreprise: "", email: "", telephone: "", consentement: false, website: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const prefersReducedMotion = useReducedMotion();

  const setField = <K extends keyof FormFields>(key: K, value: FormFields[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const scrollToForm = (origin: string) => {
    track("cta_click", { origin, page: "ir-2027" });
    document.getElementById("formulaire-final")?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    track("nav_click", { section: id, page: "ir-2027" });
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (form.website) return; // honeypot rempli → bot
    if (!form.entreprise.trim()) {
      setErrorMsg("Merci d'indiquer votre entreprise.");
      return;
    }
    if (!form.fonction.trim()) {
      setErrorMsg("Merci d'indiquer votre fonction.");
      return;
    }
    if (!isMoroccanPhone(form.telephone)) {
      setErrorMsg("Merci d'indiquer un numéro marocain valide (06, 07, 05 ou +212).");
      return;
    }
    if (!form.consentement) {
      setErrorMsg("Merci d'accepter d'être recontacté·e pour continuer.");
      return;
    }

    setLoading(true);
    const utm = getUtmParams();
    const payload = {
      ...form,
      ...utm,
      page_url: typeof window !== "undefined" ? window.location.href : "",
      horodatage: new Date().toISOString(),
      source: "landing-ir-2027",
    };

    try {
      await fetch(process.env.NEXT_PUBLIC_GOOGLE_SHEET_IR2027_LEADS_URL!, { method: "POST", body: JSON.stringify(payload) });
      setLoading(false);
      router.push("/lp/ir-2027/merci");
    } catch (_) {
      setLoading(false);
      setErrorMsg("La connexion a été interrompue. Vos informations sont conservées — réessayez dans un instant.");
    }
  };

  const ctxValue: Ir2027ContextValue = {
    form, setField, loading, errorMsg, handleSubmit, scrollToForm,
  };

  return (
    <Ir2027Context.Provider value={ctxValue}>
      <main className="overflow-x-hidden bg-bg pb-20 lg:pb-0">
        <DisclaimerBar />
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <Link href="/" aria-label="Thalès Informatique" className="flex items-center shrink-0">
              <img
                src="https://res.cloudinary.com/dmutnjgp8/image/upload/v1780666585/thales_logo_bleu_petit_bjyxww.png"
                alt="Thalès Informatique"
                width={149}
                height={32}
                className="h-8 w-auto"
              />
            </Link>

            <nav aria-label="Sections de la page" className="hidden lg:flex items-center gap-6">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="text-sm font-semibold text-secondary hover:text-cta transition-colors cursor-pointer whitespace-nowrap"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <button
              onClick={() => scrollToForm("header")}
              className="inline-flex items-center gap-1.5 bg-cta text-white text-sm font-bold px-4 py-2.5 rounded-lg hover:bg-cta-hover transition-colors cursor-pointer shrink-0"
            >
              <span className="hidden sm:inline">Demander un accompagnement</span>
              <span className="sm:hidden">Nous contacter</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </header>

        <Hero />
        <ChiffresClesSection />
        <BaremeSection />
        <TimelineSection />
        <IndemnitesSection />
        <ImpactEntreprisesSection />
        <AccompagnementSection />
        <FormSection />
        <FaqSection />
        <LpFooter />
      </main>

      <MobileStickyBar />
    </Ir2027Context.Provider>
  );
}
