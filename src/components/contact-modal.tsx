"use client";

import { useEffect, useRef } from "react";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import ContactForm from "./contact-form";

export default function ContactModal({
  mode,
  onClose,
  onSuccess,
}: {
  mode: "contact" | "success" | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!mode) return;
    const prior = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    element?.showModal();
    ScrollSmoother.get()?.paused(true);
    return () => {
      element?.close();
      ScrollSmoother.get()?.paused(false);
      prior?.focus();
    };
  }, [mode]);
  return (
    <dialog
      ref={dialog}
      className="contact-dialog"
      aria-labelledby="modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal f-html"
        role="document"
        aria-labelledby="modal-title"
      >
        <button
          className="f-button is-close-button"
          type="button"
          aria-label="Close contact dialog"
          onClick={onClose}
        />
        {mode === "success" ? (
          <>
            <h2 className="modal__title" id="modal-title">
              Your enquiry is ready.
            </h2>
            <p className="modal__text" role="status">
              Your email app has been requested to open with your requirement.
              Review the draft and send it to info@rajathconsumables.com.
              Nothing has been sent by this website.
            </p>
            <p className="modal__text">
              If no email app opens, contact{" "}
              <a href="mailto:info@rajathconsumables.com">
                info@rajathconsumables.com
              </a>{" "}
              or call <a href="tel:+919663452422">+91 96634 52422</a>.
            </p>
          </>
        ) : (
          <>
            <h2 className="modal__title" id="modal-title">
              Tell us your resin requirement.
            </h2>
            <p className="modal__text">
              Share the product and quantity your business needs each month.
            </p>
            <ContactForm variant="modal" onSuccess={onSuccess} />
          </>
        )}
      </div>
    </dialog>
  );
}
