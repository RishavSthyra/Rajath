"use client";

import { useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { draftGrades } from "@/lib/content";

export function GradeCatalogue() {
  return (
    <section
      className="resin-grades"
      id="grades"
      aria-labelledby="grades-title"
    >
      <div>
        <h2 id="grades-title">
          Find your
          <br />
          <span>PVC resin grade.</span>
        </h2>
        <p>
          Already know your grade? Include its name or manufacturer’s
          specification in your enquiry.
        </p>
        <a href="#contact" className="editorial-link">
          Request grade details & TDS <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div className="grade-catalogue">
        <p className="grade-draft-note">
          Draft catalogue — the ten entries below are placeholders, not
          confirmed product grades. Manufacturer names and TDS documents will be
          added once verified.
        </p>
        <div className="grade-grid">
          {draftGrades.map((grade) => (
            <a key={grade.label} href="#contact">
              <span>{grade.label}</span>
              <small>Details to be confirmed</small>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

const questions = [
  [
    "What does Rajath Consumables supply?",
    "We import PVC resins from overseas and supply manufacturers in India. Our customers use PVC raw material to make pipes, furniture and other PVC products.",
  ],
  [
    "When was the company established?",
    "Rajath Consumables was established in 2017.",
  ],
  [
    "Which PVC resin grade should I enquire about?",
    "Share the grade you currently use, its manufacturer or the specification required for your production. If you are unsure, tell us your intended application. Grade suitability needs to be confirmed against your process and the manufacturer’s documentation.",
  ],
  [
    "What is a TDS?",
    "TDS means Technical Data Sheet. It provides the manufacturer’s technical information for a specific product grade. Use the document for the exact grade you are considering; different grades are not automatically interchangeable.",
  ],
  [
    "Can I request a TDS before ordering?",
    "Yes. Include the product or grade in your enquiry and ask for its manufacturer’s TDS. Downloadable documents are not published here yet; the draft grade entries are awaiting confirmation.",
  ],
  [
    "How do I share my monthly requirement?",
    "Use the enquiry form with your name, phone number, email address, product name and monthly quantity in metric tonnes (MT). For example, enter 20 if your requirement is 20 metric tonnes per month.",
  ],
  [
    "How do I check pricing and availability?",
    "Email info@rajathconsumables.com or call +91 96634 52422 with your grade, quantity and delivery location. Confirm current availability, pricing and delivery terms before placing an order.",
  ],
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="resin-faq" id="faq" aria-labelledby="faq-title">
      <div className="faq-heading">
        <h2 id="faq-title">
          Frequently
          <br />
          <span>asked questions.</span>
        </h2>
        <a href="#contact" className="editorial-link">
          Ask us a question <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div className="faq-list">
        {questions.map(([question, answer], index) => (
          <article key={question}>
            <h3>
              <button
                id={`faq-trigger-${index}`}
                aria-expanded={open === index}
                aria-controls={`faq-answer-${index}`}
                onClick={() => {
                  setOpen(open === index ? null : index);
                  requestAnimationFrame(() => ScrollTrigger.refresh());
                }}
              >
                {question}
                <span aria-hidden="true">{open === index ? "−" : "+"}</span>
              </button>
            </h3>
            <div
              id={`faq-answer-${index}`}
              role="region"
              aria-labelledby={`faq-trigger-${index}`}
              hidden={open !== index}
            >
              <p>{answer}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
