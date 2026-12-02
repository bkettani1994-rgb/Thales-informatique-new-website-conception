import type { Metadata } from "next";
import SageFutureForPartnersClient from "./SageFutureForPartnersClient";

export const metadata: Metadata = {
  title: "Sage Future for Partners Amsterdam 2026 : Africa Partner of the Year",
  description:
    "Retour sur Sage Future for Partners Amsterdam 2026 : Thalès Informatique y a reçu le trophée Africa Partner of the Year. Découvrez notre compte-rendu.",
  alternates: {
    canonical: "/evenements/sage-future-for-partners",
  },
};

export default function Page() {
  return <SageFutureForPartnersClient />;
}
