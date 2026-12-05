import { useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Menu, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#how-it-works" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="rounded-lg bg-primary-600 p-2">
            <FileText className="h-6 w-6 text-white" />
          </div>

          <span className="text-xl font-bold">
            ResuMatch
            <span className="text-primary-600"> AI</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
              <div className="hidden items-center gap-8 md:flex">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="text-sm font-medium text-slate-600 hover:text-primary-600"
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              {/* Desktop Authentication Links */}
            <div className="hidden items-center gap-4 md:flex">

        {isAuthenticated ? (
          <Link
            to="/dashboard"
            className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Dashboard
          </Link>
        ) : (
          <>
            <Link
              to="/login"
              className="text-sm font-semibold text-slate-700"
            >
              Log In
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
            >
              Get Started
            </Link>
          </>
        )}

      </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="rounded-md p-2 md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="space-y-4 border-t bg-white px-6 py-5 md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="block font-medium text-slate-700"
            >
              {link.label}
            </a>
          ))}
    
          {isAuthenticated ? (
  <Link
    to="/dashboard"
    onClick={() => setIsOpen(false)}
    className="block rounded-lg bg-primary-600 px-5 py-3 text-center font-semibold text-white"
  >
    Dashboard
  </Link>
) : (
  <>
    <Link
      to="/login"
      onClick={() => setIsOpen(false)}
      className="block font-medium"
    >
      Log In
    </Link>

    <Link
      to="/register"
      onClick={() => setIsOpen(false)}
      className="block rounded-lg bg-primary-600 px-5 py-3 text-center font-semibold text-white"
    >
      Get Started
    </Link>
  </>
)}
        </div>
      )}
    </header>
  );
};

export default Navbar;