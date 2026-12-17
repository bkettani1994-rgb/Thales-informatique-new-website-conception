"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Loader2,
  Percent,
  TrendingDown,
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
  Calendar,
  BarChart3,
  GraduationCap,
  ExternalLink,
  Trophy,
} from "lucide-react";
import {
  REFORM_STATUS,
  SOURCE_OFFICIELLE,
  SEUIL_EXONERATION,
  FRAIS_PROFESSIONNELS,
  BAREME_2027,
  BAREME_2031,
  BAREME_2031_ANNEE,
  TAUX_MARGINAL_TIMELINE,
  FRAIS_REMBOURSES,
  REDUCTION_CHARGES_FAMILLE,
  EXONERATION_STAGE,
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
  telephone: string;
  email: string;
  fonction: string;
  entreprise: string;
  nombreBasesDonnees: string;
  dateSouhaitee: string;
  creneauSouhaite: string;
  consentement: boolean;
  website: string; // honeypot
};

function isMoroccanPhone(phone: string) {
  const clean = phone.replace(/[\s.-]/g, "");
  return /^(0[5-7]\d{8}|\+212[5-7]\d{8})$/.test(clean);
}

// Créneaux proposés (heure de Casablanca, hors pause déjeuner).
const CRENEAUX_HORAIRES = [
  "09h00 – 10h00",
  "10h00 – 11h00",
  "11h00 – 12h00",
  "14h00 – 15h00",
  "15h00 – 16h00",
  "16h00 – 17h00",
  "17h00 – 18h00",
];

/** Premier jour ouvré (lundi-vendredi) à partir de demain, au format yyyy-mm-dd pour l'input date. */
function firstBusinessDayIso() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** true si la date (yyyy-mm-dd) tombe un samedi ou un dimanche. */
function isWeekend(dateStr: string) {
  if (!dateStr) return false;
  const day = new Date(`${dateStr}T00:00:00`).getDay();
  return day === 0 || day === 6;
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
  // La valeur finale est affichée dès le rendu initial (SSR compris), pour qu'elle soit
  // présente dans le HTML même sans JavaScript ; l'effet ci-dessous rejoue uniquement,
  // à l'affichage, un comptage visuel de 0 jusqu'à cette même valeur.
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (!inView || reduced) return;
    // Nombre d'étapes volontairement limité (plutôt qu'un setState à chaque frame)
    // pour éviter de saturer le thread principal sous contrainte CPU.
    const steps = 24;
    let current = 0;
    setValue(0);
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
   Bandeau d'information légale — référence de publication au Bulletin officiel
───────────────────────────────────────────────────────── */

function DisclaimerBar() {
  return (
    <div className="bg-cta">
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-2 lg:py-2.5 flex items-center justify-center gap-2 lg:gap-3">
        <span className="shrink-0 w-6 h-6 lg:w-7 lg:h-7 rounded-full bg-white/15 flex items-center justify-center">
          <Megaphone size={13} className="text-accent lg:hidden" aria-hidden="true" />
          <Megaphone size={14} className="hidden lg:block text-accent" aria-hidden="true" />
        </span>

        <p className="text-[11px] sm:text-xs lg:text-sm text-white leading-snug lg:whitespace-nowrap min-w-0 text-center">
          <span className="font-bold">
            <span className="hidden lg:inline">
              Loi de Finances 2027 n° {REFORM_STATUS.loiNumero} publiée au BO n° {REFORM_STATUS.bulletinOfficielNumero}
            </span>
            <span className="lg:hidden">Loi de Finances 2027 n° {REFORM_STATUS.loiNumero} publiée au BO n° {REFORM_STATUS.bulletinOfficielNumero}</span>
          </span>
          <span className="text-white/90"> du {REFORM_STATUS.datePublication}.</span>
        </p>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Hero
───────────────────────────────────────────────────────── */

const heroTrustItems = [
  { icon: ShieldCheck, text: "Conforme au texte publié au Bulletin officiel" },
  { icon: RefreshCcw, text: "Données à jour" },
  { icon: Cog, text: "Paramétrage Sage Paie & Factorial" },
];

const HERO_BG_DESKTOP =
  "https://res.cloudinary.com/dmutnjgp8/image/upload/v1797509128/R%C3%A9forme_de_l_IR_2027_au_Maroc_qvabys.webp";
const HERO_BG_MOBILE =
  "https://res.cloudinary.com/dmutnjgp8/image/upload/v1797354019/R%C3%A9forme_de_l_IR_2027___votre_paie_%C3%A9volue_Thales_Informatique_rdf2mc.webp";

function Hero() {
  const { scrollToForm } = useIr2027();

  return (
    <section className="bg-primary" id="hero">
      {/* Bannière — image seule, sans recadrage : la hauteur de la section suit la hauteur réelle de l'image */}
      <img
        src={HERO_BG_MOBILE}
        alt="Réforme de l'IR 2027 : votre paie évolue — Thalès Informatique"
        width={1080}
        height={1350}
        className="block lg:hidden w-full h-auto"
      />
      <img
        src={HERO_BG_DESKTOP}
        alt="Réforme de l'IR 2027 au Maroc — Thalès Informatique"
        width={1920}
        height={773}
        className="hidden lg:block w-full h-auto"
      />

      {/* Contenu conservé pour le référencement et l'accessibilité (la bannière porte déjà le message visuellement) */}
      <div className="sr-only">
        <span>Loi de Finances 2027 · Réforme de l&apos;IR</span>
        <h1>
          L&apos;impôt sur le revenu change en 2027.{" "}
          <span>Votre paie doit changer avec lui.</span>
        </h1>
        <p>
          Seuil d&apos;exonération relevé à 60 000 DH, nouveau barème progressif à cinq tranches, frais
          professionnels revalorisés à 45 %, réduction pour charges de famille et exonération des indemnités de
          stage : la réforme de l&apos;IR, publiée par la Loi de Finances 2027, transforme le bulletin de paie de
          vos salariés. Thalès Informatique vous aide à anticiper.
        </p>
        <button onClick={() => scrollToForm("hero")}>Demander un accompagnement</button>
        <ul>
          {heroTrustItems.map((t) => (
            <li key={t.text}>{t.text}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Chiffres clés — stats animées
───────────────────────────────────────────────────────── */

function ChiffresClesSection() {
  return (
    <section className="relative overflow-hidden py-16 lg:py-20 bg-white" id="chiffres-cles">
      {/* Vagues décoratives */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-24 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(56,189,248,.14) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(3,105,161,.10) 0%, transparent 70%)" }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-cta uppercase tracking-widest">Les chiffres clés de la réforme</p>
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center mb-10">
            Trois changements à anticiper <span className="text-cta">dès maintenant.</span>
          </h2>
        </FadeIn>

        <div className="grid sm:grid-cols-3 gap-5">
          <FadeIn delay={0}>
            <div className="relative overflow-hidden card-hover bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/70 h-full p-6 sm:p-7 text-center">
              <div
                aria-hidden="true"
                className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(56,189,248,.16) 0%, transparent 70%)" }}
              />
              <span className="relative inline-flex w-14 h-14 rounded-2xl bg-accent/10 items-center justify-center mb-4">
                <Banknote size={26} className="text-cta" aria-hidden="true" />
              </span>
              <p className="relative text-sm font-bold text-primary mb-3">Seuil d&apos;exonération</p>
              <p className="relative inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-accent/10 text-3xl sm:text-4xl font-black text-primary mb-3">
                <CountUp target={SEUIL_EXONERATION.apres} suffix=" DH" />
              </p>
              <p className="relative text-xs text-secondary leading-relaxed">
                contre {formatNumber(SEUIL_EXONERATION.avant)} DH aujourd&apos;hui — soit un revenu net imposable mensuel de{" "}
                {formatNumber(SEUIL_EXONERATION.equivalentMensuelApprox)} DH
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="relative overflow-hidden card-hover bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/70 h-full p-6 sm:p-7 text-center">
              <div
                aria-hidden="true"
                className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(56,189,248,.16) 0%, transparent 70%)" }}
              />
              <span className="relative inline-flex w-14 h-14 rounded-2xl bg-accent/10 items-center justify-center mb-4">
                <Percent size={26} className="text-cta" aria-hidden="true" />
              </span>
              <p className="relative text-sm font-bold text-primary mb-3">Frais professionnels</p>
              <p className="relative inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-accent/10 text-3xl sm:text-4xl font-black text-primary mb-3">
                <CountUp target={FRAIS_PROFESSIONNELS.apresTauxPct} suffix=" %" />
              </p>
              <p className="relative text-xs text-secondary leading-relaxed">
                de déduction forfaitaire ({FRAIS_PROFESSIONNELS.regime}), contre {FRAIS_PROFESSIONNELS.avantLabel} auparavant
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="relative overflow-hidden card-hover bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/70 h-full p-6 sm:p-7 text-center">
              <div
                aria-hidden="true"
                className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(56,189,248,.16) 0%, transparent 70%)" }}
              />
              <span className="relative inline-flex w-14 h-14 rounded-2xl bg-accent/10 items-center justify-center mb-4">
                <Scale size={26} className="text-cta" aria-hidden="true" />
              </span>
              <p className="relative text-sm font-bold text-primary mb-3">Plafond annuel</p>
              <p className="relative inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-accent/10 text-3xl sm:text-4xl font-black text-primary mb-3">
                <CountUp target={FRAIS_PROFESSIONNELS.plafondAnnuel} suffix=" DH" />
              </p>
              <p className="relative text-xs text-secondary leading-relaxed">
                plafond inchangé, applicable au nouveau taux de {FRAIS_PROFESSIONNELS.apresTauxPct} %
              </p>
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
  const widths = [22, 12, 10, 18, 38];
  const colors = ["bg-slate-200", "bg-accent/50", "bg-accent/80", "bg-cta", "bg-cta-hover"];
  // Graduations alignées sur les mêmes bornes cumulées que les blocs colorés ci-dessus
  // (et non réparties uniformément), pour éviter tout décalage visuel avec le tableau des tranches.
  const axisLabels = ["0", "60k", "80k", "100k", "180k DH", "+"];
  const boundaries = widths.reduce<number[]>((acc, w) => [...acc, (acc[acc.length - 1] ?? 0) + w], [0]);

  return (
    <div ref={ref}>
      <div className="flex w-full h-10 sm:h-12 rounded-xl overflow-hidden border border-slate-200">
        {BAREME_2027.map((t, i) => (
          <motion.div
            key={t.label}
            initial={reduced ? false : { width: 0 }}
            animate={inView ? { width: `${widths[i]}%` } : {}}
            transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
            style={reduced ? { width: `${widths[i]}%` } : undefined}
            className={`h-full flex items-center justify-center ${colors[i]}`}
          >
            <span className={`text-[10px] sm:text-xs font-bold ${i === 0 ? "text-slate-500" : "text-white"}`}>
              {t.label}
            </span>
          </motion.div>
        ))}
      </div>
      <div className="relative mt-2 h-4 text-[9px] sm:text-xs text-secondary">
        {axisLabels.map((label, i) => (
          <span
            key={label}
            className="absolute whitespace-nowrap"
            style={{
              left: `${boundaries[i]}%`,
              transform: i === 0 ? "translateX(0)" : i === axisLabels.length - 1 ? "translateX(-100%)" : "translateX(-50%)",
            }}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function BaremeSection() {
  return (
    <section className="py-16 lg:py-20 bg-cta" id="bareme">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="w-8 h-0.5 bg-accent rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-accent uppercase tracking-widest">Le nouveau barème de l&apos;IR</p>
            <span className="w-8 h-0.5 bg-accent rounded-full" aria-hidden="true" />
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-center mb-4">
            <span className="text-white">Un barème progressif</span>
            <br />
            <span className="text-accent">dès 2027.</span>
          </h2>
          <p className="text-white/80 leading-relaxed max-w-2xl mx-auto text-center mb-12">
            Le barème 2027 comprend cinq tranches, de l&apos;exonération totale jusqu&apos;à 60 000 DH au taux
            marginal de 37 % au-delà de 180 000 DH. Le barème définitif à trois tranches imposables ({BAREME_2031[1].tauxPct} %,{" "}
            {BAREME_2031[2].tauxPct} %, {BAREME_2031[3].tauxPct} %) s&apos;appliquera à partir de {BAREME_2031_ANNEE}{" "}
            (voir la trajectoire ci-dessous).
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-10">
            <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-4">Barème 2027 — tranches annuelles</p>
            <BaremeBarVisual />
            <div className="mt-8 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th scope="col" className="text-left font-bold text-primary py-3 pr-3">
                      Tranche de revenu net imposable annuel (DH)
                    </th>
                    <th scope="col" className="text-right font-bold text-primary py-3 px-3">
                      Taux marginal
                    </th>
                    <th scope="col" className="text-right font-bold text-primary py-3 pl-3">
                      Somme à déduire (DH)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {BAREME_2027.map((t) => (
                    <tr key={t.label} className="border-b border-slate-100 last:border-0">
                      <td className="py-3 pr-3 text-primary">
                        {t.max === null
                          ? `Au-delà de ${formatNumber(t.min - 1)}`
                          : `${formatNumber(t.min)} à ${formatNumber(t.max)}`}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-cta">
                        {t.tauxPct} % {t.tauxPct === 0 && <span className="font-normal text-secondary">(Exonéré)</span>}
                      </td>
                      <td className="py-3 pl-3 text-right text-primary">{formatNumber(t.sommeADeduire)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="grid sm:grid-cols-2 gap-5 mb-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-6">
              <p className="text-xs font-bold text-white/70 uppercase tracking-widest mb-4">Avant</p>
              <ul className="space-y-3 text-sm text-white">
                <li className="flex items-center justify-between gap-3">
                  <span className="text-white/70">Seuil d&apos;exonération</span>
                  <span className="font-bold">{formatNumber(SEUIL_EXONERATION.avant)} DH</span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-white/70">Frais professionnels</span>
                  <span className="font-bold">
                    {FRAIS_PROFESSIONNELS.avantLabel} (plafond {formatNumber(FRAIS_PROFESSIONNELS.plafondAnnuel)} DH)
                  </span>
                </li>
              </ul>
            </div>
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <p className="text-xs font-bold text-cta uppercase tracking-widest mb-4">Après (barème 2027)</p>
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

        <FadeIn delay={0.2}>
          <div className="flex items-center justify-center gap-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-4 text-center">
            <Scale size={18} className="text-accent shrink-0" aria-hidden="true" />
            <p className="text-sm text-white">
              À partir de <span className="font-bold text-accent">{BAREME_2031_ANNEE}</span> : barème définitif à
              trois tranches imposables ({BAREME_2031[1].tauxPct} %, {BAREME_2031[2].tauxPct} %, {BAREME_2031[3].tauxPct} %).
            </p>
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
    <section className="relative overflow-hidden py-16 lg:py-20 bg-white" id="trajectoire">
      {/* Vagues décoratives */}
      <div
        aria-hidden="true"
        className="absolute -top-20 -right-20 w-72 h-72 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(56,189,248,.14) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(3,105,161,.10) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(56,189,248,.18) 0%, transparent 70%)" }}
      />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <FadeIn>
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="w-8 h-0.5 bg-accent rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-accent uppercase tracking-widest">Évolution du taux marginal</p>
            <span className="w-8 h-0.5 bg-accent rounded-full" aria-hidden="true" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            <span className="text-primary">Une baisse progressive, </span>
            <span className="text-cta">de 2027 à 2031.</span>
          </h2>
          <p className="text-secondary max-w-2xl mx-auto mb-12">
            Cliquez sur une année pour voir le taux marginal (tranche la plus élevée) applicable.
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="relative mb-10">
            <div className="absolute top-6 sm:top-7 left-0 right-0 h-0.5 bg-accent/25" aria-hidden="true" />
            <div className="relative grid grid-cols-5">
              {TAUX_MARGINAL_TIMELINE.map((t, i) => (
                <button
                  key={t.annee}
                  onClick={() => setSelected(i)}
                  className="flex flex-col items-center cursor-pointer group"
                  aria-pressed={selected === i}
                >
                  <span
                    className={`relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold border-2 transition-all duration-200 ${
                      selected === i
                        ? "bg-gradient-to-br from-cta to-cta-hover border-cta text-white shadow-lg shadow-cta/30 scale-110"
                        : "bg-white border-accent/40 text-primary group-hover:border-cta"
                    }`}
                  >
                    {t.annee}
                  </span>
                  <svg
                    width="10" height="6" viewBox="0 0 10 6" fill="currentColor" aria-hidden="true"
                    className={`mt-1 transition-colors duration-200 ${selected === i ? "text-cta" : "text-accent/40"}`}
                  >
                    <path d="M5 6L0 0h10z" />
                  </svg>
                  <span
                    className={`mt-1 inline-flex items-center justify-center px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors duration-200 ${
                      selected === i ? "bg-cta text-white" : "bg-accent/10 text-primary"
                    }`}
                  >
                    {t.tauxPct} %
                  </span>
                </button>
              ))}
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="relative overflow-hidden bg-bg rounded-2xl p-6 sm:p-8 min-h-[140px] flex items-center justify-center">
            <div className="relative flex items-center gap-4 sm:gap-5">
              <span className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-accent/10 flex items-center justify-center">
                <TrendingDown size={24} className="text-cta sm:hidden" aria-hidden="true" />
                <TrendingDown size={26} className="hidden sm:block text-cta" aria-hidden="true" />
              </span>
              <span className="hidden sm:block w-px h-12 bg-slate-200 shrink-0" aria-hidden="true" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.annee}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="text-left"
                >
                  <p className="text-sm text-secondary mb-1">Taux marginal en {active.annee}</p>
                  <p className="text-4xl sm:text-5xl font-black text-cta">{active.tauxPct} %</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Frais professionnels remboursés
───────────────────────────────────────────────────────── */

function IndemnitesSection() {
  return (
    <section className="relative overflow-hidden py-16 lg:py-20 bg-cta" id="indemnites">
      {/* Vagues décoratives */}
      <div
        aria-hidden="true"
        className="absolute -top-20 -left-20 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(255,255,255,.08) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(255,255,255,.06) 0%, transparent 70%)" }}
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="w-8 h-0.5 bg-accent rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-accent uppercase tracking-widest">Frais professionnels remboursés</p>
            <span className="w-8 h-0.5 bg-accent rounded-full" aria-hidden="true" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold leading-tight text-center mb-4">
            <span className="text-white">De nouvelles conditions d&apos;exonération</span>
            <br />
            <span className="text-accent">à partir de {FRAIS_REMBOURSES.anneeNouvellesConditions}.</span>
          </h2>
          <p className="text-white/80 leading-relaxed max-w-2xl mx-auto text-center mb-12">
            La définition des indemnités imposables évolue dès {FRAIS_REMBOURSES.anneeNouvelleDefinition}. À compter
            de {FRAIS_REMBOURSES.anneeNouvellesConditions}, seules les indemnités correspondant à des frais effectifs
            et justifiés resteront exonérées.
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="relative grid gap-4 lg:grid-cols-2 lg:gap-0 mb-10">
            <div className="relative overflow-hidden bg-white rounded-2xl shadow-lg shadow-black/20 p-6 sm:p-7 lg:mr-5">
              <div
                aria-hidden="true"
                className="absolute -bottom-7 -right-7 w-28 h-28 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(56,189,248,.14) 0%, transparent 70%)" }}
              />
              <div className="relative flex items-start gap-4">
                <span className="shrink-0 w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center">
                  <Banknote size={22} className="text-cta" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-primary text-base sm:text-lg mb-2">Aujourd&apos;hui</h3>
                  <p className="text-sm text-secondary leading-relaxed">{FRAIS_REMBOURSES.descriptionAvant}</p>
                </div>
              </div>
            </div>

            {/* Flèche mobile */}
            <div className="flex lg:hidden justify-center -my-2">
              <span className="w-10 h-10 rounded-full bg-cta border-2 border-white shadow-lg shadow-primary/20 flex items-center justify-center rotate-90">
                <ArrowRight size={18} className="text-white" aria-hidden="true" />
              </span>
            </div>

            <div className="relative overflow-hidden bg-white rounded-2xl shadow-lg shadow-black/20 p-6 sm:p-7 lg:ml-5">
              <div
                aria-hidden="true"
                className="absolute -bottom-7 -right-7 w-28 h-28 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(3,105,161,.14) 0%, transparent 70%)" }}
              />
              <div className="relative flex items-start gap-4">
                <span className="shrink-0 w-12 h-12 rounded-2xl bg-cta/10 flex items-center justify-center">
                  <BarChart3 size={22} className="text-cta" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-primary text-base sm:text-lg mb-2">
                    À partir de <span className="text-cta">{FRAIS_REMBOURSES.anneeNouvellesConditions}</span>
                  </h3>
                  <p className="text-sm text-secondary leading-relaxed">
                    Seules les indemnités correspondant à des{" "}
                    <span className="bg-accent/20 text-primary font-semibold px-1.5 py-0.5 rounded">
                      frais effectifs et justifiés
                    </span>
                    , engagés dans l&apos;intérêt exclusif de l&apos;employeur, resteront exonérées. Les indemnités
                    permanentes constitueront des compléments de salaire imposables.
                  </p>
                </div>
              </div>
            </div>

            {/* Flèche desktop, centrée entre les deux cartes */}
            <div
              className="hidden lg:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-cta border-2 border-white shadow-lg shadow-primary/20 items-center justify-center z-10"
              aria-hidden="true"
            >
              <ArrowRight size={14} className="text-white" />
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 bg-white rounded-2xl shadow-lg shadow-black/20 px-6 py-5">
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <Calendar size={18} className="text-cta" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-primary whitespace-nowrap">Échéance</span>
            </div>

            <div className="relative h-2 w-full sm:flex-1 rounded-full bg-slate-200">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "100%" }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent to-cta"
              />
              <motion.span
                initial={{ left: "0%" }}
                whileInView={{ left: "100%" }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 1, ease: "easeOut" }}
                style={{ transform: "translate(-50%, -50%)" }}
                className="absolute top-1/2 w-4 h-4 rounded-full bg-cta border-2 border-white shadow-md"
                aria-hidden="true"
              />
            </div>

            <span className="hidden sm:block w-px h-10 bg-slate-200 shrink-0" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-center sm:text-left shrink-0 whitespace-nowrap">
              <span className="font-bold text-primary">
                {FRAIS_REMBOURSES.anneeNouvelleDefinition} → {FRAIS_REMBOURSES.anneeNouvellesConditions} :{" "}
              </span>
              <span className="font-bold text-cta">conditions renforcées</span>
            </p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Autres mesures — charges de famille & indemnités de stage
───────────────────────────────────────────────────────── */

function AutresMesuresSection() {
  return (
    <section className="relative overflow-hidden py-16 lg:py-20 bg-bg" id="autres-mesures">
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(56,189,248,.13) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(3,105,161,.10) 0%, transparent 70%)" }}
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-cta uppercase tracking-widest">Autres mesures de la réforme</p>
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center mb-10">
            Deux mesures supplémentaires <span className="text-cta">à connaître.</span>
          </h2>
        </FadeIn>

        <div className="grid sm:grid-cols-2 gap-5">
          <FadeIn delay={0}>
            <div className="relative overflow-hidden card-hover bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/70 h-full p-6 sm:p-7">
              <div
                aria-hidden="true"
                className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(56,189,248,.16) 0%, transparent 70%)" }}
              />
              <div className="relative flex items-start gap-4">
                <span className="shrink-0 w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center">
                  <Users size={22} className="text-cta" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-primary text-base sm:text-lg mb-2">Réduction pour charges de famille</h3>
                  <p className="text-sm text-secondary leading-relaxed">
                    Chaque personne à charge éligible ouvre droit à une réduction d&apos;impôt de{" "}
                    <span className="font-bold text-cta">{REDUCTION_CHARGES_FAMILLE.montantParPersonne} DH par an</span>,
                    dans la limite d&apos;un plafond annuel de{" "}
                    <span className="font-bold text-cta">{formatNumber(REDUCTION_CHARGES_FAMILLE.plafondAnnuel)} DH</span>.
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="relative overflow-hidden card-hover bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/70 h-full p-6 sm:p-7">
              <div
                aria-hidden="true"
                className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(56,189,248,.16) 0%, transparent 70%)" }}
              />
              <div className="relative flex items-start gap-4">
                <span className="shrink-0 w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center">
                  <GraduationCap size={22} className="text-cta" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-primary text-base sm:text-lg mb-2">Exonération des indemnités de stage</h3>
                  <p className="text-sm text-secondary leading-relaxed">
                    Pour les contrats éligibles conclus à compter du{" "}
                    <span className="font-bold text-cta">{EXONERATION_STAGE.dateEligibilite}</span>, le plafond
                    d&apos;exonération passe de {formatNumber(EXONERATION_STAGE.avantPlafondMensuelBrut)} à{" "}
                    <span className="font-bold text-cta">{formatNumber(EXONERATION_STAGE.plafondMensuelBrut)} DH</span> bruts
                    par mois.
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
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
    desc: "Intégrer les cinq tranches 2027, la trajectoire de taux marginal et la réduction pour charges de famille.",
  },
  {
    icon: Percent,
    title: "Ajuster les frais professionnels",
    desc: "Appliquer le nouveau taux de déduction de 45 % (le plafond annuel de 35 000 DH reste inchangé).",
  },
  {
    icon: FileText,
    title: "Revoir les frais professionnels remboursés",
    desc: "Anticiper les nouvelles conditions d'exonération applicables à partir de 2030.",
  },
  {
    icon: Megaphone,
    title: "Communiquer en interne",
    desc: "Informer vos salariés de l'impact de la réforme sur leur bulletin de paie.",
  },
  {
    icon: RefreshCcw,
    title: "Suivre les prochaines échéances",
    desc: "Préparer les évolutions de taux et de barème prévues en 2028, 2029, 2030 et 2031.",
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
    desc: "Un suivi continu des textes d'application pour anticiper chaque échéance (2028, 2029, 2030, 2031).",
  },
];

const proofStats = [
  { icon: Clock, value: "30 ans", label: "d'expertise Sage au Maroc" },
  { icon: Trophy, value: "Africa Partner of the Year 2026", label: "distinction Sage" },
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
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-center sm:justify-center gap-6 sm:gap-x-10 sm:gap-y-5 bg-white rounded-2xl border border-slate-200 px-6 py-6">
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
            type="text" placeholder="Nom complet *" required value={form.nom}
            onChange={(e) => setField("nom", e.target.value)}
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

        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text" placeholder="Fonction *" required value={form.fonction}
            onChange={(e) => setField("fonction", e.target.value)}
            className={fieldClass}
          />
          <input
            type="text" placeholder="Entreprise *" required value={form.entreprise}
            onChange={(e) => setField("entreprise", e.target.value)}
            className={fieldClass}
          />
        </div>

        <input
          type="number" min="1" placeholder="Nombre de bases de données (optionnel)" value={form.nombreBasesDonnees}
          onChange={(e) => setField("nombreBasesDonnees", e.target.value)}
          className={fieldClass}
        />

        <div className="rounded-xl border border-slate-200 bg-bg/60 p-3.5">
          <p className="flex items-center gap-2 text-xs font-bold text-primary mb-2.5">
            <Calendar size={14} className="text-cta shrink-0" aria-hidden="true" />
            Réservez un créneau d&apos;échange (optionnel)
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="date-souhaitee-ir2027" className="block text-[11px] font-semibold text-secondary mb-1">
                Date souhaitée
              </label>
              <div className="relative">
                <input
                  id="date-souhaitee-ir2027"
                  type="date"
                  value={form.dateSouhaitee}
                  min={firstBusinessDayIso()}
                  onChange={(e) => setField("dateSouhaitee", e.target.value)}
                  className={`${fieldClass} peer block ${form.dateSouhaitee ? "" : "text-transparent focus:text-primary"}`}
                />
                {/* Repli visuel pour les navigateurs (Safari iOS notamment) qui n'affichent aucun
                    indice de format sur un champ date vide : masqué dès que l'utilisateur saisit
                    une valeur ou donne le focus au champ. */}
                {!form.dateSouhaitee && (
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-sm text-slate-400 pointer-events-none peer-focus:hidden">
                    jj / mm / aaaa
                  </span>
                )}
              </div>
            </div>
            <div>
              <label htmlFor="creneau-souhaite-ir2027" className="block text-[11px] font-semibold text-secondary mb-1">
                Créneau horaire
              </label>
              <select
                id="creneau-souhaite-ir2027"
                value={form.creneauSouhaite}
                onChange={(e) => setField("creneauSouhaite", e.target.value)}
                className={`${fieldClass} block`}
              >
                <option value="">Choisir un créneau</option>
                {CRENEAUX_HORAIRES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-[11px] text-secondary mt-2">
            Du lundi au vendredi. Un consultant confirme le créneau par téléphone ou email.
          </p>
        </div>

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
    <section className="py-16 lg:py-20 bg-cta" id="formulaire-section">
      <div className="max-w-md lg:max-w-xl mx-auto px-4 sm:px-6">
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
   Sources officielles
───────────────────────────────────────────────────────── */

function SourcesOfficiellesSection() {
  return (
    <section className="py-16 lg:py-20 bg-white" id="sources">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-8 h-0.5 bg-cta rounded-full" aria-hidden="true" />
            <p className="text-xs font-bold text-cta uppercase tracking-widest">Sources officielles</p>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center mb-10">
            Un texte publié, une information vérifiable.
          </h2>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="bg-bg rounded-2xl border border-slate-200 p-6 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="shrink-0 w-12 h-12 rounded-2xl bg-cta/10 flex items-center justify-center">
                <FileText size={22} className="text-cta" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-bold text-primary text-base mb-1">
                  Loi de Finances 2027 n° {REFORM_STATUS.loiNumero}
                </h3>
                <p className="text-sm text-secondary leading-relaxed mb-3">
                  Publiée au {SOURCE_OFFICIELLE.titre}, {SOURCE_OFFICIELLE.reference}.
                </p>
                <div className="flex flex-col gap-2">
                  <a
                    href={SOURCE_OFFICIELLE.urlTexte}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-cta hover:text-cta-hover transition-colors"
                  >
                    Télécharger le texte publié (PDF)
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                  <a
                    href={SOURCE_OFFICIELLE.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-cta hover:text-cta-hover transition-colors"
                  >
                    Consulter le portail du {SOURCE_OFFICIELLE.portail}
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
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
  { id: "sources", label: "Sources" },
];

/* ─────────────────────────────────────────────────────────
   Composant principal
───────────────────────────────────────────────────────── */

export default function Ir2027Client() {
  const router = useRouter();

  const [form, setForm] = useState<FormFields>({
    nom: "", telephone: "", email: "", fonction: "", entreprise: "", nombreBasesDonnees: "",
    dateSouhaitee: "", creneauSouhaite: "", consentement: false, website: "",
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
    if (isWeekend(form.dateSouhaitee)) {
      setErrorMsg("Merci de choisir une date en semaine (du lundi au vendredi).");
      return;
    }
    if (form.dateSouhaitee && !form.creneauSouhaite) {
      setErrorMsg("Merci de choisir un créneau horaire pour la date sélectionnée.");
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
        <AutresMesuresSection />
        <ImpactEntreprisesSection />
        <AccompagnementSection />
        <FormSection />
        <FaqSection />
        <SourcesOfficiellesSection />
        <LpFooter />
      </main>

      <MobileStickyBar />
    </Ir2027Context.Provider>
  );
}
