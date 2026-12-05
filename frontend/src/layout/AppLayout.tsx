import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { ThemeToggle } from "../theme/ThemeToggle";

// used for NavLink components, which are provided from react-router, used like <a>
const NAV_LINKS = [{ to: "/", label: "Recipes" }];

const navLinkClass = "flex min-h-11 items-center px-3 text-muted transition-opacity duration-200 hover:opacity-60 aria-[current=page]:font-semibold aria-[current=page]:text-fg";

// this element is what goes into <div id="root">
export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-bg">
        <div className="mx-auto flex min-h-16 max-w-page items-center gap-1 px-6">
          <Link
            to="/"
            className="mr-auto text-xl font-bold tracking-tight transition-opacity duration-200 select-none hover:opacity-60"
            onClick={() => setMenuOpen(false)}
          >
            Culinary Encyclopedia
          </Link>

          <nav className="hidden gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* moon / sun */}
          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="flex size-11 cursor-pointer items-center justify-center transition-opacity duration-200 hover:opacity-60 md:hidden"
          >
            {/* Hamburger / X menu icon parameters*/}
            <svg // hamburger menu icon
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {/* X icon when menu is open, hamburger icon when closed */}
              <path d={menuOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
            </svg>
          </button>
        </div>

        {menuOpen && (
          <nav id="mobile-nav" className="flex flex-col gap-1 border-t border-border px-3 py-2 md:hidden">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-page flex-1 px-6 pt-14 pb-8">
        {/* outlet is where children defined in router.tsx are rendered */}
        <Outlet /> 
      </main>
    </div>
  );
}
