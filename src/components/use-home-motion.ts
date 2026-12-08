"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SplitText } from "gsap/SplitText";
import Swiper from "swiper";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import { paintJourney } from "@/lib/journey-motion";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);

export function useHomeMotion(onJourneyStage: (stage: number) => void) {
  useEffect(() => {
    let cancelled = false;
    let context: gsap.Context | undefined;
    const media = gsap.matchMedia();
    const cleanups: (() => void)[] = [];
    const syncScale = () => {
      document.documentElement.style.fontSize = `${innerWidth > 1024 ? innerWidth / 1920 : 1 + (1.5 * (innerWidth - 375)) / 584}px`;
    };
    syncScale();
    window.addEventListener("resize", syncScale);
    cleanups.push(() => window.removeEventListener("resize", syncScale));

    document.fonts.ready.then(() => {
      if (cancelled) return;
      context = gsap.context(() => {
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const smoother = ScrollSmoother.create({
          wrapper: "#smooth-wrapper",
          content: "#smooth-content",
          smooth: reduced ? 0 : 1.15,
          speed: 1,
          normalizeScroll: false,
          ignoreMobileResize: true,
        });
        cleanups.push(() => smoother.kill());
        const heroSlider = new Swiper(".hero-slider", {
          modules: [Autoplay, EffectFade, Pagination],
          allowTouchMove: false,
          speed: reduced ? 0 : 650,
          autoplay: reduced ? false : { delay: 5000, pauseOnMouseEnter: true },
          effect: "fade",
          fadeEffect: { crossFade: true },
          pagination: { el: ".hero-slider__progressbar", type: "progressbar" },
          on: {
            slideChange(swiper) {
              const counter = document.querySelector(
                ".hero-slider__counter-current",
              );
              if (counter) counter.textContent = `0${swiper.realIndex + 1}`;
            },
          },
        });
        cleanups.push(() => heroSlider.destroy(true, true));
        ScrollTrigger.create({
          trigger: ".hero__video-wrapper",
          endTrigger: ".hero__video-container",
          start: "top top",
          end: "bottom top",
          pin: true,
        });
        ScrollTrigger.create({
          trigger: ".footer__video-wrapper",
          endTrigger: ".footer__video-container",
          start: "top top",
          end: "bottom bottom",
          pin: true,
        });

        // The journey is scroll-driven on touch screens too. Its compact layout
        // fits the viewport independently of the desktop-only service stack.
        media.add("(prefers-reduced-motion: no-preference)", () => {
          const section = document.querySelector<HTMLElement>(".cargo-journey");
          const position = { progress: 0 };
          let lastStage = -1;
          const render = () => {
            if (section?.dataset.playing === "true") return;
            paintJourney(position.progress);
            const stage = Math.min(2, Math.floor(position.progress * 3));
            if (stage !== lastStage || section?.dataset.stage !== String(stage)) {
              lastStage = stage;
              onJourneyStage(stage);
            }
          };
          const followScroll = gsap.quickTo(position, "progress", {
            duration: 0.45,
            ease: "power2.out",
            onUpdate: render,
          });
          ScrollTrigger.create({
            id: "cargo-journey",
            trigger: ".cargo-journey",
            start: "top top",
            end: () => `+=${Math.max(innerHeight * 1.6, 900)}`,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onToggle(self) {
              document.querySelector(".header__container")?.classList.toggle("journey-pinned", self.isActive);
            },
            onUpdate(self) {
              if (section?.dataset.playing === "true") {
                followScroll.tween.pause();
                return;
              }
              // Start from the displayed position after manual playback, not
              // from the previous scroll position, to avoid a hand-off jump.
              const displayed = Number(section?.querySelector<SVGGElement>(".journey-truck")?.dataset.progress || 0);
              if (Math.abs(displayed - position.progress) > 0.01) {
                position.progress = displayed;
                followScroll(self.progress, displayed);
              } else followScroll(self.progress);
            },
            onRefresh(self) {
              followScroll.tween.pause();
              position.progress = self.progress;
              render();
            },
          });
          return () => {
            followScroll.tween.kill();
            document.querySelector(".header__container")?.classList.remove("journey-pinned");
          };
        });

        media.add(
          "(min-width: 1025px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
          () => {
            const hoverCleanups: (() => void)[] = [];
            gsap.utils
              .toArray<HTMLElement>(".text-hover")
              .forEach((element) => {
                const split = new SplitText(
                  element.querySelectorAll(".text-hover__elem"),
                  { type: "chars,words", charsClass: "char" },
                );
                element.classList.add("has-split-hover");
                const tween = gsap
                  .timeline({
                    paused: true,
                    defaults: {
                      stagger: 0.01,
                      duration: 0.3,
                      ease: "power3.out",
                    },
                  })
                  .to(element.querySelectorAll(".text-hover__elem-1 .char"), {
                    yPercent: -120,
                  })
                  .to(
                    element.querySelectorAll(".text-hover__elem-2 .char"),
                    { yPercent: -100 },
                    0,
                  );
                const enter = () => {
                  tween.play();
                };
                const leave = () => {
                  tween.reverse();
                };
                element.addEventListener("mouseenter", enter);
                element.addEventListener("mouseleave", leave);
                hoverCleanups.push(() => {
                  element.removeEventListener("mouseenter", enter);
                  element.removeEventListener("mouseleave", leave);
                  element.classList.remove("has-split-hover");
                  split.revert();
                });
              });
            const cards = gsap.utils.toArray<HTMLElement>(
              ".restored-service-stack .services__item",
            );
            const stack = gsap.timeline({
              scrollTrigger: {
                id: "service-stack",
                trigger: ".restored-service-stack",
                start: "center center",
                end: () => `+=${innerHeight * 3.5}`,
                pin: true,
                scrub: 0.55,
                invalidateOnRefresh: true,
                onUpdate(self) {
                  const active = Math.min(
                    5,
                    Math.floor(self.progress * 5 + 0.15),
                  );
                  cards.forEach((card, index) => {
                    card.inert = index !== active;
                    card.setAttribute("aria-hidden", String(index !== active));
                  });
                },
              },
            });
            cards.forEach((card, index) => {
              card.inert = index !== 0;
              card.setAttribute("aria-hidden", String(index !== 0));
            });
            for (let i = 1; i < cards.length; i++) {
              stack
                .to(
                  cards[i - 1],
                  { scale: 0.88, duration: 1, ease: "none" },
                  i - 1,
                )
                .to(
                  cards[i],
                  { yPercent: -50, y: 0, duration: 1, ease: "none" },
                  i - 1,
                );
            }
            stack.fromTo(
              ".services__progressbar-fill",
              { width: "0%" },
              { width: "100%", duration: 5, ease: "none" },
              0,
            );
            gsap.set(cards.slice(1), { yPercent: 100, y: 0 });
            return () => {
              hoverCleanups.forEach((cleanup) => cleanup());
              cards.forEach((card) => {
                card.inert = false;
                card.removeAttribute("aria-hidden");
              });
            };
          },
        );

        if (!reduced) {
          gsap.utils
            .toArray<HTMLElement>(".reveal-heading, .animated-text")
            .forEach((element) => {
              if (!element.getClientRects().length) return;
              const split = new SplitText(element, {
                type: "lines",
                linesClass: "reveal-line",
                mask: "lines",
              });
              cleanups.push(() => split.revert());
              gsap.from(split.lines, {
                yPercent: 105,
                opacity: 0,
                duration: 0.9,
                stagger: 0.1,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: element,
                  start: "top 91%",
                  once: true,
                },
              });
            });
          gsap.utils
            .toArray<HTMLElement>(
              ".about-editorial-grid > *, .explorer-grid, .partner-ribbon-top",
            )
            .forEach((element) => {
              gsap.from(element, {
                y: 30,
                opacity: 0,
                duration: 0.8,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: element,
                  start: "top 90%",
                  once: true,
                },
              });
            });
          gsap.utils.toArray<HTMLElement>("[data-count]").forEach((element) => {
            gsap.from(element, {
              textContent: 0,
              snap: { textContent: 1 },
              duration: 1.8,
              ease: "power2.out",
              scrollTrigger: { trigger: element, start: "top 90%", once: true },
            });
          });
          const title = new SplitText(".hero__title", {
            type: "lines",
            mask: "lines",
          });
          cleanups.push(() => title.revert());
          gsap.from(title.lines, {
            yPercent: 110,
            duration: 1.1,
            stagger: 0.12,
            ease: "power3.out",
            delay: 0.15,
          });
          gsap.from(".hero__head", { opacity: 0, y: 15, duration: 0.8 });
          gsap.from(".header", {
            y: -120,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
          });
          gsap.from(".hero-slider", {
            x: 180,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            delay: 0.3,
          });
          gsap.fromTo(
            ".main-animated-line",
            { width: 0 },
            { width: "100%", duration: 1.2, ease: "power3.out" },
          );
        } else gsap.set(".main-animated-line", { width: "100%" });

        const observer = new IntersectionObserver(
          (entries) =>
            entries.forEach((entry) => {
              const video = entry.target as HTMLVideoElement;
              if (entry.isIntersecting && !reduced && !document.hidden)
                void video.play().catch(() => {});
              else video.pause();
            }),
          { threshold: 0.01 },
        );
        document
          .querySelectorAll("video")
          .forEach((video) => observer.observe(video));
        cleanups.push(() => observer.disconnect());
        const anchorClick = (event: MouseEvent) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
            return;
          const anchor = (event.target as Element).closest<HTMLAnchorElement>(
            'a[href^="#"]',
          );
          const hash = anchor?.getAttribute("href");
          if (!hash || hash === "#") return;
          const target = document.querySelector(hash);
          if (!target) return;
          event.preventDefault();
          requestAnimationFrame(() => {
            smoother.paused(false);
            smoother.scrollTo(target, !reduced, "top 100px");
          });
        };
        document.addEventListener("click", anchorClick);
        cleanups.push(() => document.removeEventListener("click", anchorClick));
        const serviceLinks =
          document.querySelectorAll<HTMLAnchorElement>("[data-service]");
        serviceLinks.forEach((link) => {
          const save = () =>
            sessionStorage.setItem("selectedService", link.dataset.service!);
          link.addEventListener("click", save);
          cleanups.push(() => link.removeEventListener("click", save));
        });
        ScrollTrigger.refresh();
        ScrollTrigger.create({
          trigger: document.body,
          start: "top top",
          end: "max",
          onUpdate(self) {
            document
              .querySelector(".header__container")
              ?.classList.toggle(
                "active",
                self.direction === 1 && self.scroll() > 150,
              );
          },
        });
        document.documentElement.dataset.ready = "true";
      });
    });
    return () => {
      cancelled = true;
      media.revert();
      context?.revert();
      cleanups.forEach((cleanup) => cleanup());
      delete document.documentElement.dataset.ready;
    };
  }, [onJourneyStage]);
}
