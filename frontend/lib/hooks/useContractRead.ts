"use client";

import { useReadContract, useAccount, useBalance } from "wagmi";
import { formatUnits } from "viem";
import { ValoraStreakABI } from "./abi";

const CONTRACT_ADDRESS = process.env
  .NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;

/**
 * Hook to read streak data from contract
 */
export function useStreakData() {
  const { address } = useAccount();

  const { data: streak, isLoading } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ValoraStreakABI,
    functionName: "getUserStreak",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!CONTRACT_ADDRESS,
    },
  });

  return {
    streak,
    isLoading,
  };
}

/**
 * Hook to get HBAR balance (native currency)
 * HBAR always has 8 decimals (tinybars)
 * Note: Some wallets/RPCs may report balance with wrong decimals, so we detect and fix
 */
export function useHBARBalance() {
  const { address } = useAccount();
  const { data: balance, isLoading } = useBalance({
    address,
    query: {
      enabled: !!address,
    },
  });

  let formattedBalance = "0";
  
  if (balance) {
    const rawValue = balance.value;
    const reportedDecimals = balance.decimals || 8;
    
    // HBAR should use 8 decimals, but some RPCs/wallets report with 10 decimals
    // Try different decimal values and pick the most reasonable one
    const test8 = formatUnits(rawValue, 8);
    const test10 = formatUnits(rawValue, 10);
    const test18 = formatUnits(rawValue, 18);
    
    const value8 = parseFloat(test8);
    const value10 = parseFloat(test10);
    const value18 = parseFloat(test18);
    
    // If value with 8 decimals is > 1000, it's likely wrong (most users won't have > 1000 HBAR)
    // Prefer 10 decimals if it gives a reasonable value (< 1000)
    if (value8 > 1000 && value10 < 1000) {
      formattedBalance = test10;
    } else if (value8 > 1000 && value18 < 1000) {
      formattedBalance = test18;
    } else {
      // Use 8 decimals (correct for HBAR)
      formattedBalance = test8;
    }
  }

  return {
    balance: formattedBalance,
    rawBalance: balance?.value || 0n,
    isLoading,
  };
}
