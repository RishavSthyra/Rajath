export const links = {
  home: "/",
  about: "#about",
  services: "#services",
  contacts: "#contact",
};
export const navigation = [
  { title: "About us", href: "#about" },
  { title: "PVC resins", href: "#services" },
  { title: "FAQs", href: "#faq" },
  { title: "Enquire", href: "#contact" },
];
export const services = [
  {
    id: 1,
    title: "PVC resin supply",
    short: "PVC resin supply",
    description: "Imported raw material for manufacturers in India.",
  },
  {
    id: 2,
    title: "Pipes & fittings",
    short: "Pipes & fittings",
    description:
      "Tell us the resin requirements for your pipe and fitting production.",
  },
  {
    id: 3,
    title: "Furniture & profiles",
    short: "Furniture & profiles",
    description:
      "PVC resin enquiries for furniture, profiles and related products.",
  },
  {
    id: 4,
    title: "Your required grade",
    short: "Grade enquiries",
    description: "Share the grade, manufacturer or specifications you need.",
  },
  {
    id: 5,
    title: "Technical data sheets",
    short: "TDS enquiries",
    description:
      "Request the manufacturer’s technical data sheet for the grade under discussion.",
  },
  {
    id: 6,
    title: "Monthly requirements",
    short: "Monthly supply enquiries",
    description:
      "Let us know your planned consumption in metric tonnes per month.",
  },
];
export const footerColumns = [
  {
    title: "PVC resins",
    href: "#services",
    items: ["Resin supply", "Pipes & fittings", "Furniture & profiles"],
  },
  {
    title: "Rajath Consumables",
    href: "#about",
    items: ["About us", "Established in 2017"],
  },
  {
    title: "Product information",
    href: "#faq",
    items: ["Grades & TDS", "Frequently asked questions"],
  },
  {
    title: "Enquiries",
    href: "#contact",
    items: ["Product requirement", "Monthly quantity"],
  },
];
export const contactDetails = {
  email: "info@rajathconsumables.com",
  phone: "+91 96634 52422",
  tel: "+919663452422",
};
// Draft catalogue slots, not verified inventory or manufacturer specifications.
export const draftGrades = Array.from({ length: 10 }, (_, i) => ({
  label: `Grade ${String(i + 1).padStart(2, "0")}`,
  confirmed: false,
}));
