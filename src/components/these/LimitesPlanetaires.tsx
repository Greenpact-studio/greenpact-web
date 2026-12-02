"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./LimitesPlanetaires.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Les 9 limites planétaires en une roue interactive : chaque secteur est une limite,
 * le cercle marque la limite de sécurité. Les secteurs qui le dépassent sont franchis.
 * Aucune valeur chiffrée n'est représentée : seule la position par rapport au seuil compte
 * (source : Stockholm Resilience Centre, Planetary Health Check 2025).
 */
type Limite = { id: string; nom: string; franchie: boolean; texte: string };

const LIMITES: Limite[] = [
  {
    id: "climat",
    nom: "Changement climatique",
    franchie: true,
    texte:
      "La concentration de CO₂ et le déséquilibre énergétique de la Terre. Cette limite conditionne la stabilité de presque toutes les autres.",
  },
  {
    id: "biosphere",
    nom: "Intégrité de la biosphère",
    franchie: true,
    texte:
      "La diversité du vivant et le bon fonctionnement des écosystèmes. Les espèces disparaissent beaucoup plus vite que le rythme naturel.",
  },
  {
    id: "sols",
    nom: "Usage des sols",
    franchie: true,
    texte:
      "Les forêts converties en cultures, en pâturages ou en villes. Les forêts restantes régulent moins bien le climat et le cycle de l'eau.",
  },
  {
    id: "eau",
    nom: "Eau douce",
    franchie: true,
    texte:
      "L'eau des rivières et l'humidité des sols. Leurs cycles s'écartent nettement de l'équilibre qui a permis l'agriculture et les villes.",
  },
  {
    id: "azote",
    nom: "Azote et phosphore",
    franchie: true,
    texte:
      "Les engrais en excès ruissellent vers les rivières et les mers, où ils privent la vie aquatique d'oxygène.",
  },
  {
    id: "entites",
    nom: "Nouvelles entités",
    franchie: true,
    texte:
      "Plastiques, produits chimiques de synthèse et polluants éternels. Ils sont produits plus vite que leurs effets ne peuvent être évalués.",
  },
  {
    id: "oceans",
    nom: "Acidification des océans",
    franchie: true,
    texte:
      "Les océans absorbent une partie de notre CO₂ et deviennent plus acides. Coraux et coquillages en souffrent en premier. Cette limite est franchie depuis 2025.",
  },
  {
    id: "ozone",
    nom: "Couche d'ozone",
    franchie: false,
    texte:
      "La couche d'ozone se reconstitue depuis le protocole de Montréal. C'est la preuve qu'une action collective peut ramener une limite dans la zone de sécurité.",
  },
  {
    id: "aerosols",
    nom: "Aérosols atmosphériques",
    franchie: false,
    texte:
      "Les particules en suspension dans l'air, qui perturbent les moussons et la santé. La limite est respectée à l'échelle mondiale mais dépassée dans certaines régions.",
  },
];

const ETUDE = {
  id: "etude",
  texte:
    "Les scientifiques étudient l'ajout d'une dixième limite. Les pistes examinées concernent la cryosphère, c'est-à-dire les glaciers, la banquise, la neige et le pergélisol, ainsi que l'oxygène des océans et des lacs.",
};

// Géométrie de la roue (viewBox 400 × 400)
const C = 200;
const R_CENTRE = 44;
const R_SEUIL = 118;
const R_SOUS = 100;
const R_AU_DELA = 178;
const ECART = 2.2; // demi-espace entre deux secteurs, en degrés

function point(r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`;
}
function secteur(r1: number, r2: number, a1: number, a2: number) {
  return `M ${point(r1, a1)} L ${point(r2, a1)} A ${r2} ${r2} 0 0 1 ${point(r2, a2)} L ${point(r1, a2)} A ${r1} ${r1} 0 0 0 ${point(r1, a1)} Z`;
}

export function LimitesPlanetaires() {
  const racine = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState<string>("climat");
  const pas = 360 / LIMITES.length;
  const fiche = actif === ETUDE.id ? null : LIMITES.find((l) => l.id === actif);
  const bouton = (id: string, nom: string, classe = "") => (
    <button
      type="button"
      className={`${styles.choix} ${classe}`}
      aria-pressed={actif === id}
      onClick={() => setActif(id)}
      onMouseEnter={() => setActif(id)}
    >
      {nom}
    </button>
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(racine);
        const tl = gsap.timeline({ scrollTrigger: { trigger: racine.current, start: "top 70%", once: true } });
        tl.from(q("[data-centre]"), { scale: 0, svgOrigin: `${C} ${C}`, duration: 0.7, ease: "power3.out" })
          .from(q("[data-seuil]"), { strokeDashoffset: 2 * Math.PI * R_SEUIL, duration: 1, ease: "power2.inOut" }, 0.2)
          .from(q("[data-secteur]"), { scale: 0, svgOrigin: `${C} ${C}`, duration: 0.9, stagger: 0.09, ease: "power3.out" }, 0.5)
          .from(q("[data-panneau]"), { opacity: 0, y: 16, duration: 0.8, ease: "power2.out" }, 0.6);
      });
    }, racine);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={racine} className={styles.module}>
      <div className={styles.roue}>
        <svg viewBox="0 0 400 400" role="img" aria-label="Roue des neuf limites planétaires : sept secteurs dépassent le cercle de sécurité, deux restent à l'intérieur.">
          {LIMITES.map((l, i) => {
            const a1 = i * pas + ECART;
            const a2 = (i + 1) * pas - ECART;
            const etat = actif === l.id ? styles.secteurActif : actif === ETUDE.id ? styles.secteurAttenue : "";
            return (
              <path
                key={l.id}
                data-secteur
                d={secteur(R_CENTRE + 6, l.franchie ? R_AU_DELA : R_SOUS, a1, a2)}
                className={`${styles.secteur} ${l.franchie ? styles.franchie : styles.respectee} ${etat}`}
                onMouseEnter={() => setActif(l.id)}
                onClick={() => setActif(l.id)}
              />
            );
          })}
          <circle
            data-seuil
            cx={C}
            cy={C}
            r={R_SEUIL}
            className={`${styles.seuil} ${actif === ETUDE.id ? styles.seuilEtude : ""}`}
            strokeDasharray={2 * Math.PI * R_SEUIL}
          />
          <circle data-centre cx={C} cy={C} r={R_CENTRE} className={styles.centre} />
        </svg>
        <p className={styles.legende}>
          Le cercle marque la limite de sécurité. Un secteur qui le dépasse signale une limite franchie.
        </p>
      </div>

      <div data-panneau className={styles.panneau}>
        <p className={styles.intro}>
          Les limites planétaires désignent les neuf grands équilibres qui gardent la Terre stable depuis la fin de la
          dernière glaciation. Au-delà de chaque seuil, le risque de changements brutaux et difficiles à inverser
          augmente.
        </p>

        <div className={styles.groupes}>
          <div>
            <p className={styles.groupeTitre}>Sept limites franchies</p>
            <ul className={styles.liste}>
              {LIMITES.filter((l) => l.franchie).map((l) => (
                <li key={l.id}>{bouton(l.id, l.nom)}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className={styles.groupeTitre}>Deux limites encore respectées</p>
            <ul className={styles.liste}>
              {LIMITES.filter((l) => !l.franchie).map((l) => (
                <li key={l.id}>{bouton(l.id, l.nom, styles.choixRespecte)}</li>
              ))}
            </ul>
            <p className={`${styles.groupeTitre} ${styles.groupeEtude}`}>Une piste de recherche</p>
            <ul className={styles.liste}>
              <li>{bouton(ETUDE.id, "Une dixième limite à l'étude", styles.choixRespecte)}</li>
            </ul>
          </div>
        </div>

        <div className={styles.fiche} aria-live="polite">
          <p className={styles.ficheNom}>{fiche ? fiche.nom : "Une dixième limite à l'étude"}</p>
          <p className={styles.ficheEtat}>
            {fiche
              ? fiche.franchie
                ? "Limite franchie, le risque augmente"
                : "Limite encore respectée à l'échelle mondiale"
              : "Proposition scientifique en cours d'évaluation"}
          </p>
          <p className={styles.ficheTexte}>{fiche ? fiche.texte : ETUDE.texte}</p>
        </div>

        <p className={`small ${styles.source}`}>Source : Stockholm Resilience Centre, Planetary Health Check 2025.</p>
      </div>
    </div>
  );
}
