// Données chiffrées de la réforme de l'IR — Loi de Finances 2027 (Maroc).
// Fichier sans "use client" : importable depuis le composant serveur (page.tsx — métadonnées, JSON-LD)
// et le composant client (Ir2027Client.tsx — rendu), pour une mise à jour centralisée et rapide.
//
// Loi de Finances n° 60-26 : adoptée le 7 décembre 2026, publiée au Bulletin officiel
// n° 7568 bis du 11 décembre 2026. Dernière actualisation de cette page : 17/12/2026.

export const REFORM_STATUS = {
  loiNumero: "60-26",
  dateAdoption: "7 décembre 2026",
  bulletinOfficielNumero: "7568 bis",
  datePublication: "11 décembre 2026",
  statut: "publiée au Bulletin officiel",
};

export const SOURCE_OFFICIELLE = {
  titre: "Bulletin Officiel du Royaume du Maroc",
  reference: `n° ${REFORM_STATUS.bulletinOfficielNumero} du ${REFORM_STATUS.datePublication}`,
  portail: "Secrétariat Général du Gouvernement (SGG)",
  url: "https://www.sgg.gov.ma",
  urlTexte: "https://www.sgg.gov.ma/BO/AR/3111/2026/BO_7568-bis_Ar.pdf",
};

// Seuil d'exonération annuel (revenu net imposable)
export const SEUIL_EXONERATION = {
  avant: 40_000,
  apres: 60_000,
  // Équivalent mensuel du nouveau seuil (60 000 / 12)
  equivalentMensuelApprox: 5_000,
};

// Frais professionnels — déduction forfaitaire (régime général)
export const FRAIS_PROFESSIONNELS = {
  avantLabel: "35 % (ou 25 % selon les cas)",
  apresTauxPct: 45,
  plafondAnnuel: 35_000,
  regime: "régime général",
};

// Barème applicable en 2027, tel que publié (cinq tranches).
// sommeADeduire : montant à soustraire du produit (revenu net imposable × tauxPct)
// pour obtenir directement l'IR dû sur la tranche — permet une vérification rapide
// et évite tout décalage entre le taux affiché et le montant correspondant.
export const BAREME_2027 = [
  { min: 0, max: 60_000, tauxPct: 0, label: "Exonéré", sommeADeduire: 0 },
  { min: 60_001, max: 80_000, tauxPct: 10, label: "10 %", sommeADeduire: 6_000 },
  { min: 80_001, max: 100_000, tauxPct: 20, label: "20 %", sommeADeduire: 14_000 },
  { min: 100_001, max: 180_000, tauxPct: 34, label: "34 %", sommeADeduire: 28_000 },
  { min: 180_001, max: null, tauxPct: 37, label: "37 %", sommeADeduire: 33_400 },
] as const;

// Barème définitif à trois tranches imposables, applicable à partir de 2031.
export const BAREME_2031 = [
  { min: 0, max: 60_000, tauxPct: 0, label: "Exonéré" },
  { min: 60_001, max: 150_000, tauxPct: 10, label: "10 %" },
  { min: 150_001, max: 500_000, tauxPct: 20, label: "20 %" },
  { min: 500_001, max: null, tauxPct: 30, label: "30 %" },
] as const;

export const BAREME_2031_ANNEE = 2031;

// Trajectoire du taux marginal (tranche la plus haute) de 2027 à 2031.
export const TAUX_MARGINAL_TIMELINE = [
  { annee: 2027, tauxPct: 37 },
  { annee: 2028, tauxPct: 37 },
  { annee: 2029, tauxPct: 35 },
  { annee: 2030, tauxPct: 30 },
  { annee: 2031, tauxPct: 30 },
];

// Frais professionnels remboursés aux salariés — la définition des indemnités imposables
// évolue dès 2027 ; des conditions d'exonération strictes s'appliquent à compter de 2030.
export const FRAIS_REMBOURSES = {
  anneeNouvelleDefinition: 2027,
  anneeNouvellesConditions: 2030,
  descriptionAvant:
    "Les frais professionnels remboursés aux salariés (déplacement, mission, représentation...) bénéficient d'une exonération sous les règles actuellement en vigueur.",
  descriptionApres:
    "Seules les indemnités correspondant à des frais effectifs et justifiés, engagés dans l'intérêt exclusif de l'employeur, pourront bénéficier de l'exonération. Les indemnités permanentes constitueront des compléments de salaire imposables.",
};

// Réduction d'IR pour charges de famille — par an et par personne à charge éligible
export const REDUCTION_CHARGES_FAMILLE = {
  avantMontantParPersonne: 600,
  montantParPersonne: 700,
  plafondAnnuel: 4_200,
};

// Exonération des indemnités de stage — plafond relevé pour les contrats éligibles
// conclus à compter du 1er janvier 2027.
export const EXONERATION_STAGE = {
  avantPlafondMensuelBrut: 6_000,
  plafondMensuelBrut: 8_000,
  dateEligibilite: "1er janvier 2027",
};

export const faqs: { q: string; a: string }[] = [
  {
    q: "Quand la réforme de l'IR 2027 entre-t-elle en vigueur ?",
    a: `La Loi de Finances 2027 (n° ${REFORM_STATUS.loiNumero}) a été publiée au Bulletin officiel n° ${REFORM_STATUS.bulletinOfficielNumero} le ${REFORM_STATUS.datePublication}. Les principales mesures relatives à l'IR salarial entrent en vigueur le 1er janvier 2027.`,
  },
  {
    q: "Qui est concerné par le relèvement du seuil d'exonération ?",
    a: "Le seuil d'exonération annuel passe de 40 000 DH à 60 000 DH de revenu net imposable dès 2027, soit un revenu net imposable mensuel de 5 000 DH.",
  },
  {
    q: "Quel est le nouveau barème applicable en 2027 ?",
    a: "Le barème 2027 comprend cinq tranches : exonération jusqu'à 60 000 DH, puis 10 % jusqu'à 80 000 DH, 20 % jusqu'à 100 000 DH, 34 % jusqu'à 180 000 DH et 37 % au-delà. Le barème définitif à trois tranches (10 %, 20 %, 30 %) s'appliquera à partir de 2031.",
  },
  {
    q: "Qu'est-ce qui change pour les frais professionnels ?",
    a: "Le taux de déduction forfaitaire pour frais professionnels (régime général) passe à 45 %, contre 35 % ou 25 % selon les cas auparavant. Le plafond annuel de 35 000 DH, déjà en vigueur avant la réforme, reste inchangé.",
  },
  {
    q: "Qu'est-ce qui change pour les frais professionnels remboursés aux salariés ?",
    a: "Dès 2027, la définition des indemnités imposables évolue. À compter de 2030, seules les indemnités correspondant à des frais effectifs et justifiés, engagés dans l'intérêt exclusif de l'employeur, resteront exonérées ; les indemnités permanentes constitueront des compléments de salaire imposables.",
  },
  {
    q: "Qu'est-ce que la réduction d'IR pour charges de famille ?",
    a: "Chaque personne à charge éligible ouvre droit à une réduction d'impôt de 700 DH par an, dans la limite d'un plafond annuel de 4 200 DH.",
  },
  {
    q: "Les indemnités de stage sont-elles exonérées ?",
    a: "Le plafond d'exonération des indemnités de stage passe de 6 000 à 8 000 DH bruts par mois, pour les contrats éligibles conclus à compter du 1er janvier 2027.",
  },
  {
    q: "Quel impact pour mon logiciel de paie ?",
    a: "Le nouveau seuil d'exonération, le nouveau barème, le taux de frais professionnels, la réduction pour charges de famille et l'exonération des indemnités de stage nécessitent un reparamétrage de votre logiciel de paie (Sage Paie & RH, Factorial...).",
  },
  {
    q: "Comment Thalès Informatique peut nous accompagner ?",
    a: "Nos consultants paramètrent dès maintenant vos solutions Sage Paie & RH ou Factorial pour intégrer l'ensemble des dispositions de la loi, et vous accompagnent sur les prochaines échéances (2028, 2029, 2030, 2031).",
  },
];
