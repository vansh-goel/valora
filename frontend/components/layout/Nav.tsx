"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ConnectButton } from "@/components/wallet/ConnectButton";

export function Nav() {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/calendar", label: "Calendar" },
    { href: "/flashcards", label: "Flashcards" },
    { href: "/leaderboard", label: "Leaderboard" },
    { href: "/profile", label: "Profile" },
  ];

  return (
    <nav className="nav sticky top-0 z-50 w-full">
      <div className="container">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="text-2xl font-bold text-foreground">
            🏛️ Valora
          </Link>

          <div className="flex items-center gap-4 lg:gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${pathname === item.href
                    ? "bg-[var(--accent-primary)] text-white px-6 py-3"
                    : "text-foreground hover:bg-[var(--accent-primary)]/10 hover:text-[var(--accent-primary)]"
                  }`}
              >
                {item.label}
              </Link>
            ))}

            <ThemeToggle />

            <ConnectButton />
          </div>
        </div>
      </div>
    </nav>
  );
}

