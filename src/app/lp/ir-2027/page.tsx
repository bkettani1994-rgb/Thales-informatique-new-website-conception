import type { Metadata } from "next";
import Ir2027Client from "./Ir2027Client";
import { faqs, REFORM_STATUS } from "./data";

const SITE_URL = "https://thales.ma";
const OG_IMAGE = "https://res.cloudinary.com/dmutnjgp8/image/upload/v1780666585/thales_logo_bleu_petit_bjyxww.png";
const TITLE = "Réforme de l'IR 2027 au Maroc : nouveau barème et impact paie | Thalès Informatique";
const DESCRIPTION =
  "Loi de Finances 2027 (BO n° 7568 bis) : nouveau barème de l'IR, seuil d'exonération à 60 000 DH, frais professionnels à 45 %, réduction pour charges de famille. Anticipez l'impact sur votre paie.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/lp/ir-2027" },
  // Page pédagogique destinée au référencement naturel — indexée, contrairement aux landing pages publicitaires du site.
  robots: { index: true, follow: true },
  openGraph: {
    type: "article",
    locale: "fr_MA",
    url: `${SITE_URL}/lp/ir-2027`,
    siteName: "Thalès Informatique",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Réforme de l'IR 2027 — Thalès Informatique" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: TITLE,
  description: DESCRIPTION,
  url: `${SITE_URL}/lp/ir-2027`,
  inLanguage: "fr-MA",
  about: `Loi de Finances 2027 n° ${REFORM_STATUS.loiNumero} — réforme de l'impôt sur le revenu au Maroc`,
  datePublished: "2026-12-11",
  dateModified: "2026-12-17",
  publisher: {
    "@type": "Organization",
    name: "Thalès Informatique",
    url: SITE_URL,
  },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <Ir2027Client />
    </>
  );
}
