import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import CartBadge from "./CartBadge";
import WishlistBadge from "./WishlistBadge";
import MobileMenu, { type NavigationItem } from "./MobileMenu";
import UserMenu from "./UserMenu";
import Container from "../ui/Container";

const navigationItems: NavigationItem[] = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/cart", label: "Cart" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/#categories", label: "Categories" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/5 bg-paper/95 backdrop-blur-xl">
      <div className="bg-brand px-4 py-2 text-center text-xs font-medium tracking-wide text-white sm:text-sm">
        Thoughtful finds for everyday living
      </div>
      <Container className="relative">
        <div className="flex min-h-[76px] items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="DashFlow home"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span className="flex size-9 items-center justify-center rounded-2xl bg-accent text-brand sm:size-10">
              <ShoppingBag aria-hidden="true" size={21} strokeWidth={2} />
            </span>
            <span className="text-base font-bold tracking-tight text-brand sm:text-xl">
              DashFlow
              <span className="ml-1 hidden text-xs font-medium text-ink/50 sm:inline">
                STORE
              </span>
            </span>
          </Link>

          <label className="relative hidden w-full max-w-md md:block">
            <span className="sr-only">Search products</span>
            <Search
              aria-hidden="true"
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45"
            />
            <input
              type="search"
              placeholder="Search for something lovely"
              className="h-11 w-full rounded-full border border-ink/10 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-ink/40 focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </label>

          <div className="flex shrink-0 items-center gap-1">
            <WishlistBadge />
            <CartBadge />
            <UserMenu />
            <MobileMenu items={navigationItems} />
          </div>
        </div>

        <div className="pb-3 md:hidden">
          <label className="relative block">
            <span className="sr-only">Search products</span>
            <Search
              aria-hidden="true"
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45"
            />
            <input
              type="search"
              placeholder="Search products"
              className="h-11 w-full rounded-full border border-ink/10 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-ink/40 focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </label>
        </div>

        <nav
          aria-label="Main navigation"
          className="hidden items-center justify-center gap-9 pb-4 lg:flex"
        >
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink/65 transition hover:text-brand"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}
