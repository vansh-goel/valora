"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import { triggerHaptic } from "@/lib/utils/farcaster";

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "accent";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit" | "reset";
  haptic?: boolean | 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';
}

export function Button({
  children,
  onClick,
  variant = "primary",
  size = "md",
  disabled = false,
  className = "",
  type = "button",
  haptic = true,
}: ButtonProps) {
  const baseClasses = "brutal-button no-select";
  
  const variantClasses = {
    primary: "bg-paper text-foreground",
    secondary: "bg-accent-yellow text-foreground",
    accent: "bg-accent-rose text-white",
  };

  const sizeClasses = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  const handleClick = async () => {
    if (disabled) return;
    
    // Trigger haptic feedback
    if (haptic) {
      const hapticType = typeof haptic === 'string' ? haptic : 'light';
      await triggerHaptic(hapticType);
    }
    
    onClick?.();
  };

  return (
    <motion.button
      type={type}
      onClick={handleClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      whileHover={!disabled ? { scale: 1.02 } : {}}
    >
      {children}
    </motion.button>
  );
}

