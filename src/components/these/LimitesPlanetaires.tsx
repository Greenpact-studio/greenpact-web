"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./LimitesPlanetaires.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Roue des limites planétaires. Chaque secteur est une limite, le cercle marque la limite
 * de sécurité : les secteurs qui le dépassent sont franchis. Au survol (ou au toucher),
 * le nom et quelques mots s'affichent au centre. Le dixième secteur, en contour seul,
 * représente la limite à l'étude. Aucune valeur chiffrée n'est représentée.
 * Source : Stockholm Resilience Centre, Planetary Health Check 2025.
 */
type Limite = { id: string; nom: string; mots: string; etat: "franchie" | "respectee" | "etude" };

const LIMITES: Limite[] = [
  { id: "climat", nom: "Climat", mots: "CO₂ et réchauffement de la planète", etat: "franchie" },
  { id: "biosphere", nom: "Biodiversité", mots: "Des espèces qui disparaissent trop vite", etat: "franchie" },
  { id: "sols", nom: "Usage des sols", mots: "Forêts remplacées par champs et villes", etat: "franchie" },
  { id: "eau", nom: "Eau douce", mots: "Rivières et sols qui s'assèchent", etat: "franchie" },
  { id: "azote", nom: "Azote et phosphore", mots: "Engrais qui asphyxient rivières et mers", etat: "franchie" },
  { id: "entites", nom: "Pollutions chimiques", mots: "Plastiques et polluants éternels", etat: "franchie" },
  { id: "oceans", nom: "Océans", mots: "Des océans acidifiés par notre CO₂", etat: "franchie" },
  { id: "ozone", nom: "Couche d'ozone", mots: "Elle se reconstitue depuis le protocole de Montréal", etat: "respectee" },
  { id: "aerosols", nom: "Particules dans l'air", mots: "Encore sous le seuil à l'échelle mondiale", etat: "respectee" },
  { id: "etude", nom: "Dixième limite à l'étude", mots: "Glaces, neige et oxygène des océans", etat: "etude" },
];

// Géométrie (viewBox 400 × 400) : 9 secteurs égaux et un dixième, plus étroit.
const C = 200;
const R_CENTRE = 66;
const R_SEUIL = 130;
const R_SOUS = 114;
const R_AU_DELA = 190;
const ANGLE_ETUDE = 30;
const ANGLE = (360 - ANGLE_ETUDE) / 9;
const ECART = 1.8;

function point(r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`;
}
function secteur(r1: number, r2: number, a1: number, a2: number) {
  return `M ${point(r1, a1)} L ${point(r2, a1)} A ${r2} ${r2} 0 0 1 ${point(r2, a2)} L ${point(r1, a2)} A ${r1} ${r1} 0 0 0 ${point(r1, a1)} Z`;
}

export function LimitesPlanetaires() {
  const racine = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState<string | null>(null);
  const courant = LIMITES.find((l) => l.id === actif);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(racine);
        const tl = gsap.timeline({ scrollTrigger: { trigger: racine.current, start: "top 75%", once: true } });
        tl.from(q("[data-centre]"), { scale: 0, svgOrigin: `${C} ${C}`, duration: 0.7, ease: "power3.out" })
          .from(q("[data-seuil]"), { strokeDashoffset: 2 * Math.PI * R_SEUIL, duration: 1.1, ease: "power2.inOut" }, 0.2)
          .from(q("[data-secteur]"), { scale: 0, svgOrigin: `${C} ${C}`, duration: 0.9, stagger: 0.09, ease: "power3.out" }, 0.5);
      });
    }, racine);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={racine} className={styles.roue} onPointerLeave={(e) => e.pointerType === "mouse" && setActif(null)}>
      <svg viewBox="0 0 400 400" role="img" aria-label="Roue des limites planétaires : sept secteurs dépassent le cercle de sécurité, deux restent à l'intérieur, un dixième est à l'étude.">
        {LIMITES.map((l, i) => {
          const largeur = l.etat === "etude" ? ANGLE_ETUDE : ANGLE;
          const debut = i * ANGLE; // le secteur à l'étude est le dernier
          const a1 = debut + ECART;
          const a2 = debut + largeur - ECART;
          const rayon = l.etat === "franchie" ? R_AU_DELA : l.etat === "respectee" ? R_SOUS : R_SEUIL - 4;
          return (
            <path
              key={l.id}
              data-secteur
              d={secteur(R_CENTRE + 6, rayon, a1, a2)}
              className={`${styles.secteur} ${styles[l.etat]} ${actif === l.id ? styles.actif : actif ? styles.attenue : ""}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActif(l.id)}
              onClick={() => setActif(l.id)}
            />
          );
        })}
        <circle data-seuil cx={C} cy={C} r={R_SEUIL} className={styles.seuil} strokeDasharray={2 * Math.PI * R_SEUIL} />
        <circle data-centre cx={C} cy={C} r={R_CENTRE} className={styles.centre} onClick={() => setActif(null)} />
      </svg>

      <div className={styles.centreTexte} aria-live="polite">
        {courant && (
          <span key={courant.id} className={styles.apparition}>
            <span className={styles.nom}>{courant.nom}</span>
            <span className={styles.mots}>{courant.mots}</span>
          </span>
        )}
      </div>
    </div>
  );
}
