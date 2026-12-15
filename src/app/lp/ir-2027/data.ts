// Données chiffrées de la réforme de l'IR — Loi de Finances 2027 (Maroc).
// Fichier sans "use client" : importable depuis le composant serveur (page.tsx — métadonnées, JSON-LD)
// et le composant client (Ir2027Client.tsx — rendu), pour une mise à jour centralisée et rapide
// dès la publication officielle du texte au Bulletin officiel.
//
// Sources (au 15/12/2026, avant publication au BO — chiffres provisoires susceptibles d'évoluer) :
// - https://www.challenge.ma/plf-2027-pourquoi-le-maroc-revoit-sa-fiscalite-et-durcit-les-regles-pour-les-entreprises-326286/
// - https://www.challenge.ma/loi-de-finances-2027-pourquoi-le-maroc-revoit-sa-fiscalite-et-durcit-les-regles-pour-les-entreprises-327856/

export const REFORM_STATUS = {
  loiNumero: "60-26",
  dateAdoption: "7 décembre 2026",
  statut: "en attente de publication au Bulletin officiel",
  note: "Les chiffres communiqués sur cette page sont provisoires et susceptibles d'évoluer jusqu'à la publication officielle du texte.",
};

// Seuil d'exonération annuel (revenu net imposable)
export const SEUIL_EXONERATION = {
  avant: 40_000,
  apres: 60_000,
  // Équivalent mensuel approximatif du nouveau seuil (60 000 / 12, arrondi)
  equivalentMensuelApprox: 5_000,
};

// Frais professionnels — déduction forfaitaire
export const FRAIS_PROFESSIONNELS = {
  avantLabel: "35 % (ou 25 % selon les cas)",
  apresTauxPct: 45,
  plafondAnnuel: 35_000,
};

// Barème cible à trois tranches — structure vers laquelle le texte converge.
// Important : le taux marginal (tranche la plus haute) ne s'applique pas intégralement
// dès 2027 à 30 % — voir TAUX_MARGINAL_TIMELINE pour la trajectoire réelle 2027-2031.
export const BAREME_CIBLE = [
  { min: 0, max: 60_000, tauxPct: 0, label: "Exonéré" },
  { min: 60_001, max: 150_000, tauxPct: 10, label: "10 %" },
  { min: 150_001, max: 500_000, tauxPct: 20, label: "20 %" },
  { min: 500_001, max: null, tauxPct: 30, label: "30 %" },
] as const;

// Trajectoire du taux marginal (tranche la plus haute) de 2027 à 2031.
// Seules les années pour lesquelles un taux a été communiqué par les sources sont renseignées ;
// 2028 reste à confirmer et n'est volontairement pas complété pour ne pas anticiper un chiffre non publié.
export const TAUX_MARGINAL_TIMELINE = [
  { annee: 2027, tauxPct: 37 as number | null, confirme: true },
  { annee: 2028, tauxPct: null as number | null, confirme: false },
  { annee: 2029, tauxPct: 35 as number | null, confirme: true },
  { annee: 2030, tauxPct: 30 as number | null, confirme: true },
  { annee: 2031, tauxPct: 30 as number | null, confirme: true },
];

// Indemnités permanentes — intégration progressive dans le revenu imposable
export const INDEMNITES_PERMANENTES = {
  anneeApplicationPleine: 2031,
  description:
    "Les indemnités permanentes versées aux salariés seront progressivement requalifiées en compléments de salaire imposables, avec une application pleine prévue en 2031.",
};

export const faqs: { q: string; a: string }[] = [
  {
    q: "La réforme de l'IR 2027 est-elle déjà applicable ?",
    a: "La Loi de Finances 2027 (n° 60-26) a été adoptée le 7 décembre 2026, mais elle reste en attente de publication au Bulletin officiel. Les chiffres présentés sur cette page sont donc provisoires et pourront évoluer d'ici son entrée en vigueur.",
  },
  {
    q: "Qui est concerné par le relèvement du seuil d'exonération ?",
    a: "Selon les éléments communiqués, le seuil d'exonération annuel passerait de 40 000 DH à 60 000 DH de revenu net imposable dès 2027, ce qui correspond à des salaires jusqu'à environ 5 000 DH par mois.",
  },
  {
    q: "Le nouveau barème à 30 % s'applique-t-il dès 2027 ?",
    a: "Non. Le barème cible à trois tranches (10 %, 20 %, 30 %) décrit la structure vers laquelle la fiscalité converge, mais le taux marginal (la tranche la plus haute) baisse progressivement : 37 % en 2027, 35 % en 2029, puis 30 % en 2030 et 2031.",
  },
  {
    q: "Qu'est-ce qui change pour les frais professionnels ?",
    a: "La déduction forfaitaire pour frais professionnels passerait à 45 %, avec un plafond annuel de 35 000 DH, contre 35 % ou 25 % selon les cas actuellement.",
  },
  {
    q: "Comment seront traitées les indemnités permanentes ?",
    a: "Elles seraient progressivement intégrées au revenu imposable comme des compléments de salaire, avec une application pleine prévue en 2031.",
  },
  {
    q: "Quel impact pour mon logiciel de paie ?",
    a: "Le nouveau seuil d'exonération, le nouveau barème, le nouveau taux de frais professionnels et l'intégration des indemnités permanentes nécessiteront un reparamétrage de votre logiciel de paie (Sage Paie & RH, Factorial...) dès la publication officielle du texte.",
  },
  {
    q: "Comment Thalès Informatique peut nous accompagner ?",
    a: "Nos consultants suivent l'évolution du texte et préparent le paramétrage de vos solutions Sage Paie & RH ou Factorial, afin que votre entreprise soit prête dès la publication officielle de la loi.",
  },
];
