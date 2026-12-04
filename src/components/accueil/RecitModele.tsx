"use client";

import { useEffect, useRef, useState } from "react";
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

/* ─── Géométrie (viewBox 600 × 520), même langage que la roue des limites planétaires ─── */
const W = 600;
const H = 520;
const GP = { x: 300, y: 112 };
const R_COEUR = 46; // disque central Greenpact
const R_ANNEAU = [54, 76]; // anneau des associés : un secteur par entrepreneur
const R_SEUIL = 86; // cercle fin qui referme l'ensemble
const ECART = 1.6; // espace entre deux secteurs (degrés)

// 14 entrepreneurs, dispersés au départ, qui viennent former l'anneau.
const DEPARTS: [number, number][] = [
  [70, 46], [152, 132], [42, 214], [228, 30], [524, 60], [470, 170], [560, 246],
  [120, 314], [208, 392], [364, 428], [484, 366], [552, 440], [62, 432], [410, 262],
];
const N_ASSOCIES = DEPARTS.length;
const PAS = 360 / N_ASSOCIES;

// Trois branches : Hoji, participations directes, 4Elements.
const COLONNES = [
  { id: "hoji", x: 112, titre: "Hoji Ventures", sous: "Venture studio IA", startups: STUDIOS[0].startups.map((s) => s.nom), plein: true },
  { id: "directes", x: 300, titre: "En direct", sous: "Participations", startups: DIRECTES.map((s) => s.nom), plein: false },
  { id: "4elements", x: 488, titre: "4Elements", sous: "Venture studio deeptech", startups: STUDIOS[1].startups.map((s) => s.nom), plein: true },
];
const BLOC = { l: 172, h: 58, y: 226 };
const FOURCHE_Y = 204; // barre horizontale qui distribue vers les trois blocs
const EVENTAIL = { y: BLOC.y + BLOC.h + 20, r: [21, 60] }; // demi-roue des startups sous chaque bloc
const SOCLE_Y = 420;
const PILIERS = ["Compétitivité", "Souveraineté", "Durabilité"];

function point(cx: number, cy: number, r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as [number, number];
}
const f = (v: number) => v.toFixed(2);
/** Secteur d'anneau entre les rayons r1 et r2, de l'angle a1 à a2 (0° = en haut, sens horaire). */
function secteur(cx: number, cy: number, r1: number, r2: number, a1: number, a2: number) {
  const [x1, y1] = point(cx, cy, r1, a1);
  const [x2, y2] = point(cx, cy, r2, a1);
  const [x3, y3] = point(cx, cy, r2, a2);
  const [x4, y4] = point(cx, cy, r1, a2);
  const grand = a2 - a1 > 180 ? 1 : 0;
  return `M ${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)} A ${r2} ${r2} 0 ${grand} 1 ${f(x3)} ${f(y3)} L ${f(x4)} ${f(y4)} A ${r1} ${r1} 0 ${grand} 0 ${f(x1)} ${f(y1)} Z`;
}
/** Position d'arrivée de chaque entrepreneur : le milieu de son secteur. */
const ARRIVEES = DEPARTS.map((_, i) => point(GP.x, GP.y, (R_ANNEAU[0] + R_ANNEAU[1]) / 2, i * PAS + PAS / 2));

/** Branche en équerre arrondie : du bas de l'anneau vers le haut d'un bloc. */
function branche(x: number) {
  const depart = `M ${GP.x} ${GP.y + R_SEUIL}`;
  if (x === GP.x) return `${depart} V ${BLOC.y}`;
  const s = Math.sign(x - GP.x);
  const r = 14;
  return `${depart} V ${FOURCHE_Y - r} Q ${GP.x} ${FOURCHE_Y}, ${GP.x + s * r} ${FOURCHE_Y} H ${x - s * r} Q ${x} ${FOURCHE_Y}, ${x} ${FOURCHE_Y + r} V ${BLOC.y}`;
}

/**
 * Section épinglée : le schéma se construit pendant que les quatre étapes se succèdent.
 * Il reprend l'écriture de la page Thèse d'investissement : formes pleines en lin sur le
 * vert, opacités graduées, secteurs d'anneau, jauge. Au survol, un secteur de startup
 * s'avance et donne son nom. Sans animation (mobile ou prefers-reduced-motion), les étapes
 * sont empilées et le schéma est complet.
 */
export function RecitModele() {
  const racine = useRef<HTMLElement>(null);
  // On épingle un conteneur interne, jamais la <section> elle-même : GSAP l'enveloppe
  // dans un « pin-spacer », et React doit pouvoir retirer la section intacte au
  // changement de page (sinon : « removeChild » et « This page couldn't load »).
  const scene = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState<string | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 900px)", () => {
        const q = gsap.utils.selector(racine);
        const etapes = q<HTMLElement>(`.${styles.etape}`);
        const numeros = q<HTMLElement>(`.${styles.numero}`);

        q<SVGGeometryElement>(".trace").forEach((t) => {
          const L = t.getTotalLength();
          gsap.set(t, { strokeDasharray: L, strokeDashoffset: L, autoAlpha: 0 });
        });
        gsap.set(etapes, { autoAlpha: 0, y: 24 });
        gsap.set(etapes[0], { autoAlpha: 1, y: 0 });
        gsap.set(numeros, { opacity: 0.35 });
        gsap.set(numeros[0], { opacity: 1 });
        gsap.set(q(".associe"), { scale: 0, svgOrigin: `${GP.x} ${GP.y}` });
        gsap.set(q(".coeur"), { scale: 0, svgOrigin: `${GP.x} ${GP.y}` });
        gsap.set(q(".nom-gp, .bloc, .pilier, .piste-socle"), { autoAlpha: 0 });
        gsap.set(q(".bloc"), { y: 14 });
        COLONNES.forEach((c) => {
          gsap.set(q(`.eventail-${c.id} .startup`), { scale: 0, svgOrigin: `${c.x} ${EVENTAIL.y}` });
          gsap.set(q(`.eventail-${c.id} .moyeu`), { scale: 0, svgOrigin: `${c.x} ${EVENTAIL.y}` });
        });
        gsap.set(q(".jauge-socle"), { scaleX: 0, transformOrigin: "left center" });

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
          tl.to(etapes[de], { autoAlpha: 0, y: -24, duration: 0.3 }, pos);
          tl.to(etapes[vers], { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, pos + 0.3);
          tl.to(numeros[de], { opacity: 0.35, duration: 0.3 }, pos);
          tl.to(numeros[vers], { opacity: 1, duration: 0.3 }, pos + 0.3);
        };

        // Étape 1 : les entrepreneurs, dispersés, se rejoignent ; chacun devient un secteur de l'anneau.
        q<SVGCircleElement>(".entrepreneur").forEach((p, i) => {
          tl.to(p, { attr: { cx: ARRIVEES[i][0], cy: ARRIVEES[i][1] }, duration: 1, ease: "power3.inOut" }, 0.2 + (i % 5) * 0.05);
        });
        tl.to(q(".associe"), { scale: 1, duration: 0.45, stagger: 0.035, ease: "power3.out" }, 1.05);
        tl.to(q(".entrepreneur"), { autoAlpha: 0, duration: 0.25, stagger: 0.035 }, 1.1);

        // Étape 2 : ils investissent ensemble ; Greenpact apparaît au centre, l'anneau se referme.
        passer(0, 1, 1.7);
        tl.to(q(".coeur"), { scale: 1, duration: 0.5, ease: "power3.out" }, 2.0);
        tl.to(q(".nom-gp"), { autoAlpha: 1, duration: 0.3 }, 2.3);
        tl.to(q(".seuil"), { strokeDashoffset: 0, autoAlpha: 1, duration: 0.7, ease: "power2.inOut" }, 2.1);

        // Étape 3 : le capital se répartit entre les deux studios et les participations directes,
        // puis chaque branche déploie ses startups en demi-roue.
        passer(1, 2, 3.4);
        tl.to(q(".branche"), { strokeDashoffset: 0, autoAlpha: 1, duration: 0.5, stagger: 0.08, ease: "power2.inOut" }, 3.75);
        tl.to(q(".bloc"), { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power3.out" }, 4.1);
        tl.to(q(".attache"), { strokeDashoffset: 0, autoAlpha: 1, duration: 0.2 }, 4.4);
        tl.to(q(".moyeu"), { scale: 1, duration: 0.35, stagger: 0.08, ease: "power3.out" }, 4.45);
        tl.to(q(".startup"), { scale: 1, duration: 0.4, stagger: 0.03, ease: "power3.out" }, 4.6);

        // Étape 4 : tout converge vers le socle d'une industrie durable, et ses trois piliers.
        passer(2, 3, 6.0);
        tl.to(q(".descente"), { strokeDashoffset: 0, autoAlpha: 1, duration: 0.35, stagger: 0.08 }, 6.35);
        tl.to(q(".piste-socle"), { autoAlpha: 1, duration: 0.2 }, 6.45);
        tl.to(q(".jauge-socle"), { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, 6.55);
        tl.to(q(".pilier"), { autoAlpha: 1, duration: 0.35, stagger: 0.12 }, 6.9);
        tl.to({}, { duration: 0.9 });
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
              <span className={styles.piste}>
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

          <figure className={styles.schema} onPointerLeave={(e) => e.pointerType === "mouse" && setActif(null)}>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="Schéma : des entrepreneurs se rassemblent dans Greenpact, qui investit via Hoji Ventures (IA), 4Elements (deeptech) et en direct dans des startups, pour une industrie compétitive, souveraine et durable"
            >
              {/* Greenpact : l'anneau des associés, un secteur par entrepreneur, autour du cœur */}
              {DEPARTS.map((_, i) => (
                <path
                  key={i}
                  className={`associe ${styles.associe}`}
                  d={secteur(GP.x, GP.y, R_ANNEAU[0], R_ANNEAU[1], i * PAS + ECART / 2, (i + 1) * PAS - ECART / 2)}
                />
              ))}
              <circle className={`trace seuil ${styles.seuil}`} cx={GP.x} cy={GP.y} r={R_SEUIL} />
              <circle className={`coeur ${styles.coeur}`} cx={GP.x} cy={GP.y} r={R_COEUR} />
              <text className={`nom-gp ${styles.nomGp}`} x={GP.x} y={GP.y + 5} textAnchor="middle">
                Greenpact
              </text>

              {/* Branches : Greenpact vers les trois blocs */}
              {COLONNES.map((c) => (
                <path key={c.id} className={`trace branche ${styles.trait}`} d={branche(c.x)} />
              ))}

              {COLONNES.map((c) => {
                const n = c.startups.length;
                const pas = 180 / n;
                return (
                  <g key={c.id}>
                    {/* Bloc : studio (plein) ou participations directes (contour) */}
                    <g className="bloc">
                      <rect
                        x={c.x - BLOC.l / 2}
                        y={BLOC.y}
                        width={BLOC.l}
                        height={BLOC.h}
                        rx={2}
                        className={c.plein ? styles.blocPlein : styles.blocVide}
                      />
                      <text x={c.x} y={BLOC.y + 26} textAnchor="middle" className={c.plein ? styles.titreBloc : styles.titreBlocClair}>
                        {c.titre}
                      </text>
                      <text x={c.x} y={BLOC.y + 43} textAnchor="middle" className={c.plein ? styles.sousBloc : styles.sousBlocClair}>
                        {c.sous}
                      </text>
                    </g>

                    {/* Startups : une demi-roue sous le bloc, un secteur par startup */}
                    <path className={`trace attache ${styles.trait}`} d={`M ${c.x} ${BLOC.y + BLOC.h} V ${EVENTAIL.y - 15}`} />
                    <g className={`eventail-${c.id}`}>
                      {c.startups.map((nom, i) => {
                        const a1 = 90 + i * pas + ECART / 2;
                        const a2 = 90 + (i + 1) * pas - ECART / 2;
                        const cle = `${c.id}-${i}`;
                        return (
                          <path
                            key={cle}
                            className={`startup ${styles.startup} ${actif === cle ? styles.actif : actif ? styles.attenue : ""}`}
                            style={{ transformOrigin: `${c.x}px ${EVENTAIL.y}px` }}
                            d={secteur(c.x, EVENTAIL.y, EVENTAIL.r[0], EVENTAIL.r[1], a1, a2)}
                            onPointerEnter={(e) => e.pointerType === "mouse" && setActif(cle)}
                            onClick={() => setActif(cle)}
                          >
                            <title>{nom}</title>
                          </path>
                        );
                      })}
                      <circle className={`moyeu ${styles.moyeu}`} cx={c.x} cy={EVENTAIL.y} r={15} />
                      <text className={`moyeu ${styles.compte}`} x={c.x} y={EVENTAIL.y + 4} textAnchor="middle">
                        {n}
                      </text>
                    </g>

                    {/* Descente vers le socle */}
                    <path className={`trace descente ${styles.trait}`} d={`M ${c.x} ${EVENTAIL.y + EVENTAIL.r[1] + 34} V ${SOCLE_Y - 8}`} />
                  </g>
                );
              })}

              {/* Nom de la startup survolée, sous les demi-roues */}
              {(() => {
                const c = actif ? COLONNES.find((col) => actif.startsWith(col.id + "-")) : null;
                const nom = c ? c.startups[Number(actif!.slice(c.id.length + 1))] : "";
                return (
                  <text className={styles.legende} x={c ? c.x : W / 2} y={EVENTAIL.y + EVENTAIL.r[1] + 22} textAnchor="middle" aria-hidden="true">
                    {nom}
                  </text>
                );
              })()}

              {/* Industrie durable : un socle, comme une jauge, et trois piliers */}
              <rect x={40} y={SOCLE_Y - 2} width={W - 80} height={4} className={`piste-socle ${styles.piste2}`} />
              <rect x={40} y={SOCLE_Y - 2} width={W - 80} height={4} className={`jauge-socle ${styles.socle}`} />
              {COLONNES.map((c, i) => (
                <g key={c.id} className="pilier">
                  <rect x={c.x - 1} y={SOCLE_Y + 2} width={2} height={14} className={styles.repere} />
                  <text x={c.x} y={SOCLE_Y + 42} textAnchor="middle" className={styles.pilier}>
                    {PILIERS[i]}
                  </text>
                </g>
              ))}

              {/* Les entrepreneurs, au départ dispersés */}
              {DEPARTS.map(([x, y], i) => (
                <circle key={i} className={`entrepreneur ${styles.entrepreneur}`} cx={x} cy={y} r={i % 3 === 0 ? 5 : 3.8} />
              ))}
            </svg>
          </figure>
        </div>
      </div>
    </section>
  );
}
