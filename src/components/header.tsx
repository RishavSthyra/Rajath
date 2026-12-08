"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { navigation } from "@/lib/content";
import HoverText from "./hover-text";

export default function Header({ onContact }: { onContact: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    ScrollSmoother.get()?.paused(true);
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onEscape);
    return () => {
      ScrollSmoother.get()?.paused(false);
      window.removeEventListener("keydown", onEscape);
    };
  }, [menuOpen]);
  const menu = (
    <nav className="header__menu" aria-label="Main navigation">
      {navigation.map((item) => (
        <a
          key={item.title}
          href={item.href}
          className="header__menu-item text-hover"
          onClick={() => setMenuOpen(false)}
        >
          <HoverText>{item.title}</HoverText>
        </a>
      ))}
    </nav>
  );
  const contact = (
    <button
      type="button"
      className="header__btn text-hover btn"
      onClick={() => {
        setMenuOpen(false);
        onContact();
      }}
    >
      <HoverText>Contact Us</HoverText>
    </button>
  );
  return (
    <header className="header">
      <div className="container header__container">
        <Link
          href="/"
          className="header__logo"
          aria-label="Rajath Consumables home"
        >
          <Image
            unoptimized
            src="/assets/brand/rajath-symbol.png"
            alt=""
            width={48}
            height={48}
            className="header__logo-img"
          />
          <span className="brand-name">
            Rajath<span>Consumables</span>
          </span>
        </Link>
        <div className="desktop-navigation">{menu}</div>
        <div className="header__actions">
          <button
            className={`header__hamburger-btn btn${menuOpen ? " active" : ""}`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="is-not-active">Menu</span>
            <span className="is-active">Close</span>
          </button>
          <div className="desktop-contact">{contact}</div>
        </div>
      </div>
      <div
        id="mobile-menu"
        className={`header__hamburger container${menuOpen ? " active" : ""}`}
        inert={!menuOpen}
      >
        {menu}
        {contact}
      </div>
    </header>
  );
}
