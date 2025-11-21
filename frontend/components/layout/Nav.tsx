"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { motion } from "framer-motion";
import { useFarcasterWallet } from "@/lib/hooks/useFarcasterWallet";

export function Nav() {
  const pathname = usePathname();
  const { address, isConnected } = useFarcasterWallet();

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/calendar", label: "Calendar" },
    { href: "/flashcards", label: "Flashcards" },
    { href: "/leaderboard", label: "Leaderboard" },
    { href: "/profile", label: "Profile" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full bg-paper border-b-3 border-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-xl font-bold">
            🏛️ Valora
          </Link>
          
          <div className="flex items-center gap-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  pathname === item.href
                    ? "text-foreground underline"
                    : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
            
            <ThemeToggle />
            
            {isConnected && (
              <motion.div
                className="px-3 py-1 text-xs bg-accent-green text-foreground rounded"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {address?.slice(0, 6)}...{address?.slice(-4)}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

