"use client";

import { sdk } from "@farcaster/miniapp-sdk";
import { useStore } from "@/lib/store/useStore";
import { useEffect, useState } from "react";

let farcasterSDK: typeof sdk | null = null;
let hapticsSupported = false;
let walletAddress: string | null = null;

/**
 * Initialize Farcaster SDK and get user context
 */
export const initializeFarcaster = async () => {
  if (typeof window === "undefined") return null;

  try {
    // Initialize Farcaster SDK
    farcasterSDK = sdk;

    // Call ready() to hide the splash screen
    await sdk.actions.ready();

    // Get user context from Farcaster
    const context = await sdk.context;

    // Check if haptics are supported
    hapticsSupported = context?.features?.haptics === true;

    // Get wallet address from Farcaster
    // Type assertion needed as SDK types may not include all properties
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const user = context?.user as any;
    if (user?.custodyAddress) {
      walletAddress = user.custodyAddress;
    }

    return {
      fid: user?.fid,
      username: user?.username,
      avatar: user?.avatarUrl,
      walletAddress: walletAddress || undefined,
      hapticsSupported,
    };
  } catch (error) {
    console.error("Farcaster initialization error:", error);
    return null;
  }
};

/**
 * Hook to use Farcaster authentication
 */
export const useFarcasterAuth = () => {
  const { setUser } = useStore();
  const [isInitialized, setIsInitialized] = useState(false);
  const [wallet, setWallet] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const farcasterData = await initializeFarcaster();

      if (farcasterData) {
        setUser({
          farcasterId: farcasterData.fid?.toString(),
          username: farcasterData.username,
          avatar: farcasterData.avatar,
          address: farcasterData.walletAddress as `0x${string}` | undefined,
        });
        setWallet(farcasterData.walletAddress || null);
        setIsInitialized(true);
      }
    };

    init();
  }, [setUser]);

  return {
    isInitialized,
    walletAddress: wallet,
    connectFarcaster: async () => {
      const data = await initializeFarcaster();
      return !!data;
    },
  };
};

/**
 * Get current wallet address from Farcaster
 */
export const getFarcasterWallet = async (): Promise<string | null> => {
  try {
    if (!farcasterSDK) {
      await initializeFarcaster();
    }

    const context = await sdk.context;
    // Get wallet address from Farcaster context
    // Type assertion needed as SDK types may not include all properties
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const user = context?.user as any;
    const address = user?.custodyAddress;

    if (!address) {
      console.warn("No wallet address found in Farcaster context");
      return null;
    }

    // Ensure it's a valid address format
    if (
      typeof address === "string" &&
      address.startsWith("0x") &&
      address.length === 42
    ) {
      return address;
    }

    console.error("Invalid address format:", address);
    return null;
  } catch (error) {
    console.error("Error getting Farcaster wallet:", error);
    return null;
  }
};

/**
 * Send transaction using Farcaster SDK
 */
export const sendTransaction = async (transaction: {
  to: string;
  value?: string;
  data?: string;
}): Promise<string> => {
  if (!farcasterSDK) {
    await initializeFarcaster();
  }

  try {
    // Type assertion needed as SDK types may not include all methods
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await (sdk.actions as any).sendTransaction({
      to: transaction.to,
      value: transaction.value || "0",
      data: transaction.data || "0x",
    });

    return result.hash;
  } catch (error) {
    console.error("Transaction error:", error);
    throw error;
  }
};

/**
 * Trigger haptic feedback using Farcaster SDK
 * @param type - Type of haptic feedback: 'light', 'medium', 'heavy', 'success', 'warning', 'error'
 */
export const triggerHaptic = async (
  type:
    | "light"
    | "medium"
    | "heavy"
    | "success"
    | "warning"
    | "error" = "medium"
) => {
  if (!hapticsSupported || !farcasterSDK) {
    return;
  }

  try {
    if (farcasterSDK.haptics) {
      switch (type) {
        case "light":
        case "medium":
        case "heavy":
          await farcasterSDK.haptics.impactOccurred(type);
          break;
        case "success":
          await farcasterSDK.haptics.notificationOccurred("success");
          break;
        case "warning":
          await farcasterSDK.haptics.notificationOccurred("warning");
          break;
        case "error":
          await farcasterSDK.haptics.notificationOccurred("error");
          break;
      }
    }
  } catch (error) {
    console.error("Haptic feedback error:", error);
  }
};

/**
 * Check if haptics are supported
 */
export const isHapticsSupported = () => {
  return hapticsSupported;
};
