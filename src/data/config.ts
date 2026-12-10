// Configuration générale du site. Modifier ici, jamais dans les composants.

export const SITE = {
  nom: "Greenpact",
  url: "https://www.greenpact.fr",
  description:
    "Holding d'investissement à impact, Greenpact réunit entrepreneurs, dirigeants et family offices pour financer, via deux startup studios et des participations directes, une économie européenne plus compétitive, plus souveraine et plus durable.",
  // Description courte (≤ 155 caractères) pour Google et les partages.
  descriptionGoogle:
    "Holding d'investissement à impact, Greenpact finance une économie européenne plus compétitive, souveraine et durable, via deux startup studios.",
  tagline: "Reconstruire l’économie réelle en Europe",
  contact: {
    email: "Laurent@greenpact.fr",
    emailEmmanuel: "Emmanuel@greenpact.fr",
    rendezVous: "https://fantastical.app/LaurentGERAY",
    linkedin: "https://www.linkedin.com/company/greenpactstudio/posts/",
  },
  podcast: {
    nom: "REGEN",
    apple: "https://podcasts.apple.com/fr/podcast/regen/id1784416624",
    // Obtenu via https://itunes.apple.com/lookup?id=1784416624 (champ feedUrl)
    rss: "https://anchor.fm/s/fe58efb8/podcast/rss",
    appleId: "1784416624",
  },
};

// Espace investisseur : le bouton de l'en-tête mène directement à l'application
// des actionnaires, publiée dans www/actionnaires par le dépôt greenpact-investisseurs
// (mise en ligne automatique à chaque fusion), qui s'ouvre sur la page de connexion.
// Ce site ne contient plus de copie de l'espace : elle écrasait la version en ligne.
// L'ancienne adresse /espace-investisseur/ y est redirigée (public/.htaccess).
export const ESPACE_INVESTISSEUR = {
  href: "/actionnaires/",
  label: "Espace investisseur",
};

// Les 7 pages du site, dans l'ordre de l'en-tête.
export const NAV = [
  { href: "/", label: "Le Modèle" },
  { href: "/these-investissement/", label: "Thèse d'investissement" },
  { href: "/these-impact/", label: "Thèse d'impact" },
  { href: "/equipe/", label: "Équipe" },
  { href: "/portfolio/", label: "Portfolio" },
  { href: "/actualites/", label: "Médias" },
  { href: "/devenir-investisseur/", label: "Devenir investisseur" },
] as const;

// Anciennes ancres du site mono-page → nouvelles pages.
export const ANCIENNES_ANCRES: Record<string, string> = {
  "#vision": "/",
  "#markets": "/these-investissement/",
  "#performance": "/these-investissement/",
  "#portfolio": "/portfolio/",
  "#startups": "/portfolio/",
  "#impact": "/these-impact/",
  "#team": "/equipe/",
  "#investors": "/devenir-investisseur/",
  "#contact": "/devenir-investisseur/",
};

export const MENTIONS_REGLEMENTAIRES =
  "Ce document est un document marketing, non réglementaire, et n'est pas approuvé par l'Autorité des marchés financiers. Les informations contenues sont fournies à titre indicatif et ne constituent pas une garantie de performance future. GREENPACT décline toute responsabilité quant à l'exactitude ou l'exhaustivité des informations. Le projet d'investissement ne bénéficiera d'aucune garantie ou protection et comportera un risque de perte en capital, limité à l'investissement initial, et une période de blocage minimum. Les performances passées ne préjugent pas des performances futures.";

// Pages légales, reliées dans le footer et le sitemap.
export const PAGES_LEGALES = [
  { href: "/mentions-legales/", label: "Mentions légales" },
  { href: "/confidentialite/", label: "Politique de confidentialité" },
  { href: "/conditions-utilisation/", label: "CGU" },
] as const;
