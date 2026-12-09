import Link from "next/link";
import {
  ArrowUpRight,
  MessageCircle,
  Mail,
  MapPin,
  Share2,
} from "lucide-react";
import Container from "../ui/Container";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/#featured", label: "Products" },
  { href: "/#categories", label: "Categories" },
  { href: "/#about", label: "Our story" },
];

const supportLinks = [
  { href: "/#contact", label: "Contact us" },
  { href: "/login", label: "My account" },
  { href: "/signup", label: "Create an account" },
];

export default function Footer() {
  return (
    <footer id="contact" className="bg-brand text-white">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1fr] lg:gap-12">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="flex size-10 items-center justify-center rounded-2xl bg-accent text-brand">
                <span className="text-lg font-black">D</span>
              </span>
              <span className="text-xl font-bold tracking-tight">
                DashFlow
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">
              Thoughtful picks, everyday essentials, and little things that
              make life feel a bit more considered.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-accent hover:text-accent"
              >
                <Share2 size={18} />
              </a>
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-accent hover:text-accent"
              >
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-wide">Explore</h2>
            <ul className="mt-4 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/65 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-wide">Help</h2>
            <ul className="mt-4 space-y-3">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/65 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-wide">Get in touch</h2>
            <ul className="mt-4 space-y-4">
              <li className="flex items-start gap-3 text-sm text-white/65">
                <Mail aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
                <a
                  href="mailto:support@example.com"
                  className="transition hover:text-white"
                >
                  support@example.com
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-white/65">
                <MapPin aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
                <span>Online, wherever you are</span>
              </li>
            </ul>
            <Link
              href="/#about"
              className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent transition hover:text-white"
            >
              Learn about us <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 DashFlow. All rights reserved.</p>
          <p>Made for the little things and the big days.</p>
        </div>
      </Container>
    </footer>
  );
}
