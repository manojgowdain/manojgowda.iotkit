"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import ThemeToggle from "./theme-toggle";
import { getSiteNavigationHref, isJobsHost } from "../lib/site-config";
import useSiteHost from "./use-site-host";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Writing" },
  { href: "/jobs", label: "Jobs" },
  { href: "/contact", label: "Contact" },
];

const profileLinks = [
  { href: "https://manojgowda.in", label: "Main website" },
  { href: "https://manojgowda.in/contact", label: "Contact" },
  { href: "https://manojgowda.in/linkedin", label: "LinkedIn" },
  { href: "https://manojgowda.in/github", label: "GitHub" },
  { href: "https://manojgowda.in/instagram", label: "Instagram" },
  { href: "https://manojgowda.in/skills", label: "Skills" },
  { href: "https://manojgowda.in/experience", label: "Experience" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuState, setMenuState] = useState({ pathname, open: false });
  const siteHost = useSiteHost();
  const menuOpen = menuState.pathname === pathname && menuState.open;
  const closeMenu = () => setMenuState({ pathname, open: false });

  const renderNavLinks = (className = "nav-link") =>
    navLinks.map(({ href, label }) => {
      const active =
        pathname === href ||
        pathname.startsWith(`${href}/`) ||
        (href === "/jobs" && isJobsHost(siteHost) && pathname === "/");
      return (
        <Link
          aria-current={active ? "page" : undefined}
          className={`${className}${active ? " nav-link-active" : ""}`}
          href={getSiteNavigationHref(siteHost, href)}
          key={href}
          onClick={closeMenu}
        >
          {label}
        </Link>
      );
    });

  const renderProfileLinks = () =>
    profileLinks.map(({ href, label }) => (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="profile-link"
        key={href}
      >
        {label}
      </a>
    ));

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          className="wordmark"
          href={getSiteNavigationHref(siteHost, "/")}
          aria-label="Manoj Gowda home"
        >
          <Image
            className="wordmark-logo"
            src="https://cdn.manojgowda.qzz.io/manojgowdaimg.svg"
            alt="Manoj Gowda"
            width={32}
            height={32}
          />
          <span className="wordmark-name">manoj gowda</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <div className="nav-group">{renderNavLinks()}</div>
          <div className="header-actions">
            <ThemeToggle />
            <span className="nav-separator" />
            <details className="profile-menu">
              <summary className="profile-menu-trigger">More</summary>
              <div className="profile-menu-panel">{renderProfileLinks()}</div>
            </details>
          </div>
        </nav>
        <div className="mobile-header-actions">
          <ThemeToggle />
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuState({ pathname, open: !menuOpen })}
          >
            {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div className="mobile-nav-panel" id="mobile-navigation" hidden={!menuOpen}>
        <nav className="mobile-primary-nav" aria-label="Main navigation">
          {renderNavLinks("mobile-nav-link")}
        </nav>
        <nav className="mobile-profile-links" aria-label="Elsewhere">
          <p className="mobile-links-label">ELSEWHERE</p>
          {renderProfileLinks()}
        </nav>
      </div>
    </header>
  );
}