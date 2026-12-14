"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./VideoPresentation.module.css";

gsap.registerPlugin(ScrollTrigger);

// Short « Présentation Greenpact 2026 » de la chaîne YouTube d'Emmanuel Gonon.
const YOUTUBE_ID = "1fB67TxdNDo";
const DUREE = "1 min 20";

/**
 * Bande placée juste sous l'arrivée : Greenpact raconté par son président,
 * avant le récit du modèle étape par étape.
 * Rien n'est chargé depuis YouTube avant le clic : on montre une vignette
 * hébergée sur le site, puis le lecteur sans cookies démarre, avec le son.
 */
export function VideoPresentation() {
  const racine = useRef<HTMLElement>(null);
  const [lecture, setLecture] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: { trigger: racine.current, start: "top 78%", once: true },
        });
        tl.from(`.${styles.texte} > *`, { opacity: 0, y: 24, duration: 1, stagger: 0.1 }, 0)
          .from(`.${styles.cadre}`, { opacity: 0, y: 48, duration: 1.2 }, 0.15)
          .from(`.${styles.vignette}`, { scale: 1.08, duration: 1.8, ease: "power2.out" }, 0.15)
          .from(`.${styles.halo}`, { opacity: 0, scale: 0.94, duration: 1.4 }, 0.45);
      });
    }, racine);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={racine} className={`section ${styles.bande}`} aria-labelledby="video-titre">
      <div className={`conteneur ${styles.grille}`}>
        <div className={styles.texte}>
          <p className={styles.surtitre}>
            Vidéo <span aria-hidden>|</span> {DUREE}
          </p>
          <h2 id="video-titre" className={styles.titre}>
            Greenpact en 1&nbsp;minute
          </h2>
          <p className={styles.chapo}>
            Emmanuel Gonon, président de Greenpact, présente le projet en quelques mots. La suite de la page
            détaille le modèle, étape par étape.
          </p>
          <button type="button" className={`lien ${styles.lancer}`} onClick={() => setLecture(true)} disabled={lecture}>
            {lecture ? "Lecture en cours" : "Regarder la vidéo"}
          </button>
        </div>

        <div className={styles.scene}>
          <span className={styles.halo} aria-hidden />
          <div className={styles.cadre}>
            <div className={styles.ecran}>
              {lecture ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&playsinline=1&rel=0`}
                  title="Présentation de Greenpact par Emmanuel Gonon"
                  allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  className={styles.facade}
                  onClick={() => setLecture(true)}
                  aria-label={`Lire la vidéo de présentation de Greenpact (${DUREE})`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className={styles.vignette}
                    src="/images/video-manu.webp"
                    alt=""
                    width={576}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className={styles.commande} aria-hidden>
                    <span className={styles.play}>
                      <svg viewBox="0 0 24 24" width="18" height="18">
                        <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
                      </svg>
                    </span>
                    <span className={styles.legende}>
                      <span className={styles.qui}>Emmanuel Gonon</span>
                      <span className={styles.role}>Président</span>
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
