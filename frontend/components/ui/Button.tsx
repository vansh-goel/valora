"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "accent" | "outline" | "success" | "error";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit" | "reset";
}

export function Button({
  children,
  onClick,
  variant = "primary",
  size = "md",
  disabled = false,
  className = "",
  type = "button",
}: ButtonProps) {
  const baseClasses = "btn";
  
  const variantClasses = {
    primary: "bg-[var(--accent-primary)] text-white hover:opacity-90",
    secondary: "bg-[var(--accent-secondary)] text-white hover:opacity-90",
    accent: "bg-[var(--accent-info)] text-white hover:opacity-90",
    success: "bg-[var(--accent-success)] text-white hover:opacity-90",
    error: "bg-[var(--accent-error)] text-white hover:opacity-90",
    outline: "bg-transparent border-2 border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white",
  };

  const sizeClasses = {
    sm: "px-8 py-3 text-sm",
    md: "px-10 py-4 text-base",
    lg: "px-12 py-6 text-lg",
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      whileTap={!disabled ? { scale: 0.96 } : {}}
      whileHover={!disabled ? { y: -2 } : {}}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      {children}
    </motion.button>
  );
}
