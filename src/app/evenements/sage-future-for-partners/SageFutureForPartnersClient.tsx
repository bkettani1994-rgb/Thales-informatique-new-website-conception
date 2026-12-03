"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { ChevronRight, Calendar, MapPin, Users, CheckCircle2, ArrowRight, Trophy } from "lucide-react";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import EventGallery, { type GalleryImage } from "@/components/sections/EventGallery";

const galleryImages: GalleryImage[] = [
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796288517/Fa%C3%A7ade_d_un_b%C3%A2timent_historique_%C3%A0_Amsterdam_lors_du_Sage_Future_for_Partners_2026_lfurit.webp",
    alt: "Façade d'un bâtiment historique à Amsterdam lors du Sage Future for Partners 2026",
    caption: "Façade d'un bâtiment historique à Amsterdam",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796288518/Table_ronde_r%C3%A9unissant_les_intervenants_du_Sage_Future_for_Partners_2026_%C3%A0_Amsterdam_gj12qi.webp",
    alt: "Table ronde réunissant les intervenants du Sage Future for Partners 2026 à Amsterdam",
    caption: "Table ronde avec les intervenants",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796288516/Pr%C3%A9sentation_sur_sc%C3%A8ne_lors_du_Sage_Future_for_Partners_2026_%C3%A0_Amsterdam_b1inbr.webp",
    alt: "Présentation sur scène lors du Sage Future for Partners 2026 à Amsterdam",
    caption: "Présentation sur scène",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796288516/Conf%C3%A9rence_internationale_Sage_Future_for_Partners_2026_%C3%A0_Amsterdam_vgekdm.webp",
    alt: "Conférence internationale Sage Future for Partners 2026 à Amsterdam",
    caption: "Conférence internationale Sage Future for Partners",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796288517/Thal%C3%A8s_Informatique_r%C3%A9compens%C3%A9e_par_le_troph%C3%A9e_Africa_Partner_of_the_Year_2026_de_Sage_ndjn5y.webp",
    alt: "Thalès Informatique récompensée par le trophée Africa Partner of the Year 2026 de Sage",
    caption: "Remise du trophée Africa Partner of the Year",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796288516/C%C3%A9l%C3%A9bration_du_troph%C3%A9e_Africa_Partner_of_the_Year_2026_remport%C3%A9_par_Thal%C3%A8s_Informatique_org90t.webp",
    alt: "Célébration du trophée Africa Partner of the Year 2026 remporté par Thalès Informatique",
    caption: "Célébration de la victoire",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796288516/Soir%C3%A9e_networking_des_partenaires_Sage_lors_du_Sage_Future_for_Partners_2026_mobxx8.webp",
    alt: "Soirée networking des partenaires Sage lors du Sage Future for Partners 2026",
    caption: "Soirée networking des partenaires",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const highlights = [
  "Remise du trophée Africa Partner of the Year, récompensant notre croissance et notre impact sur le marché africain",
  "Keynotes sur la feuille de route produit Sage et les priorités stratégiques pour l'écosystème partenaires",
  "Échanges avec les équipes Sage EMEA et les autres partenaires certifiés venus de toute la région",
  "Sessions dédiées à l'IA, à la facturation électronique et aux nouveaux usages des solutions Sage",
  "Networking avec des partenaires et éditeurs internationaux au Beurs van Berlage",
];

export default function SageFutureForPartnersClient() {
  const introRef = useRef(null);
  const trophyRef = useRef(null);
  const recapRef = useRef(null);
  const ctaRef = useRef(null);
  const introInView = useInView(introRef, { once: true, margin: "-100px" });
  const trophyInView = useInView(trophyRef, { once: true, margin: "-100px" });
  const recapInView = useInView(recapRef, { once: true, margin: "-100px" });
  const ctaInView = useInView(ctaRef, { once: true, margin: "-100px" });

  return (
    <main className="overflow-x-hidden bg-bg">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-20 bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-white/50 mb-6">
            <Link href="/" className="hover:text-white transition-colors">Accueil</Link>
            <ChevronRight size={14} />
            <Link href="/evenements" className="hover:text-white transition-colors">Événements</Link>
            <ChevronRight size={14} />
            <span className="text-accent">Sage Future for Partners</span>
          </div>
          <span className="inline-flex items-center gap-2 bg-amber-400/15 text-amber-300 text-xs font-bold uppercase tracking-wide px-3 py-1.5 rounded-full mb-4">
            <Trophy size={13} /> Événement terminé · Africa Partner of the Year
          </span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Sage Future for Partners Amsterdam 2026
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-lg text-white/70 max-w-2xl mb-8"
          >
            Thalès Informatique a représenté le Maroc et l'Afrique à la conférence internationale des partenaires Sage,
            et y a reçu le trophée Africa Partner of the Year.
          </motion.p>
          <div className="flex flex-wrap gap-6 text-sm text-white/60">
            <span className="flex items-center gap-2"><Calendar size={16} className="text-accent" /> 9 au 11 novembre 2026</span>
            <span className="flex items-center gap-2"><MapPin size={16} className="text-accent" /> Beurs van Berlage, Amsterdam</span>
            <span className="flex items-center gap-2"><Users size={16} className="text-accent" /> Conférence internationale partenaires Sage</span>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="py-16" ref={introRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div variants={fadeUp} initial="hidden" animate={introInView ? "visible" : "hidden"} className="max-w-3xl lg:mx-auto lg:text-center">
            <h2 className="text-2xl font-bold text-primary mb-5">Trois jours au cœur de l&apos;écosystème Sage</h2>
            <p className="text-secondary leading-relaxed mb-4">
              Du 9 au 11 novembre 2026, Thalès Informatique a participé à Sage Future for Partners, la conférence qui
              réunit chaque année les partenaires Sage d&apos;Europe, du Moyen-Orient et d&apos;Afrique au Beurs van Berlage,
              à Amsterdam. Trois jours de keynotes, d&apos;ateliers et de rencontres autour des priorités stratégiques de
              l&apos;écosystème Sage.
            </p>
            <p className="text-secondary leading-relaxed">
              Cette édition restera particulière pour nos équipes : Thalès Informatique y a reçu le trophée{" "}
              <strong className="text-primary">Africa Partner of the Year</strong>, qui récompense notre croissance, la
              qualité de nos déploiements et notre rôle moteur dans la transformation digitale des entreprises au Maroc
              et sur le continent africain.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Trophée */}
      <section className="py-16 bg-gradient-to-br from-primary via-cta to-accent" ref={trophyRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate={trophyInView ? "visible" : "hidden"}
            className="max-w-2xl mx-auto text-center"
          >
            <span className="w-16 h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-5">
              <Trophy size={28} className="text-amber-300" aria-hidden="true" />
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Africa Partner of the Year</h2>
            <p className="text-white/80 leading-relaxed mb-8">
              Ce trophée distingue le partenaire Sage ayant eu l&apos;impact le plus marquant sur le marché africain.
              Il récompense l&apos;engagement de nos équipes, la confiance de nos clients et plus de 30 ans
              d&apos;accompagnement des entreprises dans leur transformation digitale.
            </p>
            <Link
              href="/trophees"
              className="inline-flex items-center gap-2 bg-white text-cta font-semibold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors duration-200"
            >
              Voir tous nos trophées
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-16 bg-white" ref={recapRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div variants={fadeUp} initial="hidden" animate={recapInView ? "visible" : "hidden"} className="mb-10 lg:max-w-2xl lg:mx-auto lg:text-center">
            <h2 className="text-2xl font-bold text-primary mb-2">Ce qu&apos;il fallait retenir</h2>
            <p className="text-secondary">Les temps forts de notre participation</p>
          </motion.div>
          <motion.div
            variants={stagger}
            initial="hidden"
            animate={recapInView ? "visible" : "hidden"}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl lg:mx-auto"
          >
            {highlights.map((item) => (
              <motion.div key={item} variants={fadeUp} className="flex items-start gap-3 p-4 bg-bg-base rounded-xl border border-border">
                <CheckCircle2 size={18} className="text-slate-500 mt-0.5 shrink-0" />
                <span className="text-sm text-secondary leading-relaxed">{item}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Gallery */}
      <EventGallery
        images={galleryImages}
        title="Notre présence en images"
        subtitle="Quelques moments forts de la participation de Thalès Informatique à Sage Future for Partners Amsterdam 2026."
      />

      {/* CTA */}
      <section className="py-20" ref={ctaRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div variants={fadeUp} initial="hidden" animate={ctaInView ? "visible" : "hidden"}>
            <h2 className="text-2xl md:text-3xl font-bold text-primary mb-4">Envie d&apos;en savoir plus sur nos solutions Sage ?</h2>
            <p className="text-secondary mb-8 max-w-xl mx-auto">
              Échangeons dès maintenant sur vos projets de transformation digitale avec nos consultants.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/contact" className="inline-flex items-center gap-2 px-8 py-4 bg-cta text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors duration-200">
                Nous contacter
                <ChevronRight size={18} />
              </Link>
              <Link href="/evenements" className="inline-flex items-center gap-2 px-8 py-4 border border-border text-primary font-semibold rounded-xl hover:border-cta hover:text-cta transition-colors duration-200">
                Voir tous les événements
                <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
