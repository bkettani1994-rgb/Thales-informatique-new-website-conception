"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, Clock, MapPin, Video, Users, ArrowRight, ChevronLeft, ChevronRight, EyeOff } from "lucide-react";

type EventCategory = "evenement" | "webinaire" | "atelier";

type EventItem = {
  title: string;
  subtitle: string;
  dateLabel: string;
  timeLabel?: string;
  location: string;
  category: EventCategory;
  past: boolean;
  teaser: boolean;
  color: string;
  image?: string;
  ctaLabel?: string;
  href?: string;
};

const events: EventItem[] = [
  {
    title: "Sage Africa Tour Casablanca 2026",
    subtitle: "IA & facturation électronique : prenez une longueur d'avance.",
    dateLabel: "Mardi 8 décembre 2026",
    timeLabel: "14h30 – 18h00",
    location: "Le Carré d'Or, Casablanca",
    category: "evenement",
    past: false,
    teaser: false,
    color: "bg-cta",
    image: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1795193890/le-carre-dor-1_yr45pd.webp",
    ctaLabel: "S'inscrire",
    href: "/lp/sage-africa-tour",
  },
  {
    title: "Sage Future for Partners Amsterdam 2026",
    subtitle: "Thalès Informatique y a reçu le trophée Africa Partner of the Year.",
    dateLabel: "09 au 11 novembre 2026",
    location: "Beurs van Berlage, Amsterdam",
    category: "evenement",
    past: true,
    teaser: false,
    color: "bg-amber-500",
    image: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796288516/Pr%C3%A9sentation_sur_sc%C3%A8ne_lors_du_Sage_Future_for_Partners_2026_%C3%A0_Amsterdam_b1inbr.webp",
    href: "/evenements/sage-future-for-partners",
  },
  {
    title: "Gitex Africa Morocco 2026",
    subtitle: "Le plus grand salon technologique d'Afrique.",
    dateLabel: "07 au 09 avril 2026",
    location: "Marrakech",
    category: "evenement",
    past: true,
    teaser: false,
    color: "bg-slate-500",
    image: "/images/events/gitex-africa-morocco-2026.webp",
    href: "/evenements/gitex-africa-morocco-2026",
  },
  {
    title: "Comment la stratégie RH et le SIRH soutiennent la croissance des entreprises",
    subtitle: "En partenariat avec Sage, Factorial et Héliolys.",
    dateLabel: "13 mai 2026",
    location: "Hôtel Onomo, Casablanca",
    category: "evenement",
    past: true,
    teaser: false,
    color: "bg-teal-600",
    image: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1781598299/3_u5sutq.jpg",
    href: "/evenements/strategie-rh-sirh-croissance",
  },
  {
    title: "Sage 100 Expérience Édition : votre solution réinventée",
    subtitle: "Votre solution de gestion, réinventée.",
    dateLabel: "09 septembre 2026",
    location: "En ligne",
    category: "webinaire",
    past: true,
    teaser: false,
    color: "bg-blue-700",
    image: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796313645/banniere_event_sage_100_experience_thales_informatique_wqja6w.png",
    href: "/evenements/webinaire-sage-100-experience",
  },
  {
    title: "Webinaire : Optimisez votre clôture comptable avec l'IA",
    subtitle: "120 places disponibles.",
    dateLabel: "18 juin 2026",
    location: "Zoom",
    category: "webinaire",
    past: false,
    teaser: true,
    color: "bg-blue-600",
  },
  {
    title: "Forum ERP Casablanca : L'avenir de la gestion d'entreprise",
    subtitle: "L'avenir de la gestion d'entreprise.",
    dateLabel: "25 juin 2026",
    location: "Hôtel Sofitel, Casablanca",
    category: "evenement",
    past: false,
    teaser: true,
    color: "bg-violet-600",
  },
  {
    title: "Atelier : Pilotage de la performance avec les tableaux de bord BI",
    subtitle: "30 places limitées.",
    dateLabel: "10 juillet 2026",
    location: "Thalès Informatique, Casablanca",
    category: "atelier",
    past: false,
    teaser: true,
    color: "bg-emerald-600",
  },
];

const filters: { key: "tous" | EventCategory; label: string; icon?: typeof Calendar }[] = [
  { key: "tous", label: "Tous" },
  { key: "evenement", label: "Événements", icon: Calendar },
  { key: "webinaire", label: "Webinaires", icon: Video },
  { key: "atelier", label: "Ateliers", icon: Users },
];

export default function Events() {
  const [filter, setFilter] = useState<"tous" | EventCategory>("tous");
  const [current, setCurrent] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(1);
  const trackRef = useRef<HTMLDivElement>(null);

  const items = filter === "tous" ? events : events.filter((e) => e.category === filter);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w >= 1024) setItemsPerView(3);
      else if (w >= 640) setItemsPerView(2);
      else setItemsPerView(1);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const pages = Math.max(1, items.length - itemsPerView + 1);

  useEffect(() => {
    setCurrent(0);
    trackRef.current?.scrollTo({ left: 0 });
  }, [filter]);

  useEffect(() => {
    if (current > pages - 1) setCurrent(pages - 1);
  }, [pages, current]);

  const scrollToIndex = (index: number) => {
    setCurrent(index);
    if (!trackRef.current) return;
    const card = trackRef.current.children[index] as HTMLElement;
    if (card) trackRef.current.scrollTo({ left: card.offsetLeft, behavior: "smooth" });
  };

  const prev = () => scrollToIndex((current - 1 + pages) % pages);
  const next = () => scrollToIndex((current + 1) % pages);

  return (
    <section className="py-24 bg-bg-base" id="evenements">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <span className="inline-block text-xs font-semibold text-cta uppercase tracking-widest mb-3">
            Agenda
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-primary tracking-tight">
            Événements & webinaires
          </h2>
          <p className="mt-3 text-base text-secondary max-w-lg leading-relaxed">
            Participez à nos événements pour rester à la pointe de
            l'innovation et échanger avec nos experts.
          </p>
        </motion.div>

        {/* Filters + CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold border transition-colors duration-200 cursor-pointer ${
                  filter === f.key
                    ? "bg-cta text-white border-cta"
                    : "bg-white text-primary border-slate-200 hover:border-cta/40"
                }`}
              >
                {f.icon && <f.icon size={15} />}
                {f.label}
              </button>
            ))}
          </div>
          <Link
            href="/evenements"
            className="group inline-flex items-center gap-2 text-cta text-sm font-semibold hover:text-cta-hover transition-colors duration-200 cursor-pointer shrink-0"
          >
            Voir tous les événements
            <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
        </div>

        {/* Carousel */}
        <div className="relative">
          <div
            ref={trackRef}
            className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {items.map((event) => {
              const cardInner = (
                <>
                  {/* Image / color band */}
                  <div className="relative h-56 sm:h-60 overflow-hidden">
                    {event.image ? (
                      <img
                        src={event.image}
                        alt={event.title}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className={`absolute inset-0 ${event.color}`} />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-cta/10" />
                    <div className="absolute inset-0 bg-primary/25 mix-blend-multiply" />

                    <span
                      className={`absolute top-4 left-4 text-xs font-bold px-3 py-1.5 rounded-full ${
                        event.past ? "bg-white/90 text-primary" : "bg-cta text-white"
                      }`}
                    >
                      {event.past ? "Passé" : "À venir"}
                    </span>

                    <div className="absolute bottom-5 left-5 right-5">
                      <div className="flex items-end min-h-[2.5rem] sm:min-h-[3rem] mb-2.5">
                        <h3 className="text-white text-lg sm:text-xl font-bold leading-tight line-clamp-2">{event.title}</h3>
                      </div>
                      <span className="block w-10 h-1 bg-cta rounded-full" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-sm text-secondary mb-4 leading-relaxed line-clamp-2 min-h-[2.5rem]">{event.subtitle}</p>

                    <div className="flex flex-col gap-1.5 text-xs text-secondary mb-5 pb-5 border-b border-slate-100">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-slate-400 shrink-0" /> {event.dateLabel}
                      </span>
                      {event.timeLabel && (
                        <span className="flex items-center gap-1.5">
                          <Clock size={13} className="text-slate-400 shrink-0" /> {event.timeLabel}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <MapPin size={13} className="text-slate-400 shrink-0" /> {event.location}
                      </span>
                    </div>

                    <div className="mt-auto">
                      {event.teaser ? (
                        <span className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-secondary/50 border border-dashed border-slate-200 rounded-full py-3 select-none">
                          Bientôt révélé
                        </span>
                      ) : event.past ? (
                        <Link
                          href={event.href!}
                          className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-cta border border-cta/30 rounded-full py-3 hover:bg-cta hover:text-white transition-all duration-200"
                        >
                          Voir le compte-rendu
                          <ArrowRight size={14} />
                        </Link>
                      ) : (
                        <Link
                          href={event.href!}
                          className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-white bg-cta rounded-full py-3 hover:bg-cta-hover transition-all duration-200"
                        >
                          {event.ctaLabel}
                          <ArrowRight size={14} />
                        </Link>
                      )}
                    </div>
                  </div>
                </>
              );

              return (
                <div
                  key={event.title}
                  className="group relative bg-white border border-border rounded-3xl overflow-hidden flex-shrink-0 snap-start w-[85vw] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] flex flex-col"
                >
                  {event.teaser ? (
                    <>
                      <div className="blur-sm select-none pointer-events-none h-full flex flex-col">{cardInner}</div>
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/30">
                        <span className="flex items-center gap-2 bg-white border border-border shadow-sm text-[11px] font-bold uppercase tracking-wide text-secondary px-4 py-2 rounded-full">
                          <EyeOff size={13} />
                          Bientôt révélé
                        </span>
                      </div>
                    </>
                  ) : (
                    cardInner
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination controls */}
          <div className="flex items-center justify-center gap-4 mt-10">
            <button
              onClick={prev}
              className="w-10 h-10 rounded-full border border-slate-200 hover:border-cta/40 bg-white hover:bg-blue-50 text-primary flex items-center justify-center transition-all duration-200 cursor-pointer"
              aria-label="Précédent"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="flex gap-2">
              {Array.from({ length: pages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => scrollToIndex(i)}
                  className={`transition-all duration-300 rounded-full cursor-pointer ${
                    i === current ? "w-6 h-2 bg-cta" : "w-2 h-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                  aria-label={`Page ${i + 1}`}
                />
              ))}
            </div>

            <button
              onClick={next}
              className="w-10 h-10 rounded-full border border-slate-200 hover:border-cta/40 bg-white hover:bg-blue-50 text-primary flex items-center justify-center transition-all duration-200 cursor-pointer"
              aria-label="Suivant"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
