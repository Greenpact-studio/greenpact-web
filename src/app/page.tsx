import type { Metadata } from "next";
import { HeroPhoto } from "@/components/HeroPhoto";
import { Hero } from "@/components/accueil/Hero";
import { VideoPresentation } from "@/components/accueil/VideoPresentation";
import { RecitModele } from "@/components/accueil/RecitModele";
import { Chiffres } from "@/components/accueil/Chiffres";
import { VentureStudio } from "@/components/accueil/VentureStudio";
import { Renvois } from "@/components/Renvois";
import { SITE } from "@/data/config";

export const metadata: Metadata = {
  title: { absolute: "Greenpact | Holding d'investissement à impact et venture studios" },
  description: SITE.descriptionGoogle,
  alternates: { canonical: "/" },
};

export default function Accueil() {
  return (
    <>
      {/* Seule image préchargée du site : la photo d'accueil (hissée dans <head> par React). */}
      <link rel="preload" as="image" href="/images/hero-foret.webp" fetchPriority="high" />
      <HeroPhoto />
      <Hero />
      <VideoPresentation />
      <RecitModele />
      <Chiffres />
      <VentureStudio />
      <Renvois
        items={[
          {
            href: "/these-investissement/",
            titre: "Thèse d'investissement",
            texte: "Pourquoi et où nous investissons.",
            image: "/images/entree-these.webp",
            alt: "Lignes à haute tension au-dessus d'un champ de blé",
          },
          {
            href: "/portfolio/",
            titre: "Portfolio",
            texte: "Participations directes et startups des studios.",
            image: "/images/entree-portfolio-2.webp",
            alt: "Opérateurs sur une ligne de production",
          },
          {
            href: "/devenir-investisseur/",
            titre: "Devenir investisseur",
            texte: "Un double retour sur investissement : financier et à impact.",
            image: "/images/entree-investir.webp",
            alt: "Champ de blé doré surplombant un lac",
          },
        ]}
      />
    </>
  );
}
