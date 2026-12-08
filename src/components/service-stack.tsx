"use client";

import { services } from "@/lib/content";

export default function ServiceStack({ onContact }: { onContact: () => void }) {
  return (
    <section
      className="services restored-service-stack"
      aria-labelledby="stack-title"
    >
      <div className="container">
        <div className="services__container">
          <div className="services__container-inner">
            <h2 className="services__title" id="stack-title">
              PVC
              <br />
              Resins
            </h2>
            <div className="services__progressbar">
              <div className="services__progressbar-fill" />
            </div>
          </div>
          <div className="services__items">
            {services.map((service, index) => (
              <article
                key={service.id}
                className={`services__item services__item-${index + 1}${index % 2 ? " _accent" : ""}`}
              >
                <div className="services__item-inner">
                  <span className="services__item-number">0{index + 1}</span>
                  <div className="services__item-wrapper">
                    <h3 className="services__item-heading">{service.title}</h3>
                    <p className="services__item-text">{service.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className={`services__item-btn btn${index % 2 ? "" : " _accent"}`}
                  onClick={onContact}
                  aria-label={`Ask about ${service.short}`}
                >
                  <span className="btn__inner" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
