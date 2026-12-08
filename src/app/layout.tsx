import type { Metadata } from "next";
import "swiper/css";
import "swiper/css/effect-fade";
import "./reference.css";
import "./globals.css";
import "./editorial.css";
import "./refinements.css";
import "./rajath.css";
import "./responsive.css";

export const metadata: Metadata = {
  title: "Rajath Consumables | PVC Resin Import & Supply",
  description:
    "Established in 2017, Rajath Consumables imports PVC resins and supplies Indian manufacturers of pipes, furniture and other PVC products. Enquire about grades, TDS and monthly requirements.",
  robots: { index: false, follow: false },
  icons: {
    icon: "/assets/brand/favicon.png",
    apple: "/assets/brand/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="home">{children}</body>
    </html>
  );
}
