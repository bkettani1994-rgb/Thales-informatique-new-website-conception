"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { ChevronRight, Calendar, MapPin, Users, CheckCircle2, ArrowRight } from "lucide-react";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import EventGallery, { type GalleryImage } from "@/components/sections/EventGallery";

const galleryImages: GalleryImage[] = [
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796917185/01_Sage_Africa_Tour_Arrivee_Carre_dOr_t0vvmk.webp",
    alt: "Arrivée des participants au Carré d'Or pour Sage Africa Tour Casablanca 2026",
    caption: "Arrivée au Carré d'Or",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796917185/02_Sage_Africa_Tour_Accueil_tixmcq.webp",
    alt: "Accueil des participants lors de Sage Africa Tour Casablanca 2026",
    caption: "Accueil des participants",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796917184/03_Sage_Africa_Tour_Networking_fpomou.webp",
    alt: "Networking entre participants lors de Sage Africa Tour Casablanca 2026",
    caption: "Networking",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796917185/04_Sage_Africa_Tour_Keynote_Franck_Hourdin_msf26h.webp",
    alt: "Keynote de Franck Hourdin lors de Sage Africa Tour Casablanca 2026",
    caption: "Keynote de Franck Hourdin",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796917184/05_Sage_Africa_Tour_Facturation_electronique_DGI_m5shou.webp",
    alt: "Plénière sur la facturation électronique et la réforme DGI à Sage Africa Tour Casablanca 2026",
    caption: "Plénière facturation électronique & DGI",
  },
  {
    src: "https://res.cloudinary.com/dmutnjgp8/image/upload/v1796917185/06_Sage_Africa_Tour_Photocall_s5knuv.webp",
    alt: "Photocall de Sage Africa Tour Casablanca 2026",
    caption: "Photocall",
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
  "Une plénière pour décrypter la réforme de la facturation électronique au Maroc et le rôle de l'IA dans l'ERP",
  "Quatre ateliers thématiques au choix : PME, Grandes entreprises & ETI, RH, Experts-comptables",
  "Démonstrations en direct de Sage 100, de l'IA appliquée à la gestion et de Factorial RH",
  "Échanges directs avec nos experts, nos partenaires et d'autres dirigeants venus de tout le Maroc",
  "Un cocktail de clôture pour prolonger les échanges en toute convivialité",
];

export default function SageAfricaTourCasablanca2026Client() {
  const introRef = useRef(null);
  const recapRef = useRef(null);
  const ctaRef = useRef(null);
  const introInView = useInView(introRef, { once: true, margin: "-100px" });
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
            <span className="text-accent">Sage Africa Tour Casablanca 2026</span>
          </div>
          <span className="inline-flex items-center gap-2 bg-white/10 text-white/70 text-xs font-bold uppercase tracking-wide px-3 py-1.5 rounded-full mb-4">
            Événement terminé · Compte-rendu
          </span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Sage Africa Tour Casablanca 2026
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-lg text-white/70 max-w-2xl mb-8"
          >
            IA &amp; facturation électronique : Thalès Informatique a réuni dirigeants, DAF, DSI et experts-comptables
            pour prendre une longueur d&apos;avance sur la transformation digitale.
          </motion.p>
          <div className="flex flex-wrap gap-6 text-sm text-white/60">
            <span className="flex items-center gap-2"><Calendar size={16} className="text-accent" /> Mardi 08 décembre 2026</span>
            <span className="flex items-center gap-2"><MapPin size={16} className="text-accent" /> Le Carré d&apos;Or, Casablanca</span>
            <span className="flex items-center gap-2"><Users size={16} className="text-accent" /> Événement présentiel</span>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="py-16" ref={introRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div variants={fadeUp} initial="hidden" animate={introInView ? "visible" : "hidden"} className="max-w-3xl lg:mx-auto lg:text-center">
            <h2 className="text-2xl font-bold text-primary mb-5">Un après-midi dédié à l&apos;IA et à la facturation électronique</h2>
            <p className="text-secondary leading-relaxed mb-4">
              Le 8 décembre 2026, Thalès Informatique a organisé Sage Africa Tour Casablanca au Carré d&apos;Or, un événement
              consacré à deux sujets au cœur des préoccupations des entreprises marocaines : l&apos;intelligence artificielle
              dans la gestion d&apos;entreprise et la réforme de la facturation électronique.
            </p>
            <p className="text-secondary leading-relaxed">
              Dirigeants de PME, grandes entreprises et ETI, responsables RH et experts-comptables ont pu assister à une
              plénière, choisir un atelier thématique selon leur profil, et échanger avec nos équipes et nos partenaires
              autour d&apos;un cocktail de clôture.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-16 bg-white" ref={recapRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div variants={fadeUp} initial="hidden" animate={recapInView ? "visible" : "hidden"} className="mb-10 lg:max-w-2xl lg:mx-auto lg:text-center">
            <h2 className="text-2xl font-bold text-primary mb-2">Ce qu&apos;il fallait retenir</h2>
            <p className="text-secondary">Les temps forts de notre événement</p>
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
        title="Notre événement en images"
        subtitle="Quelques moments forts de Sage Africa Tour Casablanca 2026."
      />

      {/* CTA */}
      <section className="py-20" ref={ctaRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div variants={fadeUp} initial="hidden" animate={ctaInView ? "visible" : "hidden"}>
            <h2 className="text-2xl md:text-3xl font-bold text-primary mb-4">Vous n&apos;avez pas pu nous rejoindre ?</h2>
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
