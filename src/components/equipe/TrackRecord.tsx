"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import styles from "./TrackRecord.module.css";

const CHIFFRES = [
  { avant: "+", valeur: 100, apres: "", texte: "ventures co-fondées et financées" },
  { avant: "", valeur: 28, apres: "", texte: "exits à date" },
  { avant: "", valeur: 150, apres: " M€", texte: "gérés dans des fonds et studios" },
];

/** Track record de l'équipe : trois chiffres sur une ligne, compteurs animés à l'arrivée. */
export function TrackRecord() {
  const racine = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(racine);
        const tl = gsap.timeline({ delay: 0.2 });
        tl.from(q("[data-chiffre] > span"), { opacity: 0, y: 24, duration: 0.9, stagger: 0.12, ease: "power3.out" }, 0);
        q<HTMLElement>("[data-valeur]").forEach((el, i) => {
          const obj = { v: 0 };
          el.textContent = "0";
          tl.to(obj, { v: Number(el.dataset.valeur), duration: 1.8, ease: "power3.out", onUpdate: () => (el.textContent = String(Math.round(obj.v))) }, i * 0.15);
        });
      });
    }, racine);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={racine} className={styles.ligne}>
      {CHIFFRES.map((c) => (
        <p key={c.texte} data-chiffre className={styles.chiffre}>
          <span className={styles.nombre}>
            {c.avant}
            <span data-valeur={c.valeur}>{c.valeur}</span>
            {c.apres}
          </span>
          <span className={styles.texte}>{c.texte}</span>
        </p>
      ))}
    </div>
  );
}
