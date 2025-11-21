"use client";

import { useReadContract } from "wagmi";
import { formatUnits } from "viem";
import { ValoraStreakABI } from "./abi";
import { useFarcasterWallet } from "./useFarcasterWallet";

const CONTRACT_ADDRESS = process.env
  .NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;
const USDC_ADDRESS = process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`;

const ERC20_ABI = [
  {
    constant: true,
    inputs: [{ name: "_owner", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "balance", type: "uint256" }],
    type: "function",
  },
  {
    constant: true,
    inputs: [
      { name: "_owner", type: "address" },
      { name: "_spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ name: "", type: "uint256" }],
    type: "function",
  },
] as const;

/**
 * Hook to read streak data from contract
 */
export function useStreakData() {
  const { address } = useFarcasterWallet();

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
 * Hook to get USDC balance
 */
export function useUSDCBalance() {
  const { address } = useFarcasterWallet();

  const { data: balance, isLoading } = useReadContract({
    address: USDC_ADDRESS,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!USDC_ADDRESS,
    },
  });

  return {
    balance:
      balance && typeof balance === "bigint" ? formatUnits(balance, 6) : "0",
    isLoading,
  };
}

/**
 * Hook to get USDC allowance
 */
export function useUSDCAllowance() {
  const { address } = useFarcasterWallet();

  const { data: allowance, isLoading } = useReadContract({
    address: USDC_ADDRESS,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: address && CONTRACT_ADDRESS ? [address, CONTRACT_ADDRESS] : undefined,
    query: {
      enabled: !!address && !!CONTRACT_ADDRESS && !!USDC_ADDRESS,
    },
  });

  return {
    allowance:
      allowance && typeof allowance === "bigint"
        ? formatUnits(allowance, 6)
        : "0",
    isLoading,
  };
}
