"use client";

import { useId, useState } from "react";
import HoverText from "./hover-text";
import { contactDetails } from "@/lib/content";

export default function ContactForm({
  variant = "contact",
  onSuccess,
}: {
  variant?: "contact" | "modal";
  onSuccess: () => void;
}) {
  const id = useId();
  const [focused, setFocused] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  return (
    <form
      aria-label="Contact form"
      onSubmit={(event) => {
        event.preventDefault();
        const body = [
          `Name: ${values.full_name || ""}`,
          `Phone: ${values.phone || ""}`,
          `Email: ${values.email || ""}`,
          `Product / grade: ${values.product || ""}`,
          `Monthly quantity: ${values.quantity || ""} metric tonnes`,
        ].join("\n");
        window.location.href = `mailto:${contactDetails.email}?subject=${encodeURIComponent("PVC resin enquiry — Rajath Consumables")}&body=${encodeURIComponent(body)}`;
        onSuccess();
      }}
    >
      <div className={`${variant}__form`}>
        {[
          {
            name: "full_name",
            label: "Full name:",
            type: "text",
            autoComplete: "name",
            required: true,
          },
          {
            name: "phone",
            label: "Phone number:",
            type: "tel",
            autoComplete: "tel",
            required: true,
          },
          {
            name: "email",
            label: "Email address:",
            type: "email",
            autoComplete: "email",
            required: true,
          },
          {
            name: "product",
            label: "Product name / grade:",
            type: "text",
            autoComplete: "off",
            required: true,
          },
          {
            name: "quantity",
            label: "Monthly quantity (metric tonnes):",
            type: "number",
            autoComplete: "off",
            required: true,
          },
        ].map((field) => (
          <label
            key={field.name}
            className={`${variant}__form-item input${focused === field.name || values[field.name] ? " focus" : ""}`}
            htmlFor={`${id}-${field.name}`}
          >
            <span className={`${variant}__form-caption input__caption`}>
              {field.label}
              {field.required && (
                <>
                  {" "}
                  <span className="_c-accent">*</span>
                </>
              )}
            </span>
            <span className="wpcf7-form-control-wrap">
              <input
                id={`${id}-${field.name}`}
                name={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                required={field.required}
                maxLength={400}
                min={field.name === "quantity" ? "0.01" : undefined}
                step={field.name === "quantity" ? "0.01" : undefined}
                inputMode={field.name === "quantity" ? "decimal" : undefined}
                pattern={
                  field.name === "phone" ? "[+0-9 ()-]{7,20}" : undefined
                }
                className={`${variant}__form-input input__field`}
                value={values[field.name] || ""}
                onChange={(event) =>
                  setValues({ ...values, [field.name]: event.target.value })
                }
                onFocus={() => setFocused(field.name)}
                onBlur={() => setFocused(null)}
              />
            </span>
          </label>
        ))}
        <button
          type="submit"
          className={`${variant}__form-submit text-hover btn _accent`}
        >
          <HoverText>Prepare email enquiry</HoverText>
        </button>
      </div>
      <p className="enquiry-note">
        Opens your email app with these details. Review and send the email to
        submit your enquiry.
      </p>
    </form>
  );
}
