"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { links, services } from "@/lib/content";
import { paintJourney } from "@/lib/journey-motion";
import { truckMarkup } from "@/lib/truck-geometry";
import { FREIGHT_ROUTE } from "@/lib/freight-route";

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d={diagonal ? "M7 25 25 7M7 7h18v18" : "M5 16h22M17 6l10 10-10 10"}
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function About() {
  return (
    <section
      className="editorial-about"
      id="about"
      aria-labelledby="about-title"
    >
      <div className="about-statement">
        <h2 id="about-title" className="reveal-heading">
          PVC resin for
          <br />
          <span>Indian</span>
          <br />
          manufacturers.
        </h2>
      </div>
      <div className="about-editorial-grid">
        <div className="experience-stat">
          <span className="experience-number">
            <span>2017</span>
          </span>
          <p>Supplying industry since 2017.</p>
        </div>
        <div className="about-film reveal-media">
          <video
            loop
            muted
            playsInline
            preload="none"
            poster="/assets/video/ocean-supply.jpg"
            aria-hidden="true"
          >
            <source src="/assets/video/ocean-supply-mobile.mp4" type="video/mp4" media="(max-width: 600px)" />
            <source src="/assets/video/ocean-supply.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="about-story">
          <p>
            Rajath Consumables imports PVC resins and supplies businesses
            manufacturing PVC products across India.
          </p>
          <p>
            Established in 2017, we connect overseas resin supply with Indian
            manufacturers of pipes, furniture and other PVC products. Tell us
            your application, required grade and monthly consumption.
          </p>
          <a className="editorial-link" href={links.contacts}>
            Discuss your requirement
            <Arrow diagonal />
          </a>
        </div>
      </div>
    </section>
  );
}

const journeySteps = [
  {
    title: "Your production requirement.",
    label: "Specify",
    detail:
      "Tell us what you manufacture, the PVC resin grade you need and your monthly requirement in metric tonnes.",
  },
  {
    title: "From overseas suppliers.",
    label: "Source",
    detail:
      "We import PVC resins from overseas. Product selection starts with your required specification and the manufacturer’s technical data sheet.",
  },
  {
    title: "For your factory in India.",
    label: "Supply",
    detail:
      "Discuss product availability, order quantity and delivery requirements with Rajath Consumables before placing your order.",
  },
];

function FreightScene({ onSelect }: { onSelect: (stage: number) => void }) {
  return (
    <svg
      className="freight-scene"
      viewBox="60 -35 900 680"
      role="group"
      aria-label="Illustrated cargo route connecting collection, transport, and delivery warehouses"
    >
      <defs>
        <pattern
          id="scene-grid"
          width="80"
          height="46"
          patternUnits="userSpaceOnUse"
          patternTransform="skewY(-30)"
        >
          <path
            d="M80 0H0V46"
            fill="none"
            stroke="#a3bfba"
            strokeWidth=".7"
            opacity=".2"
          />
        </pattern>
        <linearGradient id="warehouse-roof" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#dce6e3" />
          <stop offset="1" stopColor="#90a8a8" />
        </linearGradient>
        <linearGradient id="truck-side" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#eff5d9" />
          <stop offset="1" stopColor="#aebc76" />
        </linearGradient>
        <filter id="truck-shadow" x="-80%" y="-80%" width="260%" height="260%">
          <feDropShadow
            dx="0"
            dy="12"
            stdDeviation="8"
            floodColor="#101e20"
            floodOpacity=".5"
          />
        </filter>
      </defs>
      <rect width="1000" height="680" fill="url(#scene-grid)" />
      <g className="scene-floor" fill="none" stroke="#789b99" strokeWidth="1">
        <path d="M70 390 370 563 915 250 615 77Z" />
        <path d="m40 430 330 190 600-347" strokeDasharray="4 8" />
        <path d="m90 335 490-283 380 220" strokeDasharray="4 8" />
      </g>
      <path
        className="journey-road"
        d={FREIGHT_ROUTE}
        stroke="#3b5c5d"
        strokeWidth="78"
        fill="none"
      />
      {/* Filled aprons overlap the road and meet the entire warehouse base.
          Unlike a butt-ended stroke, these leave no triangular gaps at a bay. */}
      <g
        className="loading-aprons"
        fill="#3b5c5d"
        stroke="#3b5c5d"
        strokeWidth="3"
      >
        <path d="M220 375 370 288 440 328 290 415Z" />
        <path d="M600 160 775 261 715 296 540 195Z" />
      </g>
      <path
        id="cargo-route"
        d={FREIGHT_ROUTE}
        stroke="#9db8b2"
        strokeWidth="1"
        strokeDasharray="5 8"
        fill="none"
      />
      <path
        className="journey-route-trace"
        d={FREIGHT_ROUTE}
        stroke="#d6dfbc"
        strokeWidth="3"
        fill="none"
      />
      <path
        className="route-flow"
        d={FREIGHT_ROUTE}
        fill="none"
        stroke="#d6dfbc"
        strokeWidth="3"
        strokeDasharray="2 50"
      />
      <g className="warehouse warehouse-origin" transform="translate(100 200)">
        <path d="M0 0 150-86 270-17 120 70Z" fill="url(#warehouse-roof)" />
        <path d="M0 0v105l120 70V70Z" fill="#8da9a8" />
        <path d="m120 70 150-87v105l-150 87Z" fill="#587c7c" />
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <path
            key={n}
            d={`m${20 + n * 22} ${-12 - n * 12.6} 120 69`}
            stroke="#5d7c7b"
            strokeWidth="2"
          />
        ))}
        {[0, 1, 2].map((n) => (
          <g key={n} transform={`translate(${139 + n * 43} ${72 - n * 25})`}>
            <path d="M0 0 29-17v92L0 92Z" fill="#203e40" />
            <path d="M4 6 25-6v72L4 78Z" fill="#799c97" />
            <path
              d="M4 17 25 5M4 28l21-12M4 39l21-12M4 50l21-12M4 61l21-12M4 72l21-12"
              stroke="#adbfba"
              strokeWidth="2"
            />
            {n === 1 && (
              <path
                className="origin-dock-threshold"
                d="M0 92l29-17"
                stroke="#d6dfbc"
                strokeWidth="3"
              />
            )}
          </g>
        ))}
        <image
          href="/assets/brand/rajath-symbol.png"
          x="24"
          y="20"
          width="64"
          height="64"
          transform="skewY(30)"
        />
      </g>
      <g
        className="warehouse warehouse-destination"
        transform="translate(600 80)"
      >
        <path d="m0 0 140-81 175 101-140 81Z" fill="url(#warehouse-roof)" />
        <path d="M0 0v80l175 101v-80Z" fill="#9eb5ae" />
        <path d="m175 101 140-81v80l-140 81Z" fill="#5c7b77" />
        {[0, 1, 2, 3, 4, 5, 6].map((n) => (
          <path
            key={n}
            d={`m${n * 24} ${n * 13.85} 140-81`}
            stroke="#78968f"
            strokeWidth="2"
          />
        ))}
        {[0, 1, 2, 3].map((n) => (
          <path
            key={n}
            d={`m${19 + n * 38} ${28 + n * 22} 25 14v64l-25-14Z`}
            fill="#355454"
          />
        ))}
        <path
          className="destination-dock-threshold"
          d="M95 136l25 14"
          stroke="#d6dfbc"
          strokeWidth="3"
        />
        <path d="m193 110 97-56v12l-97 56Z" fill="#d6dfbc" />
      </g>
      <g
        className="journey-truck"
        transform="translate(100 400)"
        dangerouslySetInnerHTML={{ __html: truckMarkup(0) }}
      />
      {[
        { x: 235, y: 395, label: "Collection" },
        { x: 470, y: 570, label: "In transit" },
        { x: 800, y: 290, label: "Delivery" },
      ].map((stop, index) => (
        <g
          key={stop.label}
          className="route-stop"
          data-stop={index}
          role="button"
          tabIndex={0}
          aria-label={`Explore ${stop.label.toLowerCase()}`}
          transform={`translate(${stop.x} ${stop.y})`}
          onClick={() => onSelect(index)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onSelect(index);
            }
          }}
        >
          <circle r="54" fill="transparent" />
          <circle className="stop-halo" r="24" />
          <circle className="stop-disc" r="17" />
          <text textAnchor="middle" y="5">
            0{index + 1}
          </text>
          <text className="stop-label" textAnchor="middle" y="39">
            {stop.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function Journey({
  stage,
  onStage,
}: {
  stage: number;
  onStage: (value: number) => void;
}) {
  const step = journeySteps[stage];
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const playback = useRef(0);
  const manualPlayback = useRef(false);
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let previous = 0;
    const section = document.querySelector<HTMLElement>(".cargo-journey");
    if (section) section.dataset.playing = "true";
    const stop = (event?: Event) => {
      if (
        event?.type === "touchstart" &&
        (event.target as Element)?.closest(".route-actions")
      )
        return;
      setPlaying(false);
    };
    const tick = (now: number) => {
      if (previous) playback.current += Math.min(now - previous, 50) / 10000;
      previous = now;
      const progress = Math.min(1, playback.current);
      paintJourney(progress);
      onStage(Math.min(2, Math.floor(progress * 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else {
        setFinished(true);
        setPlaying(false);
      }
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
    });
    if (section) observer.observe(section);
    return () => {
      cancelAnimationFrame(frame);
      if (section) delete section.dataset.playing;
      observer.disconnect();
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, [playing, onStage]);
  useEffect(() => {
    const draw = () => {
      if (
        !playing &&
        !manualPlayback.current &&
        !ScrollTrigger.getById("cargo-journey")
      )
        paintJourney([0.03, 0.57, 1][stage]);
    };
    draw();
    const query = matchMedia(
      "(prefers-reduced-motion:no-preference)",
    );
    query.addEventListener("change", draw);
    return () => query.removeEventListener("change", draw);
  }, [stage, playing]);
  function selectStage(index: number) {
    setPlaying(false);
    setFinished(false);
    manualPlayback.current = false;
    playback.current = 0;
    const trigger = ScrollTrigger.getById("cargo-journey");
    if (trigger) {
      const target =
        trigger.start +
        (trigger.end - trigger.start) *
          (index === 2 ? 0.995 : (index + 0.15) / 3);
      const smoother = ScrollSmoother.get();
      if (smoother) smoother.scrollTo(target, true);
      else window.scrollTo({ top: target, behavior: "smooth" });
    } else onStage(index);
  }
  return (
    <section
      className="cargo-journey journey-open"
      id="advantages"
      data-stage={stage}
      aria-labelledby="journey-title"
    >
      <div className="journey-layout">
        <div className="journey-copy-column">
          <div className="journey-heading">
            <h2 id="journey-title">
              Imported resin.
              <br />
              <span>Indian industry.</span>
            </h2>
          </div>
          <div className="journey-controls">
            <div
              className="journey-tabs"
              role="tablist"
              aria-label="Explore the cargo journey"
            >
              {journeySteps.map((item, index) => (
                <button
                  type="button"
                  key={item.label}
                  role="tab"
                  id={`journey-tab-${index}`}
                  aria-selected={stage === index}
                  aria-controls="journey-panel"
                  tabIndex={stage === index ? 0 : -1}
                  onClick={() => selectStage(index)}
                  onKeyDown={(event) => {
                    if (
                      ["ArrowRight", "ArrowLeft", "Home", "End"].includes(
                        event.key,
                      )
                    ) {
                      event.preventDefault();
                      const next =
                        event.key === "Home"
                          ? 0
                          : event.key === "End"
                            ? 2
                            : (stage + (event.key === "ArrowRight" ? 1 : 2)) %
                              3;
                      selectStage(next);
                      document.getElementById(`journey-tab-${next}`)?.focus();
                    }
                  }}
                >
                  <span>0{index + 1}</span>
                  {item.label}
                </button>
              ))}
            </div>

            <div
              id="journey-panel"
              role="tabpanel"
              aria-labelledby={`journey-tab-${stage}`}
            >
              <span className="journey-step-number">
                0{stage + 1}
                <small>/03</small>
              </span>
              <h3 key={stage}>{step.title}</h3>
              <p>{step.detail}</p>
            </div>
            <span className="journey-hint">
              Scroll to explore, or choose a step.
            </span>
          </div>
        </div>
        <div className="journey-visual">
          <FreightScene onSelect={selectStage} />
          <div className="route-actions">
            <span>Explore the supply process.</span>
            <button
              type="button"
              aria-pressed={playing}
              onClick={() => {
                if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
                  selectStage(stage === 2 ? 0 : 2);
                  return;
                }
                if (playback.current >= 1) {
                  playback.current = 0;
                  setFinished(false);
                }
                manualPlayback.current = true;
                setPlaying(!playing);
              }}
            >
              {playing
                ? "Pause journey Ⅱ"
                : finished
                  ? "Replay journey ↻"
                  : "Play journey ↗"}
            </button>
          </div>
        </div>
      </div>
      <div className="journey-bottom">
        <span />
        <div>
          <span className="journey-progress" />
        </div>
        <span />
      </div>
    </section>
  );
}

const serviceDetails = services.map((service) => ({
  headline: service.title,
  text: service.description,
  image: "/assets/img/home/services/image.png",
  caption: "",
  position: "50% 50%",
}));

export function Services({ onContact }: { onContact: () => void }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [active]);
  return (
    <section
      className="service-explorer"
      id="services-details"
      aria-labelledby="services-title"
    >
      <div className="explorer-heading">
        <h2 id="services-title" className="reveal-heading">
          PVC resin.
          <br />
          <span>For your production.</span>
        </h2>
        <p>Imported supply for manufacturers in India.</p>
      </div>
      <div className="explorer-grid">
        <div className="service-visual" aria-hidden="true">
          <div className="service-visual-photo" key={active}>
            <Image
              unoptimized
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              src={serviceDetails[active].image}
              alt=""
              style={{
                objectFit: "cover",
                objectPosition: serviceDetails[active].position,
              }}
            />
          </div>
          <span className="service-visual-number">
            0{active + 1}
            <small>/06</small>
          </span>
          <div className="service-viewfinder">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="service-visual-copy">
            <span>{serviceDetails[active].caption}</span>
            <p key={active}>{serviceDetails[active].headline}</p>
          </div>
          <div className="service-visual-progress">
            {services.map((service, index) => (
              <span
                key={service.id}
                className={active === index ? "active" : ""}
              />
            ))}
          </div>
        </div>
        <div className="service-accordion">
          {services.map((service, index) => (
            <article
              className={`service-row${active === index ? " is-active" : ""}`}
              key={service.id}
            >
              <h3>
                <button
                  type="button"
                  id={`service-trigger-${index}`}
                  aria-expanded={active === index}
                  aria-controls={`service-panel-${index}`}
                  onClick={() => setActive(index)}
                >
                  <span className="service-row-number">0{index + 1}</span>
                  <span>{service.short}</span>
                  <span className="service-toggle" aria-hidden="true">
                    {active === index ? "−" : "+"}
                  </span>
                </button>
              </h3>
              <div
                id={`service-panel-${index}`}
                role="region"
                aria-labelledby={`service-trigger-${index}`}
                hidden={active !== index}
              >
                <div className="service-row-detail">
                  <p>{serviceDetails[index].text}</p>
                  <button
                    type="button"
                    className="editorial-link"
                    onClick={onContact}
                  >
                    Enquire about resin
                    <Arrow diagonal />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
