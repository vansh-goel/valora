"use client";

import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseUnits } from "viem";
import { ValoraStreakABI } from "./abi";

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;

export function usePledgeStreak() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const pledgeStreak = async (days: number, amount: string) => {
    // HBAR has 8 decimals (1 HBAR = 100,000,000 tinybars)
    const amountInTinybars = parseUnits(amount, 8);
    
    await writeContract({
      address: CONTRACT_ADDRESS,
      abi: ValoraStreakABI,
      functionName: "pledgeStreak",
      args: [BigInt(days)],
      value: amountInTinybars,
    });
  };

  return {
    pledgeStreak,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  };
}

export function useMarkDayComplete() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const markDayComplete = async () => {
    if (!address) return;
    
    await writeContract({
      address: CONTRACT_ADDRESS,
      abi: ValoraStreakABI,
      functionName: "markDayComplete",
      args: [address],
    });
  };

  return {
    markDayComplete,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  };
}

export function useClaimReward() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const claimReward = async () => {
    await writeContract({
      address: CONTRACT_ADDRESS,
      abi: ValoraStreakABI,
      functionName: "claimReward",
    });
  };

  return {
    claimReward,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  };
}


