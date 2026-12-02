"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import styles from "./TrackRecord.module.css";

const LIGNES = [
  { avant: "+", valeur: 100, apres: "", texte: "ventures co-fondées et financées" },
  { avant: "", valeur: 28, apres: "", texte: "exits à date" },
  { avant: "", valeur: 150, apres: " M€", texte: "gérés dans des fonds et studios" },
];

/**
 * Track record de l'équipe en registre éditorial : une ligne par chiffre,
 * le nombre compte jusqu'à sa valeur pendant que le trait se dessine.
 */
export function TrackRecord() {
  const racine = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(racine);
        const tl = gsap.timeline({ delay: 0.9 });
        q<HTMLElement>("[data-valeur]").forEach((el, i) => {
          const cible = Number(el.dataset.valeur);
          const obj = { v: 0 };
          el.textContent = "0";
          tl.to(obj, { v: cible, duration: 1.8, ease: "power3.out", onUpdate: () => (el.textContent = String(Math.round(obj.v))) }, i * 0.18);
        });
        tl.from(q("[data-ligne]"), { opacity: 0, y: 26, duration: 1, stagger: 0.18, ease: "power3.out" }, 0)
          .from(q("[data-filet]"), { scaleX: 0, duration: 1.2, stagger: 0.18, ease: "power3.inOut" }, 0.1)
          .from(q("[data-equipes]"), { opacity: 0, y: 16, duration: 0.9, ease: "power3.out" }, 0.7);
      });
    }, racine);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={racine} className={styles.registre}>
      {LIGNES.map((l) => (
        <div key={l.texte} data-ligne className={styles.ligne}>
          <p className={styles.nombre}>
            {l.avant}
            <span data-valeur={l.valeur}>{l.valeur}</span>
            {l.apres}
          </p>
          <p className={styles.texte}>{l.texte}</p>
          <span data-filet className={styles.filet} aria-hidden />
        </div>
      ))}
      <p data-equipes className={`lead ${styles.equipes}`}>Des équipes mixant entrepreneurs, opérationnels et VC.</p>
    </div>
  );
}
