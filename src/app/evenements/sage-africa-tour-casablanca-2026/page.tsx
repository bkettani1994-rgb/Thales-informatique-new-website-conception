import type { Metadata } from "next";
import SageAfricaTourCasablanca2026Client from "./SageAfricaTourCasablanca2026Client";

export const metadata: Metadata = {
  title: "Sage Africa Tour Casablanca 2026 : retour sur notre événement",
  description:
    "Retour sur Sage Africa Tour Casablanca 2026 : IA, facturation électronique et ateliers thématiques avec Thalès Informatique. Découvrez notre compte-rendu.",
  alternates: {
    canonical: "/evenements/sage-africa-tour-casablanca-2026",
  },
};

export default function Page() {
  return <SageAfricaTourCasablanca2026Client />;
}
