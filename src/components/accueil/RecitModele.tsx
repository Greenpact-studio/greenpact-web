"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STUDIOS, DIRECTES } from "@/data/portfolio";
import styles from "./RecitModele.module.css";

gsap.registerPlugin(ScrollTrigger);

const ETAPES = [
  {
    titre: "Des entrepreneurs s'associent.",
    textes: [
      "Greenpact réunit des entrepreneurs expérimentés, des dirigeants, des investisseurs et des family offices.",
      "Nous croyons en la force de l'entrepreneuriat collaboratif : fédérer entrepreneurs, industriels, investisseurs et labos R&D pour concrétiser des innovations sur le marché.",
    ],
  },
  {
    titre: "Ils investissent ensemble.",
    textes: ["Greenpact est une holding d'investissement à impact, au modèle evergreen, créée en 2021."],
  },
  {
    titre: "Via deux venture studios et des participations directes.",
    textes: [
      "Nous investissons indirectement, via deux venture studios que nous avons co-fondés et qui créent des startups : Hoji (IA) et 4Elements (Deeptech).",
      "Nous investissons aussi en direct dans des startups qui sortent de nos venture studios.",
    ],
  },
  {
    titre: "Pour bâtir une industrie durable.",
    textes: [
      "Notre mission : transformer l'économie productive européenne autour de trois piliers.",
      "Compétitivité : croître dans le respect des limites planétaires. Souveraineté : libérer l'Europe de ses dépendances. Durabilité : renforcer la résilience et réduire les impacts négatifs.",
    ],
  },
];

/* ─── Géométrie du schéma (viewBox 600 × 540) ─── */
const W = 600;
const H = 540;
const GP = { x: 300, y: 104, r: 44 };
const ORBITE = 62; // anneau où se posent les entrepreneurs
// 14 entrepreneurs, dispersés au départ, qui viennent former l'anneau Greenpact.
const DEPARTS: [number, number][] = [
  [64, 44], [150, 128], [36, 214], [226, 26], [528, 58], [470, 168], [566, 246],
  [118, 312], [206, 396], [366, 432], [486, 372], [556, 446], [58, 438], [408, 262],
];
const ANNEAU = DEPARTS.map((_, i) => {
  const a = (i / DEPARTS.length) * Math.PI * 2 - Math.PI / 2;
  return [GP.x + Math.cos(a) * ORBITE, GP.y + Math.sin(a) * ORBITE] as [number, number];
});

// Trois branches : Hoji, participations directes, 4Elements.
const COLONNES = [
  { id: "hoji", x: 112, titre: "Hoji Ventures", sous: "Venture studio IA", n: STUDIOS[0].startups.length, plein: true },
  { id: "directes", x: 300, titre: "En direct", sous: "Participations", n: DIRECTES.length, plein: false },
  { id: "4elements", x: 488, titre: "4Elements", sous: "Venture studio deeptech", n: STUDIOS[1].startups.length, plein: true },
];
const CARTE = { l: 178, h: 66, y: 218 };
const PIED = CARTE.y + CARTE.h; // bas des cartes
const EVENTAIL = 62; // rayon de l'éventail des startups
const SOL_Y = 430; // ligne d'horizon de l'industrie durable
const PILIERS = ["Compétitivité", "Souveraineté", "Durabilité"];

/** Startups en éventail sous chaque carte (angles 28° → 152°, vers le bas). */
function graines(x: number, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const a = ((28 + t * 124) * Math.PI) / 180;
    return [x + Math.cos(a) * EVENTAIL, PIED + 10 + Math.sin(a) * EVENTAIL] as [number, number];
  });
}

/** Branche courbe du cœur Greenpact vers le haut d'une carte. */
function branche(x: number) {
  if (x === GP.x) return `M${GP.x} ${GP.y + GP.r} C ${GP.x} ${GP.y + 100}, ${x} ${CARTE.y - 60}, ${x} ${CARTE.y}`;
  const s = Math.sign(x - GP.x);
  return `M${GP.x + s * 30} ${GP.y + 33} C ${GP.x + s * 70} ${GP.y + 92}, ${x} ${CARTE.y - 78}, ${x} ${CARTE.y}`;
}

/** Relief du sol : une onde douce sur toute la largeur, remplie jusqu'en bas. */
const CRETE = `M0 ${SOL_Y + 6} C 90 ${SOL_Y - 14}, 190 ${SOL_Y + 18}, 300 ${SOL_Y} S 510 ${SOL_Y - 16}, ${W} ${SOL_Y + 4}`;
const SOL = `${CRETE} L ${W} ${H} L 0 ${H} Z`;

/**
 * Section épinglée : le schéma se construit pendant que les quatre étapes se succèdent.
 * Matière (trame, halos, dégradés), relief (cartes en volume, sol) et vie (orbite,
 * capital qui circule, halo qui respire) ; les boucles continues ne tournent que
 * lorsque la section est à l'écran. Sans animation (mobile ou prefers-reduced-motion),
 * les étapes sont empilées et le schéma est complet et immobile.
 */
export function RecitModele() {
  const racine = useRef<HTMLElement>(null);
  // On épingle un conteneur interne, jamais la <section> elle-même : GSAP l'enveloppe
  // dans un « pin-spacer », et React doit pouvoir retirer la section intacte au
  // changement de page (sinon : « removeChild » et « This page couldn't load »).
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 900px)", () => {
        const q = gsap.utils.selector(racine);
        const etapes = q<HTMLElement>(`.${styles.etape}`);
        const numeros = q<HTMLElement>(`.${styles.numero}`);

        q<SVGGeometryElement>(".trace").forEach((t) => {
          const L = t.getTotalLength();
          // Masqué tant qu'il n'est pas tracé : sinon l'extrémité arrondie laisse un point visible.
          gsap.set(t, { strokeDasharray: L, strokeDashoffset: L, autoAlpha: 0 });
        });
        gsap.set(etapes, { autoAlpha: 0, y: 24, filter: "blur(6px)" });
        gsap.set(etapes[0], { autoAlpha: 1, y: 0, filter: "blur(0px)" });
        gsap.set(numeros, { opacity: 0.35 });
        gsap.set(numeros[0], { opacity: 1 });
        gsap.set(q(".apparait"), { autoAlpha: 0 });
        gsap.set(q(".carte"), { autoAlpha: 0, y: 18 });
        gsap.set(q(".graine"), { scale: 0, transformOrigin: "50% 50%" });
        gsap.set(q(".pilier"), { autoAlpha: 0, y: 14 });
        gsap.set(q(".sol"), { autoAlpha: 0, y: 40 });

        /* ─── Boucles continues : la vie du schéma, indépendante du défilement ─── */
        const boucles = [
          // Les entrepreneurs flottent, puis tournent en orbite autour de Greenpact.
          ...q<SVGCircleElement>(".entrepreneur").map((p, i) =>
            gsap.to(p, {
              x: gsap.utils.random(-6, 6),
              y: gsap.utils.random(-6, 6),
              duration: gsap.utils.random(2.4, 3.6),
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              delay: i * 0.13,
            }),
          ),
          gsap.to(q(".orbite"), { rotation: 360, svgOrigin: `${GP.x} ${GP.y}`, duration: 60, repeat: -1, ease: "none" }),
          gsap.to(q(".topo-a"), { rotation: 360, svgOrigin: `${GP.x} ${GP.y}`, duration: 90, repeat: -1, ease: "none" }),
          gsap.to(q(".topo-b"), { rotation: -360, svgOrigin: `${GP.x} ${GP.y}`, duration: 120, repeat: -1, ease: "none" }),
          gsap.to(q(".halo"), { scale: 1.14, opacity: 0.55, svgOrigin: `${GP.x} ${GP.y}`, duration: 2.8, repeat: -1, yoyo: true, ease: "sine.inOut" }),
          // Le capital circule : des grains de lumière parcourent les branches et descendent vers le sol.
          gsap.to(q(".flux"), { strokeDashoffset: -64, duration: 2.2, repeat: -1, ease: "none" }),
          gsap.to(q(".graine-lueur"), {
            opacity: 0.25,
            duration: 1.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            stagger: { each: 0.12, from: "random" },
          }),
        ];
        const vie = ScrollTrigger.create({
          trigger: racine.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (s) => boucles.forEach((b) => (s.isActive ? b.resume() : b.pause())),
        });

        /* ─── Récit au défilement ─── */
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: scene.current,
            start: "top top",
            end: "+=" + Math.round(window.innerHeight * 2.8),
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });
        tl.fromTo(q(`.${styles.jauge}`), { scaleX: 0 }, { scaleX: 1, duration: 8.2 }, 0);

        const passer = (de: number, vers: number, pos: number) => {
          tl.to(etapes[de], { autoAlpha: 0, y: -24, filter: "blur(6px)", duration: 0.3 }, pos);
          tl.to(etapes[vers], { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.35, ease: "power2.out" }, pos + 0.3);
          tl.to(numeros[de], { opacity: 0.35, duration: 0.3 }, pos);
          tl.to(numeros[vers], { opacity: 1, duration: 0.3 }, pos + 0.3);
        };

        // Étape 1 : les entrepreneurs, dispersés, se rapprochent et forment un anneau.
        q<SVGCircleElement>(".entrepreneur").forEach((p, i) => {
          tl.to(p, { attr: { cx: ANNEAU[i][0], cy: ANNEAU[i][1] }, duration: 1, ease: "power3.inOut" }, 0.25 + (i % 5) * 0.04);
        });
        tl.to(q(".lien"), { strokeDashoffset: 0, autoAlpha: 1, duration: 0.5, stagger: 0.03 }, 0.9);

        // Étape 2 : ils investissent ensemble, Greenpact s'allume.
        passer(0, 1, 1.7);
        tl.to(q(".lien"), { autoAlpha: 0, duration: 0.3 }, 2.0);
        tl.to(q(".gp-anneau"), { strokeDashoffset: 0, autoAlpha: 1, duration: 0.5, ease: "power2.out" }, 2.0);
        tl.to(q(".gp"), { autoAlpha: 1, duration: 0.45, ease: "power2.out" }, 2.25);
        tl.fromTo(q(".gp-coeur"), { scale: 0.6, svgOrigin: `${GP.x} ${GP.y}` }, { scale: 1, duration: 0.5, ease: "back.out(1.6)" }, 2.25);
        tl.to(q(".topo"), { autoAlpha: 1, duration: 0.6 }, 2.5);

        // Étape 3 : trois branches portent le capital vers les studios et les participations directes.
        passer(1, 2, 3.4);
        tl.to(q(".branche"), { strokeDashoffset: 0, autoAlpha: 1, duration: 0.55, stagger: 0.1, ease: "power2.inOut" }, 3.8);
        tl.to(q(".carte"), { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.1, ease: "power2.out" }, 4.15);
        tl.to(q(".flux-branche"), { autoAlpha: 1, duration: 0.3 }, 4.3);
        tl.to(q(".tige"), { strokeDashoffset: 0, autoAlpha: 1, duration: 0.35, stagger: 0.012 }, 4.5);
        tl.to(q(".graine"), { scale: 1, duration: 0.35, stagger: 0.025, ease: "back.out(2.4)" }, 4.7);

        // Étape 4 : tout converge vers le sol d'une industrie durable, porté par trois piliers.
        passer(2, 3, 6.0);
        tl.to(q(".sol"), { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, 6.35);
        tl.to(q(".descente"), { strokeDashoffset: 0, autoAlpha: 1, duration: 0.4, stagger: 0.08 }, 6.5);
        tl.to(q(".flux-descente"), { autoAlpha: 1, duration: 0.3 }, 6.8);
        tl.to(q(".pilier"), { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.12, ease: "power2.out" }, 6.9);
        tl.to({}, { duration: 0.9 });

        return () => vie.kill();
      });

      // Sans animation : les entrepreneurs sont déjà en anneau autour de Greenpact.
      mm.add("(prefers-reduced-motion: reduce), (max-width: 899px)", () => {
        racine.current?.querySelectorAll<SVGCircleElement>(".entrepreneur").forEach((p, i) => {
          p.setAttribute("cx", String(ANNEAU[i][0]));
          p.setAttribute("cy", String(ANNEAU[i][1]));
        });
      });
    }, racine);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={racine} aria-labelledby="recit-titre">
      <h2 id="recit-titre" className="sr-only">
        Le modèle Greenpact
      </h2>
      <div ref={scene} className={styles.recit}>
        <div className={styles.fond} aria-hidden="true" />
        <div className={`conteneur ${styles.grille}`}>
          <div className={styles.cote}>
            <div className={styles.progres} aria-hidden="true">
              <ol>
                {ETAPES.map((_, i) => (
                  <li key={i} className={styles.numero}>
                    {String(i + 1).padStart(2, "0")}
                  </li>
                ))}
              </ol>
              <span className={styles.rail}>
                <span className={styles.jauge} />
              </span>
            </div>
            <div className={styles.pile}>
              {ETAPES.map((e, i) => (
                <div key={i} className={styles.etape}>
                  <h3>{e.titre}</h3>
                  {e.textes.map((t, j) => (
                    <p key={j} className={styles.texte}>
                      {t}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <figure className={styles.schema}>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="Schéma : des entrepreneurs se rassemblent dans Greenpact, qui investit via Hoji Ventures (IA), 4Elements (deeptech) et en direct dans des startups, pour une industrie compétitive, souveraine et durable"
            >
              <defs>
                <radialGradient id="rm-coeur" cx="38%" cy="32%" r="75%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="45%" stopColor="#edeae4" />
                  <stop offset="100%" stopColor="#8ecaa9" />
                </radialGradient>
                <radialGradient id="rm-halo">
                  <stop offset="0%" stopColor="#8ecaa9" stopOpacity="0.55" />
                  <stop offset="60%" stopColor="#8ecaa9" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#8ecaa9" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="rm-graine" cx="35%" cy="30%" r="80%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="55%" stopColor="#cfe6d8" />
                  <stop offset="100%" stopColor="#8ecaa9" />
                </radialGradient>
                <linearGradient id="rm-carte" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f6f4ef" />
                  <stop offset="100%" stopColor="#dcd8cf" />
                </linearGradient>
                <linearGradient id="rm-verre" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#edeae4" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#edeae4" stopOpacity="0.04" />
                </linearGradient>
                <linearGradient id="rm-branche" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#edeae4" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#8ecaa9" stopOpacity="0.55" />
                </linearGradient>
                <linearGradient id="rm-sol" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8ecaa9" stopOpacity="0.32" />
                  <stop offset="45%" stopColor="#8ecaa9" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#8ecaa9" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="rm-crete" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#edeae4" stopOpacity="0" />
                  <stop offset="20%" stopColor="#edeae4" stopOpacity="0.9" />
                  <stop offset="80%" stopColor="#edeae4" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#edeae4" stopOpacity="0" />
                </linearGradient>
                <filter id="rm-lueur" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3.2" result="flou" />
                  <feMerge>
                    <feMergeNode in="flou" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="rm-relief" x="-30%" y="-30%" width="160%" height="190%">
                  <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#07140d" floodOpacity="0.45" />
                </filter>
                <linearGradient id="rm-fondu" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                  <stop offset="18%" stopColor="#fff" />
                  <stop offset="82%" stopColor="#fff" />
                  <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <mask id="rm-bords" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                  <rect x="0" y="0" width={W} height={H} fill="url(#rm-fondu)" />
                </mask>
                <pattern id="rm-grain" width="18" height="18" patternUnits="userSpaceOnUse">
                  <circle cx="1.5" cy="1.5" r="0.9" fill="#edeae4" fillOpacity="0.07" />
                </pattern>
              </defs>

              {/* Matière : une trame discrète sur tout le schéma */}
              <rect x="0" y="0" width={W} height={H} fill="url(#rm-grain)" />

              {/* Lignes de niveau autour de Greenpact, comme sur une carte topographique */}
              <g className="topo apparait">
                <g className="topo-a">
                  <ellipse cx={GP.x} cy={GP.y} rx={92} ry={84} className={styles.topo} />
                  <ellipse cx={GP.x} cy={GP.y} rx={126} ry={112} className={styles.topo} strokeDasharray="2 7" />
                </g>
                <g className="topo-b">
                  <ellipse cx={GP.x} cy={GP.y} rx={108} ry={98} className={styles.topo} strokeDasharray="14 10" />
                </g>
              </g>

              {/* Sol de l'industrie durable */}
              <g className="sol" mask="url(#rm-bords)">
                <path d={SOL} fill="url(#rm-sol)" />
                <path d={CRETE} fill="none" stroke="url(#rm-crete)" strokeWidth="1.6" />
                <path
                  d={`M0 ${SOL_Y + 34} C 140 ${SOL_Y + 20}, 260 ${SOL_Y + 46}, 380 ${SOL_Y + 32} S 540 ${SOL_Y + 22}, ${W} ${SOL_Y + 36}`}
                  className={styles.strate}
                />
                <path
                  d={`M0 ${SOL_Y + 66} C 160 ${SOL_Y + 56}, 300 ${SOL_Y + 78}, 430 ${SOL_Y + 64} S 560 ${SOL_Y + 58}, ${W} ${SOL_Y + 68}`}
                  className={styles.strate}
                />
              </g>

              {/* Branches : Greenpact vers les cartes, avec le capital qui circule */}
              {COLONNES.map((c) => (
                <g key={c.id}>
                  <path className="trace branche" d={branche(c.x)} fill="none" stroke="url(#rm-branche)" strokeWidth="2.4" strokeLinecap="round" />
                  <path className={`flux flux-branche apparait ${styles.flux}`} d={branche(c.x)} fill="none" />
                </g>
              ))}

              {/* Descentes vers le sol */}
              {COLONNES.map((c) => {
                const d = `M${c.x} ${PIED + EVENTAIL + 22} V ${SOL_Y - 2}`;
                return (
                  <g key={c.id}>
                    <path className={`trace descente ${styles.descente}`} d={d} fill="none" />
                    <path className={`flux flux-descente apparait ${styles.flux}`} d={d} fill="none" />
                  </g>
                );
              })}

              {/* Startups en éventail sous chaque carte */}
              {COLONNES.map((c) => (
                <g key={c.id}>
                  {graines(c.x, c.n).map(([x, y], i) => (
                    <g key={i}>
                      <path className={`trace tige ${styles.tige}`} d={`M${c.x} ${PIED - 2} Q ${c.x} ${y - 6}, ${x} ${y}`} fill="none" />
                      <g className="graine">
                        <circle cx={x} cy={y} r={9} className="graine-lueur" fill="url(#rm-halo)" />
                        <circle cx={x} cy={y} r={5.2} fill="url(#rm-graine)" filter="url(#rm-lueur)" />
                      </g>
                    </g>
                  ))}
                </g>
              ))}

              {/* Cartes en relief : les deux studios et les participations directes */}
              {COLONNES.map((c) => (
                <g key={c.id} className="carte" filter="url(#rm-relief)">
                  <rect
                    x={c.x - CARTE.l / 2}
                    y={CARTE.y}
                    width={CARTE.l}
                    height={CARTE.h}
                    rx={20}
                    fill={c.plein ? "url(#rm-carte)" : "url(#rm-verre)"}
                    className={c.plein ? undefined : styles.verre}
                  />
                  <rect
                    x={c.x - CARTE.l / 2 + 1}
                    y={CARTE.y + 1}
                    width={CARTE.l - 2}
                    height={CARTE.h / 2}
                    rx={19}
                    className={c.plein ? styles.reflet : styles.refletVerre}
                  />
                  <circle cx={c.x - CARTE.l / 2 + 18} cy={CARTE.y + CARTE.h / 2} r={5} className={c.plein ? styles.pastille : styles.pastilleClaire} />
                  <text x={c.x - CARTE.l / 2 + 31} y={CARTE.y + 30} className={c.plein ? styles.titreCarte : styles.titreCarteClair}>
                    {c.titre}
                  </text>
                  <text x={c.x - CARTE.l / 2 + 31} y={CARTE.y + 47} className={c.plein ? styles.sousCarte : styles.sousCarteClair}>
                    {c.sous}
                  </text>
                </g>
              ))}

              {/* Greenpact : un cœur lumineux, son halo et l'anneau des associés */}
              <g className="gp apparait">
                <circle cx={GP.x} cy={GP.y} r={GP.r + 30} className="halo" fill="url(#rm-halo)" />
                <circle cx={GP.x} cy={GP.y} r={GP.r} className="gp-coeur" fill="url(#rm-coeur)" filter="url(#rm-lueur)" />
                <text x={GP.x} y={GP.y + 5} textAnchor="middle" className={styles.nomGp}>
                  Greenpact
                </text>
              </g>
              <circle className={`trace gp-anneau ${styles.anneau}`} cx={GP.x} cy={GP.y} r={ORBITE} fill="none" />

              {/* Les entrepreneurs, reliés entre eux une fois rassemblés ; l'ensemble tourne lentement */}
              <g className="orbite" filter="url(#rm-lueur)">
                {ANNEAU.map(([x, y], i) => {
                  const [x2, y2] = ANNEAU[(i + 1) % ANNEAU.length];
                  return <path key={i} className={`trace lien ${styles.lien}`} d={`M${x} ${y} L ${x2} ${y2}`} />;
                })}
                {DEPARTS.map(([x, y], i) => (
                  <circle key={i} className={`entrepreneur ${styles.entrepreneur}`} cx={x} cy={y} r={i % 3 === 0 ? 5 : 3.6} />
                ))}
              </g>

              {/* Les trois piliers, posés sur le sol */}
              {COLONNES.map((c, i) => {
                // Pastille + mot centrés ensemble dans la capsule (largeur du mot estimée).
                const debut = c.x - (16 + PILIERS[i].length * 7.4) / 2;
                return (
                  <g key={c.id} className="pilier">
                    <rect x={c.x - 66} y={SOL_Y + 26} width={132} height={36} rx={18} className={styles.pilierFond} />
                    <circle cx={debut + 4} cy={SOL_Y + 44} r={4} className={styles.pastilleClaire} filter="url(#rm-lueur)" />
                    <text x={debut + 16} y={SOL_Y + 49} className={styles.pilier}>
                      {PILIERS[i]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </figure>
        </div>
      </div>
    </section>
  );
}
