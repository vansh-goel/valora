"use client";

import { useState, useEffect } from "react";
import { getFarcasterWallet, sendTransaction } from "@/lib/utils/farcaster";
import { encodeFunctionData, parseUnits, formatUnits } from "viem";
import { ValoraStreakABI } from "./abi";

const CONTRACT_ADDRESS = process.env
  .NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;
const USDC_ADDRESS = process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`;

const ERC20_ABI = [
  {
    constant: false,
    inputs: [
      { name: "_spender", type: "address" },
      { name: "_value", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    type: "function",
  },
] as const;

/**
 * Hook to interact with Farcaster wallet for contract calls
 */
export function useFarcasterWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadWallet = async () => {
      const wallet = await getFarcasterWallet();
      setAddress(wallet);
      setIsLoading(false);
    };
    loadWallet();
  }, []);

  const sendContractTransaction = async (
    contractAddress: string,
    abi: any,
    functionName: string,
    args: any[]
  ): Promise<string> => {
    const data = encodeFunctionData({
      abi,
      functionName,
      args,
    });

    const hash = await sendTransaction({
      to: contractAddress,
      data,
    });

    return hash;
  };

  return {
    address: address as `0x${string}` | undefined,
    isConnected: !!address,
    isLoading,
    sendTransaction: sendContractTransaction,
  };
}

/**
 * Hook to pledge a streak using Farcaster wallet
 */
export function usePledgeStreak() {
  const { sendTransaction } = useFarcasterWallet();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const pledgeStreak = async (days: number, amount: string) => {
    setIsPending(true);
    setError(null);

    try {
      const amountInWei = parseUnits(amount, 6); // USDC has 6 decimals

      // First approve USDC
      await sendTransaction(USDC_ADDRESS, ERC20_ABI, "approve", [
        CONTRACT_ADDRESS,
        amountInWei,
      ]);

      // Then pledge streak
      const hash = await sendTransaction(
        CONTRACT_ADDRESS,
        ValoraStreakABI,
        "pledgeStreak",
        [BigInt(days), amountInWei]
      );

      return hash;
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error("Transaction failed");
      setError(error);
      throw error;
    } finally {
      setIsPending(false);
    }
  };

  return {
    pledgeStreak,
    isPending,
    error,
  };
}

/**
 * Hook to mark day complete using Farcaster wallet
 */
export function useMarkDayComplete() {
  const { address, sendTransaction } = useFarcasterWallet();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const markDayComplete = async () => {
    if (!address) {
      throw new Error("Wallet not connected");
    }

    // Ensure address is properly formatted
    if (!address.startsWith("0x") || address.length !== 42) {
      throw new Error(`Invalid address format: ${address}`);
    }

    setIsPending(true);
    setError(null);

    try {
      // Pass the address as a string, ensuring it's a valid address
      const userAddress = address as `0x${string}`;
      const hash = await sendTransaction(
        CONTRACT_ADDRESS,
        ValoraStreakABI,
        "markDayComplete",
        [userAddress]
      );

      return hash;
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error("Transaction failed");
      setError(error);
      throw error;
    } finally {
      setIsPending(false);
    }
  };

  return {
    markDayComplete,
    isPending,
    error,
  };
}

/**
 * Hook to claim reward using Farcaster wallet
 */
export function useClaimReward() {
  const { sendTransaction } = useFarcasterWallet();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const claimReward = async () => {
    setIsPending(true);
    setError(null);

    try {
      const hash = await sendTransaction(
        CONTRACT_ADDRESS,
        ValoraStreakABI,
        "claimReward",
        []
      );

      return hash;
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error("Transaction failed");
      setError(error);
      throw error;
    } finally {
      setIsPending(false);
    }
  };

  return {
    claimReward,
    isPending,
    error,
  };
}
