"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import styles from "./TrackRecord.module.css";

type Partie = "ventures" | "exits" | "capital";

const CHIFFRES: { id: Partie; avant: string; valeur: number; apres: string; texte: string }[] = [
  { id: "ventures", avant: "+", valeur: 100, apres: "", texte: "ventures co-fondées et financées" },
  { id: "exits", avant: "", valeur: 28, apres: "", texte: "exits à date" },
  { id: "capital", avant: "", valeur: 150, apres: " M€", texte: "gérés dans des fonds et studios" },
];

// Schéma : 100 traits (une venture chacun), dont 28 plus hauts (les exits),
// posés sur un socle (le capital géré). Illustration, pas de donnée par trait.
const N = 100;
const EXITS = new Set(Array.from({ length: 28 }, (_, k) => Math.round(((k + 0.5) * N) / 28)));
const PAS = 1000 / N;
const SOL = 150;
const H_VENTURE = 62;
const H_EXIT = 136;

export function TrackRecord() {
  const racine = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState<Partie | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(racine);
        const tl = gsap.timeline({ delay: 0.2 });
        const compter = (el: HTMLElement, debut: number) => {
          const obj = { v: 0 };
          el.textContent = "0";
          tl.to(obj, { v: Number(el.dataset.valeur), duration: 1.6, ease: "power3.out", onUpdate: () => (el.textContent = String(Math.round(obj.v))) }, debut);
        };
        const [nV, nE, nC] = q<HTMLElement>("[data-valeur]");
        tl.from(q("[data-chiffre] > span"), { opacity: 0, y: 24, duration: 0.9, stagger: 0.12, ease: "power3.out" }, 0)
          // le socle (capital) se pose, puis les ventures poussent, puis les exits s'élèvent
          .from(q("[data-socle]"), { scaleX: 0, transformOrigin: "0 50%", duration: 1.2, ease: "power3.inOut" }, 0.1)
          .from(q("[data-venture]"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.7, stagger: 0.011, ease: "power3.out" }, 0.6)
          .from(q("[data-exit]"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.8, stagger: 0.035, ease: "power3.out" }, 1.6)
          .from(q("[data-equipes]"), { opacity: 0, y: 14, duration: 0.8, ease: "power3.out" }, 2.2);
        compter(nC, 0.1);
        compter(nV, 0.6);
        compter(nE, 1.6);
      });
    }, racine);
    return () => ctx.revert();
  }, []);

  const etat = (p: Partie) => (actif === null ? "" : actif === p ? styles.actif : styles.attenue);

  return (
    <div ref={racine} className={styles.registre} onPointerLeave={() => setActif(null)}>
      <div className={styles.ligne}>
        {CHIFFRES.map((c) => (
          <p
            key={c.id}
            data-chiffre
            className={`${styles.chiffre} ${styles[c.id]} ${etat(c.id)}`}
            onPointerEnter={() => setActif(c.id)}
            onClick={() => setActif(c.id)}
          >
            <span className={styles.nombre}>
              {c.avant}
              <span data-valeur={c.valeur}>{c.valeur}</span>
              {c.apres}
            </span>
            <span className={styles.texte}>{c.texte}</span>
          </p>
        ))}
      </div>

      <svg className={styles.schema} viewBox={`0 0 1000 ${SOL + 14}`} preserveAspectRatio="none" aria-hidden>
        <g className={etat("ventures")}>
          {Array.from({ length: N }, (_, i) => (
            <line key={i} data-venture x1={i * PAS + PAS / 2} x2={i * PAS + PAS / 2} y1={SOL - H_VENTURE} y2={SOL} className={styles.trait} />
          ))}
        </g>
        <g className={etat("exits")}>
          {Array.from(EXITS, (i) => (
            <line key={i} data-exit x1={i * PAS + PAS / 2} x2={i * PAS + PAS / 2} y1={SOL - H_EXIT} y2={SOL} className={styles.exit} />
          ))}
        </g>
        <rect data-socle x={0} y={SOL + 2} width={1000} height={10} className={`${styles.socle} ${etat("capital")}`} />
      </svg>

      <div data-equipes className={styles.pied}>
        <p className={styles.equipes}>Des équipes mixant entrepreneurs, opérationnels et VC.</p>
        <p className={styles.legende}>Un trait par venture, en foncé les exits, en socle le capital géré.</p>
      </div>
    </div>
  );
}
