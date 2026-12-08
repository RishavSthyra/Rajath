"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { footerColumns, services } from "@/lib/content";
import Header from "./header";
import HoverText from "./hover-text";
import ContactForm from "./contact-form";
import ContactModal from "./contact-modal";
import { useHomeMotion } from "./use-home-motion";
import { About, Journey, Services } from "./editorial-sections";
import ServiceStack from "./service-stack";
import { GradeCatalogue, FAQ } from "./resin-information";

function Hero() {
  return (
    <section
      className="hero"
      id="hero"
      aria-label="Rajath Consumables PVC resin supply"
    >
      <div className="hero__container container">
        <div className="hero__head main-animated-text">
          <div className="hero-brand">
            <Image
              unoptimized
              src="/assets/brand/rajath-symbol.png"
              alt=""
              width={64}
              height={64}
            />
            <span>
              Rajath Consumables<small>PVC resin import & supply</small>
            </span>
          </div>
          <span className="hero__head-line main-animated-line" />
        </div>
        <div className="hero__container-inner">
          <h1 className="hero__title main-animated-text">
            PVC resins for the products you make.
          </h1>
          <a href="#services" className="hero__btn btn">
            PVC resins
          </a>
          <div className="hero-slider">
            <div className="hero-slider__head">
              <div className="hero-slider__counter">
                <span className="hero-slider__counter-current">01</span>
                <span className="hero-slider__counter-total">/06</span>
              </div>
              <h3 className="hero-slider__title">PVC resins</h3>
            </div>
            <div className="hero-slider__progressbar swiper-pagination" />
            <div className="swiper-wrapper">
              {services.map((service, index) => (
                <div
                  className={`swiper-slide hero-slider__item${index === 0 ? " active" : ""}`}
                  key={service.id}
                >
                  <a
                    href="#services"
                    className="hero-slider__item-inner"
                    data-service={service.id}
                  >
                    <span className="hero-slider__item-title animated-text">
                      {service.short}
                    </span>
                    <span className="hero-slider__item-box" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact({
  onContact,
  onSuccess,
}: {
  onContact: () => void;
  onSuccess: () => void;
}) {
  return (
    <section className="contact" id="contact">
      <div className="container">
        <div className="contact__container scale-block">
          <h2 className="contact__title animated-text">
            Let’s discuss your resin requirement.
          </h2>
          <div className="contact__container-inner opacity-block">
            <p className="contact__text">
              Tell us the product you need and your monthly quantity. You can
              also email info@rajathconsumables.com or call +91 96634 52422.
            </p>
            <ContactForm onSuccess={onSuccess} />
            <button
              type="button"
              className="contact__btn text-hover btn _accent"
              onClick={onContact}
            >
              <HoverText>Enquire about PVC resin</HoverText>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__container">
          <div className="footer__top">
            <Link
              href="/"
              className="footer__logo"
              aria-label="Rajath Consumables home"
            >
              <Image
                unoptimized
                src="/assets/brand/rajath-logo.png"
                alt="Rajath Consumables"
                width={150}
                height={165}
                className="footer__logo-img"
              />
            </Link>
            <nav className="footer__menu" aria-label="Footer navigation">
              {footerColumns.map((column) => (
                <div className="footer__menu-col" key={column.title}>
                  <a
                    href={column.href}
                    className="footer__menu-heading text-hover"
                  >
                    <HoverText>{column.title}</HoverText>
                  </a>
                  {column.items.map((item) => (
                    <a
                      href={column.href}
                      className="footer__menu-item text-hover"
                      key={item}
                    >
                      <HoverText>{item}</HoverText>
                    </a>
                  ))}
                </div>
              ))}
            </nav>
          </div>
          <div className="footer__bottom">
            <p className="footer__title animated-text">Rajath Consumables</p>
            <div className="footer__bottom-container">
              <div className="footer__bottom-wrapper">
                <a
                  href="mailto:info@rajathconsumables.com"
                  className="footer__link"
                >
                  info@rajathconsumables.com
                </a>
                <a href="tel:+919663452422" className="footer__link">
                  +91 96634 52422
                </a>
                <span className="footer__copyrights">
                  © 2026 Rajath Consumables
                </span>
              </div>
              <div className="footer__bottom-wrap">
                <div className="footer__up">
                  <span className="footer__up-text">Up</span>
                  <button
                    type="button"
                    className="footer__up-btn"
                    aria-label="Back to top"
                    onClick={() => {
                      const smoother = ScrollSmoother.get();
                      if (smoother) smoother.scrollTo(0, true);
                      else window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    <svg
                      className="footer__up-icon"
                      width="30"
                      height="30"
                      viewBox="0 0 30 30"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M17.8544 14.4299L15.3548 11.919C15.1667 11.7302 14.8339 11.7302 14.6452 11.919L12.1456 14.4299C11.9508 14.626 11.9515 14.9428 12.1476 15.1375C12.3436 15.3322 12.6597 15.3322 12.8552 15.1362L14.5004 13.4842V17.7225C14.5004 17.9992 14.7245 18.2227 15.0006 18.2227C15.2767 18.2227 15.5008 17.9992 15.5008 17.7225V13.4842L17.1454 15.1362C17.2435 15.2342 17.3715 15.2829 17.5002 15.2829C17.6276 15.2829 17.7557 15.2342 17.853 15.1375C18.0484 14.9428 18.0491 14.626 17.8544 14.4299Z"
                        fill="#fff"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function HomePage() {
  const [modal, setModal] = useState<"contact" | "success" | null>(null);
  const [journeyStage, setJourneyStage] = useState(0);
  useHomeMotion(setJourneyStage);
  const onContact = () => setModal("contact");
  const onSuccess = () => setModal("success");
  return (
    <>
      <Header onContact={onContact} />
      <div id="smooth-wrapper">
        <main id="smooth-content" className="overflow-hidden">
          <div className="hero__video-container">
            <div className="hero__video-wrapper">
              <div className="hero__video-cover">
                <video
                  className="hero__video"
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  poster="/assets/video/ocean-freight.jpg"
                  aria-hidden="true"
                >
                  <source src="/assets/video/ocean-freight-mobile.mp4" type="video/mp4" media="(max-width: 600px)" />
                  <source src="/assets/video/ocean-freight.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
            <Hero />
          </div>
          <About />
          <Journey stage={journeyStage} onStage={setJourneyStage} />
          <div id="services">
            <ServiceStack onContact={onContact} />
            <div className="mobile-service-explorer">
              <Services onContact={onContact} />
            </div>
          </div>
          <GradeCatalogue />
          <FAQ />
          <div className="footer__video-container">
            <div className="footer__video-wrapper">
              <video
                className="footer__video"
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
            <Contact onContact={onContact} onSuccess={onSuccess} />
            <Footer />
          </div>
        </main>
      </div>
      <ContactModal
        mode={modal}
        onClose={() => setModal(null)}
        onSuccess={onSuccess}
      />
    </>
  );
}
