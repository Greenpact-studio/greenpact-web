"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./EnTetePage.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * En-tête des pages intérieures : titre en très grand, lettres qui montent
 * de leur masque, trait qui se dessine sur toute la largeur, puis le titre
 * s'allège au défilement pour laisser place au contenu.
 * `intro` reste disponible (texte court), `children` s'affiche sous le trait.
 * Avec `masque`, seul un espace sous la barre de navigation est rendu.
 */
export function EnTetePage({
  titre,
  intro,
  children,
  masque = false,
}: {
  titre: string;
  intro?: string;
  children?: ReactNode;
  masque?: boolean;
}) {
  const racine = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(racine);
        gsap
          .timeline({ delay: 0.1 })
          .from(q("[data-lettre]"), { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.028, ease: "power4.out" })
          .from(q("[data-trait]"), { scaleX: 0, duration: 1.4, ease: "power3.inOut" }, 0.35)
          .from(q("[data-suite]"), { opacity: 0, y: 24, duration: 1, ease: "power3.out" }, 0.8);
        gsap.to(q("h1"), {
          yPercent: -18,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: { trigger: racine.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
    }, racine);
    return () => ctx.revert();
  }, []);

  const mots = titre.split(" ");

  // Titre masqué : la page commence directement par son contenu,
  // le h1 reste pour les moteurs et les lecteurs d'écran.
  if (masque)
    return (
      <section className={`conteneur ${styles.depart}`}>
        <h1 className="sr-only">{titre}</h1>
        {children}
      </section>
    );

  return (
    <section ref={racine} className={`conteneur ${styles.entete}`}>
      <h1 className={styles.titre} aria-label={titre}>
        {mots.map((mot, i) => (
          <span key={i} className={styles.mot} aria-hidden>
            {Array.from(mot).map((l, j) => (
              <span key={j} className={styles.masque}>
                <span data-lettre className={styles.lettre}>
                  {l}
                </span>
              </span>
            ))}
            {i < mots.length - 1 && " "}
          </span>
        ))}
      </h1>
      <span data-trait className={styles.trait} aria-hidden />
      {(intro || children) && (
        <div data-suite className={styles.suite}>
          {intro && <p className="lead">{intro}</p>}
          {children}
        </div>
      )}
    </section>
  );
}
